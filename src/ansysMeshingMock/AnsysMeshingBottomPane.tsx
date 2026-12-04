import { EngineeringChart } from '../components/EngineeringChart'
import { metricZh } from '../knowledge/ansysMeshingLesson'
import { bottomTabs } from '../knowledge/ansysMeshingReference/catalog'
import { bodyNames, metricNames, selectionNames, type Language, type MeshEstimate, type Metric, type SectionPlane, type WorksheetRow } from '../models/ansysMeshingLesson'
import { Tabs } from './AnsysMeshingControls'
import { label } from './meshingLanguage'

export type BottomTab = keyof typeof bottomTabs
export type Message = {level:'info'|'warning';text:string}
export interface WorksheetControls {
  rows:WorksheetRow[]
  setRows:(apply:(rows:WorksheetRow[])=>WorksheetRow[])=>void
  generate:()=>void
  busy:boolean
}
export interface MetricControls {
  metric:Metric
  setMetric:(value:Metric)=>void
  estimate:MeshEstimate
  language:Language
  exportCsv:()=>void
}

export function MeshReadout({estimate,state}:{estimate:MeshEstimate;state:string}) {
  const format = (value:number)=>value.toLocaleString('en-US')
  return <dl className="am-mesh-readout" aria-label={state}>
    <div><dt>Nodes</dt><dd data-stat="nodes">{format(estimate.nodes)}</dd></div>
    <div><dt>Elements</dt><dd data-stat="elements">{format(estimate.elements)}</dd></div>
    <div><dt>Min Orthogonal Quality</dt><dd data-stat="orthogonal">{estimate.minOrthogonalQuality.toFixed(3)}</dd></div>
    <div><dt>Max Skewness</dt><dd data-stat="skewness">{estimate.maxSkewness.toFixed(3)}</dd></div>
  </dl>
}

export function MetricsView({metric,setMetric,estimate,language,exportCsv}:MetricControls) {
  const stats=estimate.metrics[metric]
  return <div className="am-metrics">
    <div><label>Metric <select value={metric} onChange={(event)=>setMetric(event.target.value as Metric)}>
      {metricNames.map((name)=><option key={name} value={name}>{label(language,name,metricZh[name])}</option>)}
    </select></label><button type="button" onClick={exportCsv}>Export CSV</button></div>
    <EngineeringChart title="Mesh quality histogram" xLabel={metric} yLabel="Elements"
      series={[{name:'Teaching cells',color:'#278981',points:stats.bins.flatMap(({from,to,count})=>[{x:from,y:0},{x:from,y:count},{x:to,y:count},{x:to,y:0}])}]}/>
    <dl className="am-mesh-readout">{[['Min',stats.min],['Max',stats.max],['Avg',stats.average],['StdDev',stats.stdDev]].map(([name,value])=>
      <div key={name}><dt>{name}</dt><dd>{Number(value).toFixed(3)}</dd></div>)}</dl>
  </div>
}

export function Worksheet({rows,setRows,generate,busy,type}:{type:WorksheetRow['type']} & WorksheetControls) {
  const scoped=rows.filter((row)=>row.type===type)
  const options= type==='generation' ? bodyNames : selectionNames
  function change(id:string,patch:Partial<WorksheetRow>) { setRows((list)=>list.map((row)=>row.id===id?{...row,...patch}:row)) }
  function move(id:string,index:number) {
    const other=scoped[index]
    if (other) setRows((list)=>list.map((row)=>row.id===id?other:row.id===other.id?scoped.find((item)=>item.id===id)??row:row))
  }
  return <div className="am-worksheet">
    <div className="am-worksheet-rows">{scoped.map((row,index)=><div key={row.id} className="am-worksheet-row">
      <span>{index+1}</span>
      <select aria-label={'Worksheet target '+(index+1)} value={row.target} onChange={(event)=>change(row.id,{target:event.target.value})}>
        {(!options.some((option)=>option===row.target)?[row.target,...options]:options).map((item)=><option key={item}>{item}</option>)}
      </select>
      <input aria-label={'Worksheet rule '+(index+1)} value={row.rule} maxLength={300} onChange={(event)=>change(row.id,{rule:event.target.value})}/>
      <div><button type="button" aria-label={'Move row '+(index+1)+' up'} disabled={!index} onClick={()=>move(row.id,index-1)}>↑</button>
      <button type="button" aria-label={'Move row '+(index+1)+' down'} disabled={index===scoped.length-1} onClick={()=>move(row.id,index+1)}>↓</button>
      <button type="button" aria-label={'Remove row '+(index+1)} onClick={()=>setRows((list)=>list.filter((item)=>item.id!==row.id))}>×</button></div>
    </div>)}</div>
    <div className="am-row"><button type="button" disabled={rows.length>=200} onClick={()=>setRows((list)=>[...list,{id:crypto.randomUUID(),type,target:options[0],rule:type==='generation'?'Generate':'Name contains'}])}>Add Row</button>
      <button type="button" disabled={busy} onClick={generate}>Generate</button></div>
  </div>
}

interface BottomProps extends MetricControls,WorksheetControls {
  tab:BottomTab;setTab:(tab:BottomTab)=>void;messages:Message[];section:SectionPlane;setSection:(patch:Partial<SectionPlane>)=>void
  progress:number;stop:()=>void;logs:string[]; worksheetType:WorksheetRow['type'];setWorksheetType:(value:WorksheetRow['type'])=>void
}
export function AnsysMeshingBottomPane(props:BottomProps) {
  const {tab,setTab,language,messages,section,setSection,generate,busy,progress,stop,logs,worksheetType,setWorksheetType}=props
  return <section className="am-bottom" aria-label="Bottom dock">
    <Tabs name="Bottom pane tabs" tabs={bottomTabs} active={tab} change={setTab} language={language}>
      {tab==='Mesh Metrics'&&<MetricsView {...props}/>}
      {tab==='Messages'&&<ul className="am-messages" aria-label="Mesh messages">{messages.map(({level,text},index)=><li key={index}><span data-level={level}>{level==='warning'?'Warning':'Info'}</span> {text}</li>)}</ul>}
      {tab==='Worksheet'&&<><label>Worksheet type <select value={worksheetType} onChange={(event)=>setWorksheetType(event.target.value as WorksheetRow['type'])}><option value="generation">Mesh Generation Order</option><option value="criteria">Named Selection Criteria</option></select></label><Worksheet type={worksheetType} {...props}/></>}
      {tab==='Section Planes'&&<div className="am-section-fields">
        <label><input type="checkbox" checked={section.enabled} onChange={(event)=>setSection({enabled:event.target.checked})}/> Enable Section Plane</label>
        <label>Axis <select value={section.axis} onChange={(event)=>setSection({axis:event.target.value as SectionPlane['axis']})}><option>X</option><option>Y</option><option>Z</option></select></label>
        <label>Section Position <input type="range" value={section.position} min="0" max="100" onChange={(event)=>setSection({position:event.target.valueAsNumber})}/><output>{section.position}%</output></label>
        <label><input type="checkbox" checked={section.flip} onChange={(event)=>setSection({flip:event.target.checked})}/> Flip</label>
        <label><input type="checkbox" checked={section.showWholeElements} onChange={(event)=>setSection({showWholeElements:event.target.checked})}/> Show Whole Elements</label>
      </div>}
      {tab==='Progress & Log'&&<div className="am-progress">
        <div className="am-row"><progress aria-label="Mesh generation progress" max="100" value={progress}/><output>{progress}%</output>
          <button type="button" onClick={generate} disabled={busy}>Generate Mesh</button><button type="button" disabled={!busy} onClick={stop}>Stop</button>
        </div>
        <ol aria-label="Generation log">{logs.map((line,index)=><li key={index}>{line}</li>)}</ol>
      </div>}
    </Tabs>
  </section>
}
