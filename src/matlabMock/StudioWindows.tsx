import { useState } from 'react'
import { analysisWindows,applicationFields,fieldOptions,outputFields } from '../knowledge/studioMenus'
import { blocks,topicById } from '../knowledge/matlabLesson'
import { displayNumber,parseParameters } from '../calculators/matlabResponse'
import { sample } from '../calculators/studio'
import type { Draft,Parameter,ResponseRun } from '../models/matlabLesson'
import type { Studio } from '../models/studio'
import type { Command } from '../knowledge/r26Commands'
import type { DiagramState } from './diagramState'
import { useLabel } from './language'

type Props={
  action:Command,studio:Studio,run?:ResponseRun,model:DiagramState,block:string,noticeText:string,
  draft:Draft,change:(k:Parameter,v:string)=>void,close:()=>void,act:(k:string)=>void,info:(text:string)=>void
}
export function StudioWindows({action,studio,model,block,noticeText,run,draft,change,act,close,info}:Props){
  const l=useLabel()
  const [page,setPage]=useState(0)
  const [query,search]=useState('')
  const [values,edit]=useState<Record<string,string>>({})
  const [error,report]=useState('')
  const [created,create]=useState(false)
  const [row,select]=useState(studio.selected)
  const {target,id}=action
  const pages=(items:string[],tips:string[]=[])=> <div className="ml-tabs">{items.map((text,i)=>
    <button key={text} aria-pressed={i===page} onClick={()=>{setPage(i);info(tips[i]??text)}}>{text}</button>)}</div>
  const controls=(key:string,start='',choices?:string[])=>{
    const value=values[key]??choices?.[0]??start
    const set=(s:string)=>edit(old=>({...old,[key]:s}))
    return <label key={key}>{key}{choices?<select value={value} onChange={e=>set(e.target.value)}>
      {choices.map(c=><option key={c}>{c}</option>)}</select>:<input value={value} onChange={e=>set(e.target.value)}/>}</label>
  }
  const names=blocks.map(k=>topicById[k].name)
  const filter=<input type="search" value={query} placeholder={l('Search','搜索')} aria-label="筛选" onChange={e=>search(e.target.value)}/>
  const path='heating/'+topicById[block].name
  if(target==='diagnostic'){
    const entries=model.present.flatMap((exists,i)=>exists?[]:[names[i]])
    const links=model.connected.flatMap((connected,i)=>connected?[]:[names[i]+' → '+names[i+1]])
    return <>{pages([l('All','全部'),l('Errors','错误'),l('Warnings','警告'),l('Info','信息')])}
      {filter}<table><thead><tr><th>{l('Source','来源')}</th><th>{l('Message','消息')}</th></tr></thead>
        <tbody>{[noticeText,...entries,...links].filter(v=>v.includes(query)&&(!page||page===(v.startsWith('模型检查通过')?3:1))).map((v,i)=>
          <tr key={i}><td>heating</td><td>{v}</td></tr>)}</tbody></table>
        <footer><button onClick={()=>act('settings')}>{l('Model Settings','模型设置')}</button>
          <button onClick={close}>{l('Close','关闭')}</button></footer></>
  }
  if(target==='analysis'){
    const entries=analysisWindows[id]??analysisWindows.performanceAdvisor
    return <>{pages(entries.map(v=>l(v[0],v[1])),entries.map(v=>v[3]))}
      <fieldset><legend>{entries[page][2]}</legend>
        <strong>heating.slx</strong>
        {['profile','solverProfile'].includes(id)?page===0?
          run?<table><tbody>{[['Start time',0],['Stop time',run.params.stop],['Δt',run.params.dt],['Samples',run.t.length],['Solver',run.solver]].map(([k,v])=><tr key={k}><th>{k}</th><td>{v}</td></tr>)}</tbody></table>:
          <button onClick={()=>act('simulate')}>{l('Run')}</button>:id==='profile'?<ol>{names.map(n=><li key={n}>{n}</li>)}</ol>:<p>无内部事件记录</p>:
        id==='callbacks'?<ul>{(page?['OpenFcn','CloseFcn','DeleteFcn']:['InitFcn','StartFcn','StopFcn']).map(n=><li key={n}>{n} —</li>)}</ul>:
        id==='quantization'?page?<p>double</p>:<p>P = {draft.P} K = {draft.K} τ = {draft.tau}</p>:
        id==='diagnosticsManager'?<p>0 {l('items','条记录')}</p>:
        page?<p>{noticeText}</p>:<>
          <ul>{names.map((name,i)=><li key={name}>{model.present[i]?'✓':'×'} {name} {i<3&&(model.connected[i]?' → '+names[i+1]:' ⚠')}</li>)}</ul>
          <button onClick={()=>{setPage(1);info(entries[1][3])}}>{l('Run Checks','运行检查')}</button></>}
      </fieldset></>
  }
  if(target==='find'){
    const hits=blocks.filter((k,i)=>model.present[i]&&[names[i],topicById[k].zh,topicById[k].group].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
    return <>{filter}<p>heating {hits.length}</p><table><thead><tr><th>{l('Name')}</th><th>{l('Type','类型')}</th></tr></thead>
      <tbody>{hits.map(k=><tr key={k}><td><button onClick={()=>act(k)}>heating/{topicById[k].name}</button></td><td>{topicById[k].group}</td></tr>)}</tbody></table></>
  }
  if(target==='properties')return <>
    {pages([l('Main','主要'),l('Callbacks','回调'),l('Info','信息'),l('Description','描述'),l('External Data','外部数据')])}
    {page===0?<fieldset><legend>heating.slx</legend>{controls('Model version','1.0')}{controls('Creator')}</fieldset>:
      page===1?<>{controls('Callback','',['PreLoadFcn','PostLoadFcn','InitFcn','StartFcn','StopFcn','CloseFcn'])}
        <textarea aria-label="回调内容" value={values[values.Callback??'PreLoadFcn']??''} onChange={e=>edit({...values,[values.Callback??'PreLoadFcn']:e.target.value})}/></>:
      page===2?<p>heating.slx · {model.present.filter(Boolean).length} blocks · {model.connected.filter(Boolean).length} lines</p>:
      page===3?controls(l('Description','描述')):<button onClick={()=>act('dataEditor')}>{l('Model Data Editor','模型数据编辑器')}</button>}
    <footer><small>仅在本次窗口中预览</small><button onClick={close}>{l('Close','关闭')}</button></footer>
  </>
  if(target==='references'||target==='hierarchy')return <>{filter}
    <fieldset><legend>{target==='references'?'heating.slx':path}</legend>
      <p>▾ heating</p><p>{target==='references'?l('No referenced models','无引用模型'):l('No available subsystem','没有可移动到的子系统层级')}</p>
      <button onClick={()=>act(target==='references'?'modelref':'subsystem')}>{target==='references'?l('Model Reference','引用模型'):l('Insert Subsystem','插入子系统')}</button>
    </fieldset></>
  if(target==='editor'||target==='mapping'){
    const next={...draft,P:values.P??draft.P,t0:values.t0??draft.t0}
    if(target==='mapping')return <>{pages([l('Input Data','输入数据'),l('Root Inports','根级输入端口'),l('Mapping','映射')])}
      {page===0?<button onClick={()=>act('signalEditor')}>Step → {l('Signal Editor','信号编辑器')}</button>:
        <p>heating · 0 Inport · {l('No root inports','当前模型没有根级输入端口')}</p>}</>
    return <>{pages([l('Scenarios','场景'),l('Signal','信号'),l('Plot','绘图')])}
      {page===0?<button onClick={()=>setPage(1)}>▾ heating / Step / P</button>:page===1?<fieldset><legend>Step</legend>
        {controls('t0',draft.t0)}{controls('P',draft.P)}</fieldset>:<table><thead><tr><th>t (s)</th><th>P (W)</th></tr></thead>
        <tbody><tr><td>0 ≤ t &lt; {next.t0}</td><td>0</td></tr><tr><td>{next.t0} ≤ t ≤ {next.stop}</td><td>{next.P}</td></tr></tbody></table>}
      {error&&<p role="alert">{error}</p>}
      <footer><button onClick={()=>{
        try{parseParameters(next,'exact');change('P',next.P);change('t0',next.t0);close()}
        catch(e){report((e as Error).message)}
      }}>{l('Apply','应用')}</button><button onClick={close}>{l('Cancel','取消')}</button></footer></>
  }
  if(target==='template'){
    const title=action.name.replace('…','')
    return <>{!created?<><fieldset><legend>{l('New')} · {l(action.name,action.zh)}</legend>
      {controls(l('Name'),'untitled')}
      <button aria-pressed onClick={()=>create(true)}>▧ {title}</button></fieldset>
      <footer><button onClick={()=>create(true)}>{l('Create','创建')}</button><button onClick={close}>{l('Cancel','取消')}</button></footer></>:
      <><div className="mx-menubar">{values[l('Name')]??'untitled'} · {title} · 预览</div>
        <div className="mx-preview">{id==='chartTemplate'?'● → ◯':id==='libTemplate'?'Library':id==='project'?'Files / Shortcuts':id==='modelTemplate'?'': 'In1 → Out1'}</div>
        {id==='modelTemplate'&&<button onClick={()=>act('new')}>{l('Blank Model','空白模型')}</button>}</>}</>
  }
  if(target==='signalScope'){
    const points=run?.t.map((_,i)=>sample(run,row,i))??[]
    const scale=Math.max(...points,1e-12)
    return <>{pagesForSignal()}
      {run?<><svg className="mx-scope" viewBox="0 0 540 210" role="img" aria-label={studio.signals[row].name}>
        <path d="M56 10V183H530 M56 97H530 M292 10V183" fill="none" stroke="#606972"/>
        <polyline stroke="#ffd34f" fill="none" strokeWidth="1.6" points={points.map((v,i)=>(56+474*i/(points.length-1))+','+(183-v/scale*168)).join(' ')}/>
        <text x="4" y="17">{displayNumber(scale)}</text><text x="15" y="100">{row?'K':'W'}</text><text x="45" y="200">0</text><text x="445" y="200">{run.params.stop} s</text></svg></>:
        <button onClick={()=>act('simulate')}>{l('Run')}</button>}</>
  }
  function pagesForSignal(){
    return <div className="ml-tabs">{studio.signals.map((s,i)=><button key={i} aria-pressed={i===row} onClick={()=>select(i)}>{s.name}</button>)}</div>
  }
  if(target==='app'){
    const keys=applicationFields[id]
    const key=keys[page]
    return <>{pages(action.fields,keys)}
      <div className="mx-app-panel"><div><strong>▾ heating</strong>
        {keys.map((k,i)=><button key={k} aria-label={'定位 '+k} onClick={()=>{setPage(i);info(k)}} aria-pressed={page===i}>{k}</button>)}</div>
        <fieldset><legend>{action.fields[page]}</legend>
          {outputFields.has(key)?<><p>{key} · 未运行外部分析</p>
            {keys.slice(0,2).map(k=><p key={k}>{k} {values[k]||fieldOptions[k]?.[0]||'—'}</p>)}</>:controls(key,'',fieldOptions[key])}
          {page<2&&<button onClick={()=>setPage(page+1)}>{action.fields[page+1]} →</button>}
        </fieldset></div></>
  }
  return null
}
