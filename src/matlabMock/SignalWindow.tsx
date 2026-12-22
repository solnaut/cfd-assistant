import { useState } from 'react'
import { comparisons,firstMatch,loggedSamples,sample } from '../calculators/studio'
import { displayNumber } from '../calculators/matlabResponse'
import { blocks,topicById } from '../knowledge/matlabLesson'
import { signalDescriptions,signalTips } from '../knowledge/studioMenus'
import type { Condition, StudioProps } from '../models/studio'
import type { ResponseRun } from '../models/matlabLesson'
import { useLabel } from './language'

type Props = StudioProps & {
  id:string, close:()=>void, act:(k:string)=>void, info:(s:string)=>void,
  run?:ResponseRun, index:number, move:(i:number)=>void, stale:boolean
}
export function SignalWindow({id,studio,patch,close,act,info,run,index,move,stale}:Props){
  const l=useLabel()
  const {signals,selected,breaks}=studio
  const [row,setRow]=useState(selected)
  const [edit,setEdit]=useState(signals[selected])
  const [op,setOp]=useState<Condition>('>=')
  const [raw,setRaw]=useState(id==='pauseTime'?studio.pause:'20')
  const [tab,setTab]=useState(0)
  const [error,setError]=useState('')
  const [page,setPage]=useState(0)
  const unit=(i:number)=>i?'K':'W'
  const names=blocks.map(k=>topicById[k].name)
  const select=<label>{l('Signal','信号')}<select aria-label={l('Signal','信号')} value={row}
    onChange={e=>{const i=+e.target.value;setRow(i);setPage(0);info(signalDescriptions[i])}}>
    {signals.map((s,i)=><option key={i} value={i}>{s.name} ({unit(i)}) · {names[i]}</option>)}</select></label>
  const tabs=(labels:string[],help:string[])=><div className="ml-tabs">{labels.map((v,i)=>
    <button key={v} aria-pressed={tab===i} onClick={()=>{setTab(i);info(help[i])}}>{v}</button>)}</div>
  function footer(apply:()=>boolean,canApply=false){
    return <>{error&&<p role="alert">{error}</p>}<footer>
      <button onClick={()=>{if(apply())close()}}>{l('OK','确定')}</button>
      <button onClick={close}>{l('Cancel','取消')}</button>
      {canApply&&<button onClick={apply}>{l('Apply','应用')}</button>}
    </footer></>
  }
  const staleNote=stale&&<p className="ml-notice">模型已更改，以下读数沿用上次运行。</p>
  const update=(i:number,field:'log'|'viewer')=>patch({signals:signals.map((s,j)=>j===i?{...s,[field]:!s[field]}:s)})
  if(id==='signalInfo')return <>
    {tabs([l('Signal Properties','信号属性'),l('Logging and Accessibility','记录和可访问性'),l('Documentation','文档')],[signalDescriptions[selected],signalTips.log,signalTips.point])}
    {tab===0?<><label>{l('Signal name','信号名称')}<input value={edit.name} onChange={e=>setEdit({...edit,name:e.target.value})}/></label>
      <fieldset><legend>{l('Source','来源')}</legend>{names[selected]} : 1 → {names[selected+1]} : 1 · double · {unit(selected)}</fieldset>
      <p>{signals.map(s=>s.name).join(' → ')}</p></>:tab===1?<fieldset><legend>{l('Logging','记录')}</legend>
      <label>{l('Log signal data','记录信号数据')}<input type="checkbox" checked={edit.log} onChange={()=>setEdit({...edit,log:!edit.log})}/></label>
      <label>{l('Decimation','抽取因子')}<input type="number" min="1" disabled={!edit.log} value={edit.decimation} onChange={e=>setEdit({...edit,decimation:+e.target.value})}/></label>
      <label>{l('Limit data points to last','限制末尾数据点数')}<input type="number" min="0" disabled={!edit.log} value={edit.limit} onChange={e=>setEdit({...edit,limit:+e.target.value})}/></label>
      <label onFocus={()=>info(signalTips.point)}>{l('Test point','测试点')}<input type="checkbox" checked={edit.test} onChange={()=>setEdit({...edit,test:!edit.test})}/></label>
    </fieldset>:<label>{l('Description','描述')}<textarea value={edit.description} onChange={e=>setEdit({...edit,description:e.target.value})}/></label>}
    {footer(()=>{
      if(!edit.name.trim()||!Number.isSafeInteger(edit.decimation)||edit.decimation<1||!Number.isSafeInteger(edit.limit)||edit.limit<0){
        setError('请填写名称，抽取因子为正整数，末尾点数为非负整数。');return false
      }
      setError('');patch({signals:signals.map((s,i)=>i===selected?{...edit,name:edit.name.trim()}:s)});return true
    },true)}
  </>
  if(id==='pauseTime'||id==='addBreak'){
    const pause=id==='pauseTime'
    return <><fieldset onFocus={()=>info(pause?signalTips.pause:signalTips.condition)}>
      <legend>{l('Condition','条件')}</legend>
      {!pause&&<>{select}<label>{l('Operator','比较运算符')}<select value={op} onChange={e=>setOp(e.target.value as Condition)}>
        {Object.keys(comparisons).map(o=><option key={o}>{o}</option>)}</select></label></>}
      <label>{pause?l('Pause time (s)','暂停时间 (s)'):l('Value','阈值')+' ('+unit(row)+')'}
        <input type="number" step="any" value={raw} onChange={e=>setRaw(e.target.value)}/></label>
      {pause&&<button onClick={()=>setRaw('')}>{l('Clear','清除')}</button>}
    </fieldset>{footer(()=>{
      if((!pause&&!raw.trim())||!Number.isFinite(+raw)||(pause&&+raw<0)){setError('请输入有效数值，时间不能小于零。');return false}
      patch(pause?{pause:raw}:{selected:row,breaks:[...breaks,{signal:row,op,value:+raw,enabled:true}]})
      return true
    })}</>
  }
  if(id==='breakList')return <>{staleNote}
    <div className="mx-commandbar">
      <button onClick={()=>act('addBreak')}>＋ {l('Add Breakpoint','添加断点')}</button>
      <button disabled={!breaks.length} onClick={()=>patch({breaks:breaks.map(b=>({...b,enabled:!breaks.every(v=>v.enabled)}))})}>{l('Enable or Disable All','启用或禁用全部')}</button>
      <button disabled={!breaks.length} onClick={()=>patch({breaks:[]})}>{l('Clear All','清除全部')}</button>
    </div>
    <table><thead><tr>{[l('Enabled','启用'),l('Signal','信号'),l('Condition','条件'),l('First match','首次命中'),''].map(v=><th key={v}>{v}</th>)}</tr></thead>
      <tbody>{breaks.map((b,i)=>{
        const hit=run?firstMatch(run,b):-1
        return <tr key={i}><td><input type="checkbox" aria-label={'启用断点 '+(i+1)} checked={b.enabled} onChange={()=>patch({breaks:breaks.map((v,j)=>j===i?{...v,enabled:!v.enabled}:v)})}/></td>
          <td>{signals[b.signal].name}</td><td>{b.op} {b.value} {unit(b.signal)}</td>
          <td>{!b.enabled?'—':run&&hit>=0?<button onClick={()=>{move(hit);patch({selected:b.signal,values:true});act('portValues')}}>{displayNumber(run.t[hit])} s</button>:run?'未命中':'未运行'}</td>
          <td><button aria-label={'删除断点 '+(i+1)} onClick={()=>patch({breaks:breaks.filter((_,j)=>j!==i)})}>×</button></td></tr>
      })}</tbody></table>
    {!breaks.length&&<p>{l('No breakpoints','没有断点')}</p>}
    <button onClick={()=>act('pauseTime')}>{l('Pause Time','暂停时间')} {studio.pause||'—'} s</button></>
  if(id==='recorded'){
    const data=run&&signals[row].log?loggedSamples(run,studio,row):[]
    return <>{select}{staleNote}
      {!signals[row].log?<button onClick={()=>update(row,'log')}>{l('Log Signals','记录信号')}</button>:!run?<button onClick={()=>act('simulate')}>{l('Run')}</button>:<>
        <table><thead><tr><th>t (s)</th><th>{signals[row].name} ({unit(row)})</th></tr></thead><tbody>
          {data.slice(page*10,page*10+10).map(([t,v])=><tr key={t}><td>{displayNumber(t)}</td><td>{displayNumber(v)}</td></tr>)}
        </tbody></table>
        <button disabled={!page} onClick={()=>setPage(page-1)}>◀</button> {page+1} / {Math.ceil(data.length/10)}
        <button disabled={10*(page+1)>=data.length} onClick={()=>setPage(page+1)}>▶</button></>}
    </>
  }
  const viewer=id==='viewerManager'
  const field=viewer?'viewer':'log'
  return <>{staleNote}
    {run&&<label onFocus={()=>info(signalTips.samples)}>t = {displayNumber(run.t[index])} s
      <input type="range" aria-label="仿真位置" min="0" max={run.t.length-1} value={index} onChange={e=>move(+e.target.value)}/></label>}
    <table><thead><tr>{[l('Signal','信号'),l('Source','来源'),l('Destination','目标'),l('Value','值'),viewer?'Scope':l('Log','记录')].map(v=><th key={v}>{v}</th>)}</tr></thead>
      <tbody>{signals.map((s,i)=><tr key={i} className={selected===i?'mx-current':''}>
        <td><button onClick={()=>{patch({selected:i});info(signalDescriptions[i])}}>{s.name}</button></td>
        <td>{names[i]}</td><td>{names[i+1]}</td><td>{run?displayNumber(sample(run,i,index)):'—'} {unit(i)}</td>
        <td><input aria-label={s.name+' '+field} type="checkbox" checked={s[field]} onChange={()=>update(i,field)}/></td>
      </tr>)}</tbody></table>
    <button onClick={()=>act('signalInfo')}>{l('Signal Properties','信号属性')}</button>
    <button onClick={()=>act(viewer?'signalScope':'recorded')}>{viewer?'Scope':l('View Data','查看数据')}</button>
    {!run&&<button onClick={()=>act('simulate')}>{l('Run')}</button>}
  </>
}
