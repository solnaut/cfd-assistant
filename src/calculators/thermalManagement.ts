import { labs } from '../knowledge/thermalLabsMatlab'
import type { LabId, LabOutput } from '../models/thermalManagement'

export function labDefaults(id: LabId) {
  return Object.fromEntries(labs[id].fields.map(([k,,,v]) => [k,String(v)]))
}

export function evaluateLab(id: LabId, draft: Record<string,string>): LabOutput {
  const p: Record<string,number> = {}
  for (const [key,label,,,min,max] of labs[id].fields) {
    const raw = draft[key]?.trim()
    const v = Number(raw)
    if (!raw || !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw) || !Number.isFinite(v))
      throw new Error(label + '请输入有限数值。')
    if (min === undefined ? v <= 0 : v < min) throw new Error(label + (min === undefined ? '必须大于零。' : '不能低于 ' + min))
    if (max !== undefined && v > max) throw new Error(label + '不能超过 ' + max)
    if (['ns','np','horizon'].includes(key) && !Number.isInteger(v)) throw new Error(label + '必须为整数。')
    p[key] = v
  }
  const result = solve(id,p)
  if (result.metrics.some(([,v]) => !Number.isFinite(v)) || result.temperatures?.some(v => !Number.isFinite(v)))
    throw new Error('输入超出可计算范围，请核对数值和单位。')
  return result
}

function cellHeat(p: Record<string,number>) {
  return (p.current/p.np)**2*p.res/1000
}

function solve(id: LabId, p: Record<string,number>): LabOutput {
  const { q,ta,r,c,time,cp,tin,rho } = p
  switch (id) {
    case 'plate': {
      const loss = cellHeat(p)*p.ns*p.np
      const out = tin+loss/p.m/cp
      const hotspot = (tin+out)/2 + loss*r
      const pump = p.dp*p.m/p.eta
      return { metrics:[['整包欧姆热',loss,'W'],['出口混合温度',out,'°C'],['估计热点',hotspot,'°C'],['泵输入功率',pump,'W']] }
    }
    case 'rc': {
      const end = ta + q*r
      const value = (t: number) => p.start + (end-p.start)*-Math.expm1(-t/(r*c))
      return { metrics:[['时间常数',r*c,'s'],['观测温度',value(time),'°C'],['稳态温度',end,'°C']],
        temperatures:Array.from({ length:101 },(_,i) => value(time*i/100)) }
    }
    case 'wall': {
      const layer = p.l/1000/p.k/p.a
      const film = 1/(p.h*p.a)
      return { metrics:[['材料温降',q*layer,'K'],['接触温降',q*p.contact,'K'],['对流温降',q*film,'K'],['热端温度',ta+q*(layer+film+p.contact),'°C']] }
    }
    case 'radiation': {
      const net = 5.670374419e-8*p.eps*((p.ts+273.15)**4-(p.sur+273.15)**4)
      return { metrics:[['净热流密度',net,'W/m²'],['净辐射功率',net*p.a,'W']] }
    }
    case 'liquid': {
      const rise = q/p.m/cp
      return { metrics:[['体积流量',60000*p.m/rho,'L/min'],['温升',rise,'K'],['出口温度',tin+rise,'°C']] }
    }
    case 'pump': {
      const hydraulic = p.dp*p.flow/60
      return { metrics:[['液压功率',hydraulic,'W'],['输入功率',hydraulic/p.eta,'W']] }
    }
    case 'exchanger': {
      if (p.hot < p.cold) throw new Error('热侧入口温度不能低于冷侧。')
      const duty = p.eff*Math.min(p.cc,p.ch)*(p.hot-p.cold)
      return { metrics:[['换热量',duty,'W'],['热侧出口',p.hot-duty/p.ch,'°C'],['冷侧出口',p.cold+duty/p.cc,'°C']] }
    }
    case 'air': {
      const rate = p.volume*rho/3600
      return { metrics:[['质量流量',rate,'kg/s'],['空气温升',q/rate/cp,'K'],['排风温度',tin+q/rate/cp,'°C']] }
    }
    case 'cycle': {
      const heat = p.evap+p.power
      return { metrics:[['冷凝放热',heat,'W'],['循环制冷 COP',p.evap/p.power,''],['循环制热 COP',heat/p.power,''],['系统制冷 COP',p.evap/(p.power+p.aux),'']] }
    }
    case 'cell': {
      const current = p.current/p.np
      const loss = cellHeat(p)
      return { metrics:[['单体电流',current,'A'],['单体欧姆热',loss,'W'],['整包欧姆热',loss*p.ns*p.np,'W']] }
    }
    case 'junction': {
      const tj = ta+p.loss*(p.jc+p.cs+p.sa)
      return { metrics:[['散热器温度',ta+p.loss*p.sa,'°C'],['结温',tj,'°C'],['温度余量',p.limit-tj,'K']] }
    }
    case 'balance': {
      const net = (p.input-p.out)*time
      return { metrics:[['净输入',net,'J'],['储热变化',c*p.rise,'J'],['残差',net-c*p.rise,'J']] }
    }
    case 'fit': {
      const tau = p.cross-p.on
      if (tau <= 0) throw new Error('达到特征温升的时刻应晚于功率阶跃。')
      return { metrics:[['热阻',p.delta/p.power,'K/W'],['时间常数',tau,'s'],['热容',tau*p.power/p.delta,'J/K']] }
    }
    case 'spread': {
      const high = Math.max(p.t1,p.t2,p.t3)
      return { metrics:[['测点最高温',high,'°C'],['测点平均温', (p.t1+p.t2+p.t3)/3,'°C'],['最大温差',high-Math.min(p.t1,p.t2,p.t3),'K'],['温度余量',p.limit-high,'K']] }
    }
    case 'pi': {
      const needed = q-(p.target-ta)/r
      let integral = 0, temp = ta, cooling = 0
      const temperatures = [ta]
      // Exact single-node propagation over one second with a held actuator output.
      const fraction = -Math.expm1(-1/(r*c))
      for (let i=0; i<p.horizon; i++) {
        const error = temp-p.target
        const command = p.kp*error+integral
        cooling = Math.min(p.max,Math.max(0,command))
        if ((command < p.max || error < 0) && (command > 0 || error > 0)) integral += p.ki*error
        temp += (ta+r*(q-cooling)-temp)*fraction
        if (temp < -273.15) throw new Error('参数使模型低于绝对零度，已停止。请检查制冷上限和采样周期。')
        temperatures.push(temp)
      }
      return { metrics:[['维持目标所需制冷',needed,'W'],['峰值温度',Math.max(...temperatures),'°C'],[p.horizon + ' s 温度',temp,'°C'],['末段制冷',cooling,'W'],['末值减目标',temp-p.target,'K']],
        temperatures, message:needed > p.max ? '制冷能力不足，增大增益也不能维持目标。' : needed < 0 ? '达到目标还需要加热，本例只有冷却执行器。' : '稳态制冷能力覆盖目标。还需检查超调、振荡和末端偏差。' }
    }
  }
}
