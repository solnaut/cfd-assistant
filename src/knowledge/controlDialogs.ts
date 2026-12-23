import defaults from './simscape26/controllers.json'
import type {Settings} from '../models/installedThermal'

export const controls:Record<string,Settings>=defaults
export const pidTabs=[['Main','主要'],['Initialization','初始化'],['Saturation','饱和'],['Data Types','数据类型'],['State Attributes','状态属性']]
export const relayTabs=[['Main','主要'],['Signal Attributes','信号属性']]
export const controlLabels:Record<string,[string,string,string?]>={
  OnSwitchValue:['Switch on point','开启点','输入升到开启阈值时切到开启输出。eps 是 MATLAB 双精度数在 1 附近的间距。温控示例可按输入信号的温度单位填 40。'],
  OffSwitchValue:['Switch off point','关闭点','关闭点应不高于开启点。把关闭点设为 35、开启点设为 40 时，处于两者之间会保持上一次状态，减少风机频繁启停。'],
  OnOutputValue:['Output when on','打开时的输出','例如用 1 发出风机启动命令。这个值本身没有指定实际转速。'],
  OffOutputValue:['Output when off','关闭时的输出','关闭时输出此值。执行器仍可能受最低转速、惯性等约束。'],
  InputProcessing:['Input processing','输入处理','按采样处理时，每个元素是一个独立通道。按帧处理时，每列为一个通道。'],
  OutMin:['Output minimum','输出最小值'],OutMax:['Output maximum','输出最大值'],OutDataTypeStr:['Output data type','输出数据类型'],
  ZeroCross:['Enable zero-crossing detection','启用过零检测','帮助连续求解器定位切换时刻。温控继电器检测的是信号跨越设定阈值的时刻。'],
  Controller:['Controller','控制器','P 根据当前误差动作。I 累计历史偏差，D 反映误差的变化速度。冷却回路先确认温度上升时输出是否应增加。'],
  Form:['Form','形式','并行形式中三个增益分别起作用。理想形式中比例增益还会乘到积分与微分项上。换形式后请核对参数。'],
  TimeDomain:['Time domain','时域','连续控制随连续状态演化。离散控制按采样周期更新，适用于模拟定时读取温度的控制器。'],
  SampleTime:['Sample time (-1 for inherited)','采样时间(-1 表示继承)','-1 表示由模型继承采样时间。采样间隔过长可能错过快速温升。'],
  P:['Proportional (P)','比例(P)','误差相同时，提高比例增益会增大比例项的响应。过强的反馈可能引起振荡。'],
  I:['Integral (I)','积分(I)','积分通过累积误差减小持续偏差。若泵速已经达到上限，继续积累会使恢复变慢。'],
  D:['Derivative (D)','微分(D)','微分反映误差变化速度，也容易放大测温噪声。'],
  N:['Filter coefficient (N)','滤波器系数(N)','微分滤波器限制高频放大。连续形式下 N 增大通常使滤波作用减弱。'],
  UseKiTs:['Use I*Ts','使用 I*Ts'],UseExternalDerivativeSource:['Use external derivative','使用来自外部的导数'],
  UseFilter:['Use filtered derivative','使用滤波导数'],ControllerParametersSource:['Source','源'],
  IntegratorMethod:['Integrator method','积分器方法'],FilterMethod:['Filter method','滤波器方法'],
  InitialConditionSource:['Initial condition source','初始条件源'],InitialConditionForIntegrator:['Integrator','积分器初值'],
  InitialConditionForFilter:['Filter','滤波器初值'],ExternalReset:['External reset','外部复位'],
  TrackingMode:['Enable tracking mode','启用跟踪模式'],Kt:['Tracking coefficient (Kt)','跟踪系数(Kt)'],
  LimitOutput:['Limit output','限制输出','按执行器可接受的范围填写。例如归一化的风机指令可设下限 0、上限 1。'],
  SatLimitsSource:['Saturation limits source','饱和限值来源'],UpperSaturationLimit:['Upper limit','上限'],LowerSaturationLimit:['Lower limit','下限'],
  AntiWindupMode:['Anti-windup method','抗积分饱和方法','输出达到限幅后，积分仍可能继续累积。钳位可在特定条件下暂停积分，反算则利用限幅前后的差值纠正积分。'],
  LimitIntegrator:['Limit integrator','限制积分器'],UpperIntegratorSaturationLimit:['Integrator upper limit','积分上限'],LowerIntegratorSaturationLimit:['Integrator lower limit','积分下限'],
  Kb:['Back-calculation coefficient','反算系数'],LinearizeAsGain:['Ignore saturation when linearizing','线性化时忽略饱和'],
  RndMeth:['Integer rounding mode','整数舍入模式'],SaturateOnIntegerOverflow:['Saturate on integer overflow','整数溢出时饱和'],
  LockScale:['Lock data type settings','锁定数据类型设置'],TunerSelectOption:['Select tuning method','选择调节方法','自动调节需要受控对象和工作点。本页只保留设置，未连接原版调节器。'],
  UseExternalTs:['Use external sample time','使用外部采样时间'],IgnoreLimit:['Ignore limits when resetting','复位时忽略限制'],
  DifferentiatorICPrevScaledInput:['Initial previous scaled input','上次缩放输入初值'],
}
export const controlChoiceZh:Record<string,string>={
  internal:'内部',external:'外部',Parallel:'并行',Ideal:'理想',none:'无',clamping:'钳位','back-calculation':'反算',
  'Forward Euler':'前向欧拉','Backward Euler':'后向欧拉',Trapezoidal:'梯形',
  'Transfer Function Based (PID Tuner App)':'基于传递函数(PID 调节器)','Frequency Response Based':'基于频率响应',
  'Elements as channels (sample based)':'元素作为通道(基于采样)','Columns as channels (frame based)':'列作为通道(基于帧)',
  'Inherit: All ports same datatype':'继承 - 所有端口使用相同数据类型',rising:'上升沿',falling:'下降沿',either:'任一边沿',level:'电平'
}
export function controlHelp(key:string){
  return controlLabels[key]?.[2]??(key.includes('State')?'设置连续状态的名称和属性，便于在记录中辨别积分器与滤波器的内部状态。':
    /Min$|Max$|DataType|Scale|RndMeth|Overflow/.test(key)?'在此指定数据类型和设计范围。设计最小值与最大值用于描述范围，要限制控制指令请使用饱和页中的输出限制。':
    '修改本模块的练习参数。应用会保留当前设置，取消放弃尚未应用的改动。')
}

export function compensator(v:Settings){
  const type=v.Controller
  const discrete=v.TimeDomain==='Discrete-time'
  const term=(method:string)=>!discrete?'1/s':method==='Forward Euler'?'Ts/(z−1)':method==='Backward Euler'?'Ts·z/(z−1)':'Ts·(z+1)/(2·(z−1))'
  const terms=[]
  const integral=term(v.IntegratorMethod)
  if(type.includes('I'))terms.push('I · '+(v.UseKiTs==='on'?integral.replace('Ts','1'):integral))
  if(type.includes('D'))terms.push(v.UseExternalDerivativeSource==='on'?'D · du/dt':
    discrete&&v.UseFilter==='off'?'D · (z−1)/(Ts·z)':'D · N / (1 + N · '+term(v.FilterMethod)+')')
  if(!type.includes('P'))return terms.join(' + ')
  if(!terms.length)return 'P'
  return v.Form==='Ideal'?'P · (1 + '+terms.join(' + ')+')':'P + '+terms.join(' + ')
}
