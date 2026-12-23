import { useState } from 'react'
import { parseParameters } from '../calculators/matlabResponse'
import { blockFields,fields,topicById } from '../knowledge/matlabLesson'
import { resolvePane } from '../knowledge/matlabPanes'
import { configurationFields,fieldHelp } from '../knowledge/modelSettings'
import type { Draft,Parameter } from '../models/matlabLesson'
import { PaneTabs } from './PaneTabs'
import { useLabel } from './language'
import type { DiagramState } from './diagramState'

type Values=Record<string,string>
export function ConfigFields({info,id,values,set}:{info:(text:string)=>void,id:string,values:Values,set:(v:Values)=>void}){
  const l=useLabel()
  if(!configurationFields[id])return null
  return <div className="mx-options-form">
    {configurationFields[id].map(([name,zh,initial,options])=>{
      const key=id+'.'+name
      const value=values[key]??initial
      const update=(v:string)=>set({...values,[key]:v})
      return <label key={name} onFocus={()=>info(fieldHelp[name])}>{l(name,zh)}
        {options?<select value={value} onChange={e=>update(e.target.value)}>
          {options.split('|').map(v=><option key={v}>{v}</option>)}</select>:
          <input value={value} onChange={e=>update(e.target.value)}/>}
      </label>
    })}
    <small>界面练习 · 不参与本地求解</small>
  </div>
}

type Props={
  block:string,draft:Draft,change:(k:Parameter,v:string)=>void,info:(v:string)=>void,close:()=>void,act:(key:string)=>void,
  model:DiagramState,config:(v:Values)=>void
}
export function BlockParameters({block,draft,change,info,close,act,model,config}:Props){
  const l=useLabel()
  const [values,setValues]=useState(draft)
  const [settings,setSettings]=useState(model.config??{})
  const [page,setPage]=useState('')
  const [error,setError]=useState('')
  const pane=resolvePane(block,page)
  function apply(){
    try{parseParameters(values,'exact')}catch(e){setError((e as Error).message);return false}
    for(const k of blockFields[block])change(k,values[k])
    config(settings)
    setError('')
    return true
  }
  return <>
    <strong>heating / {topicById[block].name}</strong>
    <PaneTabs pane={pane} choose={id=>{
      const p=resolvePane(block,id)
      setPage(id)
      info(p.help+' '+p.tip)
    }}/>
    {pane.group==='Main'&&<>
      {block==='step'&&<label>{l('Initial value','初始值')}<input value="0" readOnly/></label>}
      {block==='transfer'&&<><label>{l('Numerator','分子')}<input readOnly value="[1]"/></label>
        <label>{l('Denominator','分母')}<input readOnly value={'['+values.tau+' 1]'}/></label></>}
      {block==='scope'&&<button onClick={()=>act('scopeView')}>{l('Open Scope')}</button>}
      {blockFields[block].map(k=><label key={k}>{l(fields[k][0])} ({fields[k][1]})
        <input value={values[k]} onFocus={()=>info(fields[k][2])} onChange={e=>setValues({...values,[k]:e.target.value})}/></label>)}
    </>}
    {block==='scope'&&pane.group!=='Main'&&<p>1 × double · K</p>}
    <ConfigFields info={info} id={pane.id} values={settings} set={setSettings}/>
    {error&&<p role="alert">{error}</p>}
    <footer>
      <button onClick={()=>{if(apply())close()}}>{l('OK','确定')}</button>
      <button onClick={close}>{l('Cancel','取消')}</button>
      <button onClick={()=>info(pane.help+' '+pane.tip)}>{l('Help','帮助')}</button>
      <button onClick={apply}>{l('Apply','应用')}</button>
    </footer>
  </>
}
