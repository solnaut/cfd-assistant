import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { estimateAnsysMeshing, initialFlow } from '../calculators/ansysMeshingEstimate'
import { MobileFullscreenButton } from '../components/MobileFullscreenButton'
import { WorkbenchSwitcher } from '../components/WorkbenchSwitcher'
import { saveMeshingHandoff, type MeshingToSolutionHandoff } from '../fluentMock/state/fluentWorkbenchBridge'
import { ansysMeshingSteps, controlFields, globalFields, initialMeshingCase, meshingDocument, teachingBoundaryMapping, valuesFor } from '../knowledge/ansysMeshingLesson'
import { commandTopic, nodeTopic, referenceById, resolveAnsysMeshingTarget, slug } from '../knowledge/ansysMeshingReference'
import { dialogs, ribbon, type DialogName, type RibbonName } from '../knowledge/ansysMeshingReference/catalog'
import { bodyNames, metricNames, type ControlKind, type Language, type MeshingCase, type MeshControl, type Metric, type SectionPlane, type Value } from '../models/ansysMeshingLesson'
import type { AnsysMeshingReference } from '../models/ansysMeshingReference'
import { OPEN_GLOBAL_SEARCH_EVENT } from '../search/globalSearchIndex'
import { CFD_WORKBENCH_SYNC_EVENT, readCfdWorkbenchSync, type BoundaryLayerSync } from '../utils/cfdWorkbenchSync'
import { AnsysMeshingBottomPane, MeshReadout, type BottomTab, type Message } from './AnsysMeshingBottomPane'
import { Tabs } from './AnsysMeshingControls'
import { label } from './meshingLanguage'
import { AnsysMeshingExplanationPane } from './AnsysMeshingExplanationPane'
import { AnsysMeshingIcon } from './AnsysMeshingIcons'
import { AnsysMeshingModalDialogs, type OpenDialog } from './AnsysMeshingModalDialogs'
import { AnsysMeshingDetails, AnsysMeshingOutline, type DetailsTab } from './AnsysMeshingOutline'
import { AnsysMeshingViewport } from './AnsysMeshingViewport'
import { caseKey, downloadMeshingFile, optionsKey, parseCase, readOptions, serializeCase } from './meshingPersistence'
import './ansysMeshingWorkbench.css'

const ribbonTabs=Object.fromEntries(Object.entries(ribbon).map(([name,[zh]])=>[name,zh])) as Record<RibbonName,string>
const qat={'New':'new','Open':'open','Save':'save','Undo':'undo','Redo':'redo','Generate Mesh':'generate','Quality Diagnostics':'stats','Find':'find'} as const
const initialSection:SectionPlane={axis:'X',enabled:false,position:50,flip:false,showWholeElements:false}
const initialMessage:Message={level:'info',text:'Model (A3) · valve_manifold.scdoc → valve_manifold.mechdat · 2 bodies'}
const initialTopic=referenceById.get('step-geometry')!
const initialDisplay={mesh:true,quality:false,style:'Shaded Exterior & Edges',annotations:false,triad:true,ruler:true,worst:false,mode:'Single Select',filter:'',pick:''}
const commandsToControls:Record<string,ControlKind> = {
  method:'Method','contact-sizing':'Contact Sizing',refinement:'Refinement','face-meshing':'Face Meshing',match:'Match Control',pinch:'Pinch',
  inflation:'Inflation',edit:'Mesh Edit','node-merge':'Node Merge',connection:'Mesh Connection','contact-match':'Match Control',
  'edit-connect':'Mesh Connection','merge-group':'Node Merge','edit-pinch':'Pinch','merge-nodes':'Node Merge',repair:'Mesh Edit',
}
interface History {previous:MeshingCase[];model:MeshingCase;future:MeshingCase[]}
const signature=(model:MeshingCase)=>JSON.stringify({...model,completed:[]})
function freshModel() {
  const model=initialMeshingCase()
  const stored=readOptions()
  for (const field of [...globalFields.Defaults,...globalFields.Advanced.filter(({key})=>key==='workers')]) {
    if (Object.hasOwn(stored,field.key)) model.settings[field.key]=stored[field.key]
  }
  return model
}
export function AnsysMeshingWorkbench() {
  const [params,setParams]=useSearchParams()
  const incoming=useLocation().state?.spaceclaimTeachingJson
  const navigate=useNavigate()
  const [preferences,setPreferences]=useState(readOptions)
  const [history,setHistory]=useState<History>(()=>{
    let imported
    if(typeof incoming==='string') {
      try{imported=parseCase(incoming)}catch{/* Load the example if a stored navigation is invalid. */}
    }
    return {previous:[],model:imported??freshModel(),future:[]}
  })
  const model=history.model
  const [generated,setGenerated]=useState<MeshingCase|null>(null)
  const stale=!!generated&&signature(model)!==signature(generated)
  const [language,setLanguage]=useState<Language>('both')
  const [activeRibbon,setRibbon]=useState<RibbonName>('Home')
  const [activeCommand,setActiveCommand]=useState('')
  const [node,setNode]=useState('mesh')
  const [detailTab,setDetailTab]=useState<DetailsTab>('Defaults')
  const [bottom,setBottom]=useState<BottomTab>('Mesh Metrics')
  const [dialog,setDialog]=useState<OpenDialog|null>(null)
  const [topic,setTopic]=useState<AnsysMeshingReference>(initialTopic)
  const [guide,setGuide]=useState(false)
  const [step,setStep]=useState(0)
  const [notes,setNotes]=useState(true)
  const [metric,setMetric]=useState<Metric>(()=>readOptions().metric as Metric)
  const [flow,setFlow]=useState(initialFlow)
  const [section,setSection]=useState(initialSection)
  const [view,setCameraView]=useState({name:'Iso',serial:0})
  const [display,setDisplay]=useState(initialDisplay)
  const [messages,setMessages]=useState<Message[]>([initialMessage])
  const [logs,setLogs]=useState<string[]>([])
  const [journal,setJournal]=useState<string[]>([])
  const [recording,setRecording]=useState(false)
  const [extensions,setExtensions]=useState(false)
  const [worksheetType,setWorksheetType]=useState<'generation'|'criteria'>('generation')
  const [busy,setBusy]=useState(false)
  const [progress,setProgress]=useState(0)
  const [syncedBoundary,setSyncedBoundary]=useState<BoundaryLayerSync|undefined>(()=>readCfdWorkbenchSync().boundaryLayer)
  const timer=useRef<number[]>([])
  const copied=useRef<MeshControl|null>(null)
  const outlineFind=useRef<HTMLDivElement>(null)
  const [appliedQuery,setAppliedQuery]=useState<string|null>(null)
  const preview=useMemo(()=>estimateAnsysMeshing(model,metric,flow),[model,metric,flow])
  const estimate=useMemo(()=>generated?estimateAnsysMeshing(generated,metric,flow):preview,[generated,metric,flow,preview])
  const state=busy?'Generating':stale?'Needs update':generated?'Up to date':'Preview'

  function log(text:string,level:Message['level']='info') {
    setMessages((old)=>[...old.slice(-79),{text,level}])
    if (recording || preferences.journal && /^Generated|^Stop/.test(text)) setJournal((old)=>[...old.slice(-79),text])
  }
  function change(apply:(old:MeshingCase)=>MeshingCase) {
    setHistory((old)=>{
      const next=apply(old.model)
      return next===old.model?old:{previous:[...old.previous.slice(-49),old.model],model:next,future:[]}
    })
  }
  function undo() {
    setHistory((old)=>old.previous.length?{previous:old.previous.slice(0,-1),model:old.previous.at(-1)!,future:[old.model,...old.future]}:old)
  }
  function redo() {
    setHistory((old)=>old.future.length?{previous:[...old.previous,old.model],model:old.future[0],future:old.future.slice(1)}:old)
  }
  function updateSetting(key:string,value:Value) { change((old)=>({...old,settings:{...old.settings,[key]:value}})) }
  function updateProperty(id:string,key:string,value:Value) { change((old)=>({...old,properties:{...old.properties,[id]:{...old.properties[id],[key]:value}}})) }
  function updateControl(id:string,key:string,value:Value) {
    change((old)=>({...old,controls:old.controls.map((item)=>item.id===id?{...item,values:{...item.values,[key]:value}}:item)}))
  }
  function show(patch:Partial<typeof initialDisplay>) {setDisplay((old)=>({...old,...patch}))}
  function select(id:string) {
    setNode(id)
    show({pick:id})
    const control=model.controls.find((item)=>item.id===id)
    const entry=referenceById.get(control?'control-'+slug(control.kind):nodeTopic(id))
    if(entry)setTopic(entry)
  }
  function open(name:DialogName,tab=Object.keys(dialogs[name])[0]??'') {setDialog({name,tab})}
  function close() {setDialog(null); if(activeRibbon==='File')setRibbon('Home')}
  function setView(name:string) {setCameraView((old)=>({name,serial:old.serial+1}))}
  function setPlane(patch:Partial<SectionPlane>) {setSection((old)=>({...old,...patch}))}
  function stop(announce=true) {
    timer.current.forEach(window.clearTimeout)
    timer.current.length=0
    setBusy(false)
    if(announce){setLogs((old)=>[...old,'Stopped by user']);log('Stopped mesh generation')}
  }
  useEffect(()=>{
    const pending=timer.current
    return ()=>{pending.forEach(window.clearTimeout)}
  },[])
  function generate(snapshot=model) {
    if (timer.current.length) return
    setBusy(true);setProgress(0);setBottom('Progress & Log');show({mesh:true})
    const order=snapshot.worksheet.filter(({type})=>type==='generation').map(({target,rule})=>target+' · '+rule)
    const criteria=snapshot.worksheet.filter(({type})=>type==='criteria').map(({target,rule})=>target+' ← '+rule)
    setLogs(['Queued teaching generation',...order,...criteria])
    const phases=['Inspect geometry and active scopes','Build surface cells','Build layers and interior cells','Evaluate metric samples','Generated teaching mesh']
    timer.current.push(...phases.map((phase,index)=>window.setTimeout(()=>{
      setProgress((index+1)*20);setLogs((old)=>[...old,phase])
      if(index!==phases.length-1)return
      timer.current.length=0;setBusy(false);setGenerated(snapshot);setBottom('Mesh Metrics')
      log('Generated '+estimateAnsysMeshing(snapshot,metric,flow).elements.toLocaleString('en-US')+' teaching elements.')
    },(index+1)*145)))
  }
  function clear() {stop(false);setGenerated(null);setProgress(0);show({mesh:false});log('Cleared generated mesh data.')}
  function reset() {
    stop(false);setHistory({previous:[],model:freshModel(),future:[]})
    setGenerated(null);setProgress(0);setLogs([]);setJournal([]);setRecording(false)
    setRibbon('Home');setActiveCommand('');setNode('mesh');setDetailTab('Defaults');setBottom('Mesh Metrics')
    setTopic(initialTopic);setGuide(false);setStep(0);setDialog(null);setNotes(true)
    setSection(initialSection);setFlow(initialFlow);setView('Iso');setDisplay(initialDisplay);setMetric(preferences.metric as Metric)
    setMessages([initialMessage,{level:'info',text:'Reset Mesh · 已恢复教学初始状态'}])
    const empty=new URLSearchParams()
    setParams(empty,{replace:true})
  }
  function insert(kind:ControlKind,source?:MeshControl) {
    if(model.controls.length>=100){log('Mesh control limit reached.','warning');return}
    const id='control-'+crypto.randomUUID()
    const item={id,kind,suppressed:source?.suppressed??false,values:source?{...source.values}:valuesFor(controlFields[kind])}
    change((old)=>({...old,controls:[...old.controls,item]}));setNode(id)
    const entry=referenceById.get('control-'+slug(kind))
    if(entry)setTopic(entry)
    log('Inserted '+kind)
  }
  function focusControl(kind:ControlKind) {
    const existing=model.controls.findLast((item)=>item.kind===kind)
    if(existing)select(existing.id)
    else {setNode('mesh');setDetailTab(kind==='Inflation'?'Inflation':'Sizing')}
  }
  function remove() {
    if(!model.controls.some(({id})=>id===node))return
    change((old)=>({...old,controls:old.controls.filter(({id})=>id!==node)}))
    select('mesh');log('Removed mesh control.')
  }
  function setPreference(key:string,value:Value) {
    const next={...preferences,[key]:value}
    setPreferences(next)
    try{localStorage.setItem(optionsKey,JSON.stringify(next))}catch{log('Browser settings storage unavailable.','warning')}
    if(key==='metric')setMetric(value as Metric)
  }
  function save() {
    try{localStorage.setItem(caseKey,serializeCase(model));log('Saved teaching project to this browser.');close()}
    catch{log('Browser project storage unavailable.','warning')}
  }
  function importJson(text:string) {
    const checked=parseCase(text)
    stop(false);setGenerated(null);setProgress(0)
    change(()=>checked)
    select('mesh');close();setBottom('Messages');log('Restored teaching JSON.')
  }
  function restore() {
    try{const saved=localStorage.getItem(caseKey);if(!saved)throw new Error('No saved teaching project.');importJson(saved)}
    catch(issue){close();setBottom('Messages');log(String((issue as Error).message),'warning')}
  }
  function exportJson() {downloadMeshingFile('valve_manifold.meshing.json',serializeCase(model),'application/json');log('Exported teaching JSON.')}
  function exportCsv() {
    const delimiter=preferences.delimiter==='Tab'?'\t':preferences.delimiter==='Semicolon'?';':','
    const rows=[['metric','from','to','elements','state'],...estimate.histogram.map(({from,to,count})=>[metric,from.toFixed(5),to.toFixed(5),String(count),state])]
    downloadMeshingFile('valve_manifold.quality.csv',rows.map((row)=>row.join(delimiter)).join('\r\n'),'text/csv;charset=utf-8')
    log('Exported '+metric+' histogram.')
  }
  function transfer() {
    if (!generated||stale||estimate.readiness!=='Ready for Fluent')return
    const method=estimate.method
    const meshType:MeshingToSolutionHandoff['meshType']=method==='MultiZone'?'multizone':['Sweep','Cartesian','Hex Dominant'].includes(method)?'hexcore':'tetrahedral'
    saveMeshingHandoff({
      source:'ansys-meshing',fromMeshing:true,dimension:'3d',doublePrecision:true,processes:Number(model.settings.workers),
      meshType,cellCount:estimate.elements,surfaceFaceCount:estimate.surfaceFaces,minOrthogonalQuality:estimate.minOrthogonalQuality,maxSkewness:estimate.maxSkewness,
      boundaryLayers:estimate.layerHeightsMm.length,boundarySummary:teachingBoundaryMapping(generated).map(({name,type})=>({name,type})),
    })
    navigate('/fluent-guide')
  }
  function addSelection(name:string,meta?:{entity:string;criterion:string;sendToSolver:boolean}) {
    if(model.customSelections.length>=80){log('Named selection limit reached.','warning');return}
    const id='selection-'+crypto.randomUUID()
    change((old)=>({...old,customSelections:[...old.customSelections,id],properties:{...old.properties,[id]:{label:name,entity:meta?.entity??'Face',criterion:meta?.criterion??'User label'}}}))
    close();setNode(id);show({pick:id});log('Created named selection: '+name+(meta?.sendToSolver===false?' (local only)':''))
  }
  function applyInflation(height:number,layers?:number,growth?:number,total?:number) {
    const current=model.controls.findLast((item)=>item.kind==='Inflation')
    if(!current&&model.controls.length>=100){log('Mesh control limit reached.','warning');return}
    const id=current?.id??'control-'+crypto.randomUUID()
    change((old)=>{
      const values={
        ...valuesFor(controlFields.Inflation),
        ...current?.values,
        option:'First Layer Thickness',
        firstLayerHeight:Math.max(0.00001,Math.min(50,height)),
        ...(layers!==undefined?{maxLayers:Math.max(1,Math.min(40,Math.round(layers)))}:{}),
        ...(growth!==undefined?{growthRate:Math.max(1,Math.min(2.5,growth))}:{}),
        ...(total!==undefined?{totalThickness:Math.max(0.00001,Math.min(100,total))}:{}),
      }
      const entry:MeshControl={id,kind:'Inflation',suppressed:false,values}
      return {...old,settings:{...old.settings,inflationEnabled:true},controls:current?old.controls.map((item)=>item.id===id?entry:item):[...old.controls,entry]}
    })
    setNode(id);log(layers!==undefined?`Applied calculator boundary layer sync (h1=${height} mm, n=${layers}, r=${growth}).`:'Applied the planned first layer height.')
  }
  function runScript(script:string) {
    const lines=script.trim().split(/\r?\n/).map((line)=>line.trim()).filter(Boolean)
    let updated=model, selected=metric, shouldGenerate=false
    for(const line of lines) {
      const parsed=/^size\s+(\d+(?:\.\d+)?)$/.exec(line)
      const size=Number(parsed?.[1])
      if(parsed&&size>=.05&&size<=100){updated={...updated,settings:{...updated.settings,elementSize:size}};continue}
      const metricName=metricNames.find((name)=>line==='metric '+name)
      if(metricName){selected=metricName;continue}
      if(line==='generate'){shouldGenerate=true;continue}
      close();setBottom('Messages');log('Unsupported teaching command: '+line,'warning');return
    }
    if(updated!==model)change(()=>updated)
    setMetric(selected);close()
    if(shouldGenerate)generate(updated)
    log('Applied '+lines.length+' teaching commands.')
  }
  function toggleRecord() {setRecording(!recording);setJournal((old)=>[...old.slice(-79),recording?'Journal paused':'Journal recording started'])}
  function showAll() {change((old)=>({...old,properties:{...old.properties,...Object.fromEntries(bodyNames.map((id)=>[id,{...old.properties[id],hidden:false}]))}}))}
  function markWorst() {show({worst:true,mesh:true,quality:true})}
  function focusFind() {outlineFind.current?.querySelector<HTMLInputElement>('input[type=search]')?.focus()}
  function command(id:string) {
    const entry=referenceById.get(commandTopic(id))
    setActiveCommand(id)
    const currentControl=model.controls.find((item)=>item.id===node)
    const body=node==='Solid_Housing'?'Solid_Housing':'Fluid_Volume'
    if(commandsToControls[id]){insert(commandsToControls[id]);if(entry)setTopic(entry);return}
    if(id.startsWith('metric-')) {
      const next=metricNames[Number(id.slice(7))]
      if(next){setMetric(next);setBottom('Mesh Metrics');show({quality:true})}
    }
    switch(id) {
      case 'copy': copied.current=currentControl??null;log(currentControl?'Copied '+currentControl.kind:'Select a mesh control to copy.');break
      case 'paste': if(copied.current)insert(copied.current.kind,copied.current);else log('Mesh control clipboard is empty.');break
      case 'duplicate': if(currentControl)insert(currentControl.kind,currentControl);else log('Select a mesh control to duplicate.');break
      case 'delete': remove();break
      case 'coordinates': select('cs1');break
      case 'name': case 'create-name': open('Named Selection Editor');break
      case 'virtual': case 'virtual-geometry': select('virtual-topology');break
      case 'units': open('Meshing Options','Units');break
      case 'options': open('Meshing Options');break
      case 'worksheet': open('Mesh Worksheet');break
      case 'views': open('View Presets');break
      case 'generate': case 'generate-mesh': case 'update': generate();break
      case 'clear': case 'clear-mesh': clear();break
      case 'transfer': case 'export-bc': open('Export & Solver Transfer');break
      case 'edges': show({style:'Shaded Exterior & Edges',mesh:false});break
      case 'shaded': show({style:'Shaded Exterior',mesh:false});break
      case 'wire': show({style:'Wireframe',mesh:true});break
      case 'show-mesh': case 'mesh-visible': show({mesh:!display.mesh});break
      case 'iso': case 'fit': setView('Iso');break
      case 'front': setView('Front');break
      case 'top': setView('Top');break
      case 'right': setView('Right');break
      case 'section': setPlane({enabled:!section.enabled});setBottom('Section Planes');break
      case 'colors': show({quality:!display.quality});break
      case 'annotations': show({annotations:!display.annotations});break
      case 'triad': show({triad:!display.triad});break
      case 'ruler': show({ruler:!display.ruler});break
      case 'single': case 'box': case 'lasso': show({mode:entry?.title??'Single Select'});break
      case 'vertex': case 'edge': case 'face': case 'body': case 'node': case 'element': show({filter:entry?.title??id});break
      case 'extend': show({pick:'wall_manifold',filter:'Face'});break
      case 'named-filter': case 'entities': select('selections');show({filter:'Face'});break
      case 'show-bodies': case 'show-all': showAll();break
      case 'console': case 'script': open('Automation Console');break
      case 'record': toggleRecord();open('Automation Console');break
      case 'extensions': case 'template': open('Extensions');break
      case 'properties': select(body);break
      case 'check-geometry': setBottom('Messages');log(bodyNames.some((name)=>model.properties[name]?.suppressed)?'Geometry inspection: body suppression is active.':'Geometry inspection: two active bodies, source units '+String(model.properties.geometry?.unit??'mm')+'.');break
      case 'hide': updateProperty(body,'hidden',model.properties[body]?.hidden!==true);select(body);break
      case 'suppress': updateProperty(body,'suppressed',model.properties[body]?.suppressed!==true);select(body);break
      case 'auto-merge': updateProperty('virtual-topology','merge',true);select('virtual-topology');break
      case 'split': show({pick:'wall_manifold'});setPlane({enabled:true});setBottom('Section Planes');log('Split face teaching preview at the section plane.');break
      case 'surface': show({mesh:true,style:'Shaded Exterior & Edges'});setPlane({enabled:false});break
      case 'preview-inflation': show({mesh:true});setPlane({enabled:true});setBottom('Section Planes');focusControl('Inflation');break
      case 'sizing': open('Sizing Scope');break
      case 'errors': setBottom('Messages');show({worst:true});break
      case 'quality-chart': open('Mesh Quality Diagnostics','Histogram & Bins');break
      case 'preview-edit': show({mesh:true});setPlane({enabled:true,showWholeElements:true});setBottom('Section Planes');break
      case 'criteria': setWorksheetType('criteria');open('Mesh Worksheet','Named Selection Rules');break
      case 'unassigned': {
        const incomplete=['inlet_main','inlet_side','outlet','wall_manifold'].filter((name)=>model.properties[name]?.entity && model.properties[name].entity!=='Face')
        setBottom('Messages');log(incomplete.length?'Check unmapped boundary faces: '+incomplete.join(', '):'Teaching assignments cover the inlet, outlet and wall face groups.',incomplete.length?'warning':'info');break
      }
      case 'stats': open('Mesh Quality Diagnostics');break
      case 'worst': open('Mesh Quality Diagnostics','Worst Elements');break
      case 'yplus': open('Inflation & y+ Planner');break
      case 'csv': exportCsv();break
    }
    if(entry)setTopic(entry)
  }
  function applyTarget(target:string) {
    const resolved=resolveAnsysMeshingTarget(target)
    if(!resolved)return
    if(resolved.kind==='ribbon') {
      setRibbon(resolved.name);setActiveCommand(resolved.sub)
      if(resolved.name==='File')open('File Backstage')
    }
    if(resolved.kind==='dialog')open(resolved.name,resolved.sub||undefined)
    if(resolved.kind==='node')select(resolved.name)
    if(resolved.kind==='control')focusControl(resolved.name as ControlKind)
    if(resolved.kind==='bottom')setBottom(resolved.name)
    if(resolved.kind==='details'){select('mesh');setDetailTab(resolved.name)}
  }
  const route=params.toString()
  if (appliedQuery!==route) {
    setAppliedQuery(route)
    const activeStep=ansysMeshingSteps.findIndex(({id})=>id===params.get('step'))
    const entry=referenceById.get(params.get('topic')??'')??(activeStep>=0?referenceById.get('step-'+ansysMeshingSteps[activeStep].id):undefined)
    if(entry) {
      setDialog(null);setNotes(true);setGuide(activeStep>=0)
      if(activeStep>=0)setStep(activeStep)
      applyTarget(entry.target);setTopic(entry)
    }
  }
  function locate(entry:AnsysMeshingReference) {
    setDialog(null);applyTarget(entry.target);setTopic(entry)
    const next=new URLSearchParams(params);next.delete('step');next.set('topic',entry.id)
    setParams(next,{replace:true})
  }
  function goStep(index:number) {
    const item=ansysMeshingSteps[index]
    if(!item)return
    setStep(index);setGuide(true);setDialog(null);applyTarget(item.target)
    setTopic(referenceById.get('step-'+item.id)!)
    const next=new URLSearchParams(params);next.delete('topic');next.set('step',item.id)
    setParams(next,{replace:true})
  }
  function finishStep() {
    const id=ansysMeshingSteps[step].id
    change((old)=>old.completed.includes(id)?old:{...old,completed:[...old.completed,id]})
    if(step<ansysMeshingSteps.length-1)goStep(step+1)
  }
  const hotkey=useEffectEvent((event:KeyboardEvent)=>{
    if(dialog||event.defaultPrevented)return
    const key=event.key.toLowerCase()
    if((event.ctrlKey||event.metaKey)&&key==='s'){event.preventDefault();save();return}
    if(event.target instanceof HTMLElement&&event.target.matches('input,textarea,select,[contenteditable]'))return
    if((event.ctrlKey||event.metaKey)&&key==='z'){event.preventDefault();if(event.shiftKey)redo();else undo()}
    if((event.ctrlKey||event.metaKey)&&key==='y'){event.preventDefault();redo()}
    if(key==='f5'){event.preventDefault();generate()}
  })
  useEffect(()=>{
    const handler=(event:KeyboardEvent)=>hotkey(event)
    const syncHandler=()=>setSyncedBoundary(readCfdWorkbenchSync().boundaryLayer)
    window.addEventListener('keydown',handler)
    window.addEventListener(CFD_WORKBENCH_SYNC_EVENT,syncHandler)
    return ()=>{window.removeEventListener('keydown',handler);window.removeEventListener(CFD_WORKBENCH_SYNC_EVENT,syncHandler)}
  },[])
  const actions={'New':()=>open('File Backstage','New'),'Open':()=>open('File Backstage','Open'),'Save':save,'Undo':undo,'Redo':redo,
    'Generate Mesh':()=>generate(),'Quality Diagnostics':()=>open('Mesh Quality Diagnostics'),'Find':focusFind}
  const metricControls={metric,setMetric,estimate,language,exportCsv}
  const worksheet={rows:model.worksheet,setRows:(apply:(rows:MeshingCase['worksheet'])=>MeshingCase['worksheet'])=>change((old)=>({...old,worksheet:apply(old.worksheet)})),generate:()=>generate(),busy}
  const outlineProps={model,language,node,select,tab:detailTab,setTab:setDetailTab,stale,generated:!!generated,estimate,updateSetting,updateControl,
    suppressControl:(id:string,value:boolean)=>change((old)=>({...old,controls:old.controls.map((control)=>control.id===id?{...control,suppressed:value}:control)})),
    updateProperty,deleteControl:remove,openSizing:()=>open('Sizing Scope')}
  return <div className={'am-workbench'+(preferences.uiDensity==='Compact'?' am-compact':'')}>
    <div className="am-shell" inert={Boolean(dialog)}>
      <header className="am-appbar">
        <WorkbenchSwitcher/>
        <div className="am-app-actions">
          <button type="button" onClick={()=>window.dispatchEvent(new Event(OPEN_GLOBAL_SEARCH_EVENT))}>全站搜索</button>
          <button type="button" onClick={()=>open('教学复刻声明')}>教学复刻声明</button>
          <button type="button" aria-expanded={guide} onClick={()=>guide?setGuide(false):goStep(step)}>8-Step Guide</button>
          <button type="button" onClick={reset}>Reset Mesh</button>
          <button type="button" aria-expanded={notes} onClick={()=>setNotes(!notes)}>教学说明</button>
          <select aria-label="Language" value={language} onChange={(event)=>setLanguage(event.target.value as Language)}><option value="en">English</option><option value="both">双语</option><option value="zh">简体中文</option></select>
          <MobileFullscreenButton/>
        </div>
      </header>
      <header className="am-titlebar"><div className="am-title-brand"><span className="am-brand-badge" aria-hidden="true"><AnsysMeshingIcon name="mesh"/></span><div><h1>Ansys Meshing 2024 R2</h1><p>{meshingDocument} · Teaching Workbench</p></div></div>
        {syncedBoundary&&<div className="am-row" aria-label="Calculator boundary layer sync">
          <button type="button" className="am-primary" onClick={()=>{applyInflation(syncedBoundary.firstLayerMm,syncedBoundary.layers,syncedBoundary.growthRate,syncedBoundary.totalThicknessMm);setSyncedBoundary(undefined)}}>
            应用计算器边界层 ({syncedBoundary.firstLayerMm} mm · {syncedBoundary.layers} 层)
          </button>
        </div>}
        <div className="am-qat" aria-label="Quick Access Toolbar">{(Object.keys(qat) as (keyof typeof qat)[]).map((name)=><button key={name} type="button" aria-label={name} title={name}
          disabled={name==='Undo'&&!history.previous.length||name==='Redo'&&!history.future.length||name==='Generate Mesh'&&busy} onClick={actions[name]}><AnsysMeshingIcon name={qat[name]}/></button>)}</div>
      </header>
      <section className="am-ribbon" aria-label="Ribbon">
        <Tabs name="Ribbon tabs" tabs={ribbonTabs} active={activeRibbon} change={(name)=>{setRibbon(name);if(name==='File')open('File Backstage')}} language={language}>
          <div className="am-ribbon-groups">{ribbon[activeRibbon][1].map(([name,zh,commands])=><section key={name} aria-label={name}>
            <div>{commands.map(([en,translation,id])=><button type="button" key={id} data-command={id} aria-label={en} aria-pressed={activeCommand===id}
              title={label(language,en,translation)} disabled={busy&&['generate','generate-mesh','update'].includes(id)} onClick={()=>command(id)}>
              <AnsysMeshingIcon name={id}/>
              <span className="am-cmd-en">{language==='zh'?translation:en}</span>
              {language==='both'&&<span className="am-cmd-zh">{translation}</span>}
            </button>)}</div><small>{label(language,name,zh)}</small>
          </section>)}</div>
        </Tabs>
      </section>
      {guide&&<section className="am-guide" aria-label="8-Step Guide">
        <div className="am-guide-navigation">{ansysMeshingSteps.map((item,index)=><button key={item.id} type="button" aria-label={item.en} title={label(language,item.en,item.title)}
          aria-current={step===index?'step':undefined} onClick={()=>goStep(index)}>{model.completed.includes(item.id)?'✓':index+1}</button>)}</div>
        <div><strong>{label(language,ansysMeshingSteps[step].en,ansysMeshingSteps[step].title)}</strong><p>{ansysMeshingSteps[step].instruction}</p></div>
        <button type="button" onClick={finishStep}>{step===7?'Complete Walkthrough':'Complete & Next'}</button>
      </section>}
      <div className="am-desktop" data-notes={notes}>
        <div className="am-sidebar" ref={outlineFind}><AnsysMeshingOutline {...outlineProps}/><AnsysMeshingDetails {...outlineProps}/></div>
        <div className="am-center">
          <AnsysMeshingViewport model={model} estimate={preview} metric={metric} section={section} mesh={display.mesh} quality={display.quality} style={display.style} view={view} pick={display.pick}
            grid={Boolean(preferences.grid)} light={preferences.contrast==='Light'} dragSensitivity={Number(preferences.spin)}
            annotations={display.annotations} triad={display.triad} ruler={display.ruler} unit={String(preferences.length)} worst={display.worst} selection={display.mode} filter={display.filter}
            onPick={select} onView={setView} onSection={()=>{setPlane({enabled:!section.enabled});setBottom('Section Planes')}} onMesh={()=>show({mesh:!display.mesh})} onQuality={()=>show({quality:!display.quality})}/>
          {(generated||preferences.preview)&&<MeshReadout estimate={estimate} state={state}/>}
          <AnsysMeshingBottomPane {...metricControls} {...worksheet} tab={bottom} setTab={setBottom} section={section} setSection={setPlane}
            messages={[...messages,...preview.warnings.map((text)=>({level:'warning' as const,text}))]} progress={progress} stop={()=>stop()} logs={logs} worksheetType={worksheetType} setWorksheetType={setWorksheetType}/>
        </div>
        {notes&&<AnsysMeshingExplanationPane language={language} entry={topic} locate={locate}/>}
      </div>
      <footer className="am-status"><span data-status={state}>{stale?'⚡ ':generated?'✓ ':''}{state}</span><span>{String(model.settings.physicsPreference)} / {String(model.settings.solverPreference)}</span><span>{String(preferences.length)} · 教学估算</span></footer>
    </div>
    {dialog&&<AnsysMeshingModalDialogs current={dialog} open={open} close={close} language={language} model={model} preferences={preferences}
      updatePreference={setPreference} updateSetting={(key,value)=>{updateSetting(key,value);setPreference(key,value)}} metrics={dialog.name==='Inflation & y+ Planner'?{...metricControls,estimate:preview}:metricControls} worksheet={worksheet}
      generated={!!generated} stale={stale} flow={flow} setFlow={setFlow} applyInflation={applyInflation} reset={reset} save={save} restore={restore}
      exportJson={exportJson} importJson={importJson} transfer={transfer} addSelection={addSelection} setView={setView} markWorst={markWorst} runScript={runScript}
      journal={journal} recording={recording} toggleRecord={toggleRecord} extensions={extensions} setExtensions={setExtensions} insert={insert}/>}
  </div>
}
