import { useState, type ReactNode } from 'react'
import { ThermalLibrary } from './ThermalLibrary'
import { useLabel } from './language'
import { PaneTabs, type PaneProps } from './PaneTabs'
import { blockFields, blocks, fields, topicById } from '../knowledge/matlabLesson'
import type { Draft, Parameter, Solver } from '../models/matlabLesson'
import type { DiagramState } from './diagramState'

export function Diagram({ browse, overlays, dimensions, continuous, pane, choose, block, onSelect, draft, change, solver, setSolver, model, setModel, names, signals, types, exportData, showScope }: PaneProps & {
  browse: (topic: string, pane: string) => void, overlays: ReactNode, dimensions: boolean, continuous: boolean, block: typeof blocks[number], onSelect: (id: string) => void, draft: Draft, change: (key: Parameter, value: string) => void,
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
      <div className="ml-canvas">
        <div className="ml-chain">
          {blocks.map((id,i) => <div className="ml-node" key={id}>
            <button className={'ml-block ml-' + id} aria-label={(model.present[i] ? '选择 ' : '添加 ') + label(topicById[id].name)}
              aria-pressed={block === id && model.present[i] && !settings} onClick={() => select(i)}>
              {!model.present[i] ? '＋' : [
                <svg width="36" height="32" key="step"><path d="M3 27h14V5h16" stroke="currentColor" strokeWidth="2" fill="none"/></svg>,
                <svg viewBox="0 0 72 60" key="gain"><path d="M1 1L71 30 1 59Z" fill="white" stroke="currentColor"/><text x="23" y="35" textAnchor="middle">{draft.K}</text></svg>,
                <span key="transfer">1<hr/>{draft.tau}s + 1</span>,
                <span className="ml-screen" key="scope"/>
              ][i]}
            </button>
            {names && <span>{label(topicById[id].name)}</span>}
            {i < 3 && <button className="ml-wire" aria-label={label(topicById[id].name) + ' 输出连线'} aria-pressed={model.connected[i]}
              disabled={!model.present[i] || !model.present[i+1]}
              onClick={() => setModel({ ...model, connected: model.connected.map((v,j) => i === j ? !v : v) })}>
              <small>{signals && ['P','K·P','ΔT'][i]}</small><i/><small>{overlaysLabel}</small>
            </button>}
          </div>)}
        </div>
      </div>
      <div key={pane.id} className="ml-properties">
        <h3>{settings ? label('Configuration Parameters') : label('Property Inspector') + ' · ' + label(topicById[block].name)}</h3>
        <PaneTabs pane={pane} choose={choose}/>
        {!settings && !model.present[blocks.indexOf(block)] && <p className="ml-notice">该模块尚未加入画布，以下为预设参数。</p>}
        {active === 'Signal Attributes' && <p>{['输出功率 (W)', '输入功率 (W) → 稳态温升 (K)', '输入目标温升 (K) → 实际温升 (K)', '输入温升 (K)'][blocks.indexOf(block)]} · double · 1×1</p>}
        {active !== 'Main' && pane.id !== 'solver' && <p>{pane.help}</p>}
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
              <input aria-label={label(fields[k][0])} value={draft[k]} onChange={e => change(k,e.target.value)}/></label>
              <small>{fields[k][2]}</small></div>)}
            {!settings && block === 'scope' && <button onClick={showScope}>{label('Open Scope')}</button>}
          </>}
      </div>
    </div>
  </>
}
