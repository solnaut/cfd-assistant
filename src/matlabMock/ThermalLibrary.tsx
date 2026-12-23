import { useContext, useState } from 'react'
import { browserEntries,installed,translations } from '../knowledge/installedThermal'
import { ChineseInterface, useLabel } from './language'

type Entry = typeof browserEntries[number]
type Browse = (topic: string, pane: string, properties?:boolean) => void

function Branch({ entries, depth, browse, searching }: {
  entries: Entry[], depth: number, browse: Browse, searching: boolean
}) {
  const label = useLabel()
  const [context, show] = useState<{id:string,x:number,y:number}>()
  const chinese = useContext(ChineseInterface)
  const folders = new Map<string,Entry[]>()
  const leaves = []
  for (const item of entries) {
    const name = item.path.split(' / ')[depth]
    if (name) {
      if (!folders.has(name)) folders.set(name,[])
      folders.get(name)!.push(item)
    } else leaves.push(item.page)
  }
  return <>
    {Array.from(folders,([name,items]) =>
      <details key={name} open={searching}>
        <summary title={name}>{label(name,translations[name])}</summary>
        <Branch entries={items} depth={depth+1} browse={browse} searching={searching}/>
      </details>)}
    {leaves.map(p => <button key={p.id} title={p.name + ' · ' + p.zh} onContextMenu={e=>{
      e.preventDefault()
      show({id:p.id,x:Math.min(e.clientX,innerWidth-200),y:Math.min(e.clientY,innerHeight-95)})
    }} onClick={() => browse(p.parent,p.id)}>
      {label(p.name,p.zh)}<small>{chinese ? p.name : p.zh}</small>
    </button>)}
    {context&&<div className="mx-block-context" role="menu" style={{left:context.x,top:context.y}}
      onKeyDown={e=>{if(e.key==='Escape')show(undefined)}}
      onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))show(undefined)}}>
      <button role="menuitem" autoFocus onClick={()=>{browse('',context.id);show(undefined)}}>{label('Block Parameters','模块参数')}</button>
      <button role="menuitem" onClick={()=>{browse('',context.id,true);show(undefined)}}>{label('Properties','属性')}</button>
    </div>}
  </>
}

export function ThermalLibrary({ filter,browse }: { filter:string, browse:Browse }) {
  const label = useLabel()
  const term = filter.trim().toLowerCase()
  const entries = browserEntries.filter(({ path,page }) => !term||
    [path,...path.split(' / ').map(s => label(s,translations[s])),page.name,page.zh,
      installed.get(page.id)?.zh,'help' in page?page.help:''].join(' ').toLowerCase().includes(term))
  return <div className="ml-browse">
    <small>{label('Library Browser')} · {entries.length} / {browserEntries.length}</small>
    <Branch key={term} entries={entries} depth={0} browse={browse} searching={!!term}/>
  </div>
}
