import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { globalFields, meshingDocument, teachingBoundaryMapping } from '../knowledge/ansysMeshingLesson'
import { dialogs, optionFields, type DialogName } from '../knowledge/ansysMeshingReference/catalog'
import { bodyNames, selectionNames, type ControlKind, type Field, type FlowInputs, type Language, type MeshingCase, type Value, type Values } from '../models/ansysMeshingLesson'
import { MeshReadout, MetricsView, Worksheet, type MetricControls, type WorksheetControls } from './AnsysMeshingBottomPane'
import { Fields, Tabs } from './AnsysMeshingControls'

export type OpenDialog = {name:DialogName;tab:string}
interface Props {
  current:OpenDialog;open:(name:DialogName,tab?:string)=>void;close:()=>void;language:Language
  model:MeshingCase;preferences:Values;updatePreference:(name:string,value:Value)=>void;updateSetting:(name:string,value:Value)=>void
  metrics:MetricControls;worksheet:WorksheetControls;generated:boolean;stale:boolean;flow:FlowInputs;setFlow:(flow:FlowInputs)=>void;applyInflation:(height:number)=>void
  reset:()=>void;save:()=>void;restore:()=>void;exportJson:()=>void;importJson:(text:string)=>void;transfer:()=>void
  addSelection:(name:string,meta?:{entity:string;criterion:string;sendToSolver:boolean})=>void;setView:(name:string)=>void;markWorst:()=>void;runScript:(script:string)=>void
  journal:string[];recording:boolean;toggleRecord:()=>void;extensions:boolean;setExtensions:(value:boolean)=>void;insert:(kind:ControlKind)=>void
}

const declaration = '这是 CFD Assistant 的独立交互教学工作台。网格图形、质量直方图、膨胀层和 y+ 估算、Fluent 传递预览均为示意模型，不连接 Ansys Workbench Meshing 内核。教学 JSON 与 CSV 可用于练习复现和比较，不能作为工程验证或 Fluent 网格文件。'
const flowFields:Field[] = [
  {key:'speed',label:'Flow Speed (m/s)',zh:'流速',initial:2,min:.001,max:200,advice:'填写用于估算的截面平均流速。'},
  {key:'diameter',label:'Hydraulic Diameter (mm)',zh:'水力直径',initial:42,min:.01,max:10000,advice:'以练习截面为准。'},
  {key:'viscosity',label:'Kinematic Viscosity (m²/s)',zh:'运动黏度',initial:.000001,min:1e-9,max:.1,advice:'使用本轮练习的流体物性。'},
  {key:'target',label:'Target y+',zh:'目标 y+',initial:1,min:.01,max:5000,advice:'结合拟采用的壁面处理与验证计划。'},
]
const fluidPresets:Array<{label:string;viscosity:number;speed:number}> = [
  {label:'Water 20°C (ν=1.0e-6)',viscosity:1e-6,speed:2},
  {label:'Air 25°C (ν=1.56e-5)',viscosity:1.56e-5,speed:12},
  {label:'R134a Vapor (ν=2.6e-7)',viscosity:2.6e-7,speed:4.5},
]
const worstZoneLabels = ['wall_manifold (T-branch fillet)', 'inlet_side (collar corner)', 'fluid_zone (junction core)', 'solid_housing (flange lip)', 'outlet (near-wall prism)']

function Shortcuts() {
  return <dl className="am-shortcuts">{[['Ctrl / ⌘ + K','全站搜索'],['Ctrl / ⌘ + S','保存教学项目'],['Ctrl / ⌘ + Z','撤销'],['Ctrl / ⌘ + Y','重做'],['F5','生成教学网格'],['Esc','关闭当前弹窗'],['← / → / ↑ / ↓','在当前页签组移动']].map(([key,action])=><div key={key}><dt><kbd>{key}</kbd></dt><dd>{action}</dd></div>)}</dl>
}
function ImportCase({restore,importJson}:{restore:()=>void;importJson:(text:string)=>void}) {
  const [source,setSource]=useState('')
  const [error,setError]=useState('')
  async function loadFile(file:File|undefined) {
    if (!file) return
    if (file.size>2_000_000) {setError('教学文件应小于 2 MB。');return}
    try {setSource(await file.text());setError('')} catch {setError('无法读取文件。')}
  }
  function submit(event:FormEvent) {
    event.preventDefault()
    try {importJson(source);setError('')} catch (issue) {setError(issue instanceof SyntaxError?'JSON 格式有误。':String((issue as Error).message))}
  }
  return <form className="am-import" onSubmit={submit}>
    <label>Teaching JSON file <input type="file" accept=".json,application/json" onChange={(event)=>void loadFile(event.target.files?.[0])}/></label>
    <label>Teaching JSON<textarea value={source} rows={6} onChange={(event)=>setSource(event.target.value)} maxLength={2_000_000}/></label>
    {error&&<p role="alert">{error}</p>}
    <div className="am-row"><button type="submit" className="am-primary" disabled={!source}>Restore JSON</button><button type="button" onClick={restore}>Restore Browser Save</button></div>
  </form>
}
function NamedSelectionEditor({addSelection}:{addSelection:(name:string,meta?:{entity:string;criterion:string;sendToSolver:boolean})=>void}) {
  const [name,setName]=useState('')
  const [scoping,setScoping]=useState<'Geometry Selection'|'Worksheet'>('Geometry Selection')
  const [entity,setEntity]=useState<'Face'|'Body'|'Edge'|'Vertex'>('Face')
  const [target,setTarget]=useState<string>(selectionNames[0])
  const [sendToSolver,setSendToSolver]=useState(true)
  return <form className="am-dialog-stack" onSubmit={(event)=>{
    event.preventDefault()
    if(name.trim()) addSelection(name.trim(),{entity,criterion:scoping==='Worksheet'?`Worksheet: ${entity} from ${target}`:`Geometry: ${target}`,sendToSolver})
  }}>
    <div className="am-fields">
      <label className="am-field"><span>Selection Name · 命名选择名称</span><input aria-label="Selection Name" placeholder="e.g. wall_hot_valve" value={name} maxLength={64} onChange={(event)=>setName(event.target.value)}/></label>
      <label className="am-field"><span>Scoping Method · 选择方式</span><select value={scoping} onChange={(event)=>setScoping(event.target.value as 'Geometry Selection'|'Worksheet')}>
        <option>Geometry Selection</option><option>Worksheet</option>
      </select></label>
      <label className="am-field"><span>Entity Type · 几何实体类型</span><select value={entity} onChange={(event)=>setEntity(event.target.value as 'Face'|'Body'|'Edge'|'Vertex')}>
        <option>Face</option><option>Body</option><option>Edge</option><option>Vertex</option>
      </select></label>
      <label className="am-field"><span>Reference Scope · 参考区域</span><select value={target} onChange={(event)=>setTarget(event.target.value)}>
        {selectionNames.map((item)=><option key={item}>{item}</option>)}
      </select></label>
      <label className="am-field"><span>Send to Solver · 传递至求解器</span><input type="checkbox" checked={sendToSolver} onChange={(event)=>setSendToSolver(event.target.checked)}/></label>
    </div>
    <div className="am-row"><button type="submit" className="am-primary" disabled={!name.trim()}>Create</button></div>
  </form>
}
function Automation({journal,recording,toggleRecord,runScript}:{journal:string[];recording:boolean;toggleRecord:()=>void;runScript:(script:string)=>void}) {
  const [script,setScript]=useState('size 4\nmetric Skewness\ngenerate')
  return <div className="am-dialog-stack">
    <div className="am-preset-bar">
      <span>快速模板：</span>
      <button type="button" onClick={()=>setScript('size 3.0\nmetric Orthogonal Quality\ngenerate')}>CFD 细化网格</button>
      <button type="button" onClick={()=>setScript('size 5.5\nmetric Skewness\ngenerate')}>快速粗网格预览</button>
    </div>
    <label>Teaching commands <textarea rows={5} value={script} onChange={(event)=>setScript(event.target.value)} maxLength={1000}/></label>
    <p>可用指令 <code>size 4</code>、<code>metric Skewness</code>、<code>generate</code>。</p>
    <div className="am-row"><button type="button" className="am-primary" onClick={()=>runScript(script)}>Run Teaching Script</button><button type="button" aria-pressed={recording} onClick={toggleRecord}>Record Journal</button></div>
    <pre aria-label="Teaching journal">{journal.join('\n') || 'Journal is empty'}</pre>
  </div>
}
function Readiness({props}:{props:Props}) {
  return <><p><strong>{props.metrics.estimate.readiness}</strong> · 教学判定</p>
    {(!props.generated||props.stale)&&<p role="status">请生成当前设置的网格，再检查区域映射。</p>}
    {!!props.metrics.estimate.warnings.length&&<ul>{props.metrics.estimate.warnings.map((warning)=><li key={warning}>{warning}</li>)}</ul>}
  </>
}

export function AnsysMeshingModalDialogs(props:Props) {
  const {current,open,close,language,model,preferences,updatePreference,updateSetting,metrics,worksheet,generated,stale,flow,setFlow,applyInflation}=props
  const ref=useRef<HTMLDivElement>(null)
  const [extraExt,setExtraExt]=useState({yplusHelper:true,autoMapper:false})
  useEffect(()=>{
    const previous=document.activeElement
    ref.current?.focus()
    return ()=>{if(previous instanceof HTMLElement&&previous.isConnected) requestAnimationFrame(()=>previous.focus())}
  },[])
  const {name,tab}=current
  const pages=dialogs[name] as Readonly<Record<string,string>>
  const result=metrics.estimate
  const verticalDialog = name==='File Backstage' || name==='Meshing Options'
  const reynolds = flow.speed * (flow.diameter / 1000) / flow.viscosity
  const orthoLimit = Number(preferences.orthoWarning ?? 0.15)
  const skewLimit = Number(preferences.skewWarning ?? 0.85)
  const arLimit = Number(preferences.aspectWarning ?? 100)
  let content
  if (name==='File Backstage') {
    if(tab==='New')content=<div className="am-dialog-stack">
      <div className="am-info-card"><strong>{meshingDocument}</strong><p>三通阀组双体案例（Fluid_Volume + Solid_Housing），含预置局部网格控制与命名选择。</p>
        <dl className="am-prop-table">
          <div><dt>Active Controls</dt><dd>{model.controls.filter((c)=>!c.suppressed).length} / {model.controls.length}</dd></div>
          <div><dt>Physics / Solver</dt><dd>{String(model.settings.physicsPreference)} / {String(model.settings.solverPreference)}</dd></div>
          <div><dt>Estimated Elements</dt><dd>{result.elements.toLocaleString('en-US')}</dd></div>
        </dl>
      </div>
      <div className="am-row"><button type="button" className="am-primary" onClick={props.reset}>Create Teaching Project</button></div>
    </div>
    if(tab==='Open'||tab==='Import Mesh / CAD')content=<div className="am-dialog-stack">{tab==='Import Mesh / CAD'&&<p>导入 SpaceClaim 教学 JSON 可接续几何，导入 Ansys Meshing 教学 JSON 可恢复控制和工作表。支持对照工业格式：<code>.scdoc / .stp / .msh / .mechdat</code>。</p>}<ImportCase key={tab} {...props}/></div>
    if(tab==='Save / Export')content=<div className="am-dialog-stack">
      <p>将当前网格参数、局部控制、命名选择与工作表保存到浏览器，或导出标准教学 JSON 与质量报告。</p>
      <div className="am-row"><button type="button" className="am-primary" onClick={props.save}>Save to Browser</button><button type="button" onClick={props.exportJson}>Download Teaching JSON</button><button type="button" onClick={()=>open('Export & Solver Transfer')}>Export & Solver Transfer</button></div>
    </div>
    if(tab==='Options')content=<div className="am-dialog-stack"><p>配置界面外观、视口图形、网格默认值、质量告警下限、显示单位、并行线程和导出格式。</p><div><button type="button" className="am-primary" onClick={()=>open('Meshing Options')}>Open Meshing Options</button></div></div>
    if(tab==='Shortcuts')content=<div className="am-dialog-stack"><Shortcuts/><div><button type="button" onClick={()=>open('Shortcuts')}>Open Shortcuts</button></div></div>
    if(tab==='About')content=<div className="am-dialog-stack"><p>{declaration}</p><dl className="am-prop-table"><div><dt>Workbench Version</dt><dd>Ansys Meshing 2024 R2 (Teaching)</dd></div><div><dt>Active Case</dt><dd>{meshingDocument}</dd></div><div><dt>Solver Target</dt><dd>Fluent Solution Workbench</dd></div></dl></div>
  } else if (name==='Meshing Options') {
    const schema=optionFields[tab as keyof typeof optionFields]
    content=tab==='Meshing - Defaults'?<Fields schema={globalFields.Defaults} language={language} values={model.settings} change={updateSetting}/>
      :tab==='Performance / Parallel'?<div className="am-dialog-stack">
          <Fields schema={globalFields.Advanced.filter((field)=>field.key==='workers')} language={language} values={model.settings} change={updateSetting}/>
          <Fields schema={schema??[]} language={language} values={preferences} change={updatePreference}/>
        </div>
        :<Fields schema={schema??[]} language={language} values={preferences} change={updatePreference}/>
  } else if (name==='Mesh Quality Diagnostics') {
    if(tab==='Summary & Targets')content=<div className="am-dialog-stack">
      <MeshReadout estimate={result} state={generated&&!stale?'Generated mesh':'Teaching preview'}/>
      <table className="am-export-table"><thead><tr><th>Quality Criterion</th><th>Current</th><th>Target</th><th>Status</th></tr></thead><tbody>
        <tr><td>Min Orthogonal Quality</td><td>{result.minOrthogonalQuality.toFixed(3)}</td><td>≥ {orthoLimit.toFixed(2)}</td><td className={result.minOrthogonalQuality>=orthoLimit?'am-pass':'am-warn'}>{result.minOrthogonalQuality>=orthoLimit?'Pass':'Check'}</td></tr>
        <tr><td>Max Skewness</td><td>{result.maxSkewness.toFixed(3)}</td><td>≤ {skewLimit.toFixed(2)}</td><td className={result.maxSkewness<=skewLimit?'am-pass':'am-warn'}>{result.maxSkewness<=skewLimit?'Pass':'Check'}</td></tr>
        <tr><td>Max Aspect Ratio</td><td>{result.maxAspectRatio.toFixed(2)}</td><td>≤ {arLimit}</td><td className={result.maxAspectRatio<=arLimit?'am-pass':'am-warn'}>{result.maxAspectRatio<=arLimit?'Pass':'Check'}</td></tr>
        <tr><td>Inflation Layers</td><td>{result.layerHeightsMm.length}</td><td>≥ 3</td><td className={result.layerHeightsMm.length>=3?'am-pass':'am-warn'}>{result.layerHeightsMm.length>=3?'Pass':'Missing'}</td></tr>
      </tbody></table>
      <Fields schema={globalFields.Quality} language={language} values={model.settings} change={updateSetting}/>
    </div>
    if(tab==='Histogram & Bins')content=<MetricsView {...metrics}/>
    if(tab==='Worst Elements')content=<div className="am-dialog-stack">
      <table className="am-export-table"><thead><tr><th>Rank</th><th>Element ID</th><th>Zone (Teaching)</th><th>{metrics.metric}</th></tr></thead><tbody>
        {result.metrics[metrics.metric].worst.map(({id,value},idx)=><tr key={id}><td>#{idx+1}</td><td>Element #{id}</td><td>{worstZoneLabels[idx%worstZoneLabels.length]}</td><td>{value.toFixed(4)}</td></tr>)}
      </tbody></table>
      <div className="am-row"><button type="button" className="am-primary" disabled={!result.elements} onClick={()=>{props.markWorst();close()}}>Highlight Worst Elements</button></div>
    </div>
    if(tab==='Solver Readiness')content=<div className="am-dialog-stack"><Readiness props={props}/><div><button type="button" className="am-primary" onClick={()=>open('Export & Solver Transfer')}>Review Solver Transfer</button></div></div>
  } else if(name==='Inflation & y+ Planner') {
    if(tab==='Flow & Wall Inputs')content=<div className="am-dialog-stack">
      <div className="am-preset-bar"><span>流体预设：</span>{fluidPresets.map((p)=><button key={p.label} type="button" onClick={()=>setFlow({...flow,viscosity:p.viscosity,speed:p.speed})}>{p.label}</button>)}</div>
      <div className="am-preset-bar"><span>壁面模型目标：</span>
        <button type="button" onClick={()=>setFlow({...flow,target:1})}>y+ = 1 (SST / k-ω)</button>
        <button type="button" onClick={()=>setFlow({...flow,target:30})}>y+ = 30 (Wall Function)</button>
      </div>
      <Fields schema={flowFields} language={language} values={{...flow}} change={(key,value)=>setFlow({...flow,[key]:value})}/>
      <dl className="am-prop-table">
        <div><dt>Reynolds Number (Re)</dt><dd>{Math.round(reynolds).toLocaleString('en-US')} ({reynolds<2300?'Laminar':'Turbulent'})</dd></div>
        <div><dt>Recommended First Layer</dt><dd>{result.targetFirstLayerHeightMm.toPrecision(4)} mm</dd></div>
        <div><dt>Current Estimated y+</dt><dd>{result.estimatedYPlus.toFixed(2)}</dd></div>
      </dl>
      <p>水力直径与流体物性的教学估算（TODO：工程验算请以实机求解后壁面剪切应力 y+ 云图为准）。</p>
    </div>
    if(tab==='Layer Stack Estimate')content=<div className="am-dialog-stack">
      <p>Estimated y+ <strong>{result.estimatedYPlus.toFixed(3)}</strong> · Total thickness <strong>{result.inflationTotalThicknessMm.toFixed(3)} mm</strong> · Layers <strong>{result.layerHeightsMm.length}</strong></p>
      <table className="am-export-table"><thead><tr><th>Layer</th><th>Height (mm)</th><th>Cumulative (mm)</th><th>Preview</th></tr></thead><tbody>
        {result.layerHeightsMm.map((height,index)=>{
          const cumulative = result.layerHeightsMm.slice(0,index+1).reduce((a,b)=>a+b,0)
          const pct = Math.min(100, Math.round(height / Math.max(0.001, result.layerHeightsMm.at(-1) ?? 1) * 100))
          return <tr key={index}><td>L{index+1}</td><td>{height.toFixed(4)} mm</td><td>{cumulative.toFixed(4)} mm</td><td><span className="am-layer-bar" style={{width:`${pct}%`}}/></td></tr>
        })}
      </tbody></table>
    </div>
    if(tab==='Apply to Inflation')content=<div className="am-dialog-stack">
      <dl className="am-prop-table">
        <div><dt>Target y+</dt><dd>{flow.target}</dd></div>
        <div><dt>Target first layer</dt><dd><strong>{result.targetFirstLayerHeightMm.toPrecision(4)} mm</strong></dd></div>
        <div><dt>Current first layer</dt><dd>{result.firstLayerHeightMm.toFixed(4)} mm</dd></div>
      </dl>
      <div className="am-row"><button type="button" className="am-primary" disabled={result.targetFirstLayerHeightMm<.00001||result.targetFirstLayerHeightMm>50} onClick={()=>{applyInflation(result.targetFirstLayerHeightMm);close()}}>Apply First Layer Height</button></div>
    </div>
  } else if(name==='Mesh Worksheet') {
    if(tab==='Generation Order'||tab==='Named Selection Rules')content=<Worksheet type={tab==='Generation Order'?'generation':'criteria'} {...worksheet}/>
    if(tab==='Batch Controls')content=<div className="am-dialog-stack"><p>{worksheet.rows.filter((row)=>row.type==='generation').length} generation rows · {worksheet.rows.filter((row)=>row.type==='criteria').length} criteria rows</p><div><button type="button" className="am-primary" disabled={worksheet.busy} onClick={()=>{worksheet.generate();close()}}>Run Worksheet Generation</button></div></div>
  } else if(name==='Export & Solver Transfer') {
    if(tab==='Fluent (.msh) Preview')content=<div className="am-dialog-stack">
      <Readiness props={props}/>
      <dl className="am-prop-table">
        <div><dt>Export Format</dt><dd>{String(model.settings.exportFormat ?? 'Fluent (.msh.h5)')}</dd></div>
        <div><dt>Scale to Meters</dt><dd>{preferences.scaleToMeters ? 'Yes (mm → m)' : 'No'}</dd></div>
        <div><dt>Parallel Workers</dt><dd>{String(model.settings.workers)} cores</dd></div>
        <div><dt>Cells / Min Ortho</dt><dd>{result.elements.toLocaleString('en-US')} / {result.minOrthogonalQuality.toFixed(3)}</dd></div>
      </dl>
      <table className="am-export-table"><thead><tr><th>Named selection</th><th>Fluent mapping</th></tr></thead><tbody>
        {teachingBoundaryMapping(model).map(({id,name:bcName,type})=><tr key={id}><td>{bcName}</td><td><code>{type}</code></td></tr>)}
      </tbody></table>
      <p>区域映射为教学预览，接下来可在 Fluent 教学台练习边界设置。</p>
      <div className="am-row"><button type="button" className="am-primary" disabled={!generated||stale||result.readiness!=='Ready for Fluent'} onClick={props.transfer}>Transfer Teaching Mesh</button><Link to="/fluent-guide">Open Fluent Solution</Link></div>
    </div>
    if(tab==='Teaching JSON')content=<div className="am-dialog-stack"><p>保存当前模型、命名选择、控制与生成工作表。</p><div><button type="button" className="am-primary" onClick={props.exportJson}>Download Teaching JSON</button></div></div>
    if(tab==='Quality CSV')content=<MetricsView {...metrics}/>
  } else if(name==='Shortcuts')content=<Shortcuts/>
  else if(name==='教学复刻声明')content=<p>{declaration}</p>
  else if(name==='Named Selection Editor')content=<NamedSelectionEditor addSelection={props.addSelection}/>
  else if(name==='View Presets')content=<div className="am-dialog-stack">
    <p>选择标准工程正交/轴测视角并立即更新视口相机。</p>
    <div className="am-view-grid">{['Iso','Front','Back','Top','Bottom','Right','Left'].map((view)=><button key={view} type="button" onClick={()=>{props.setView(view);close()}}>{view}</button>)}</div>
  </div>
  else if(name==='Automation Console')content=<Automation {...props}/>
  else if(name==='Extensions')content=<div className="am-dialog-stack">
    <table className="am-export-table"><thead><tr><th>Enable</th><th>ACT Extension</th><th>Version</th><th>Purpose</th></tr></thead><tbody>
      <tr><td><input aria-label="Valve manifold teaching extension" type="checkbox" checked={props.extensions} onChange={(event)=>props.setExtensions(event.target.checked)}/></td><td>Valve manifold teaching extension</td><td>24.2</td><td>加载示例尺寸与生成指令</td></tr>
      <tr><td><input aria-label="Boundary Layer y+ Helper" type="checkbox" checked={extraExt.yplusHelper} onChange={(event)=>setExtraExt((old)=>({...old,yplusHelper:event.target.checked}))}/></td><td>Boundary Layer y+ Helper</td><td>24.2</td><td>水力直径与首层厚度换算辅助</td></tr>
      <tr><td><input aria-label="Named Selection Auto-Mapper" type="checkbox" checked={extraExt.autoMapper} onChange={(event)=>setExtraExt((old)=>({...old,autoMapper:event.target.checked}))}/></td><td>Named Selection Auto-Mapper</td><td>24.2</td><td>按名称关键词映射 Fluent 边界</td></tr>
    </tbody></table>
    <div className="am-row"><button type="button" className="am-primary" disabled={!props.extensions} onClick={()=>open('Automation Console')}>Open Teaching Template</button></div>
  </div>
  else if(name==='Sizing Scope')content=<div className="am-dialog-stack">
    <p>按几何实体层级插入局部尺寸控制（插入后可在左侧 Details 面板微调尺寸、软/硬行为与曲率捕捉）。</p>
    <div className="am-scope-cards">{([
      ['Body Sizing','针对整个流体体或固体壳体指定体单元尺寸（默认 3.5 mm）。'],
      ['Face Sizing','针对入口、出口或管壁命名面细化表面三角形/四边形网格（默认 2.5 mm）。'],
      ['Edge Sizing','针对关键边界边线设置固定分段数与偏置比（Bias Factor）。'],
    ] as const).map(([kind,desc])=><div key={kind} className="am-scope-card">
      <strong>{kind}</strong><small>{desc}</small>
      <button type="button" className="am-primary" onClick={()=>{props.insert(kind);close()}}>{kind}</button>
    </div>)}</div>
  </div>
  return <div className="am-overlay" onMouseDown={(event)=>{if(event.target===event.currentTarget)close()}}>
    <div role="dialog" aria-modal="true" aria-label={name} className={'am-dialog'+(verticalDialog?' am-dialog-wide':'')} tabIndex={-1} ref={ref}
      onKeyDown={(event)=>{
        if(event.key==='Escape'){event.stopPropagation();close()}
        if(event.key!=='Tab')return
        const focusable=Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]')).filter((node)=>node.tabIndex>=0)
        const position=focusable.indexOf(document.activeElement as HTMLElement)
        if(position<0||event.shiftKey&&position===0||!event.shiftKey&&position===focusable.length-1) {
          event.preventDefault()
          focusable[event.shiftKey?focusable.length-1:0]?.focus()
        }
      }}>
      <header><h2>{name}</h2><button type="button" aria-label="Close dialog" onClick={close}>×</button></header>
      {Object.keys(pages).length ? <Tabs name={name+' tabs'} tabs={pages} active={tab} change={(value)=>open(name,value)} language={language} vertical={verticalDialog}>{content}</Tabs> : <div className="am-dialog-content">{content}</div>}
      {name==='Export & Solver Transfer'&&tab==='Fluent (.msh) Preview'&&bodyNames.some((id)=>model.properties[id]?.suppressed===true)&&<p className="am-dialog-content">预览包含至少一个已抑制的体，请检查导出范围。</p>}
    </div>
  </div>
}
