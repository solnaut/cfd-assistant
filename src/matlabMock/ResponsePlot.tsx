import { useState } from 'react'
import { displayNumber as fmt } from '../calculators/matlabResponse'
import type { ResponseRun } from '../models/matlabLesson'

export function ResponsePlot({ run, previous, grid, kind, dark, cursors, legend = true, label = '本次' }: {
  run: ResponseRun, previous?: ResponseRun, grid: boolean, kind: string, dark: boolean, cursors?: number[], legend?: boolean, label?: string
}) {
  const [fraction, setFraction] = useState(1)
  const index = Math.round(fraction * (run.t.length - 1))
  const runs = previous ? [run, previous] : [run]
  const xmax = Math.max(...runs.map(r => r.params.stop))
  const ymax = Math.max(...runs.map(r => r.params.P * r.params.K)) || 1
  const x = (v: number) => 84 + 550 * v / xmax
  const y = (v: number) => 254 - 228 * v / ymax
  const colors = dark ? ['#ffdc43', '#75dcff'] : ['#0072bd', '#d95319']
  return <div className={'ml-plot' + (dark ? ' ml-dark' : '')}>
    {legend && runs.map((r, i) => <div key={i} className="ml-legend">
      <b style={{ color: colors[i] }}>{i ? '┄ 上次' : '━ ' + label} · {r.app} / {r.solver}</b>
      {Object.entries(r.params).map(([k,v]) => ' ' + k + '=' + v).join('')}
    </div>)}
    <svg viewBox="0 0 680 302" role="img" aria-label="温升随时间变化">
      {[0, .25, .5, .75, 1].map(v => <g key={v} fill="currentColor" fontSize="14">
        {grid && <path d={`M84 ${y(v*ymax)}h550 M${x(v*xmax)} 26v228`} stroke="currentColor" opacity=".2"/>}
        <text x="76" y={y(v*ymax)+5} textAnchor="end">{fmt(v*ymax)}</text>
        <text x={x(v*xmax)} y="274" textAnchor="middle">{fmt(v*xmax)}</text>
      </g>)}
      <path d="M84 26V254H634" fill="none" stroke="currentColor"/>
      <g fill="currentColor" fontSize="15"><text x="75" y="18">ΔT (K)</text><text x="338" y="297">Time (s)</text></g>
      {runs.map((r,i) => <path key={i} fill="none" stroke={colors[i]} strokeWidth="2.5" strokeDasharray={i ? '7 5' : undefined}
        d={r.t.map((t,j) => {
          const a = x(t), b = y(r.dT[j])
          if (kind === 'scatter') return `M${a-1} ${b}h2`
          if (kind === 'stairs' && j) return `H${a}V${b}`
          return `${j ? 'L' : 'M'}${a} ${b}`
        }).join(' ')}/>)}
      {cursors ? cursors.map((j,i) => <g key={i} fill={colors[i]}>
        <path d={`M${x(run.t[j])} 26v228`} stroke={colors[i]} strokeDasharray="4 4"/>
        <text x={x(run.t[j])} y={i ? 56 : 38} textAnchor="middle">{i ? 'B' : 'A'}</text>
        <circle cx={x(run.t[j])} cy={y(run.dT[j])} r="5"/>
      </g>) : <>
      <path d={`M${x(run.t[index])} 26v228`} stroke="currentColor" strokeDasharray="4 4"/>
      <circle cx={x(run.t[index])} cy={y(run.dT[index])} r="5" fill={colors[0]}/>
    </>}
    </svg>
    {!cursors && <>
    <input type="range" aria-label="读数游标" min="0" max={run.t.length-1} value={index}
      onChange={e => setFraction(Number(e.target.value) / (run.t.length-1))}/>
    <strong>t = {fmt(run.t[index])} s ΔT = {fmt(run.dT[index])} K</strong>
    </>}
    <span> 稳态 {fmt(run.params.K * run.params.P)} K</span>
  </div>
}
