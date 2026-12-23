import {useState} from 'react'
import {controls,compensator,controlChoiceZh,controlLabels,pidTabs,relayTabs} from '../knowledge/controlDialogs'
import type {Settings} from '../models/installedThermal'
import {useLabel} from './language'

type Props={name:string,values:Settings,apply:(v:Settings)=>void,close:()=>void,focus:(k:string)=>void}
export function ControllerDialog({name,values,apply,close,focus}:Props){
  const l=useLabel()
  const [draft,update]=useState(values)
  const [page,pick]=useState(0)
  const [invalid,warn]=useState('')
  const [tuner,showTuner]=useState(false)
  const v:Settings={...controls[name],...draft}
  const pid=name==='PID Controller'
  const tabs=pid?pidTabs:relayTabs
  const discrete=v.TimeDomain==='Discrete-time'
  const hasI=pid&&v.Controller.includes('I'),hasD=pid&&v.Controller.includes('D')
  const external=v.ControllerParametersSource==='external'
  const set=(k:string,value:string)=>{update(old=>({...old,[k]:value}));warn('')}
  function field(k:string,choices?:string[],disabled=false){
    const [en,zh]=controlLabels[k]??[k,k]
    const title=l(en,zh)
    const check=['on','off'].includes(controls[name][k])
    return <label key={k} className={check?'mx-check':''} data-field={k} onFocus={()=>focus(k)} onClick={()=>focus(k)}>
      {check?<><input type="checkbox" checked={v[k]==='on'} disabled={disabled} onChange={e=>set(k,e.target.checked?'on':'off')}/>{title}</>:
      <><span>{title}</span>{choices?<select disabled={disabled} value={v[k]} onChange={e=>set(k,e.target.value)}>
        {choices.map(c=><option key={c} value={c}>{l(c,controlChoiceZh[c])}</option>)}</select>:
        <input disabled={disabled} value={v[k]} onChange={e=>set(k,e.target.value)}/>}</>}
    </label>
  }
  const internal=['internal','external']
  const methods=['Forward Euler','Backward Euler','Trapezoidal']
  function save(exit:boolean){
    const num=(k:string)=>v[k]==='eps'?Number.EPSILON:Number(v[k])
    if(!pid&&num('OffSwitchValue')>num('OnSwitchValue'))return warn(l('Off point must not exceed on point','关闭点不能高于开启点'))
    if(pid&&v.LimitOutput==='on'&&v.SatLimitsSource==='internal'&&num('LowerSaturationLimit')>num('UpperSaturationLimit'))return warn(l('Check saturation limits','下限不能高于上限'))
    apply(draft)
    if(exit)close()
  }
  return <section className={'mx-window mx-physical mx-control '+(pid?'mx-pid':'mx-relay')} role="dialog" aria-label={name}
    onKeyDown={e=>{if(e.key==='Escape'){if(tuner)showTuner(false);else close()}}}>
    <h3>{l('Block Parameters','模块参数')} · {name}<button aria-label="关闭模块窗口" onClick={close}>×</button></h3>
    <div className="mx-control-body">
      <fieldset><legend>{pid?'PID 1dof (mask) (link)':'Relay'}</legend>
        {pid?l('Continuous or discrete controller with reset, tracking and saturation options.','连续或离散控制器，可设置复位、跟踪及饱和限制。'):
          l('Switch between two output values. Between thresholds the previous state is retained.','输入越过阈值时切换输出。在两个阈值之间保持原状态。')}</fieldset>
      {pid&&<>
        <div className="mx-control-pair">{field('Controller',['PID','PI','PD','P','I'])}{field('Form',['Parallel','Ideal'])}</div>
        <div className="mx-control-pair">
          <fieldset onFocus={()=>focus('TimeDomain')}><legend>{l('Time domain','时域')}</legend>
            {['Continuous-time','Discrete-time'].map((t,i)=><label key={t}><input type="radio" name="domain" checked={v.TimeDomain===t}
              onChange={()=>set('TimeDomain',t)}/>{l(t,i?'离散时间':'连续时间')}</label>)}</fieldset>
          <fieldset disabled={!discrete}><legend>{l('Discrete-time settings','离散时间设置')}</legend>
            {field('SampleTime',undefined,v.UseExternalTs==='on')}
            {discrete&&field('UseExternalTs')}
            {discrete&&hasI&&field('IntegratorMethod',methods)}
            {discrete&&hasD&&field('FilterMethod',methods)}
          </fieldset>
        </div>
        <details open><summary>{l('Compensator formula','补偿器公式')}</summary>
          <div className="mx-formula">{compensator(v)}</div></details>
      </>}
      <div role="tablist" className="mx-physical-tabs">{tabs.map(([en,zh],i)=>
        <button key={en} role="tab" aria-selected={page===i} onClick={()=>{pick(i);focus(en)}}>{l(en,zh)}</button>)}</div>
      <div role="tabpanel">
        {!pid&&page===0&&<>
          {['OnSwitchValue','OffSwitchValue','OnOutputValue','OffOutputValue'].map(k=>field(k))}
          {field('InputProcessing',['Elements as channels (sample based)','Columns as channels (frame based)'])}{field('ZeroCross')}</>}
        {!pid&&page===1&&<>{field('OutMin')}{field('OutMax')}{field('OutDataTypeStr',['Inherit: All ports same datatype','double','single','int8','uint8','int16','uint16','int32','uint32','boolean'])}{field('LockScale')}{field('SampleTime')}</>}
        {pid&&page===0&&<>
          <fieldset><legend>{l('Controller parameters','控制器参数')}</legend>{field('ControllerParametersSource',internal)}
          {v.Controller.includes('P')&&field('P',undefined,external)}
          {hasI&&<div className="mx-control-pair">{field('I',undefined,external)}{field('UseKiTs')}</div>}
          {hasD&&<><div className="mx-control-pair">{field('D',undefined,external)}{field('UseExternalDerivativeSource')}</div>
          <div className="mx-control-pair">{field('N',undefined,external||v.UseExternalDerivativeSource==='on'||v.UseFilter==='off')}{field('UseFilter',undefined,!discrete)}</div></>}
          </fieldset>
          <fieldset><legend>{l('Automatic tuning','自动调节')}</legend>
          {field('TunerSelectOption',['Transfer Function Based (PID Tuner App)','Frequency Response Based'])}
          <button onClick={()=>{showTuner(true);focus('TunerSelectOption')}}>{l('Tune…','调节…')}</button></fieldset>{field('ZeroCross')}</>}
        {pid&&page===1&&<>
          {field('InitialConditionSource',internal)}
          {hasI&&field('InitialConditionForIntegrator',undefined,v.InitialConditionSource==='external')}
          {hasD&&field(v.UseFilter==='on'?'InitialConditionForFilter':'DifferentiatorICPrevScaledInput',undefined,v.InitialConditionSource==='external')}
          {field('ExternalReset',['none','rising','falling','either','level'])}{field('IgnoreLimit')}
          {hasI&&field('TrackingMode')}{hasI&&v.TrackingMode==='on'&&field('Kt')}</>}
        {pid&&page===2&&<>{field('LimitOutput')}
          {v.LimitOutput==='on'&&<>{field('SatLimitsSource',internal)}
            {v.SatLimitsSource==='internal'&&<>{field('UpperSaturationLimit')}{field('LowerSaturationLimit')}</>}
            {field('LinearizeAsGain')}{hasI&&field('AntiWindupMode',['none','back-calculation','clamping','external'])}
            {hasI&&v.AntiWindupMode==='back-calculation'&&field('Kb')}</>}
          {hasI&&field('LimitIntegrator')}
          {hasI&&v.LimitIntegrator==='on'&&<>{field('UpperIntegratorSaturationLimit')}{field('LowerIntegratorSaturationLimit')}</>}</>}
        {pid&&page===3&&<>{field('RndMeth',['Ceiling','Convergent','Floor','Nearest','Round','Simplest','Zero'])}
          {field('SaturateOnIntegerOverflow')}{field('LockScale')}
          {Object.keys(controls[name]).filter(k=>/(DataTypeStr|Min|Max)$/.test(k)).map(k=>field(k))}</>}
        {pid&&page===4&&Object.keys(controls[name]).filter(k=>k.includes('State')).map(k=>field(k))}
      </div>
    </div>
    {tuner&&<div className="mx-tuner" role="alertdialog"><b>PID Tuner</b><p>{l('Plant model required. This exercise is offline.','调节需要被控对象模型。当前练习未连接 MATLAB。')}</p>
      <button onClick={()=>showTuner(false)}>{l('OK','确定')}</button></div>}
    <footer>{invalid&&<small role="alert">{invalid}</small>}<button onClick={()=>save(true)}>{l('OK','确定')}</button>
      <button onClick={close}>{l('Cancel','取消')}</button><button onClick={()=>focus('Help')}>{l('Help','帮助')}</button>
      <button onClick={()=>save(false)}>{l('Apply','应用')}</button></footer>
  </section>
}
