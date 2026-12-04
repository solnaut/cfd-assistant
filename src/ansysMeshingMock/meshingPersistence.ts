import { ansysMeshingSteps, controlFields, globalFields, globalFieldList, initialMeshingCase, outline, selectionNodeFields, valuesFor } from '../knowledge/ansysMeshingLesson'
import { optionFields } from '../knowledge/ansysMeshingReference/catalog'
import { parseSpaceClaimLesson } from '../spaceclaimMock/spaceclaimState'
import { controlKinds, type Field, type MeshingCase, type Values } from '../models/ansysMeshingLesson'

export const caseKey = 'cfd-ansys-meshing-case'
export const optionsKey = 'cfd-ansys-meshing-options'
const fields = [...Object.values(optionFields).flat(), ...globalFields.Defaults, ...globalFields.Advanced.filter(({key})=>key==='workers')]
export const defaultOptions = valuesFor(fields)
const isObject = (value:unknown):value is Record<string,unknown> => Boolean(value && typeof value==='object' && !Array.isArray(value))
const isText = (value:unknown):value is string => typeof value==='string' && value.length<=300
const fieldValid = (value:unknown, field:Field) => {
  if (field.choices) return typeof value==='string' && field.choices.includes(value)
  if (typeof field.initial==='boolean') return typeof value==='boolean'
  if (typeof field.initial==='number') return typeof value==='number' && Number.isFinite(value) && value>=(field.min??-Infinity) && value<=(field.max??Infinity) && (!field.integer || Number.isInteger(value))
  return isText(value)
}
function validatedValues(input:unknown, schema:Field[], partial=false) {
  if (!isObject(input)) return
  const result:Values = {}
  for (const field of schema) {
    if (!Object.hasOwn(input,field.key)) {
      if (partial) continue
      result[field.key] = field.initial
      continue
    }
    const value = input[field.key]
    if (!fieldValid(value,field)) return
    result[field.key] = value as Values[string]
  }
  return result
}
export function readOptions() {
  try { return {...defaultOptions,...validatedValues(JSON.parse(localStorage.getItem(optionsKey)??'{}'),fields,true)} }
  catch { return defaultOptions }
}
export function serializeCase(model:MeshingCase) {
  return JSON.stringify({format:'cfd-ansys-meshing',version:1,model},null,2)
}
export function parseCase(source:string):MeshingCase {
  const decoded:unknown = JSON.parse(source)
  if (isObject(decoded) && decoded.format==='cfd-spaceclaim-lesson') {
    const geometry=parseSpaceClaimLesson(source)
    if(!geometry.fluidExtracted)throw new Error('请先在 SpaceClaim 教学台提取流体域。')
    const model=initialMeshingCase()
    model.settings.shareInterfaces=['Share','Merge'].includes(geometry.shareTopology)
    model.properties.geometry={
      unit:'mm',mainDiameter:geometry.parameters.D_inlet,branchDiameter:geometry.parameters.D_branch,
      mainLength:geometry.parameters.L_main,thickness:geometry.parameters.t_wall,
    }
    model.properties.Solid_Housing={suppressed:geometry.housingSuppressed}
    geometry.namedSelections.filter(({custom})=>custom).slice(0,80).forEach(({name,face},index)=>{
      const id='selection-imported-'+(index+1)
      model.customSelections.push(id)
      model.properties[id]={label:name,entity:['fluid_zone','solid_housing'].includes(face)?'Body':'Face',criterion:'SpaceClaim: '+face}
    })
    return model
  }
  if (!isObject(decoded) || decoded.format!=='cfd-ansys-meshing' || decoded.version!==1 || !isObject(decoded.model)) throw new Error('需要 CFD Assistant Meshing v1 教学 JSON。')
  const {settings,controls,worksheet,properties,completed,customSelections} = decoded.model
  const settingsChecked = validatedValues(settings,globalFieldList)
  if (!settingsChecked || !Array.isArray(controls) || controls.length>100 || !Array.isArray(worksheet) || worksheet.length>200 || !isObject(properties)
    || !Array.isArray(completed) || !completed.every((id)=>ansysMeshingSteps.some((step)=>step.id===id))
    || !Array.isArray(customSelections) || customSelections.length>80 || !customSelections.every((id)=>isText(id)&&/^selection-[a-z0-9-]+$/.test(id))
    || new Set(customSelections).size!==customSelections.length) throw new Error('教学项目的字段或数量超出允许范围。')
  const parsed = initialMeshingCase()
  parsed.settings = settingsChecked
  parsed.customSelections = customSelections
  parsed.completed = [...new Set<string>(completed)]
  parsed.controls = controls.map((entry)=>{
    const kind = controlKinds.find((candidate)=>candidate===entry?.kind)
    if (!kind || !isText(entry.id) || !/^control-[a-z0-9-]+$/.test(entry.id) || typeof entry.suppressed!=='boolean') throw new Error('网格控制类型或标识无效。')
    const values = validatedValues(entry.values,controlFields[kind])
    if (!values) throw new Error('网格控制参数超出允许范围。')
    return {kind,id:entry.id,suppressed:entry.suppressed,values}
  })
  parsed.worksheet = worksheet.map((row)=>{
    if (!isText(row?.id) || !isText(row.target) || !isText(row.rule) || (row.type!=='generation' && row.type!=='criteria')) throw new Error('工作表行无效。')
    return {id:row.id,type:row.type,target:row.target,rule:row.rule}
  })
  if (new Set(parsed.controls.map(({id})=>id)).size!==controls.length || new Set(parsed.worksheet.map(({id})=>id)).size!==worksheet.length) throw new Error('重复的控制或工作表标识。')
  for (const [id,value] of Object.entries(properties)) {
    const schema = outline.find((node)=>node.id===id)?.fields ?? (customSelections.includes(id)?selectionNodeFields:undefined)
    const checked = schema && validatedValues(value,schema,true)
    if (!checked) throw new Error('大纲属性无效。')
    parsed.properties[id] = checked
  }
  return parsed
}

export function downloadMeshingFile(name:string,contents:BlobPart,type:string) {
  const address = URL.createObjectURL(new Blob([contents],{type}))
  const link = document.createElement('a')
  link.href = address
  link.download = name
  link.click()
  window.setTimeout(()=>URL.revokeObjectURL(address),500)
}
