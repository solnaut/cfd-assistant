import type { Studio } from '../models/studio'
import type { ResponseRun } from '../models/matlabLesson'
import { sample } from '../calculators/studio'
import { displayNumber } from '../calculators/matlabResponse'
import { ConfigFields } from './BlockParameters'
import { useState, type ReactNode } from 'react'
import { ThermalLibrary } from './ThermalLibrary'
import { useLabel } from './language'
import { PaneTabs, type PaneProps } from './PaneTabs'
import { blockFields, blocks, fields, topicById } from '../knowledge/matlabLesson'
import type { Draft, Parameter, Solver } from '../models/matlabLesson'
import type { DiagramState } from './diagramState'

export function Diagram({ apply,info,contextMenu,studio,run,position,stale,diagnostic,act,objects,flags,close,onSignal,removeObject,browse, overlays, dimensions, continuous, pane, choose, block, onSelect, draft, change, solver, setSolver, model, setModel, names, signals, types, exportData, showScope }: PaneProps & {
  apply:(close:boolean)=>void,info:(help:string)=>void,contextMenu:(key:string,i:number,x:number,y:number)=>void,objects:string[],flags:Record<string,boolean>,close:()=>void,onSignal:(i:number)=>void,studio:Studio,run?:ResponseRun,position:number,stale:boolean,diagnostic:string,act:(id:string)=>void,removeObject:(i:number)=>void,
  browse: (topic: string, pane: string, properties?:boolean) => void, overlays: ReactNode, dimensions: boolean, continuous: boolean, block: typeof blocks[number], onSelect: (id: string) => void, draft: Draft, change: (key: Parameter, value: string) => void,
  solver: Solver, setSolver: (s: Solver) => void, model: DiagramState, setModel: (m: DiagramState) => void,
  names: boolean, signals: boolean, types: boolean, exportData: () => void, showScope: () => void
}) {
  const label = useLabel()
  const [filter, setFilter] = useState('')
  const overlaysLabel = [types && 'double', dimensions && '1', continuous && 'Cont'].filter(Boolean).join(' ')
  const settings = pane.parent === 'settings'
  const active = pane.group
  const keys = settings ? pane.id === 'solver' ? blockFields.settings : pane.id === 'stepSize' ? ['dt'] as const : [] : blockFields[block]
  const select = (i: number) => {
    setModel({ ...model, present: model.present.map((v,j) => v || i === j) })
    onSelect(blocks[i])
  }
  const traced=(i:number)=>studio.trace==='source'?i<=studio.selected&&model.connected.slice(i,studio.selected+1).every(Boolean):
    studio.trace==='destination'&&i>=studio.selected&&model.connected.slice(studio.selected,i+1).every(Boolean)
  return <>
    <section className="ml-library">
      <h3>{label('Library Browser')}</h3>
      <input type="search" placeholder={label('Search blocks')} aria-label="搜索模块" value={filter} onChange={e => setFilter(e.target.value)}/>
      {blocks.map((id,i) => {
        const t = topicById[id]
        return [t.group,t.name,t.zh].join(' ').toLowerCase().includes(filter.trim().toLowerCase()) &&
          <details key={id} open><summary>Simulink / {label(t.group)}</summary>
            <button title={t.zh} onClick={() => select(i)} aria-pressed={block === id && model.present[i] && !settings}>{model.present[i] ? '▣' : '＋'} {label(t.name)}</button>
          </details>
      })}
      <ThermalLibrary filter={filter} browse={browse}/>
    </section>
    <div className="ml-model">
      {overlays}
      <div className="mx-model-head">▧ heating
        {studio.trace&&<button onClick={()=>act('clearTrace')}>× {label('Remove Trace','删除跟踪')}</button>}
        {studio.values&&run&&<span> t = {displayNumber(run.t[Math.min(position,run.t.length-1)])} s {stale?' · 上次结果':''}</span>}</div>
      <div className="ml-canvas" onContextMenu={e=>{
        e.preventDefault()
        const rect=e.currentTarget.closest('.ml-desk')!.getBoundingClientRect()
        const target=(e.target as Element).closest('button')
        const node=target?.closest('.ml-node')
        const i=node?Array.from(e.currentTarget.querySelectorAll('.ml-node')).indexOf(node):-1
        const wire=target?.matches('.ml-wire,.mx-select-signal')
        const key=i<0||!model.present[i]?'canvasContext':wire&&model.connected[i]?'signalContext':'blockContext'
        contextMenu(key,i,e.clientX-rect.left,e.clientY-rect.top)
      }}>
        <div className="mx-components">{objects.map((v,i)=><button key={i} onDoubleClick={()=>removeObject(i)} title="双击移除">{v}</button>)}</div>
        <div className="ml-chain">
          {blocks.map((id,i) => {
            const format=model.styles?.[id]??{}
            const wire=model.styles?.['wire'+i]??{}
            return <div className="ml-node" key={id} data-comment={model.comments?.[i]} data-traced={!!traced(i)}>
            <button className={'ml-block ml-' + id} style={{backgroundColor:format.background,color:format.foreground,boxShadow:format.shadow?'3px 3px 0 #777':undefined}} aria-label={(model.present[i] ? '选择 ' : '添加 ') + label(topicById[id].name)}
              aria-pressed={block === id && model.present[i] && !settings} onClick={() => select(i)}
              onDoubleClick={()=>id==='scope'?showScope():contextMenu('blockDialog',i,0,0)}>
              {!model.present[i] ? '＋' : [
                <svg width="36" height="32" key="step"><path d="M3 27h14V5h16" stroke="currentColor" strokeWidth="2" fill="none"/></svg>,
                <svg viewBox="0 0 72 60" key="gain"><path d="M1 1L71 30 1 59Z" fill={format.background||"white"} stroke="currentColor"/><text x="23" y="35" textAnchor="middle">{draft.K}</text></svg>,
                <span key="transfer">1<hr/>{draft.tau}s + 1</span>,
                <span className="ml-screen" key="scope"/>
              ][i]}
            </button>
            {names && <span style={{color:format.foreground,fontFamily:format.font,fontSize:format.size?Number(format.size):undefined,fontWeight:format.bold?'bold':undefined,fontStyle:format.italic?'italic':undefined,textShadow:format.shadow?'1px 2px 3px #666':undefined}}>{label(topicById[id].name)}</span>}
            {i < 3 && <button className="mx-select-signal" disabled={!model.connected[i]} aria-label={'查看信号 '+studio.signals[i].name} aria-pressed={studio.selected===i} onClick={()=>onSignal(i)}>▸</button>}
            {i < 3 && <button className="ml-wire" style={{color:wire.foreground,backgroundColor:wire.background,textShadow:wire.shadow?'1px 2px 3px #777':undefined}} aria-label={label(topicById[id].name) + ' 输出连线'} aria-pressed={model.connected[i]}
              disabled={!model.present[i] || !model.present[i+1]}
              onClick={() => setModel({ ...model, connected: model.connected.map((v,j) => i === j ? !v : v) })}>
              <small>{flags.badges!==false&&<>{studio.signals[i].log?'◉ ':''}{studio.signals[i].test?'◆ ':''}{studio.breaks.some(b=>b.signal===i&&b.enabled)&&<em>● </em>}</>}
                {signals&&studio.signals[i].name}</small><i/><small>{overlaysLabel}
                {flags.editWarnings&&!model.connected[i]&&<em> ⚠</em>}
                {studio.values&&run&&model.connected[i]&&<output>{displayNumber(sample(run,i,Math.min(position,run.t.length-1)))} {i?'K':'W'}</output>}</small>
            </button>}
          </div>})}
        </div>
      </div>
      {flags.dockDiagnostics&&<div className="mx-dock"><button onClick={()=>act('dockDiagnostics')} aria-label="关闭诊断">×</button>{label('Diagnostic Viewer','诊断查看器')} · heating<p>{diagnostic}</p></div>}
      <div key={pane.id} className={settings?'ml-properties mx-window mx-config':'ml-properties'} role={settings?'dialog':undefined} aria-label={settings?label('Configuration Parameters'):undefined}>
        <h3>{settings ? label('Configuration Parameters') : label('Property Inspector') + ' · ' + label(topicById[block].name)}{settings&&<button onClick={close} aria-label="关闭配置参数">×</button>}</h3>
        <PaneTabs pane={pane} choose={choose}/>
        {!settings && !model.present[blocks.indexOf(block)] && <p className="ml-notice">该模块尚未加入画布，以下为预设参数。</p>}
        {active === 'Signal Attributes' && <p>{['输出功率 (W)', '输入功率 (W) → 稳态温升 (K)', '输入目标温升 (K) → 实际温升 (K)', '输入温升 (K)'][blocks.indexOf(block)]} · double · 1×1</p>}
        {active !== 'Main' && pane.id !== 'solver' && <p>{label(pane.name,pane.zh)}</p>}
        <ConfigFields info={info} id={pane.id} values={model.config??{}} set={config=>setModel({...model,config})}/>
        {active === 'Diagnostics' && <button onClick={() => onSelect('diagnose')}>检查端口与参数</button>}
        {pane.id === 'logging' && <button onClick={exportData}>导出上次仿真数据 CSV</button>}
        {(active === 'Main' || keys.length > 0 && settings) &&
          <>
            {settings && <label>{label('Solver')}<select value={solver} onChange={e => setSolver(e.target.value as Solver)}>
              <option value="exact">解析对照</option><option value="ode1">{label('Fixed-step','固定步长')} · ode1 (Euler)</option>
            </select></label>}
            {!settings && block === 'step' && <p>{label('Initial value','初始值')} = 0 W</p>}
            {!settings && block === 'transfer' && <p>{label('Numerator','分子')} = [1] {label('Denominator','分母')} = [{draft.tau} 1]</p>}
            {keys.map(k => <div key={k}><label>{label(fields[k][0])} ({fields[k][1]})
              <input onFocus={()=>info(fields[k][2])} aria-label={label(fields[k][0])} value={draft[k]} onChange={e => change(k,e.target.value)}/></label>
</div>)}
            {!settings && block === 'scope' && <button onClick={showScope}>{label('Open Scope')}</button>}
          </>}
        {settings&&<footer>
          <button onClick={()=>apply(true)}>{label('OK','确定')}</button>
          <button onClick={close}>{label('Cancel','取消')}</button>
          <button onClick={()=>info(pane.help+' '+pane.tip)}>{label('Help','帮助')}</button>
          <button onClick={()=>apply(false)}>{label('Apply','应用')}</button>
        </footer>}
      </div>
    </div>
  </>
}
