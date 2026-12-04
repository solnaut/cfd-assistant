const cmu = 0.09

function requirePositive(values: number[]) {
  if (!values.every(value => Number.isFinite(value) && value > 0)) {
    throw new Error('该工况所需的物理量必须为有限正数。')
  }
}

function requireNonNegative(values: number[]) {
  if (!values.every(value => Number.isFinite(value) && value >= 0)) {
    throw new Error('该工况输入必须为有限非负数。')
  }
}

export function porousMediaCoefficients(
  samples: readonly [velocity: number, pressureDrop: number][],
  thickness: number,
  rho: number,
  mu: number,
) {
  requirePositive([thickness, rho, mu])
  requireNonNegative(samples.flat())
  if (samples.length !== 3) throw new Error('请输入三组表观速度和压降。')
  const scale = Math.max(...samples.map(([v]) => v))
  if (scale === 0) throw new Error('至少需要两个不同的正表观速度。')
  const x = samples.map(([v]) => v / scale)
  const y = samples.map(([, dp]) => dp / thickness)
  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
  const s2 = sum(x.map(v => v ** 2))
  const s3 = sum(x.map(v => v ** 3))
  const s4 = sum(x.map(v => v ** 4))
  const determinant = s2 * s4 - s3 ** 2
  if (determinant <= 1e-12 * s2 * s4) throw new Error('至少需要两个充分分离的正表观速度。')
  const y1 = sum(y.map((p, i) => p * x[i]))
  const y2 = sum(y.map((p, i) => p * x[i] ** 2))
  const a = (s4 * y1 - s3 * y2) / determinant
  const b = (s2 * y2 - s3 * y1) / determinant
  const tolerance = Math.max(...y) * 1e-10
  if (a < -tolerance || b < -tolerance) {
    throw new Error('拟合得到负阻力系数，请核对压降正方向、测量数据和 Darcy–Forchheimer 模型适用性。')
  }
  const linear = Math.abs(a) <= tolerance ? 0 : a
  const quadratic = Math.abs(b) <= tolerance ? 0 : b
  const mean = sum(y) / y.length
  const totalVariance = sum(y.map(p => (p - mean) ** 2))
  const squaredError = sum(y.map((p, i) => (p - linear * x[i] - quadratic * x[i] ** 2) ** 2))
  const viscousResistance = linear / scale / mu
  return {
    viscousResistance,
    inertialResistance: 2 * (quadratic / scale / scale) / rho,
    permeability: viscousResistance > 0 ? 1 / viscousResistance : null,
    rSquared: totalVariance > 0 ? 1 - squaredError / totalVariance : null,
  }
}

export function fanOperatingPoint(dpMax: number, qMax: number, kSys: number, midRatio = 0.75, area = 0.04) {
  requirePositive([dpMax, qMax, area])
  requireNonNegative([kSys])
  if (!(midRatio >= 0.25 && midRatio <= 0.75)) throw new Error('半流量压升比须在 0.25 至 0.75 之间，以保持风扇曲线单调。')
  const linear = 4 * (midRatio - 0.75)
  const quadratic = -1 - linear
  const system = kSys * qMax ** 2 / dpMax
  const normalizedFlow = 2 / (Math.sqrt(Math.max(0, linear ** 2 + 4 * (system - quadratic))) - linear)
  const flow = qMax * normalizedFlow
  const pressure = kSys * flow ** 2
  return {
    flow, pressure, airPower: flow * pressure,
    c0: dpMax, c1: dpMax * linear * (area / qMax), c2: dpMax * quadratic * (area / qMax) ** 2,
  }
}

export function thermalCoolingFlow(heat: number, deltaT: number, rho: number, cp: number, length: number, velocity: number, beta: number, gravity = 9.81) {
  requirePositive([heat, deltaT, rho, cp, length, velocity])
  requireNonNegative([gravity])
  if (!Number.isFinite(beta)) throw new Error('体膨胀系数必须是有限数值。')
  const massFlow = heat / (cp * deltaT)
  const richardson = gravity * beta * deltaT * length / velocity ** 2
  const magnitude = Math.abs(richardson)
  const regime = magnitude < 0.1 ? '强迫对流主导的参考工况' : magnitude <= 10 ? '混合对流参考区间' : '自然对流可能主导'
  return { massFlow, volumeFlow: massFlow / rho, resistance: deltaT / heat, richardson, regime }
}

export function compressibleIsentropicFlow(gamma: number, gasConstant: number, totalTemperature: number, totalPressure: number, mach: number) {
  requirePositive([gasConstant, totalTemperature, totalPressure])
  requireNonNegative([mach])
  if (!Number.isFinite(gamma) || gamma <= 1) throw new Error('比热比 γ 必须大于 1。')
  const temperature = totalTemperature / (1 + (gamma - 1) / 2 * mach ** 2)
  const pressure = totalPressure * (temperature / totalTemperature) ** (gamma / (gamma - 1))
  const soundSpeed = Math.sqrt(gamma * gasConstant * temperature)
  return { temperature, pressure, density: pressure / (gasConstant * temperature), soundSpeed, velocity: mach * soundSpeed,
    criticalPressureRatio: (2 / (gamma + 1)) ** (gamma / (gamma - 1)) }
}

export function radiationOpticalThickness(absorption: number, scattering: number, length: number) {
  requireNonNegative([absorption, scattering])
  requirePositive([length])
  const extinction = absorption + scattering
  const opticalThickness = extinction * length
  let recommendation = 'DO 可覆盖一般参与性介质工况。'
  if (extinction === 0) recommendation = '非参与性介质可考虑 S2S。'
  else if (opticalThickness > 3) recommendation = '光学厚介质可比较 Rosseland、P1 与 DO，另核对近壁与局部辐射源。'
  else if (opticalThickness > 1) recommendation = '可比较 P1 与 DO，定向辐射优先核对 DO。'
  else if (opticalThickness <= 0.01) recommendation = '介质近透明；若已确认介质吸收和散射可忽略，可考虑 S2S，否则使用 DO。'
  return { extinction, opticalThickness, albedo: extinction > 0 ? scattering / extinction : null, recommendation }
}

const resourceLevels = {
  basic: { ram: 1.5, disk: [0.12, 0.3] },
  'thermal-turbulent': { ram: 2, disk: [0.18, 0.5] },
  'multiphase-radiation-species': { ram: 3, disk: [0.3, 0.9] },
} as const

export function meshComputeResource(cellsM: number, coupling: string, complexity: string, cellsPerCoreK: number) {
  requirePositive([cellsM, cellsPerCoreK])
  const level = resourceLevels[complexity as keyof typeof resourceLevels]
  if (!Object.hasOwn(resourceLevels, complexity) || !['segregated', 'coupled'].includes(coupling)) throw new Error('请选择有效的求解器和模型复杂度。')
  const ramPerMillion = level.ram * (coupling === 'coupled' ? 1.25 : 1)
  return {
    ramMin: cellsM * ramPerMillion,
    ramMax: cellsM * Math.min(4.5, ramPerMillion * 1.3),
    cores: Math.max(1, Math.round(cellsM * 1000 / cellsPerCoreK)),
    diskMin: cellsM * level.disk[0],
    diskMax: cellsM * level.disk[1],
  }
}

export function inletTurbulence(speed: number, intensityPercent: number, density: number, viscosity: number,
  scale: { diameter: number } | { viscosityRatio: number }) {
  if (intensityPercent > 100) throw new Error('湍流强度应按百分数输入，范围为 0 至 100（不含 0）。')
  const k = 1.5 * (speed * intensityPercent / 100) ** 2
  const omega = 'diameter' in scale
    ? Math.sqrt(k) / (cmu ** 0.25 * 0.07 * scale.diameter)
    : density * k / (viscosity * scale.viscosityRatio)
  return {
    k,
    omega,
    epsilon: cmu * k * omega,
    length: Math.sqrt(k) / (cmu ** 0.25 * omega),
    viscosityRatio: density * k / (viscosity * omega),
  }
}

export function gridConvergence(dimension: number, cells: number[], values: number[]) {
  const [fine, medium, coarse] = cells
  const [phi1, phi2, phi3] = values
  if (!(Number.isSafeInteger(fine) && Number.isSafeInteger(medium) && Number.isSafeInteger(coarse) && fine > medium && medium > coarse && coarse > 0)) {
    throw new Error('单元数须为正整数，且细网格 > 中网格 > 粗网格。')
  }
  const delta21 = phi2 - phi1
  const delta32 = phi3 - phi2
  const resolution = Math.max(...values.map(Math.abs)) * 1e-12
  if (Math.abs(delta21) <= resolution || Math.abs(delta32) <= resolution) {
    throw new Error('相邻网格结果相同或差异过小。请核对输出精度及迭代误差。')
  }
  if (Math.sign(delta21) !== Math.sign(delta32)) {
    throw new Error('三个结果呈振荡趋势，无法用当前单调 Richardson 模型计算 GCI。请增加网格级别并检查迭代误差。')
  }
  if (phi1 === 0 || phi2 === 0) throw new Error('细网格或中网格结果为零，无法计算相对 GCI 百分比。')

  const log21 = Math.log(fine / medium) / dimension
  const log32 = Math.log(medium / coarse) / dimension
  const ratio = delta32 / delta21
  if (!Number.isFinite(ratio) || ratio <= log32 / log21) throw new Error('当前数据不产生可用的正表观收敛阶，请检查细化路径及监测量。')

  // For φ(h) = φ₀ + C hᵖ the ratio of successive differences grows with p.
  function differenceRatio(order: number) {
    const coarseStep = order * log32
    const fineStep = order * log21
    return Math.exp(coarseStep) * (-Math.expm1(-coarseStep)) / (-Math.expm1(-fineStep))
  }
  let high = 1
  while (differenceRatio(high) < ratio) high *= 2
  let low = 0
  for (let i = 0; i < 64; i++) {
    const mid = (high + low) / 2
    if (differenceRatio(mid) < ratio) low = mid
    else high = mid
  }
  const order = (high + low) / 2
  const fineCorrection = delta21 / Math.expm1(order * log21)
  const mediumCorrection = delta32 / Math.expm1(order * log32)
  const gciFine = 125 * Math.abs(fineCorrection / phi1)
  const gciMedium = 125 * Math.abs(mediumCorrection / phi2)
  return {
    order,
    extrapolation: phi1 - fineCorrection,
    gciFine,
    gciMedium,
    rangeRatio: gciMedium / (Math.exp(order * log21) * gciFine),
    ratio21: Math.exp(log21),
    ratio32: Math.exp(log32),
    approximateError: 100 * Math.abs(delta21 / phi1),
  }
}
