import { useState } from 'react'
import { libraryEntries } from '../knowledge/thermalLibrary'
import { thermalPorts } from '../knowledge/thermalPorts'
import { useLabel } from './language'

export function BlockGuide({ selected,field }: { selected:string,field?: string }) {
  const { page,path,url } = libraryEntries.find(e => e.page.id === selected)!
  const row = thermalPorts[page.name]?.find(([key]) => key === field)
  return <article>
    <small>Simulink / Library Browser</small>
    <h2>{page.name}<span>{page.zh}</span></h2>
    <div className="mt-location">{path.split(' / ').join(' → ')} → {page.name}</div>
    {row && <div className="ml-note"><b>{row[0]} · {row[1]}</b><p>{row[2]}</p></div>}
    <h4>这个模块做什么</h4><p>{page.help}</p>
    <h4>怎么接线和设置</h4><p>{page.setup}</p>
    <div className="ml-hint">{page.tip}</div>
    <a href={url} target="_blank" rel="noreferrer">MathWorks 模块文档 ↗</a>
  </article>
}

export type ModuleSelection = { selected:string,field?:string }
export type Values = Record<string,string>
export function BlockWindow({ selected,focus,close,values,apply }: {
  selected:string, focus:(name:string)=>void, close:()=>void, values:Values, apply:(v:Values)=>void
}) {
  const label = useLabel()
  const { page,path } = libraryEntries.find(e => e.page.id === selected)!
  const rows = thermalPorts[page.name] ?? []
  const [draft,setDraft] = useState(values)
  const [view,setView] = useState('Parameters')
  const ports = rows.filter(([k])=>/^(?:[A-Z]\d?|PS|Port_1|\+)(?: \/ |$)/.test(k))
  const fields = rows.filter(r=>!ports.includes(r))
  const groups = [fields.length && 'Parameters',ports.length && 'Ports','Description'].filter(Boolean) as string[]
  const tab = groups.includes(view) ? view : groups[0]
  return <section className="mx-window mx-block" role="dialog" aria-label={page.name} onKeyDown={e=>{if(e.key==='Escape')close()}}>
    <h3>{label('Block Parameters','模块参数')} · {page.name}<button aria-label="关闭模块窗口" onClick={close}>×</button></h3>
    <div className="ml-tabs">{groups.map(g=><button key={g} onClick={()=>{setView(g);focus('')}} aria-pressed={tab===g}>
      {label(g, g==='Parameters'?'参数':g==='Ports'?'端口':'说明')}</button>)}</div>
    <div className="mx-body">
      {tab==='Description' ? <><b>{page.name}</b><p>{path}</p><p>{page.zh}</p></> :
        (tab==='Parameters'?fields:ports).map(([key,value])=>
          <label key={key} onClick={()=>focus(key)}>{label(key)}{tab==='Ports' ?
            <button onFocus={()=>focus(key)}>{value}</button> :
            <input aria-label={key} onFocus={()=>focus(key)} value={draft[key]??value}
              onChange={e=>setDraft({...draft,[key]:e.target.value})}/>}</label>)}
    </div>
    <footer><small>{page.parent==='heatNetwork'?'文档字段与端口':'教学示例值'} · 独立练习</small>
      <button onClick={()=>{apply(draft);close()}}>{label('OK','确定')}</button>
      <button onClick={close}>{label('Cancel','取消')}</button>
      {!!fields.length && <button onClick={()=>apply(draft)}>{label('Apply','应用')}</button>}
    </footer>
  </section>
}
