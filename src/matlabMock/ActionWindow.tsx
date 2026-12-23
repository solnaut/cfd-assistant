import type { StudioProps } from '../models/studio'
import { explorerMenus,groupsByMenu } from '../knowledge/studioMenus'
import type { DiagramState } from './diagramState'
import { BlockParameters } from './BlockParameters'
import { SignalWindow } from './SignalWindow'
import { StudioWindows } from './StudioWindows'
import { useState } from 'react'
import { blocks, fields, parameters, topicById } from '../knowledge/matlabLesson'
import { commands, type Command } from '../knowledge/r26Commands'
import type { Draft, Parameter,ResponseRun } from '../models/matlabLesson'
import { displayNumber } from '../calculators/matlabResponse'
import { useLabel } from './language'
import { ToolIcon } from './ToolIcon'

type Props=StudioProps & {
  config:(v:Record<string,string>)=>void,anchor:number,popupTop:number,stale:boolean,block:string,model:DiagramState,noticeText:string,
  action:Command, close:()=>void, act:(id:string)=>void, info:(text:string)=>void,
  draft:Draft, previous?:Draft, change:(k:Parameter,v:string)=>void,
  run?:ResponseRun, flags:Record<string,boolean>, toggle:(id:string)=>void,
  choose:(value:string)=>void, position:number, move:(i:number)=>void, time?:number
}
export function ActionWindow(props:Props){
  const {anchor,studio,patch,stale,action,close,act,info,draft,previous,change,run,flags,toggle,choose,position,move,time}=props
  const {name,zh,id,fields:options,target}=action
  const label=useLabel()
  const [query,setQuery]=useState('')
  const [selection,select]=useState('')
  const [tab,setTab]=useState(0)
  const [value,setValue]=useState('0')
  const [file,setFile]=useState('untitled.m')
  const [body,setBody]=useState('')
  const [notice,setNotice]=useState('')
  const [menu,setMenu]=useState(-1)
  const tree=target==='tree'
  const popup=['menu','choice','gallery'].includes(target)
  const tabs=tree?['主要','回调','信息','描述','外部数据']:target==='data'?['信号','参数','状态']:target==='print'?options:[]
  const index=Math.max(0,Math.min(position,(run?.t.length??1)-1))
  const controls=parameters.map(k=><label key={k} onFocus={()=>info(fields[k][2])}>{k} · {label(fields[k][0])} ({fields[k][1]})
    <input value={draft[k]} onChange={e=>change(k,e.target.value)}/></label>)
  const search=<input type="search" aria-label="筛选条目" placeholder={label('Search','搜索')} value={query} onChange={e=>setQuery(e.target.value)}/>
  function item(raw:string) {
    const key=raw.slice(1)
    const child=raw.startsWith('@')?(commands[key]??topicById[key]):undefined
    const title=child?label(child.name,child.zh):label(raw)
    const help=child?[child.help,child.tip].join(' '):title
    if(![raw,title,child?.name,child?.zh].join(' ').toLowerCase().includes(query.toLowerCase()))return null
    return <button key={raw} title={child?.zh} aria-pressed={flags[key]??(selection===raw)}
      onFocus={()=>info(help)} onMouseEnter={()=>info(help)}
      onClick={()=>{
        if(child) act(key)
        else if(target==='choice') choose(raw)
        else if(raw==='heating.m')act('script')
        else if(raw==='heating.slx')act('restore')
        else if(raw==='本次快照')choose(raw)
        else { select(raw);info(title);setNotice(raw) }
      }}>{child && <ToolIcon id={key}/>}{title}</button>
  }
  function download(){
    const a=document.createElement('a')
    a.download=file.replace(/[^\w.-]/g,'_').replace(/(\.m)?$/,'.m')
    a.href=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  const table=<table><thead><tr><th>Name</th><th>Source</th><th>Unit</th><th>DataType</th></tr></thead>
    <tbody>{studio.signals.map(({name:n},i)=><tr key={n}><td><button onClick={()=>act(blocks[i])}>{n}</button></td>
      <td>{topicById[blocks[i]].name}</td><td>{i?'K':'W'}</td><td>double</td></tr>)}</tbody></table>
  const hits=['heating',...blocks.filter((_,i)=>props.model.present[i]).map(b=>topicById[b].name)].filter(v=>v.toLowerCase().includes(query.toLowerCase()))
  const matches=blocks.find(b=>topicById[b].name===selection)
  function contents(){
    switch(target){
      case 'signal':return <SignalWindow {...{id,studio,patch,close,act,info,run,index,move,stale}}/>
      case 'blockDialog':return <BlockParameters key={props.block} {...props}/>
      case 'diagnostic':case 'analysis':case 'template':case 'properties':case 'hierarchy':case 'references':
      case 'mapping':case 'find':case 'editor':case 'app':case 'signalScope':
        return <StudioWindows {...props}/>
      case 'menu':case 'gallery':case 'choice':case 'files':
        return <>{['gallery','files'].includes(target)&&search}
          {groupsByMenu[id]?groupsByMenu[id].map(([name,zh,ids])=>{
            const matches=ids.split(' ').map(k=>item('@'+k)).filter(Boolean)
            return matches.length?<section key={name}><h4>{label(name,zh)}</h4>
              <div className="mx-options mx-gallery">{matches}</div></section>:null
          }):<div className={'mx-options mx-'+target}>{options.map(item)}{previous&&id==='loadModel'&&item('本次快照')}</div>}</>
      case 'data':return tab===1?controls:tab===2?<p>Transfer Fcn · {studio.signals[2].name} (K)</p>:table
      
      case 'tree':return <>{search}<div className="mx-tree">
        <div>{['Simulink Root','Base Workspace','heating.slx'].map(v=>
            <button key={v} aria-pressed={selection===v} onClick={()=>{select(v);setTab(0)}}>▾ {v}</button>)}</div>
        <div>{selection==='Base Workspace'?parameters.map(k=><p key={k}>{k} {draft[k]}</p>):hits.map(v=><button key={v} aria-pressed={selection===v} onClick={()=>{select(v);setTab(0)}}>{v}</button>)}</div>
        <div><strong>{selection||'heating'}</strong>
          {tab===0&&<><p>{matches?topicById[matches].group:'heating.slx'}</p>
            {matches&&<button onClick={()=>act(matches)}>{label('Properties','属性')}</button>}</>}
          {tab===1&&<><p>InitFcn / StartFcn / StopFcn</p><textarea aria-label="回调" value={body} onChange={e=>setBody(e.target.value)}/></>}
          {tab===2&&<p>Version 1.0 · {props.model.present.filter(Boolean).length} blocks</p>}
          {tab===3&&<input aria-label="描述" value={value} onChange={e=>setValue(e.target.value)}/>}
          {tab===4&&<p>Base Workspace · P, K, tau, t0</p>}</div></div></>
      case 'schedule':return <><p>heating · 0 – {draft.stop} s</p><progress max="1" value="1"/> Δt = {draft.dt} s</>
      case 'compare':return <table><thead><tr><th>参数</th><th>快照</th><th>当前</th></tr></thead><tbody>{parameters.map(k=><tr key={k}><td>{k}</td><td>{previous?.[k]??'—'}</td><td>{draft[k]}</td></tr>)}</tbody></table>
      case 'parameters':return controls
      case 'step':return !run?<button onClick={()=>act('simulate')}>{label('Run')}</button>:<>
        <p>t = {displayNumber(run.t[index])} s ΔT = {displayNumber(run.dT[index])} K</p>
        <input aria-label="仿真位置" type="range" min="0" max={run.t.length-1} value={index} onChange={e=>move(+e.target.value)}/>
        <button disabled={!index} onClick={()=>move(index-1)}>◀</button>
        <button disabled={index===run.t.length-1} onClick={()=>move(index+1)}>▶</button>
        <label>ΔT ≥ (K)<input type="number" value={value} onChange={e=>setValue(e.target.value)}/></label>
        <button onClick={()=>{const j=run.dT.findIndex(v=>v>=Number(value))
          if(j>=0)move(j)
          setNotice(j<0?'未触发':'t = '+run.t[j]+' s')}}>定位</button></>
      case 'logic':return <><p>P (W) {draft.P}</p><svg width="95%" height="100" viewBox="0 0 300 80"><path stroke="#1680bb" fill="none" d={'M0 65 H'+(300*Number(draft.t0)/Number(draft.stop)||0)+' V12 H300'}/></svg><p>t₀ = {draft.t0} s</p></>
      case 'scene':return <div className="mx-scene">No scenario data</div>
      case 'print':return <div className="mx-paper" style={{aspectRatio:tab?'3 / 4':'4 / 3'}}>heating<br/>Step → Gain → Transfer Fcn → Scope</div>
      case 'script':case 'draft':return <>{target==='script'&&<input aria-label="文件名" value={file} onChange={e=>setFile(e.target.value)}/>}
        <textarea aria-label="内容" value={body} onChange={e=>setBody(e.target.value)}/>
        {target==='script'&&<button onClick={download}>{label('Save')}</button>}</>
      case 'preferences':return ['grid','numbers'].map(k=><label key={k}>{topicById[k].zh}<input type="checkbox" checked={!!flags[k]} onChange={()=>toggle(k)}/></label>)
      case 'component':case 'variable':return <>
        <label>{label('Name')}<input value={query} placeholder={name} onChange={e=>setQuery(e.target.value)}/></label>
        {target==='variable'&&<label>{label('Value')}<input type="number" value={value} onChange={e=>setValue(e.target.value)}/></label>}
        <button onClick={()=>{if(target==='variable'&&(!/^[a-zA-Z]\w*$/.test(query)||!value||!Number.isFinite(+value)||['P','K','tau','t0','dt','stop','t','u','dT'].includes(query)))setNotice('请填写新的有效变量名和有限数值')
        else choose(target==='variable'?query+'='+value:query||name)}}>{label('OK','确定')}</button></>
      case 'style':return <>{(id==='font'?['Arial','Consolas','SimSun']:id==='size'?['11','13','15','17']:['#ffffff','#183651','#ddf3ff','#ffe9a8','#117b60','#ba3929']).map(v=><button key={v} onClick={()=>choose(v)} style={v.startsWith('#')?{background:v,color:'#777'}:{}}>{v}</button>)}</>
      case 'timer':return <p>heating.m {time?.toFixed(3)} ms</p>
      default:return null
    }
  }
  return <section style={popup?{top:'clamp(0px, '+props.popupTop+'px, 100% - 286px)',left:'clamp(0px, '+anchor+'px, 100% - var(--guide) - '+(target==='gallery'?680:290)+'px)'}:undefined}
    className={'mx-window mx-'+target+'-window'} role="dialog" aria-label={label(name,zh)} onKeyDown={e=>{if(e.key==='Escape')close()}}>
    <h3>{label(name,zh)}{target==='app'?' · 工作区预览':''}<button aria-label="关闭窗口" onClick={close}>×</button></h3>
    {tree&&<><div className="mx-menubar">{explorerMenus.map(([en,zh],i)=><button key={en}
      aria-expanded={menu===i} onClick={()=>{setMenu(menu===i?-1:i);setQuery('')}}>{label(en,zh)}</button>)}</div>
      {menu>=0&&<div className="mx-options mx-explorer-menu">{explorerMenus[menu][2].map(key=>item('@'+key))}</div>}</>}
    {!!tabs.length&&<div className="ml-tabs">{tabs.map((v,i)=><button key={v} aria-pressed={tab===i} onClick={()=>setTab(i)}>{v}</button>)}</div>}
    <div className="mx-body">{contents()}{notice&&<p>{notice}</p>}</div>
  </section>
}
