import { materialProperties } from '../knowledge/materialProperties'

export const propertyFields = {
  rho: { label: '密度 ρ', unit: 'kg/m³' },
  cp: { label: '定压比热 cₚ', unit: 'J/(kg·K)' },
  k: { label: '导热系数 k', unit: 'W/(m·K)' },
  mu: { label: '动力黏度 μ', unit: 'Pa·s' },
  nu: { label: '运动黏度 ν', unit: 'm²/s' },
  alpha: { label: '热扩散率 α', unit: 'm²/s' },
  Pr: { label: 'Prandtl 数 Pr', unit: '1' },
  beta: { label: '等压体膨胀系数 β', unit: '1/K' },
} as const

export type PropertyKey = keyof typeof propertyFields
export type PropertyPoint = readonly [temperatureK: number, value: number]

export function getMaterialPropertyTable(id: string) {
  const material = materialProperties.find(entry => entry.id === id)
  if (!material) throw new Error('请选择有效的材料。')
  return material
}

export function evaluateMaterialProperties(materialId: string, tempK: number) {
  if (!Number.isFinite(tempK) || tempK <= 0) throw new Error('绝对温度必须为有限正数。')
  const material = getMaterialPropertyTable(materialId)
  const { rows } = material
  const min = rows[0][0]
  const max = rows[rows.length - 1][0]
  const temperatureK = Math.max(min, Math.min(max, tempK))
  const high = Math.max(1, rows.findIndex(row => row[0] >= temperatureK))
  const lower = rows[high - 1]
  const upper = rows[high]
  const fraction = (temperatureK - lower[0]) / (upper[0] - lower[0])
  const interpolate = (column: 1 | 2 | 3 | 4 | 5) => {
    const a = lower[column]
    const b = upper[column]
    return a === null || b === null ? null : a + (b - a) * fraction
  }
  const rho = interpolate(1)!
  const cp = interpolate(2)!
  const k = interpolate(3)!
  const mu = interpolate(4)
  return {
    material, temperatureK,
    warning: tempK === temperatureK ? null : `超出 ${min}–${max} K 的表格温区，按边界 ${temperatureK} K 显示。`,
    rho, cp, k, mu, nu: mu === null ? null : mu / rho, alpha: k / (rho * cp),
    Pr: mu === null ? null : mu * cp / k, beta: interpolate(5)!,
  }
}

function solveWithPivot(matrix: number[][]) {
  const size = matrix.length
  for (let column = 0; column < size; column++) {
    let pivot = column
    for (let row = column + 1; row < size; row++) {
      if (Math.abs(matrix[row][column]) > Math.abs(matrix[pivot][column])) pivot = row
    }
    if (Math.abs(matrix[pivot][column]) < 1e-12) throw new Error('多项式拟合矩阵退化。')
    ;[matrix[column], matrix[pivot]] = [matrix[pivot], matrix[column]]
    for (let row = column + 1; row < size; row++) {
      const factor = matrix[row][column] / matrix[column][column]
      for (let j = column; j <= size; j++) matrix[row][j] -= factor * matrix[column][j]
    }
  }
  const solution = Array<number>(size).fill(0)
  for (let row = size - 1; row >= 0; row--) {
    let rhs = matrix[row][size]
    for (let j = row + 1; j < size; j++) rhs -= matrix[row][j] * solution[j]
    solution[row] = rhs / matrix[row][row]
  }
  return solution
}

export function evaluatePolynomial(coefficients: readonly number[], tempK: number) {
  return coefficients.reduceRight((value, coefficient) => value * tempK + coefficient, 0)
}

function expandTemperatureBasis(coefficients: number[], center: number, scale: number) {
  // Repeated substitution of x = (T - center) / scale preserves the coefficient order.
  return coefficients.reduceRight<number[]>((current, coefficient) => {
    const result = Array<number>(current.length + 1).fill(0)
    result[0] = coefficient
    current.forEach((value, power) => {
      result[power] -= center / scale * value
      result[power + 1] += value / scale
    })
    return result
  }, [])
}

export function fitFluentProperty(materialId: string, propKey: PropertyKey, tMin: number, tMax: number, degree: number) {
  const material = getMaterialPropertyTable(materialId)
  const field = propertyFields[propKey]
  if (!field || !Object.hasOwn(propertyFields, propKey)) throw new Error('请选择有效的物性。')
  if (!Number.isFinite(tMin) || !Number.isFinite(tMax) || tMin >= tMax) throw new Error('拟合温区下限必须小于上限。')
  if (tMin < material.rows[0][0] || tMax > material.rows[material.rows.length - 1][0]) throw new Error('拟合温区必须位于物性表的有效范围内。')
  if (![2, 3, 4].includes(degree)) throw new Error('请选择 2 至 4 阶多项式。')

  const point = (t: number): PropertyPoint => {
    const value = evaluateMaterialProperties(materialId, t)[propKey]
    if (value === null) throw new Error('该材料没有此属性。')
    return [t, value]
  }
  const knots = material.rows.map(row => row[0]).filter(t => t > tMin && t < tMax)
  const piecewiseLinear = [tMin, ...knots, tMax].map(point)
  const grid = Array.from({ length: 129 }, (_, i) => point(i === 128 ? tMax : tMin + (tMax - tMin) * i / 128))
  const scale = (tMax - tMin) / 2
  const center = tMin + scale
  const normalized = grid.map(([t, y]) => [(t - center) / scale, y])
  const size = degree + 1
  const moments = Array.from({ length: 2 * degree + 1 }, (_, d) => normalized.reduce((s, [x]) => s + x ** d, 0))
  const matrix = Array.from({ length: size }, (_, i) => [
    ...moments.slice(i, i + size),
    normalized.reduce((s, [x, y]) => s + y * x ** i, 0),
  ])
  const normalizedCoefficients = solveWithPivot(matrix)
  const coefficients = expandTemperatureBasis(normalizedCoefficients, center, scale).map(value => Number(value.toPrecision(16)))
  const mean = grid.reduce((s, [, y]) => s + y, 0) / grid.length
  const variance = grid.reduce((s, [, y]) => s + (y - mean) ** 2, 0)
  const maxAbs = Math.max(...grid.map(([, y]) => Math.abs(y)))
  const polynomial = grid.map(([t]): PropertyPoint => [t, evaluatePolynomial(coefficients, t)])
  const exportError = Math.max(...polynomial.map(([t, y]) => Math.abs(y - evaluatePolynomial(normalizedCoefficients, (t - center) / scale))))
  if (!Number.isFinite(exportError) || exportError > Math.max(maxAbs, Number.MIN_VALUE) * 1e-6) {
    throw new Error('以绝对温度为基底导出时精度损失过大。请扩大温区或降低阶数。')
  }
  const squaredError = polynomial.reduce((s, [, y], i) => s + (y - grid[i][1]) ** 2, 0)
  const rSquared = variance <= grid.length * (maxAbs * 1e-14) ** 2 ? 1 : 1 - squaredError / variance
  const comparison = [...grid, ...piecewiseLinear]
  const relativeError = comparison.filter(([, y]) => Math.abs(y) > maxAbs * 1e-8)
    .map(([t, y]) => 100 * Math.abs((evaluatePolynomial(coefficients, t) - y) / y))
  const maxRelErrorPct = relativeError.length ? Math.max(...relativeError) : null
  const warnings: string[] = []
  if (comparison.some(([, y]) => y <= 0) && comparison.some(([, y]) => y >= 0)) {
    warnings.push('物性经过零值，零点附近的相对误差不稳定。请结合曲线与绝对偏差核对。')
  }
  if (['rho', 'cp', 'k', 'mu', 'nu', 'alpha', 'Pr'].includes(propKey) && polynomial.some(([, y]) => y <= 0)) {
    warnings.push('多项式在拟合区间出现非正值，请缩小温区或改用分段线性。')
  }
  const piecewiseText = piecewiseLinear.map(([t, y]) => `${t}\t${Number(y.toPrecision(12))}`).join('\n')
  const polynomialText = coefficients.join('\n')
  return {
    piecewiseLinear, coefficients, polynomial, rSquared, maxRelErrorPct, warnings, piecewiseText, polynomialText,
    fluentText: [
      `${material.name} · ${field.label} (${field.unit}) · ${tMin}–${tMax} K`,
      'Piecewise-Linear · T [K]\t值', piecewiseText, '',
      'Polynomial · c0, c1, …（按 T [K] 升幂）', polynomialText,
    ].join('\n'),
  }
}
