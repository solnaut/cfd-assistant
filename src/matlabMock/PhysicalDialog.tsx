import {Fragment,useState} from 'react'
import {PhysicalActions} from './PhysicalActions'
import {actionHelp} from '../knowledge/blockActions'
import type {InstalledBlock,Settings,Field,State} from '../models/installedThermal'
import {activePorts,catalog,domainName,local,runtimeFields,section,settingsOf,supportsVapor,visible} from '../knowledge/installedThermal'
import {propertyHelp} from '../knowledge/blockProperties'
import {explain,intro} from '../knowledge/thermalExplanations'
import {useLabel} from './language'

type Props={block:InstalledBlock,values:Settings,apply:(draft:Settings)=>void,close:()=>void,focus:(key:string)=>void}
const solverSubgroups:Record<string,string>={
  LocalSolverChoice:'UseLocalSolver',LocalSolverSampleTime:'UseLocalSolver',PartitionMethod:'UseLocalSolver',
  PartitionStorageMethod:'UseLocalSolver',PartitionMemoryBudget:'UseLocalSolver',ResolveIndetEquations:'UseLocalSolver',
  MaxNonlinIter:'DoFixedCost',MaxModeIter:'DoFixedCost',ComputeImpulses:'DoFixedCost',ImpulseIterations:'ComputeImpulses',
  FilteringTimeConstant:'AutomaticFiltering',MultibodyLocalSolverChoice:'MultibodyUseLocalSolver',
  MultibodyLocalSolverSampleTime:'MultibodyUseLocalSolver',
}
export function PhysicalDialog({block:b,values,apply,close,focus}:Props){
  const l=useLabel()
  const [draft,setDraft]=useState(values)
  const [search,setSearch]=useState('')
  const [all,showAll]=useState(false)
  const [invalid,setInvalid]=useState('')
  const [description,describe]=useState(false)
  const [auto,autoApply]=useState(true)
  const [expanded,expand]=useState<Record<string,boolean>>({})
  const [editor,edit]=useState<{key:string,title:string,value:string}>()
  const v=settingsOf(b,draft)
  const utility=b.id.startsWith('utility.')
  const ports=activePorts(b,v)
  const match=(p:Field|State)=>[p[0],p[1],local(p[1],p[2])].join(' ').toLowerCase().includes(search.toLowerCase().trim())
  const rows=b.params.filter(p=>(all||visible(b,p[0],v))&&match(p))
  const states=b.states.filter(p=>(all||visible(b,p[0],v))&&match(p))
  const groups=new Map<string,Field[]>()
  for(const p of rows){
    const name=l(...section(p))
    if(!groups.has(name))groups.set(name,[])
    groups.get(name)!.push(p)
  }
  function set(key:string,val:string,commit=true){
    const next={...draft,[key]:val}
    setDraft(next)
    if(auto&&commit&&!Object.values(next).some(x=>!x.trim()))apply(next)
    setInvalid('')
  }
  function save(exit:boolean){
    const empty=b.params.find(([k])=>visible(b,k,v)&&draft[k]!==undefined&&!v[k].trim())
    if(empty){setInvalid(l('Enter ','请填写 ')+l(empty[1],local(empty[1],empty[2])));return}
    apply(draft)
    if(exit)close()
  }
  function unit(k:string,u:string,name:string,disabled:boolean){
    if(!u)return <span/>
    const list=catalog.units[u]??[u]
    return <select disabled={disabled} aria-label={name+' · '+l('Unit','单位')} value={v[k]??u} onChange={e=>set(k,e.target.value)}>
      {list.map(s=><option key={s}>{s}</option>)}</select>
  }
  function field(p:Field){
    const [k,en,zh,,u,options]=p
    const title=l(en,local(en,zh))
    const label=k.startsWith('Multibody')?'Multibody · '+title:title
    const disabled=!visible(b,k,v)
    if(options.length===2&&options.every(o=>['on','off','true','false'].includes(o[0]))){
      const bool=options[0][0]==='true'||options[0][0]==='false'
      return <label key={k} className="mx-toggle" onFocus={()=>focus(k)} onClick={()=>focus(k)} data-field={k}>
        <input type="checkbox" aria-label={label} checked={v[k]===(bool?'true':'on')} disabled={disabled}
          onChange={e=>set(k,bool?String(e.target.checked):e.target.checked?'on':'off')}/>{title}{disabled&&' *'}</label>
    }
    const configurable=runtimeFields.get(b.id)?.has(k)
    const config=l('Configurability','可配置性')
    return <Fragment key={k}><div className="mx-param" onFocus={()=>focus(k)} onClick={()=>focus(k)} data-field={k}>
      <span title={en+' · '+k}>{configurable&&<button className="mx-expander" disabled={disabled} aria-label={title+' · '+config}
        aria-expanded={!!expanded[k]} onClick={e=>{e.stopPropagation();expand(prev=>({...prev,[k]:!prev[k]}));focus('#action:config')}}>
        {expanded[k]?'⌄':'›'}</button>}{title}{disabled&&' *'}</span>
      {options.length?<select aria-label={label} disabled={disabled} value={v[k]} onChange={e=>set(k,e.target.value)}>
        {options.map(([id,en,zh])=><option key={id} value={id}>{l(en,local(en,zh))}</option>)}</select>:
        p[3].includes('[')||p[3]==='…'?<div className="mx-vector">
          <input aria-label={title} disabled={disabled} value={v[k]} onChange={e=>set(k,e.target.value,false)}/>
          <button disabled={disabled} aria-label={l('Edit value','编辑值')+' · '+title}
            onClick={()=>edit({key:k,title,value:v[k]})}>…</button>
        </div>:<input aria-label={label} disabled={disabled} title={v[k]}
          value={v[k]} onChange={e=>set(k,e.target.value,false)}/>}
      {unit(k+'_unit',u,title,disabled)}
    </div>
    {configurable&&expanded[k]&&<div className="mx-param mx-config" onFocus={()=>focus('#action:config')}>
      <span>{config}</span><select disabled={disabled} aria-label={config+' · '+title} value={v[k+'_conf']??'compiletime'}
        onChange={e=>set(k+'_conf',e.target.value)}>
        <option value="compiletime">{l('Compile-time','编译时')}</option><option value="runtime">{l('Run-time','运行时')}</option>
      </select></div>}</Fragment>
  }
  function solverRows(params:Field[],parent?:string):React.ReactNode{
    return params.filter(([key])=>solverSubgroups[key]===parent||(!parent&&!!solverSubgroups[key]&&
      !params.some(([owner])=>owner===solverSubgroups[key]))).map(p=>{
      const key=p[0]
      if(!params.some(([k])=>solverSubgroups[k]===key))return field(p)
      const open=!!search||all||expanded[key]!==false
      return <div className="mx-solver-group" key={key}>
        <button aria-label={l('Expand','展开')+' · '+l(p[1],p[2])} aria-expanded={open} disabled={!!search||all}
          onClick={()=>{expand(prev=>({...prev,[key]:!open}));focus(key)}}>{open?'⌄':'›'}</button>
        {field(p)}
        {open&&<div>{solverRows(params,key)}</div>}
      </div>
    })
  }
  function stateRows(nominal:boolean){
    const heading=nominal?l('Nominal Values','标称值'):l('Initial Targets','初始目标')
    return <details className="mx-fold"><summary onClick={()=>focus(nominal?'#nominal':'#initial')}>{heading}</summary>
      {states.map(([k,en,zh,value,u,priority,specify,nom,nu])=>{
        const id=k+(nominal?'_nominal':'_target')
        const name=l(en,local(en,zh))
        const disabled=!visible(b,k,v)
        const active=!disabled&&(v[id+'_specify']??(!nominal&&(specify==='on'||k==='m'&&v.mass_type==='variable')?'on':'off'))==='on'
        return <div key={id} className="mx-param mx-state" onFocus={()=>focus(nominal?'#nominal':'#initial')}>
          <label><input type="checkbox" disabled={disabled} aria-label={heading+' · '+l('Enable','启用')+' '+name} checked={active} onChange={e=>set(id+'_specify',e.target.checked?'on':'off')}/>{name} · {heading}{disabled&&' *'}</label>
          {!nominal?<select disabled={!active} aria-label={name+' · '+l('Priority','优先级')} value={v[id+'_priority']??priority}
            onChange={e=>set(id+'_priority',e.target.value)}>
            {['High','Low','None'].map((x,i)=><option key={x} value={x}>{l(x,['高','低','无'][i])}</option>)}</select>:<span/>}
          <input disabled={!active} aria-label={heading+' · '+name} value={v[id]??(nominal?nom:value)} onChange={e=>set(id,e.target.value,false)}/>
          {unit(id+'_unit',nominal?nu:u,heading+' · '+name,!active)}
        </div>
      })}
    </details>
  }
  if(editor)return <section className="mx-window mx-physical mx-value" role="dialog" aria-label={editor.title}
    onKeyDown={e=>{if(e.key==='Escape')edit(undefined)}}>
    <h3>{l('Edit value','编辑值')} · {editor.title}<button aria-label={l('Close','关闭')} onClick={()=>edit(undefined)}>×</button></h3>
    <textarea autoFocus spellCheck={false} aria-label={editor.title} value={editor.value} onChange={e=>edit({...editor,value:e.target.value})}/>
    <footer><button onClick={()=>edit({...editor,value:b.params.find(p=>p[0]===editor.key)![3]})}>{l('Restore default','恢复默认值')}</button>
      <button disabled={!editor.value.trim()} onClick={()=>{set(editor.key,editor.value);edit(undefined)}}>{l('OK','确定')}</button>
      <button onClick={()=>edit(undefined)}>{l('Cancel','取消')}</button></footer>
  </section>
  return <section className={'mx-window mx-physical mx-simscape'+(utility?' mx-utility':'')} role="dialog" aria-label={b.name} onKeyDown={e=>{
    if(e.key==='Escape')close()
    if(e.key==='Enter'&&auto&&e.target instanceof HTMLInputElement&&e.target.type==='text')save(false)
  }}>
    <h3>{l('Block Parameters','模块参数')} · {b.name}<button onClick={close} aria-label="关闭模块窗口">×</button></h3>
    <div className="mx-physical-top"><span>{b.name}</span>
      <label><input type="checkbox" checked={auto} onChange={e=>{autoApply(e.target.checked);focus('#auto')}}/>{l('Auto Apply','自动应用')}</label>
      <button aria-label={l('Help','帮助')} onClick={()=>focus('#help')}>?</button>
    </div>
    <div role="tablist" className="mx-physical-tabs">
      <button role="tab" aria-selected={!description} onClick={()=>describe(false)}>{l('Settings','设置')}</button>
      <button role="tab" aria-selected={description} onClick={()=>{describe(true);focus('#help')}}>{l('Description','描述')}</button>
      <input type="search" aria-label="筛选模块参数" value={search} onChange={e=>{describe(false);setSearch(e.target.value)}} placeholder={l('Search','搜索参数')}/>
    </div>
    {description?<div className="mx-physical-scroll mx-description"><b>{b.name}</b><p>{b.path}</p><p>{intro(b)[0]}</p></div>:
    <div className="mx-physical-scroll" onBlur={e=>{
      if(auto&&e.target instanceof HTMLInputElement&&e.target.type==='text'&&e.relatedTarget instanceof Element&&
         e.relatedTarget.closest('.mx-physical-scroll'))save(false)
    }}>
      <div className="mx-param mx-column-names"><span>{l('Name','名称')}</span><span>{l('Value','值')}</span></div>
      {supportsVapor(b)&&<div className="mx-param" onFocus={()=>focus('#variant')} onClick={()=>focus('#variant')}>
        <span>{l('Modeling option','建模选项')}</span>
        <select aria-label={l('Modeling option','建模选项')} value={v.ComponentPath} onChange={e=>set('ComponentPath',e.target.value)}>
          <option value="liquid">{l('Liquid operating condition','液态工况')}</option>
          <option value="vapor">{l('Vapor operating condition','气态工况')}</option>
        </select></div>}
      {[...groups].map(([key,params],i)=>{
        const content=b.name==='Solver Configuration'?solverRows(params):params.map(field)
        if(utility&&params[0][6]==='Parameters')return <Fragment key={key}>{content}</Fragment>
        return <details className="mx-fold" key={key} open={!!search||all||key!=='Multibody'&&(i===0||utility)}>
        <summary onClick={()=>focus(params[0][0])}>{key}</summary>
        {content}
      </details>})}
      {states.length>0&&<>{stateRows(false)}{stateRows(true)}</>}
      {!search&&<PhysicalActions block={b} values={v} set={set} focus={focus}/>}
      {!rows.length&&!states.length&&<p>{search?l('No matching parameters','未找到参数'):l('No tunable parameters','无可调参数')}</p>}
      <div className="mx-ports"><span>{l('Ports','端口')}</span>{ports.map(([port,domain])=>
        <button key={port} title={domainName[domain]} onClick={()=>focus('@'+port+':'+domain)}>{port}</button>)}</div>
    </div>}
    <footer>
      <label><input type="checkbox" checked={all} onChange={e=>showAll(e.target.checked)}/>{l('Show all fields','显示全部字段')}</label>
      {invalid&&<small role="alert">{invalid}</small>}
      <button onClick={()=>save(true)}>{l('OK','确定')}</button><button onClick={close}>{l('Cancel','取消')}</button>
      <button onClick={()=>save(false)}>{l('Apply','应用')}</button>
    </footer>
  </section>
}

export function PhysicalGuide({block:b,field=''}:{block:InstalledBlock,field?:string}){
  const p=b.params.find(x=>x[0]===field)
  const choice=p?.[5].find(o=>o[0]===p[3])
  const [port,domain]=field.slice(1).split(':')
  return <>
    {field.startsWith('#action:')&&<div className="ml-note">{actionHelp[field.slice(8)]}</div>}
    {field.startsWith('#prop:')&&<div className="ml-note"><b>模块属性 · {field.slice(6)}</b>
      <p>{propertyHelp[field.slice(6)]??propertyHelp.Callbacks}</p>
      {field.endsWith('Fcn')&&<small>练习文本不会执行。</small>}</div>}
    {p&&<div className="ml-note"><b>{local(p[1],p[2])}</b><p>{p[1]} · {p[0]}</p>
      <p>{explain(b,field)}</p><small>本机默认值 {p[3]==='…'?'长表格未载入':choice?local(choice[1],choice[2]):p[3].length>120?'请点输入框旁的 … 查看完整表格':p[3]} {p[4]}</small></div>}
    {field==='#variant'&&<div className="ml-note">按阀门设计工况选择液态或气态参数。切换会改变可用的流量与压降参数，流体实际相态仍取决于网络压力和能量状态。</div>}
    {field==='#auto'&&<div className="ml-note">开启后，选项变化立即保存。数值编辑后按回车或转到另一个参数即可应用。关闭后可用“应用”或“确定”统一保存。取消只放弃还未应用的修改。</div>}
    {field.startsWith('@')&&<div className="ml-note"><b>{port} · {domainName[domain]}</b><p>{explain(b,port,domain)}</p></div>}
    {field==='#initial'&&<div className="ml-note">初始目标规定仿真开始时希望达到的状态。高优先级会优先满足，低优先级允许根据网络约束调整。初温不会把后续温度锁死。</div>}
    {field==='#nominal'&&<div className="ml-note">标称值用于告诉求解器变量的典型量级，帮助数值缩放。它不规定初温，也不限制最高温度。</div>}
    {field==='#help'&&<div className="ml-note">点参数查看作用，点端口看连接。显示全部字段时，星号代表当前模式隐藏的字段。点输入框旁的 … 展开向量或表格。应用后保存网页练习值，不改动本机模型。</div>}

  </>
}
