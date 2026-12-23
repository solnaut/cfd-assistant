import {useRef,useState} from 'react'
import {blockCallbacks,propertyTabs,propertyTokens} from '../knowledge/blockProperties'
import {installed,browserEntries} from '../knowledge/installedThermal'
import controlProperties from '../knowledge/simscape26/controlProperties.json'
import type {Settings} from '../models/installedThermal'
import {useLabel} from './language'

type Props={
  selected:string,values:Settings,apply:(v:Settings)=>void,close:()=>void,
  focus:(key:string)=>void,parameters:()=>void
}
export function BlockProperties({selected,values,apply,close,focus,parameters}:Props){
  const label=useLabel()
  const [tab,select]=useState(0)
  const [draft,update]=useState(values)
  const [sheet]=useState(()=>{
    const block=installed.get(selected)
    if(block)return {name:block.name,tokens:propertyTokens(block),callbacks:blockCallbacks(block)}
    const name=browserEntries.find(item=>item.page.id===selected)!.page.name as keyof typeof controlProperties
    return {name,...controlProperties[name]}
  })
  const {name,tokens,callbacks}=sheet
  const [token,pick]=useState(tokens[0])
  const [event,choose]=useState(callbacks[0])
  const note=useRef<HTMLTextAreaElement>(null)
  const change=(key:string,v:string)=>update(old=>({...old,[key]:v}))
  function insert(){
    const el=note.current!
    const pos=el.selectionStart
    change('AttributesFormatString',el.value.slice(0,pos)+token+el.value.slice(el.selectionEnd))
    requestAnimationFrame(()=>{el.focus();el.setSelectionRange(pos+token.length,pos+token.length)})
  }
  const title=label('Block Properties','模块属性')
  return <section className="mx-window mx-physical mx-props" role="dialog" aria-label={title+' · '+name}
    onKeyDown={e=>{if(e.key==='Escape')close()}}>
    <h3>{title} · {name}<button aria-label="关闭模块窗口" onClick={close}>×</button></h3>
    <div className="ml-tabs" role="tablist">{propertyTabs.map(([en,zh],i)=>
      <button key={en} role="tab" aria-selected={tab===i} aria-pressed={tab===i} onClick={()=>{select(i);focus('#prop:'+en)}}>{label(en,zh)}</button>)}</div>
    <div className="mx-physical-scroll" role="tabpanel">
      <div className="mx-open-block">{label('Open block','打开模块')} <button onClick={parameters}>{name}</button></div>
      {tab===0?<div className="mx-general">
        <label>{label('Description','描述')}<textarea rows={5} value={draft.Description??''} onChange={e=>change('Description',e.target.value)}/></label>
        <label>{label('Priority','优先级')}<input disabled={(draft.ExecutionOrder??'normal')!=='normal'} value={draft.Priority??''} onChange={e=>change('Priority',e.target.value)}/></label>
        <label>{label('Tag','标记')}<input value={draft.Tag??''} onChange={e=>change('Tag',e.target.value)}/></label>
        <label>{label('Execution order','执行顺序')}<select value={draft.ExecutionOrder??'normal'} onChange={e=>change('ExecutionOrder',e.target.value)}>
          <option value="normal">{label('Based on priority','基于优先级')}</option>
          <option value="first">{label('First','首先')}</option><option value="last">{label('Last','最后')}</option>
        </select></label>
      </div>:tab===1?<div className="mx-property-columns">
        <label>{label('Block property tokens','模块属性标记')}
          <select size={10} value={token} onChange={e=>pick(e.target.value)} onDoubleClick={insert}>
            {tokens.map(t=><option key={t}>{t}</option>)}
          </select></label>
        <button onClick={insert} aria-label={label('Insert token','插入标记')}>{'>>'}</button>
        <label>{label('Enter text and tokens for annotation','输入用于注解的文本和标记')}
          <textarea ref={note} rows={10} value={draft.AttributesFormatString??''} onChange={e=>change('AttributesFormatString',e.target.value)}/></label>
      </div>:<div className="mx-property-columns mx-events">
        <label>{label('Callback functions list','回调函数列表')}
          <select size={11} value={event} onChange={e=>{choose(e.target.value);focus('#prop:'+e.target.value)}}>
            {callbacks.map(k=><option key={k} value={k}>{draft[k]?'● ':''}{k}</option>)}
          </select></label>
        <label>{label('Callback function contents','回调函数的内容')} "{event}"
          <textarea spellCheck={false} rows={11} value={draft[event]??''} onChange={e=>change(event,e.target.value)}/></label>
      </div>}
    </div>
    <footer><button onClick={()=>{apply(draft);close()}}>{label('OK','确定')}</button><button onClick={close}>{label('Cancel','取消')}</button>
      <button onClick={()=>focus('#prop:'+propertyTabs[tab][0])}>{label('Help','帮助')}</button>
      <button disabled={draft===values} onClick={()=>apply(draft)}>{label('Apply','应用')}</button></footer>
  </section>
}
