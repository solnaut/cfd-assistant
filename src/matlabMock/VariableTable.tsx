import { useState } from 'react'
import { displayNumber as fmt, queryResponse, vector } from '../calculators/matlabResponse'
import type { ResponseRun } from '../models/matlabLesson'

export function VariableTable({ run, stats }: { run?: ResponseRun, stats: boolean }) {
  const [start, setStart] = useState(0)
  if (!run) return <p className="ml-empty">请先运行脚本，生成向量。</p>
  const offset = start < run.t.length ? start : 0
  const names = ['t','u','dT']
  const columns = names.map(name => vector(run,name))
  return <div className="ml-variables">
    {!stats && <div>
      <button disabled={!offset} onClick={() => setStart(offset-50)}>‹ 上一页</button>
      {offset+1} – {Math.min(offset+50,run.t.length)} / {run.t.length}
      <button disabled={offset+50 >= run.t.length} onClick={() => setStart(offset+50)}>下一页 ›</button>
      <button onClick={() => setStart(Math.floor((run.t.length-1)/50)*50)}>末页</button>
    </div>}
    <table>
      <thead><tr><th>{stats ? '函数' : '下标'}</th><th>t (s)</th><th>u (s)</th><th>dT (K)</th></tr></thead>
      <tbody>{stats ? ['length','min','max','mean'].map(fn => <tr key={fn}><th>{fn}</th>
        {names.map(name => <td key={name}>{queryResponse(fn + '(' + name + ')',run)}</td>)}</tr>) :
        run.t.slice(offset,offset+50).map((_,i) => <tr key={i}><th>{offset+i+1}</th>
          {columns.map((col,j) => <td key={j}>{fmt(col[offset+i])}</td>)}</tr>)}</tbody>
    </table>
  </div>
}
