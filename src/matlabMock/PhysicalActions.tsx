import {useState} from 'react'
import {actions,actionNames,actionTitles,type ActionKind} from '../knowledge/blockActions'
import {local,visible} from '../knowledge/installedThermal'
import {parameterTable,tableLine} from '../models/parameterTable'
import type {InstalledBlock,Settings} from '../models/installedThermal'
import {useLabel} from './language'

function TablePlot({block,values}:{block:InstalledBlock,values:Settings}){
  const l=useLabel()
  const [key,pick]=useState('')
  const [column,select]=useState(0)
  const options=block.params.filter(([k])=>parameterTable(values[k]).length>1)
  const selected=options.find(p=>p[0]===key)??options.find(p=>visible(block,p[0],values))??options[0]
  if(!selected)return <p>{l('No numeric matrix available. Model-generated plots require Simscape.','没有可读取的数值矩阵。原版计算生成的曲线需在 Simscape 中查看。')}</p>
  const rows=parameterTable(values[selected[0]])
  const col=Math.min(column,rows[0].length-1)
  const line=tableLine(rows,col)
  return <>
    <b>{l('Table preview','参数表预览')}</b>
    <label>{l('Table','表格')}<select value={selected[0]} onChange={e=>{pick(e.target.value);select(0)}}>
      {options.map(([k,en,zh])=><option key={k} value={k}>{l(en,local(en,zh))} · {k}</option>)}</select></label>
    <label>{l('Column','列')}<select value={col} onChange={e=>select(+e.target.value)}>
      {rows[0].map((_,i)=><option key={i} value={i}>{i+1}</option>)}</select></label>
    <svg viewBox="0 0 400 180" role="img" aria-label={selected[1]}>
      <path d="M10 10V165H395" stroke="#5b6670" fill="none"/>
      <polyline points={line.points} stroke="#0072bd" fill="none" strokeWidth={2}/>
    </svg>
    <small>{l('Row','行')} 1–{rows.length} · {l('Range','范围')} {line.low} ~ {line.high} {values[selected[0]+'_unit']??selected[4]}</small>
  </>
}

export function PhysicalActions({block,values,set,focus}:{block:InstalledBlock,values:Settings,set:(k:string,v:string)=>void,focus:(k:string)=>void}){
  const l=useLabel()
  const [active,open]=useState('')
  const groups=actions[block.id]
  if(!groups)return null
  return <>{(Object.keys(groups) as ActionKind[]).map(kind=>{
    const [en,zh,button,btnZh]=actionTitles[kind]
    return <details key={kind} className="mx-fold"><summary onClick={()=>focus('#action:'+kind)}>{l(en,zh)}</summary>
      {groups[kind]!.map(item=>{
        const key='#fault:'+item
        const name=l(item,actionNames[item]??block.zh+' · 阀口面积')
        return <div key={item} className="mx-action-row">
          <div><span>{name}{kind==='fault'&&l(' fault',' 故障')}</span>
            <button onClick={()=>{open(active===item?'':item);focus('#action:'+kind)}}>
              {kind==='fault'&&values[key]?values[key]:l(button,btnZh)}</button></div>
          {active===item&&<section className="mx-action-content">
            {kind==='plot'?<TablePlot block={block} values={values}/>:kind==='fault'?<>
              <label>{l('Fault name','故障名称')}<input value={values[key]??''} placeholder={name} onChange={e=>set(key,e.target.value)}/></label>
              <label>{l('Trigger','触发条件')}<select value={values[key+':mode']??'always'} onChange={e=>set(key+':mode',e.target.value)}>
                <option value="always">{l('Always on','始终开启')}</option>
                <option value="timed">{l('Timed','定时')}</option></select></label>
              {values[key+':mode']==='timed'&&<label>{l('Trigger time (s)','触发时间 (s)')}<input type="number" min="0" value={values[key+':time']??'0'} onChange={e=>set(key+':time',e.target.value)}/></label>}
              <small>{l('Practice only','仅保存练习配置')}</small>
            </>:<><b>{l('Parameter preview','参数预览')}</b>
              {block.params.filter(([k])=>visible(block,k,values)).map(([k,en,zh,,unit,choices])=>
                <div key={k}>{l(en,local(en,zh))} {choices.find(c=>c[0]===values[k])?.[1]??values[k]} {values[k+'_unit']??unit}</div>)}</>}
            <button onClick={()=>open('')}>{l('Close','关闭')}</button>
          </section>}
        </div>
      })}
    </details>
  })}</>
}
