import { useState } from 'react'
import { fundamentals } from '../knowledge/thermalBasics'
import { thermalPanes } from '../knowledge/thermalManagement'
import type { LabId } from '../models/thermalManagement'

export function KnowledgePanel({ current, go }: {
  current: LabId, go: (topic: string, pane: string) => void
}) {
  const [selected,setSelected] = useState(current)
  const item = fundamentals[selected]
  const page = thermalPanes.find(p => p.name === item.topic)!
  const ids = Object.keys(fundamentals) as LabId[]
  const index = ids.indexOf(selected)
  return <article className="mt-knowledge">
    <small>热管理基础 · {index+1} / {ids.length}</small>
    <select aria-label="选择知识点" value={selected} onChange={e => setSelected(e.target.value as LabId)}>
      {ids.map((id,i) => <option key={id} value={id}>{i+1}. {fundamentals[id].title}</option>)}
    </select>
    <h2>{item.title}</h2>
    <p>{item.meaning}</p>
    <div className="ml-note"><b>算一算</b><p>{item.example}</p></div>
    <h4>动手验证</h4><p>{item.tryIt}</p>
    <button className="mt-start" onClick={() => go(page.parent,page.id)}>打开练习 · {page.zh} ›</button>
    <div className="mt-next">
      <button disabled={!index} onClick={() => setSelected(ids[index-1])}>‹ 上一讲</button>
      <button disabled={index === ids.length-1} onClick={() => setSelected(ids[index+1])}>下一讲 ›</button>
    </div>
  </article>
}
