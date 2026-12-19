import type { Desktop, Draft, Parameter, Parameters, ResponseRun, Solver } from '../models/matlabLesson'

export function parseParameters(draft: Draft, solver: Solver): Parameters {
  const p = {} as Parameters
  for (const key of Object.keys(draft) as Parameter[]) {
    const raw = draft[key].trim()
    const value = Number(raw)
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw) || !Number.isFinite(value)
      || value < 0 || value > 1e6 || (key !== 't0' && value === 0))
      throw new Error(`${key} 请输入${key === 't0' ? '非负数' : '正数'}，上限为 10⁶。`)
    p[key] = value
  }
  const aligned = (t: number) => Math.abs(t / p.dt - Math.round(t / p.dt)) < 1e-8
  if (p.t0 >= p.stop) throw new Error('Step time 必须早于 Stop Time，才能观察阶跃后的响应。')
  const end = Math.round(p.stop / p.dt)
  if (end > 10000 || end < 1 || end <= Math.round(p.t0 / p.dt) || !aligned(p.stop) || !aligned(p.t0))
    throw new Error('本例要求 t0 和 stop 都落在 dt 采样点上，区间数为 1 至 10000。')
  if (solver === 'ode1' && p.dt > p.tau)
    throw new Error('本例限制 Euler 步长 dt ≤ tau，以保持单调响应。请减小步长。')
  return p
}

// Zero initial rise, unit DC gain after the static thermal resistance.
export function simulateHeating(draft: Draft, app: Desktop, solver: Solver = 'exact'): ResponseRun {
  const params = parseParameters(draft, solver)
  const { P, K, tau, t0, stop, dt } = params
  const t = Array.from({ length: Math.round(stop / dt) + 1 }, (_, i) => i * dt)
  const onset = Math.round(t0 / dt)
  let y = 0
  const dT = t.map((_, i) => {
    if (i <= onset) return 0
    if (solver === 'exact') return P * K * -Math.expm1(-((i - onset) * dt) / tau)
    y += (P * K - y) * (dt / tau)
    return y
  })
  return { app, params, solver, t, dT }
}

export function responseCsv({ t, dT }: ResponseRun) {
  return ['t_s,dT_K', ...t.map((v, i) => v + ',' + dT[i])].join('\r\n')
}

export function compareSamples(current: ResponseRun, previous: ResponseRun) {
  if (current.t.length !== previous.t.length || current.params.dt !== previous.params.dt) return null
  let peak = 0
  const difference = current.dT.map((v,i) => v - previous.dT[i])
  for (let i = 1; i < difference.length; i++) {
    if (Math.abs(difference[i]) > Math.abs(difference[peak])) peak = i
  }
  return { time: current.t[peak], delta: difference[peak], max: Math.abs(difference[peak]) }
}

export function displayNumber(v: number) {
  return String(Number(v.toPrecision(6)))
}

export function vector(run: ResponseRun, name: string) {
  if (name === 'u') return run.t.map(t => Math.max(0, t - run.params.t0))
  return name === 't' ? run.t : run.dT
}

export function queryResponse(input: string, run: ResponseRun) {
  const cmd = input.trim().replace(/;$/, '')
  if (Object.hasOwn(run.params, cmd)) return String(run.params[cmd as Parameter])
  const match = /^(mean|max|min|length|size)\((dT|t|u)\)$/.exec(cmd)
  if (match) {
    const values = vector(run,match[2])
    switch (match[1]) {
      case 'size': return '1   ' + values.length
      case 'length': return String(values.length)
      case 'max': return displayNumber(Math.max(...values))
      case 'min': return displayNumber(Math.min(...values))
      case 'mean': return displayNumber(values.reduce((a, b) => a + b, 0) / values.length)
    }
  }
  const index = /^(t|u|dT)\((\d+|end)\)$/.exec(cmd)
  if (index) {
    const values = vector(run,index[1])
    const i = index[2] === 'end' ? values.length : Number(index[2])
    return i >= 1 && i <= values.length ? displayNumber(values[i - 1]) : '索引超出范围，首项为 1。'
  }
  return '教学命令支持参数名、t(1)、dT(end)、size、length、mean、max、min、plot(t,dT)、clc 和 clear。'
}
