import { cfdPostFunctions, cfdPostLocations, cfdPostVariables } from '../models/cfdPostLesson'
import type { CfdPostCase, CfdPostChart, CfdPostExpression, CfdPostLocation, CfdPostPicture, CfdPostPoint, CfdPostQuery, CfdPostVariable, CfdPostWorkspace } from '../models/cfdPostLesson'

type Dimensions = [mass: number, length: number, time: number, temperature: number]
type Quantity = { value: number; dimensions: Dimensions }
type Result = { ok: true; value: number; unit: string; description: string } | { ok: false; error: string }
type PhysicalCase = Exclude<CfdPostCase, 'Difference'>
const dimensionless: Dimensions = [0, 0, 0, 0]
const units: Record<string, Dimensions> = {
  '1': dimensionless, kg: [1, 0, 0, 0], m: [0, 1, 0, 0], s: [0, 0, 1, 0],
  'm/s': [0, 1, -1, 0], Pa: [1, -1, -2, 0], K: [0, 0, 0, 1], 'Pa·s': [1, -1, -1, 0],
  'W/m²': [1, 0, -3, 0], N: [1, 1, -2, 0], W: [1, 2, -3, 0], 'W/(m²·K)': [1, 0, -3, -1],
}
export const cfdPostVariableUnits: Record<CfdPostVariable, string> = {
  Velocity: 'm/s', Pressure: 'Pa', 'Total Pressure': 'Pa', Temperature: 'K',
  'Turbulence Eddy Viscosity': 'Pa·s', 'Wall Yplus': '1', 'Wall Heat Flux': 'W/m²',
}

export function cfdPostInside([x, y, z]: CfdPostPoint) {
  return (Math.abs(x) <= 3.4 && y * y + z * z <= 1 + 1e-9) || (y >= 0 && y <= 2.8 && x * x + z * z <= 0.73 ** 2 + 1e-9)
}

export function isCfdPostWallVariable(variable: CfdPostVariable) { return variable === 'Wall Yplus' || variable === 'Wall Heat Flux' }
export function cfdPostField(variable: CfdPostVariable, point: CfdPostPoint, active: CfdPostCase, onWall = false): number | null {
  if (!cfdPostInside(point) || (isCfdPostWallVariable(variable) && !onWall)) return null
  if (active === 'Difference') return cfdPostField(variable, point, 'B', onWall)! - cfdPostField(variable, point, 'A', onWall)!
  const [x, y, z] = point
  const progress = (x + 3.4) / 6.8
  const junction = Math.exp(-(x * x + z * z) / 1.25)
  const radius = y > 1 ? Math.hypot(x, z) / 0.73 : Math.hypot(y, z)
  const optimized = active === 'B'
  const velocity = onWall ? 0 : (1.1 + 1.5 * Math.max(0, 1 - radius ** 2)) * (1 + (optimized ? 0.16 : 0.38) * junction) * (y > 1 ? 0.67 : 1)
  const pressure = 10_100 - (optimized ? 3_100 : 4_250) * Math.max(progress, y / 3.35) - 380 * junction + 125 * y + 250 * z
  switch (variable) {
    case 'Velocity': return velocity
    case 'Pressure': return pressure
    case 'Total Pressure': return pressure + 0.5 * 997 * velocity ** 2
    case 'Temperature': return 298 + progress * ((optimized ? 8.2 : 10.1) + 5 * radius ** 2) +
      (optimized ? 14.8 : 22) * junction * (0.42 + 0.58 * Math.min(1, radius)) + 1.2 * y + 0.7 * z
    case 'Turbulence Eddy Viscosity': return 0.0018 + (optimized ? 0.0056 : 0.0084) * junction + 0.0013 * Math.max(0, 1 - radius)
    case 'Wall Yplus': return 24 + 12 * progress + (optimized ? 12 : 28) * junction
    case 'Wall Heat Flux': return 820 + (optimized ? 850 : 670) * junction + 80 * progress
  }
}

const globalFields = [0, 0.33, 0.66, 1].flatMap(radius => Array.from({ length: 12 }, (_, i) => i * Math.PI / 6).flatMap(theta => {
  const c = Math.cos(theta) * radius
  const s = Math.sin(theta) * radius
  return Array.from({ length: 35 }, (_, i): { point: CfdPostPoint; wall: boolean } => ({ point: [(i - 17) / 5, c, s], wall: radius === 1 }))
    .concat(Array.from({ length: 15 }, (_, i) => ({ point: [c * 0.73, i / 5, s * 0.73], wall: radius === 1 })))
}))

const fieldBounds = new Map<string, [number, number]>()
export function cfdPostRange(variable: CfdPostVariable, values: number[], active: CfdPostCase, global: boolean): [number, number] {
  const useGlobal = global || values.length === 0
  const key = `${variable}:${active === 'Difference' ? 'delta' : 'absolute'}`
  const cached = useGlobal ? fieldBounds.get(key) : undefined
  if (cached) return [...cached]
  const cases: CfdPostCase[] = active === 'Difference' ? ['Difference'] : ['A', 'B']
  const samples = useGlobal ? cases.flatMap(c => globalFields.map(({ point, wall }) => cfdPostField(variable, point, c, wall)).filter(value => value !== null)) : values
  const min = Math.min(...samples)
  const max = Math.max(...samples)
  let bounds: [number, number] = min === max ? [min, max + Math.max(Math.abs(max) * 0.001, 1e-9)] : [min, max]
  if (active === 'Difference') {
    const extent = Math.max(Math.abs(min), Math.abs(max), 1e-9)
    bounds = [-extent, extent]
  }
  if (useGlobal) fieldBounds.set(key, bounds)
  return [...bounds]
}

function surface(location: CfdPostLocation) {
  const areas = { inlet: 0.00785, outlet: 0.00785, outlet_branch: 0.00418, wall_hot: 0.072, mid_plane: 0.026 }
  const area = areas[location] / 48
  return Array.from({ length: 48 }, (_, i) => {
    const theta = (i % 12) * Math.PI / 6
    const radius = Math.sqrt((Math.floor(i / 12) + 0.5) / 4)
    const c = radius * Math.cos(theta)
    const s = radius * Math.sin(theta)
    let point: CfdPostPoint
    switch (location) {
      case 'inlet': point = [-3.4, c, s]; break
      case 'outlet': point = [3.4, c, s]; break
      case 'outlet_branch': point = [c * 0.73, 2.8, s * 0.73]; break
      case 'wall_hot': point = [(i % 12 - 5.5) / 3, -0.8, i % 2 ? 0.6 : -0.6]; break
      case 'mid_plane': point = [(i % 12 - 5.5) / 2, (Math.floor(i / 12) - 1.5) / 2, 0]; break
    }
    return { point, area }
  })
}

const descriptions: Record<CfdPostQuery['fn'], string> = {
  massFlowAve: 'Σ(φ ρ uₙ ΔA) / Σ(ρ uₙ ΔA)', areaAve: 'Σ(φ ΔA) / ΣΔA',
  force: 'Σ(p nᵢ ΔA), pressure component along the selected surface normal direction',
  areaInt: 'Σ(φ ΔA)', minVal: 'Minimum sampled value', maxVal: 'Maximum sampled value',
}

function formatUnit(dimensions: Dimensions) {
  return Object.keys(units).find(unit => units[unit].every((n, i) => n === dimensions[i])) ??
    ['kg', 'm', 's', 'K'].map((symbol, i) => dimensions[i] === 1 ? symbol : dimensions[i] === 0 ? '' : `${symbol}^${dimensions[i]}`).filter(Boolean).join('·')
}

export function evaluateCfdPostQuery(query: CfdPostQuery, active: CfdPostCase): Result {
  const { fn, location, variable, direction } = query
  if (fn === 'massFlowAve' && (location === 'wall_hot' || location === 'mid_plane')) return { ok: false, error: 'Select a through-flow boundary with nonzero mass flux / 请选择有流量的边界。' }
  if (fn !== 'force' && isCfdPostWallVariable(variable) && location !== 'wall_hot') return { ok: false, error: 'This variable is defined on wall_hot / 该变量仅在热壁有效。' }
  if (fn === 'force' && location === 'mid_plane') return { ok: false, error: 'Select a boundary for pressure force / 请选择计算压力作用力的边界。' }
  const normal = { inlet: { X: -1 }, outlet: { X: 1 }, outlet_branch: { Y: 1 }, wall_hot: { Y: -0.8 }, mid_plane: {} }
  const directionFactor = (normal[location] as Partial<Record<typeof direction, number>>)[direction] ?? 0
  const cases: PhysicalCase[] = active === 'Difference' ? ['B', 'A'] : [active]
  const values = cases.map(which => {
    const samples = surface(location).map(({ point, area }) => ({
      area, value: cfdPostField(fn === 'force' ? 'Pressure' : variable, point, which, location === 'wall_hot')!,
      flux: 997 * (cfdPostField('Velocity', point, which) ?? 0) * area,
    }))
    if (fn === 'minVal') return Math.min(...samples.map(sample => sample.value))
    if (fn === 'maxVal') return Math.max(...samples.map(sample => sample.value))
    if (fn === 'force') return directionFactor * samples.reduce((sum, sample) => sum + sample.value * sample.area, 0)
    const weight = fn === 'massFlowAve' ? 'flux' : 'area'
    const weighted = samples.reduce((sum, sample) => sum + sample[weight] * sample.value, 0)
    return fn === 'areaInt' ? weighted : weighted / samples.reduce((sum, sample) => sum + sample[weight], 0)
  })
  const baseUnit = cfdPostVariableUnits[variable]
  const unit = fn === 'force' ? 'N' : fn === 'areaInt' ? formatUnit(units[baseUnit].map((n, i) => i === 1 ? n + 2 : n) as Dimensions) : baseUnit
  return { ok: true, value: values[0] - (values[1] ?? 0), unit, description: descriptions[fn] }
}

const queryPattern = /^(massFlowAve|areaAve|force|areaInt|minVal|maxVal)\s*\(([^()]*)\)\s*@\s*(?:CASE:([12])\.)?([a-z][a-z_0-9]*)/i
const tokenPattern = /^(?:(\d+(?:\.\d*)?|\.\d+)(?:[eE]([+-]?\d+))?\s*(?:\[([^\]]+)\])?|([A-Za-z_]\w*)|([()+\-*/^]))/
const namePattern = /^[A-Za-z_]\w{0,63}$/

export function evaluateCfdPostCel(formula: string, active: CfdPostCase, expressions: CfdPostExpression[] = [], caseBAvailable = true): Result {
  const quantities = new Map<string, Quantity>()
  const visiting = new Set<string>()
  function parse(source: string): Quantity {
    if (source.length > 1024) throw new Error('Expression exceeds 1024 characters.')
    let text = source.trim()
    let depth = 0
    const take = (character: string) => {
      text = text.trimStart()
      if (!text.startsWith(character)) return false
      text = text.slice(1)
      return true
    }
    function atom(): Quantity {
      if (take('(')) {
        const inner = read(0)
        if (!take(')')) throw new Error('Missing closing parenthesis.')
        return inner
      }
      const call = queryPattern.exec(text)
      if (call) {
        text = text.slice(call[0].length)
        const fn = cfdPostFunctions.find(item => item.toLowerCase() === call[1].toLowerCase())!
        const variable = fn === 'force' && call[2].trim() === '' ? 'Pressure' : cfdPostVariables.find(item => item === call[2].trim())
        const location = cfdPostLocations.find(item => item === call[4])
        if (!variable || !location) throw new Error('Unknown variable or location / 未知变量或位置。')
        if (call[3] === '2' && !caseBAvailable) throw new Error('Enable Case B first / 请先启用工况 B。')
        const queryCase = call[3] === '1' ? 'A' : call[3] === '2' ? 'B' : active
        const result = evaluateCfdPostQuery({ fn, location, variable, fluid: 'All Fluids', direction: 'X' }, queryCase)
        if (!result.ok) throw new Error(result.error)
        const dim = fn === 'areaInt' ? units[cfdPostVariableUnits[variable]].map((n, i) => i === 1 ? n + 2 : n) as Dimensions : units[result.unit]
        return { value: result.value, dimensions: dim }
      }
      const token = tokenPattern.exec(text)
      if (!token || token[5]) throw new Error('Expected a number, named expression, or function / 表达式语法错误。')
      text = text.slice(token[0].length)
      if (token[1]) {
        const unit = token[3]?.trim() ?? '1'
        if (!Object.hasOwn(units, unit)) throw new Error(`Unsupported unit [${unit}].`)
        return { value: Number(token[1] + (token[2] ? `e${token[2]}` : '')), dimensions: units[unit] }
      }
      const name = token[4]
      const cached = quantities.get(name)
      if (cached) return cached
      const found = expressions.find(expression => expression.name === name)
      if (!found) throw new Error(`Unknown expression ${name}.`)
      if (visiting.has(name) || visiting.size >= 24) throw new Error('Circular or deeply nested expression reference.')
      visiting.add(name)
      const result = parse(found.formula)
      visiting.delete(name)
      quantities.set(name, result)
      return result
    }
    function read(precedence: number): Quantity {
      depth += 1
      if (depth > 40) throw new Error('Expression is too deeply nested.')
      const sign = take('-') ? -1 : take('+') ? 1 : 0
      const first = sign ? read(3) : atom()
      let left = sign ? { ...first, value: sign * first.value } : first
      for (;;) {
        text = text.trimStart()
        const operator = text[0]
        const binding = operator === '^' ? 3 : operator === '*' || operator === '/' ? 2 : operator === '+' || operator === '-' ? 1 : 0
        if (!binding || binding < precedence) break
        text = text.slice(1)
        const right = read(operator === '^' ? binding : binding + 1)
        if (operator === '+' || operator === '-') {
          if (!left.dimensions.every((n, i) => n === right.dimensions[i])) throw new Error('Addition and subtraction require matching dimensions / 加减运算需量纲一致。')
          left = { ...left, value: left.value + (operator === '+' ? right.value : -right.value) }
        } else if (operator === '^') {
          if (right.dimensions.some(Boolean) || (left.dimensions.some(Boolean) && !Number.isInteger(right.value))) throw new Error('Use a dimensionless exponent and an integer power for quantities with units.')
          left = { value: left.value ** right.value, dimensions: left.dimensions.map(n => n * right.value) as Dimensions }
        } else {
          if (operator === '/' && right.value === 0) throw new Error('Division by zero / 除数为零。')
          const multiply = operator === '*'
          left = { value: multiply ? left.value * right.value : left.value / right.value,
            dimensions: left.dimensions.map((n, i) => n + (multiply ? right.dimensions[i] : -right.dimensions[i])) as Dimensions }
        }
      }
      depth -= 1
      return left
    }
    const result = read(0)
    if (text.trim()) throw new Error('Unexpected text after expression / 表达式含额外字符。')
    if (!Number.isFinite(result.value) || result.dimensions.some(value => !Number.isFinite(value))) throw new Error('Result is out of range.')
    return result
  }
  try {
    const result = parse(formula)
    return { ok: true, value: result.value, unit: formatUnit(result.dimensions), description: 'Teaching CEL result / 教学 CEL 结果' }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Invalid expression.' }
  }
}

export function validCfdPostExpressionName(name: string) { return namePattern.test(name) }

export const cfdPostLengthScale = 0.05
export function sampleCfdPostLine(chart: CfdPostChart, active: CfdPostCase) {
  const count = Math.max(2, Math.min(201, Math.round(chart.samples)))
  const [x, y, z] = chart.start
  const delta = chart.end.map((value, axis) => value - chart.start[axis])
  const length = Math.hypot(...delta) * cfdPostLengthScale
  return Array.from({ length: count }, (_, i) => {
    const fraction = i / (count - 1)
    const point: CfdPostPoint = [x + delta[0] * fraction, y + delta[1] * fraction, z + delta[2] * fraction]
    return { distance: length * fraction, point, value: cfdPostField(chart.variable, point, active) }
  })
}

export function cfdPostPictureSize({ width, height, dpi }: CfdPostPicture) {
  const valid = [width, height, dpi].every(Number.isInteger) && width >= 320 && width <= 8192 && height >= 240 && height <= 8192 &&
    width * height <= 24_000_000 && dpi >= 72 && dpi <= 2400
  return { valid, widthMm: dpi > 0 ? width * 25.4 / dpi : 0, heightMm: dpi > 0 ? height * 25.4 / dpi : 0 }
}

export function cfdPostChartSeries({ chart, comparison }: CfdPostWorkspace) {
  const cases = comparison.compare && chart.showBoth && comparison.active !== 'Difference' ? ['A', 'B'] as const : [comparison.active]
  return cases.map(active => ({ active, samples: sampleCfdPostLine(chart, active) }))
}

export function formatCfdPostValue(value: number) {
  return Number(value.toPrecision(5)).toString()
}
