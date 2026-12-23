import { installed } from '../knowledge/installedThermal'
import { PhysicalGuide, PhysicalDialog } from './PhysicalDialog'
import { intro } from '../knowledge/thermalExplanations'
import {ControllerDialog} from './ControllerDialog'
import { libraryEntries } from '../knowledge/thermalLibrary'
import {propertyHelp} from '../knowledge/blockProperties'
import {controlHelp,controlLabels} from '../knowledge/controlDialogs'


export function BlockGuide({ selected,field }: { selected:string,field?: string }) {
  const block=installed.get(selected)
  const entry=libraryEntries.find(e=>e.page.id===selected)
  if(!entry&&block){
    const [purpose,setup]=intro(block)
    return <article>
      <small>Simscape / R2026a</small><h2>{block.name}<span>{block.zh}</span></h2>
      <div className="mt-location">{block.path.split(' / ').join(' → ')}</div>
      <PhysicalGuide block={block} field={field}/>
      <h4>这个模块做什么</h4><p>{purpose}</p><h4>怎么接线和设置</h4><p>{setup}</p>
      <small>本机模块字段 · 网页独立练习。部分字段仅在特定模式下使用。</small>
    </article>
  }
  if(!entry)return null
  const {page,path,url}=entry
  return <article>
    <small>Simulink / Library Browser</small>
    <h2>{page.name}<span>{page.zh}</span></h2>
    <div className="mt-location">{path.split(' / ').join(' → ')} → {page.name}</div>
    {block&&<PhysicalGuide block={block} field={field}/>}
    {!block&&field&&<div className="ml-note"><b>{controlLabels[field]?.[1]??field.replace('#prop:','')}</b><p>{field.startsWith('#prop:')?propertyHelp[field.slice(6)]??propertyHelp.Callbacks:controlHelp(field)}</p></div>}
    <h4>这个模块做什么</h4><p>{page.help}</p>
    <h4>怎么接线和设置</h4><p>{page.setup}</p>
    <div className="ml-hint">{page.tip}</div>
    <a href={url} target="_blank" rel="noreferrer">MathWorks 模块文档 ↗</a>
  </article>
}

export type ModuleSelection = { selected:string,field?:string,properties?:boolean }
export type Values = Record<string,string>
export function BlockWindow({ selected,focus,close,values,apply }: {
  selected:string, focus:(name:string)=>void, close:()=>void, values:Values, apply:(v:Values)=>void
}) {
  const block=installed.get(selected)
  if(block)return <PhysicalDialog {...{block,focus,close,values,apply}}/>
  const entry=libraryEntries.find(e=>e.page.id===selected)
  if(!entry)return null
  return <ControllerDialog name={entry.page.name} {...{focus,close,values,apply}}/>
}
