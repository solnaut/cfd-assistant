import visibilityData from './simscape26/visibility.json?raw'
import configurable from './simscape26/runtime.json?raw'
import raw from './simscape26/core.json?raw'
import exchangers from './simscape26/exchangers.json?raw'
import liquid from './simscape26/liquid.json?raw'
import airAndRefrigerant from './simscape26/airAndRefrigerant.json?raw'
import type {Catalog,InstalledBlock,Settings,Port,Field} from '../models/installedThermal'
import {libraryEntries} from './thermalLibrary'

// R2026a library paths distinguish identically named blocks in different products.
export const catalog:Catalog=JSON.parse(raw)
for(const part of [exchangers,liquid,airAndRefrigerant])catalog.blocks.push(...JSON.parse(part))
const localFiles=import.meta.glob<string>('./simscape26/tables-*.local',{eager:true,query:'?raw',import:'default'})
const defaults:Record<string,string>=Object.assign({},...Object.values(localFiles).map(text=>JSON.parse(text)))
for(const b of catalog.blocks){
  for(const p of b.params)if(p[3]==='…')p[3]=defaults[b.id+'/'+p[0]]??'…'
}
const runtime:Record<string,string[]>=JSON.parse(configurable)
export const runtimeFields=new Map(Object.entries(runtime).map(([id,keys])=>[id,new Set(keys)]))
export const supportsVapor=(b:InstalledBlock)=>b.id.startsWith('fluids.two_phase_fluid.')&&b.id.endsWith('_liquid')
export const installed=new Map<string,InstalledBlock>()
const extra=catalog.blocks.flatMap(block=>{
  const lesson=libraryEntries.find(e=>e.page.name===block.name&&e.path===block.path)
  const key=lesson?.page.id??block.id
  installed.set(key,block)
  return lesson?[]:[{path:block.path,page:{name:block.name,zh:block.zh,id:key,parent:''}}]
})
export const browserEntries=[...libraryEntries,...extra]
export const translations:Record<string,string>={
  'Pipes & Fittings':'管道与管件','Thermal Liquid - Gas':'热液体与气体','Two-Phase Fluid':'两相流体',
  'Two-Phase Fluid - Moist Air':'两相流体与湿空气','Two-Phase Fluid - Thermal Liquid':'两相流体与热液体',
  'Two-Phase Fluid - Gas':'两相流体与气体','Flow Control Valves':'流量控制阀','Pressure Control Valves':'压力控制阀',
  'Tanks & Accumulators':'储罐与蓄能器','Thermodynamic Cycles':'热力循环','Fluid Machines':'流体机械',
  'Auxiliary Components':'辅助元件','Fundamental Components':'基础元件','Moisture & Trace Gas Sources':'水分和微量气体源',
  Actuators:'执行器',Sensors:'传感器',Gas:'气体',Electrochemical:'电化学',
  'Thermal liquid fluid list':'热液体种类',Water:'水','Ethylene glycol and water mixture':'乙二醇水溶液',
  'Propylene glycol and water mixture':'丙二醇水溶液','Glycerol and water mixture':'甘油水溶液','Seawater (MIT model)':'海水（MIT 模型）',
  'Mass fraction':'质量分数','Volume fraction':'体积分数','Pump parameterization':'泵参数化方式',
  'Nominal head':'额定扬程','Nominal capacity':'额定流量','Reference shaft speed':'参考转速',
  'Flow arrangement':'流动布置','Cross flow arrangement':'交叉流布置','Parallel flow':'顺流','Counter flow':'逆流','Cross flow':'交叉流',
  'Number of plates':'板片数','Plate width':'板宽','Plate length':'板长','Plate spacing':'板间距','Plate thickness':'板厚',
  'Wall thermal resistance':'壁面热阻','Wall thermal mass':'壁面热容','Wall mass':'壁面质量','Wall specific heat':'壁面比热容',
  'Concentration type':'浓度类型','Ethylene glycol volume fraction':'乙二醇体积分数','Ethylene glycol mass fraction':'乙二醇质量分数',
  'Propylene glycol volume fraction':'丙二醇体积分数','Propylene glycol mass fraction':'丙二醇质量分数',
  'Pipe total length':'管道总长','Enable dynamic compressibility':'启用动态可压缩性','Enable fluid inertia':'启用流体惯性',
  'Pipe length':'管长','Pipe diameter':'管径','Cross-sectional area':'横截面积','Hydraulic diameter':'水力直径',
  'Cross-sectional geometry':'截面形状','Number of segments':'分段数','Dynamic compressibility':'动态可压缩性','Fluid inertia':'流体惯性',
  Circular:'圆形',Rectangular:'矩形',Annular:'环形',Elliptical:'椭圆形',Triangular:'三角形',Custom:'自定义',
  'Temperature sensing':'感温方式','Valve operation':'阀门动作',Internal:'内部',Open:'打开',Close:'关闭',
  one:'1',two:'2',three:'3',four:'4',true:'启用',false:'关闭',
}
export const local=(en:string,zh:string)=>zh===en?translations[en]??zh:zh
export const domainName:Record<string,string>={
  network:'物理网络连接',signalIn:'Simulink 信号输入',signalOut:'Simulink 信号输出',thermal:'热端口',thermal_liquid:'热液体端口',moist_air:'湿空气端口',gas:'气体端口',two_phase_fluid:'两相流体端口',
  electrical:'电气端口',input:'物理信号输入',output:'物理信号输出',rotational:'机械旋转端口',translational:'机械平移端口',moist_air_source:'湿空气源端口',
}
export function settingsOf(b:InstalledBlock,draft:Settings):Settings{
  return {ComponentPath:'liquid',...Object.fromEntries(b.params.map(p=>[p[0],p[3]])),...draft}
}

// A field group shares one decision tree. Each node stores its controlling
// parameter, the default branch and the branches observed for other choices.
type Condition=0|1|[key:string,fallback:Condition,options:Record<string,Condition>]
const rules=new Map<string,Map<string,Condition>>()
const compiled:Record<string,[string[],Condition][]>=JSON.parse(visibilityData)
for(const [id,groups] of Object.entries(compiled)){
  const fields=new Map<string,Condition>()
  for(const [keys,when] of groups)for(const k of keys)fields.set(k,when)
  rules.set(id,fields)
}

export function visible(b:InstalledBlock,k:string,v:Settings):boolean{
  const fields=rules.get(b.id)
  if(fields){
    let when:Condition=fields.get(k)??1
    while(typeof when!=='number'){
      const [key,fallback,options]:[string,Condition,Record<string,Condition>]=when
      when=Object.hasOwn(options,v[key])?options[v[key]]:fallback
    }
    return when===1
  }
  switch(b.name){
    case 'Solver Configuration': {
      const local=v.UseLocalSolver==='on'
      const partition=local&&v.LocalSolverChoice==='NE_PARTITIONING_ADVANCER'
      const fixed=v.DoFixedCost==='on'
      if(k==='ConsistencyAbsTol'||k==='ConsistencyRelTol')return v.ConsistencyTolSource==='LOCAL'
      if(k==='LocalSolverChoice'||k==='LocalSolverSampleTime')return local
      if(k==='PartitionMemoryBudget')return partition&&v.PartitionStorageMethod==='EXHAUSTIVE'
      if(k.startsWith('Partition'))return partition
      if(k==='ResolveIndetEquations')return local&&!partition
      if(k==='FunctionEvalNumThread')return local&&!partition&&fixed&&v.ResolveIndetEquations==='off'
      if(k==='LinearAlgebraNumThread')return local&&v.LinearAlgebra==='Sparse'
      if(k==='MaxModeIter')return fixed&&!local
      if(k==='MaxNonlinIter'||k==='ComputeImpulses')return fixed
      if(k==='ImpulseIterations')return fixed&&v.ComputeImpulses==='on'
      if(k==='FilteringTimeConstant')return v.AutomaticFiltering==='on'
      if(k.startsWith('MultibodyLocalSolver'))return v.MultibodyUseLocalSolver==='on'
      break
    }
    case 'Simulink-PS Converter':
      if(k==='UdotUserProvided')return v.FilteringAndDerivatives==='provide'
      if(k==='SimscapeFilterOrder'||k==='InputFilterTimeConstant')return v.FilteringAndDerivatives==='filter'
      break
  }
  return true
}

export function activePorts(b:InstalledBlock,v:Settings){
  let ports:Port[]=[...b.ports]
  if(b.name==='Simulink-PS Converter'&&v.FilteringAndDerivatives==='provide'){
    if(+v.UdotUserProvided>=1)ports.push(['Port_2','signalIn'])
    if(+v.UdotUserProvided===2)ports.push(['Port_3','signalIn'])
  }
  if(b.name==='Thermal Mass'){
    if(v.num_ports==='two')ports.push(['N','thermal'])
    if(v.mass_type==='variable')ports.push(['Mdot','input'],['Tin','input'])
  }
  if(['Conductive Heat Transfer','Convective Heat Transfer'].includes(b.name)&&v.thermal_type.toLowerCase()==='variable')ports.push(['K','input'])
  if(b.name==='Temperature Sensor'&&v.temperature_measure==='absolute')ports=ports.filter(([p])=>p!=='B')
  if(b.name==='Flow Rate Source (TL)'){
    ports=ports.filter(([p])=>p!=='M')
    if(v.source_type==='controlled')ports.push([v.flow_type==='mass'?'M':'V','input'])
  }
  if(b.name==='Pressure & Temperature Sensor (TL)'){
    ports=[['A','thermal_liquid']]
    if(v.reference==='difference')ports.push(['B','thermal_liquid'])
    if(v.pressure==='true')ports.push([v.reference==='difference'?'P':v.pressure_spec==='Absolute'?'Pa':'Pg','output'])
    if(v.temperature==='true')ports.push(['T','output'])
  }
  if(b.name==='Reservoir (TL)'){
    if(v.pressure_input==='true')ports.push(['P','input'])
    if(v.temperature_input==='true')ports.push(['T','input'])
  }
  if(v.plateConnectivity==='doubleSided')ports.push(['Side2','thermal'])
  if(b.name==='Battery Equivalent Circuit'){
    if(v.ThermalModel==='LumpedThermalMass')ports.push(['H','thermal'])
    if(v.ThermalModel==='HeightDistributedMass')ports.push(['HDist','thermal'])
  }
  return ports
}

export function section(p:Field):[string,string]{
  if(p[6])return [p[6],p[6]==='Refrigeration Cycle'?'制冷循环':p[7]]
  const key=p[0]
  if(['air_fraction','R_air','air_dissolution_model','p_crit'].includes(key))return ['Entrained Air','混入空气']
  if(/_TL1$|_1$/.test(key))return ['Side 1','第 1 侧']
  if(/_TL2$|_2$/.test(key))return ['Side 2','第 2 侧']
  if(key.endsWith('_TL'))return ['Thermal Liquid','热液体']
  if(key.endsWith('_MA'))return ['Moist Air','湿空气']
  if(key.endsWith('_2P'))return ['Two-Phase Fluid','两相流体']
  if(key.endsWith('_G'))return ['Gas','气体']
  return ['Parameters','参数']
}
