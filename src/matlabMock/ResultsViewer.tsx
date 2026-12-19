import { useLabel } from './language'
import { useState } from 'react'
import { compareSamples, displayNumber as fmt, queryResponse } from '../calculators/matlabResponse'
import type { ResponseRun } from '../models/matlabLesson'
import { PaneTabs, type PaneProps } from './PaneTabs'
import { ResponsePlot } from './ResponsePlot'

function CursorReadings({ run, indices, setIndices }: {
  run: ResponseRun, indices: number[], setIndices: (value: number[]) => void
}) {
  const [a,b] = indices
  return <div className="ml-readings">
    {indices.map((index,i) => <label key={i}>{i ? 'B' : 'A'}
      <input type="range" min={0} max={run.t.length-1} aria-label={i ? '游标 B' : '游标 A'}
        value={index} onChange={e => setIndices(indices.map((v,j) => i === j ? Number(e.target.value) : v))}/>
      {fmt(run.t[index])} s · {fmt(run.dT[index])} K</label>)}
    <strong>B − A = {fmt(run.t[b]-run.t[a])} s · {fmt(run.dT[b]-run.dT[a])} K</strong>
  </div>
}

export function ResultsViewer({ pane, choose, runs, scope, locate, csv, stale }: PaneProps & {
  runs: ResponseRun[], scope?: ResponseRun, locate: (key: string) => void,
  csv: (run: ResponseRun) => void, stale: boolean
}) {
  const label = useLabel()
  const [grid,setGrid] = useState(true)
  const [legend,setLegend] = useState(true)
  const [tolerance,setTolerance] = useState('0.1')
  const [index,setIndex] = useState(0)
  const inspector = pane.parent === 'inspector'
  const compare = inspector && pane.id !== 'inspect'
  const run = inspector ? runs[compare ? 0 : index] ?? runs[0] : scope
  const [cursorPositions, setCursorPositions] = useState([0,1])
  const indices = cursorPositions.map(v => Math.round(v * ((run?.t.length ?? 1) - 1)))
  const previous = compare ? runs[1] : undefined
  const diff = previous && run ? compareSamples(run,previous) : null
  const tol = Number(tolerance)
  return <section className="ml-viewer">
    <div className="ml-tabs"><button onClick={() => locate('library')}>‹ heating</button>
      <button aria-pressed={!inspector} onClick={() => locate('scopeView')}>{label('Scope')} · ΔT</button>
      <button aria-pressed={inspector} onClick={() => locate('inspector')}>{label('Data Inspector')}</button>
      <button disabled={!run} onClick={() => run && csv(run)}>CSV ↓</button></div>
    <PaneTabs pane={pane} choose={choose}/>
    {run ? <>
      {!inspector && stale && <p className="ml-notice">输入或连线已更改，图中仍为上次运行结果。</p>}
      <div className="ml-result-options">
        {pane.id === 'display' && <>
          <label><input type="checkbox" checked={grid} onChange={() => setGrid(!grid)}/>{label('Grid')}</label>
          <label><input type="checkbox" checked={legend} onChange={() => setLegend(!legend)}/>{label('Legend')}</label></>}
        {pane.id === 'timing' && <p>0 – {run.params.stop} s · dt = {run.params.dt} s · {run.t.length} 点</p>}
        {pane.id === 'cursors' && <CursorReadings run={run} indices={indices}
          setIndices={values => setCursorPositions(values.map(v => v / (run.t.length - 1)))}/>}
        {pane.id === 'statsScope' && <p>最小 {queryResponse('min(dT)',run)} K · 最大 {queryResponse('max(dT)',run)} K ·
          峰峰值 {fmt(Math.max(...run.dT)-Math.min(...run.dT))} K · 均值 {queryResponse('mean(dT)',run)} K</p>}
        {pane.id === 'inspect' && runs.map((r,i) => <button key={i} aria-pressed={r === run} onClick={() => setIndex(i)}>
          {i ? '上次' : '本次'} · {r.app} / {r.solver}</button>)}
        {compare && (!previous ? <p>再运行一次即可叠加比较。</p> : !diff ? <p>采样网格不同，仅叠图，不逐点作差。</p> :
          <><p>最大绝对差 {fmt(diff.max)} K · t = {fmt(diff.time)} s · 本次减上次 {fmt(diff.delta)} K</p>
            {pane.id === 'tolerance' && <label>绝对容差 (K) <input type="number" min={0} step="any" value={tolerance}
              onChange={e => setTolerance(e.target.value)}/>
              {!tolerance || !Number.isFinite(tol) || tol < 0 ? '请输入非负数' : diff.max <= tol ? '在容差内' : '超出容差'}</label>}</>)}
      </div>
      <ResponsePlot run={run} cursors={pane.id === 'cursors' ? indices : undefined} previous={previous} dark grid={inspector || grid} legend={inspector || legend}
        kind="plot" label={pane.id === 'inspect' && index === 1 ? '上次' : '本次'}/>
    </> : <p className="ml-empty">尚无结果，请先点击 {label('Run')}。</p>}
  </section>
}
