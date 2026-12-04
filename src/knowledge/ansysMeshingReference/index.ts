import { bodyNames, controlKinds, type Field } from '../../models/ansysMeshingLesson'
import type { AnsysMeshingReference } from '../../models/ansysMeshingReference'
import { ansysMeshingSteps, controlFields, globalFields, outline } from '../ansysMeshingLesson'
import { bottomTabs, detailsZh, dialogs, optionFields, ribbon, type DialogName, type RibbonName } from './catalog'

export const slug = (name:string) => name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
export const nodeTopic = (id:string) => (bodyNames.some((name)=>name===id)?'node-body-':'node-')+slug(id)
export const commandTopic = (id:string) => 'command-'+id
const figure = (text:string): AnsysMeshingReference['figure'] => {
  if (/contact|connection|match/i.test(text)) return 'contacts'
  if (/inflation|layer|wall|yplus/i.test(text)) return 'inflation'
  if (/method|sizing|surface|mesh edit/i.test(text)) return 'methods'
  if (/quality|metric|skewness|worst|statistics/i.test(text)) return 'quality'
}
const entries: AnsysMeshingReference[] = []
const add = (id:string,title:string,zh:string,target:string,detail:string,en:string,troubleshooting = false) => {
  entries.push({id,title,zh,target,detail,en,figure:figure(target),troubleshooting})
}
function addFields(prefix:string,target:string,fields:Field[]) {
  for (const {key,label,zh,initial,choices,advice} of fields) {
    add(prefix+'-'+slug(key),label,zh,target,advice,`Inspect ${label.toLowerCase()} on this teaching panel. Initial value: ${String(initial)}.`)
    for (const option of choices ?? []) {
      add(prefix+'-'+slug(key)+'-'+slug(option),`${label}: ${option}`,`${zh} · ${option}`,target,
        `选择 ${option} 后，${advice}`,`Choose ${option} for ${label.toLowerCase()}, then compare the active scope and preview.`)
    }
  }
}

for (const step of ansysMeshingSteps) add('step-'+step.id,step.en,step.title,step.target,step.instruction,`Follow the walkthrough to ${step.en.charAt(0).toLowerCase()+step.en.slice(1)}. Record the result before moving on.`)
for (const [name,[zh,groups]] of Object.entries(ribbon)) {
  add('ribbon-'+slug(name),name,zh,'ribbon:'+name,`打开${zh}页，查看同组的操作和作用域。`,`Open the ${name} ribbon and review its command groups.`)
  for (const [group,groupZh,commands] of groups) {
    for (const [title,label,id] of commands) add(commandTopic(id),title,label,`ribbon:${name}/${id}`,
      `在${zh}的${groupZh}组找到「${label}」。点击后检查对应面板或视口变化。`,
      `Find ${title} under ${name} → ${group}. Inspect the resulting panel or viewport change.`)
  }
}
for (const {id,label,zh,fields} of outline) {
  add(nodeTopic(id),label,zh,'node:'+id,`在大纲选择${zh}，核对其属性和视口高亮。`,`Select ${label} in the outline to inspect its properties and highlight.`)
  addFields(nodeTopic(id),'node:'+id,fields ?? [])
}
for (const kind of controlKinds) {
  add('control-'+slug(kind),kind,controlFields[kind][0].zh+' · '+kind,'control:'+kind,
    '在该控制的详细信息中核对作用域。编辑后重新生成才能更新已生成统计。','Check the control scope in Details. Regenerate to update the saved mesh statistics.')
  addFields('control-'+slug(kind),'control:'+kind,controlFields[kind])
}
for (const [name,fields] of Object.entries(globalFields)) {
  add('details-'+slug(name),name,detailsZh[name as keyof typeof detailsZh],'details:'+name,'修改前后比较预览与已生成统计。','Compare the preview and generated statistics after changing a mesh setting.')
  addFields('mesh-'+slug(name),'details:'+name,fields)
}
for (const [name,zh] of Object.entries(bottomTabs)) add('bottom-'+slug(name),name,zh,'bottom:'+name,`使用底部${zh}面板核对本轮练习。`,`Use ${name} in the bottom dock to review this mesh session.`)
for (const [name,pages] of Object.entries(dialogs)) {
  for (const [page,zh] of Object.entries(pages)) {
    add('dialog-'+slug(name)+'-'+slug(page),page,zh,`dialog:${name}/${page}`,
      `在 ${name} 中打开${zh}，检查该页当前值。`,`Open ${page} in ${name} and inspect the current values.`)
  }
  if (!Object.keys(pages).length) add('dialog-'+slug(name),name,name==='Shortcuts'?'快捷键':name,'dialog:'+name,'打开操作面板并核对当前项目。',`Open the ${name} panel for this teaching project.`)
}
for (const [page,fields] of Object.entries(optionFields)) addFields('option-'+slug(page),'dialog:Meshing Options/'+page,fields)

add('troubleshooting/skewness','High skewness near the branch','支管附近偏斜度过高','dialog:Mesh Quality Diagnostics/Worst Elements',
  '定位支管交界或尺寸突变处。逐项检查面尺寸、增长率和曲率捕捉，并复查最差单元。',
  'Inspect junctions and abrupt size transitions. Change one sizing or curvature input at a time, then recheck worst elements.',true)
add('troubleshooting/inflation','Inflation layers missing','膨胀层缺失','control:Inflation',
  '检查全局膨胀开关、控制抑制状态、流体体、壁面作用域及窄缝可用空间。',
  'Check the global inflation toggle, control suppression, fluid body, wall scope and clearance.',true)
add('troubleshooting/contact','Unpaired fluid–solid interface','流固界面未配对','node:contacts',
  '确认体均参与网格生成，再核对接触对、搜索公差和两侧面组。','Confirm both bodies are active, then inspect the pair, search tolerance and face groups.',true)
add('troubleshooting/stale','Mesh needs update','网格需要更新','bottom:Progress & Log',
  '修改上游尺寸或控制后，旧统计仍对应上一次生成。重新生成并复核日志。','Previous statistics correspond to the last generated state. Regenerate and inspect the log after an upstream edit.',true)
add('troubleshooting/unassigned','Unassigned boundary faces','边界面未分配','dialog:Export & Solver Transfer/Fluent (.msh) Preview',
  '在边界映射中核对主入口、侧入口、出口和管壁，再回到原几何检查遗漏面。','Check the inlet, outlet and wall mapping and trace any uncovered face back to the geometry.',true)

export const ansysMeshingReference = entries
export const referenceById = new Map(entries.map((entry)=>[entry.id,entry]))
type Target =
  | {kind:'ribbon';name:RibbonName;sub:string}
  | {kind:'dialog';name:DialogName;sub:string}
  | {kind:'node'|'control';name:string;sub:string}
  | {kind:'details';name:keyof typeof detailsZh;sub:string}
  | {kind:'bottom';name:keyof typeof bottomTabs;sub:string}

export function resolveAnsysMeshingTarget(target:string):Target|undefined {
  const [kind,path] = target.split(':')
  if (!path) return
  const [name,...remainder] = path.split('/')
  const sub = remainder.join('/')
  if (kind==='ribbon' && Object.hasOwn(ribbon,name)) {
    const ribbonName = name as RibbonName
    if (!sub || ribbon[ribbonName][1].some(([, ,commands])=>commands.some(([, ,id])=>id===sub))) return {kind,name:ribbonName,sub}
  }
  if (kind==='dialog' && Object.hasOwn(dialogs,name)) {
    const dialogName = name as DialogName
    if (!sub || Object.hasOwn(dialogs[dialogName],sub)) return {kind,name:dialogName,sub}
  }
  if (kind==='node' && !sub && outline.some(({id})=>id===name)) return {kind,name,sub}
  if (kind==='control' && !sub && controlKinds.some((id)=>id===name)) return {kind,name,sub}
  if (kind==='details' && !sub && Object.hasOwn(detailsZh,name)) return {kind,name:name as keyof typeof detailsZh,sub}
  if (kind==='bottom' && !sub && Object.hasOwn(bottomTabs,name)) return {kind,name:name as keyof typeof bottomTabs,sub}
}
