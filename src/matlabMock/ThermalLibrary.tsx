import { useContext } from 'react'
import { libraryEntries } from '../knowledge/thermalLibrary'
import { ChineseInterface, useLabel } from './language'

type Entry = typeof libraryEntries[number]
type Browse = (topic: string, pane: string) => void

function Branch({ entries, depth, browse, searching }: {
  entries: Entry[], depth: number, browse: Browse, searching: boolean
}) {
  const label = useLabel()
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
        <summary title={name}>{label(name)}</summary>
        <Branch entries={items} depth={depth+1} browse={browse} searching={searching}/>
      </details>)}
    {leaves.map(p => <button key={p.id} title={p.name + ' · ' + p.zh} onClick={() => browse(p.parent,p.id)}>
      {label(p.name,p.zh)}<small>{chinese ? p.name : p.zh}</small>
    </button>)}
  </>
}

export function ThermalLibrary({ filter,browse }: { filter:string, browse:Browse }) {
  const label = useLabel()
  const term = filter.trim().toLowerCase()
  const entries = libraryEntries.filter(({ path,page }) =>
    [path,...path.split(' / ').map(s => label(s)),page.name,page.zh,page.help].join(' ').toLowerCase().includes(term))
  return <div className="ml-browse">
    <small>以下模块可查原库位置和用法，点选进入讲解。</small>
    <Branch key={term} entries={entries} depth={0} browse={browse} searching={!!term}/>
  </div>
}
