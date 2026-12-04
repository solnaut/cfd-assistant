import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import type { Field, Language, Value, Values } from '../models/ansysMeshingLesson'

import { label } from './meshingLanguage'

export function Tabs<T extends string>({name,tabs,active,change,language,children,vertical=false}:{name:string;tabs:Readonly<Record<T,string>>;active:T;change:(tab:T)=>void;language:Language;children:ReactNode;vertical?:boolean}) {
  const id = useId()
  const keys = Object.keys(tabs) as T[]
  const selected = keys.indexOf(active)
  const list = useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const bar=list.current
    const button=bar?.querySelector('[aria-selected=true]')
    if(!bar||!button)return
    const outer=bar.getBoundingClientRect(), inner=button.getBoundingClientRect()
    if(!vertical) {
      if(inner.right>outer.right)bar.scrollLeft+=inner.right-outer.right
      else if(inner.left<outer.left)bar.scrollLeft+=inner.left-outer.left
    }
  },[active,vertical])
  function move(event:KeyboardEvent<HTMLButtonElement>) {
    const forward = event.key==='ArrowRight' || (vertical && event.key==='ArrowDown')
    const backward = event.key==='ArrowLeft' || (vertical && event.key==='ArrowUp')
    const next = forward ? (selected+1)%keys.length : backward ? (selected+keys.length-1)%keys.length : event.key==='Home' ? 0 : event.key==='End' ? keys.length-1 : -1
    if (next<0) return
    event.preventDefault()
    change(keys[next])
    document.getElementById(id+'-'+next)?.focus()
  }
  const inner = <>
    <div className="am-tabs" ref={list} role="tablist" aria-label={name} aria-orientation={vertical?'vertical':'horizontal'}>
      {keys.map((key,index)=><button type="button" key={key} role="tab" id={id+'-'+index} aria-label={key} aria-selected={key===active}
        aria-controls={id+'-panel'} tabIndex={key===active?0:-1} onKeyDown={move} onClick={()=>change(key)}>{label(language,key,tabs[key])}</button>)}
    </div>
    <div className="am-tab-panel" role="tabpanel" id={id+'-panel'} aria-labelledby={id+'-'+selected} tabIndex={0}>{children}</div>
  </>
  return vertical ? <div className="am-tabs-vertical">{inner}</div> : inner
}

function NumberField({field,value,change}:{field:Field;value:number;change:(value:number)=>void}) {
  const [draft,setDraft] = useState<string>()
  return <input aria-label={field.label} type="number" value={draft??value} min={field.min} max={field.max} step={field.integer?1:'any'}
    onBlur={()=>setDraft(undefined)} onChange={(event)=>{
      setDraft(event.target.value)
      const next = event.target.valueAsNumber
      if (Number.isFinite(next) && next>=(field.min??-Infinity) && next<=(field.max??Infinity) && (!field.integer || Number.isInteger(next))) change(next)
    }} />
}

export function Fields({schema,values,language,change}:{schema:readonly Field[];values:Values;language:Language;change:(key:string,value:Value)=>void}) {
  return <div className="am-fields">{schema.map((field)=>{
    const value = values[field.key]??field.initial
    return <label key={field.key} className="am-field" title={field.advice}><span>{label(language,field.label,field.zh)}</span>
      {field.choices ? <select aria-label={field.label} value={String(value)} onChange={(event)=>change(field.key,event.target.value)}>{field.choices.map((option)=><option key={option}>{option}</option>)}</select>
        : typeof value==='boolean' ? <input aria-label={field.label} type="checkbox" checked={value} onChange={(event)=>change(field.key,event.target.checked)}/>
          : typeof value==='number' ? <NumberField field={field} value={value} change={(next)=>change(field.key,next)}/>
            : <input aria-label={field.label} value={value} maxLength={300} onChange={(event)=>change(field.key,event.target.value)}/>}
    </label>
  })}</div>
}
