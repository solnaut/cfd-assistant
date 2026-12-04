import { variableNames, zoneNames } from '../models/tecplotLesson'
import type { ColorMap, ContourSettings, Equation, ExtractProfile, FieldSample, IntegrationRequest,
  IntegrationResult, Point, TecplotState, Zone } from '../models/tecplotLesson'

export const domain = { xMin: -0.65, xMax: 4.05, yMin: -0.95, yMax: 0.95, span: 0.4 }
export const cylinder = { x: 1.37, y: 0.04, radius: 0.22 }
export const reference = { density: 1.225, speed: 20, pressure: 101325, temperature: 293.15 }
const tau = 2 * Math.PI
const square = (value: number) => value * value
export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
const gaussian = (value: number) => Math.exp(-square(value))

export function airfoilSurface(x: number, upper: boolean) {
  const thickness = 0.6 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x ** 2 + 0.2843 * x ** 3 - 0.1036 * x ** 4)
  return 0.08 * x * (1 - x) - 0.1 * x + (upper ? thickness : -thickness)
}

export function insideSolid({ x, y }: Point) {
  return Math.hypot(x - cylinder.x, y - cylinder.y) < cylinder.radius ||
    (x > 0 && x < 1 && y < airfoilSurface(x, true) && y > airfoilSurface(x, false))
}

export function inDomain({ x, y, z }: Point) {
  return x >= domain.xMin && x <= domain.xMax && y >= domain.yMin && y <= domain.yMax && Math.abs(z) <= domain.span / 2
}

function velocity({ x, y, z }: Point, time: number) {
  const dx = x - cylinder.x
  const dy = y - cylinder.y
  const distance = Math.max(cylinder.radius, Math.hypot(dx, dy))
  const influence = square(cylinder.radius / distance)
  const downstream = Math.max(0, dx - cylinder.radius)
  const wakeCenter = 0.13 * Math.sin(5.7 * downstream - 2 * time) * (1 - Math.exp(-3 * downstream))
  const wake = (1 - Math.exp(-8 * downstream)) * Math.exp(-0.46 * downstream) *
    gaussian((dy - wakeCenter) / (0.115 + 0.14 * downstream))
  const airfoil = gaussian((x - 0.36) / 0.49) * (gaussian((y - 0.12) / 0.18) - 0.7 * gaussian((y + 0.17) / 0.16))
  const wall = 1 - 0.85 * Math.exp(-Math.max(0, domain.yMax - Math.abs(y)) / 0.075)
  const u = reference.speed * wall * (1 - influence * (square(dx) - square(dy)) / square(distance) - 0.76 * wake + 0.29 * airfoil)
  const v = wall * (-2 * reference.speed * influence * dx * dy / square(distance) +
    3.8 * wake * Math.sin(7 * downstream - 2 * time) - 2.2 * gaussian((x - 0.18) / 0.5) * gaussian(y / 0.3))
  return { u, v, w: 0.8 * Math.sin(Math.PI * z / domain.span) * wake, wake }
}

export function sampleField(point: Point, time = 0): FieldSample {
  const { x, y, z } = point
  const { u, v, w, wake } = velocity(point, time)
  const d = 0.002
  const omega = (velocity({ ...point, x: x + d }, time).v - velocity({ ...point, x: x - d }, time).v -
    velocity({ ...point, y: y + d }, time).u + velocity({ ...point, y: y - d }, time).u) / (2 * d)
  const speed = Math.hypot(u, v, w)
  const cp = 1 - square(speed / reference.speed)
  const temperature = reference.temperature + 53 * Math.exp(-Math.max(0, domain.yMax - Math.abs(y)) / 0.17) *
    (0.32 + 0.68 * (x - domain.xMin) / (domain.xMax - domain.xMin)) + 14 * wake
  return { X: x, Y: y, Z: z, U: u, V: v, W: w, P: reference.pressure + 0.5 * reference.density * square(reference.speed) * cp,
    T: temperature, VelocityMag: speed, Cp: cp, Vorticity: omega, OMEGA_Z: omega }
}

type Expression = (values: FieldSample) => number
const variablePattern = /^\{([A-Za-z_][A-Za-z_0-9]*)\}$/

function parseExpression(source: string, available: readonly string[]): Expression {
  if (source.length > 400) throw new Error('Equation exceeds 400 characters.')
  const tokens = source.match(/\{[A-Za-z_][A-Za-z_0-9]*\}|(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|\*\*|[+\-*/()]|\S/gi) ?? []
  let index = 0

  function atom(): Expression {
    const token = tokens[index++]
    if (token === '(') {
      const expression = sum()
      if (tokens[index++] !== ')') throw new Error('Missing closing parenthesis.')
      return expression
    }
    const name = token?.match(variablePattern)?.[1]
    if (name) {
      if (!available.includes(name)) throw new Error('Unknown variable {' + name + '}.')
      return (values) => values[name]
    }
    if (token && Number.isFinite(Number(token))) return () => Number(token)
    throw new Error('Expected a number, {Variable}, or parenthesis.')
  }

  function unary(): Expression {
    const sign = tokens[index]
    if (sign === '+' || sign === '-') {
      index++
      const value = unary()
      return (values) => (sign === '-' ? -1 : 1) * value(values)
    }
    const base = atom()
    if (tokens[index] !== '**') return base
    index++
    const exponent = unary()
    return (values) => base(values) ** exponent(values)
  }

  function product(): Expression {
    let expression = unary()
    while (tokens[index] === '*' || tokens[index] === '/') {
      const op = tokens[index++]
      const left = expression
      const right = unary()
      expression = (values) => op === '*' ? left(values) * right(values) : left(values) / right(values)
    }
    return expression
  }

  function sum(): Expression {
    let expression = product()
    while (tokens[index] === '+' || tokens[index] === '-') {
      const op = tokens[index++]
      const left = expression
      const right = product()
      expression = (values) => op === '+' ? left(values) + right(values) : left(values) - right(values)
    }
    return expression
  }

  const expression = sum()
  if (index !== tokens.length) throw new Error('Unexpected token ' + tokens[index] + '.')
  return expression
}

export function availableVariables(equations: Equation[]) {
  return [...new Set([...variableNames, ...equations.map(({ variable }) => variable)])]
}

export function createSampler(equations: Equation[] = [], time = 0) {
  const names: string[] = [...variableNames, 'OMEGA_Z']
  const expressions = equations.map(({ variable, expression }) => {
    const evaluate = parseExpression(expression, names)
    names.push(variable)
    return { variable, evaluate }
  })
  return (point: Point) => {
    const result = sampleField(point, time)
    for (const { variable, evaluate } of expressions) result[variable] = evaluate(result)
    return result
  }
}

export function previewEquation(input: string, equations: Equation[], time = 0) {
  const match = /^\s*\{([A-Za-z_][A-Za-z_0-9]{0,31})\}\s*=\s*(.+?)\s*$/.exec(input)
  if (!match) throw new Error('Use {Variable} = expression.')
  const [, variable, expression] = match
  if (['X', 'Y', 'Z', 'OMEGA_Z', '__proto__', 'constructor', 'prototype'].includes(variable)) {
    throw new Error('This variable is reserved.')
  }
  const next = [...equations]
  const existing = next.findIndex((equation) => equation.variable === variable)
  if (existing >= 0) next[existing] = { variable, expression }
  else next.push({ variable, expression })
  if (next.length > 32) throw new Error('Maximum 32 derived equations.')
  const sample = createSampler(next, time)
  const points = zoneQuadrature('Fluid_Domain').map(({ point }) => point)
  const values = points.map((point) => {
    const result = sample(point)
    const invalid = next.find((equation) => !Number.isFinite(result[equation.variable]))
    if (invalid) throw new Error('Non-finite result for {' + invalid.variable + '} on a teaching sample.')
    return result[variable]
  })
  return { variable, equations: next, min: Math.min(...values), max: Math.max(...values), value: values[0] }
}

const palettes: Record<ColorMap, string[]> = {
  Viridis: ['#440154', '#472d7b', '#38588c', '#277f8e', '#1fa187', '#4ac16d', '#a0da39', '#fde725'],
  'Diverging Blue-Red': ['#263d91', '#5080bb', '#a8c9e1', '#f8f5eb', '#efaa96', '#ca5146', '#801e37'],
  Magma: ['#120c22', '#39106a', '#741b81', '#b7357b', '#ed635d', '#ffa975', '#fcf4b4'],
  'Small Rainbow': ['#2639a5', '#037bc2', '#29bb96', '#a6d54f', '#ffe442', '#eb5c38', '#9c233d'],
  Grayscale: ['#202124', '#fafafa'],
}

export function contourLevelBands(contour: ContourSettings) {
  const { min, max } = contour
  const count = clamp(Math.round(contour.levels), 2, 64)
  if (!Number.isFinite(max - min) || max <= min) throw new Error('Contour range requires minimum < maximum and a finite span.')
  return Array.from({ length: count }, (_, index) => min + (max - min) * index / (count - 1))
}

export function contourColor(value: number, settings: ContourSettings) {
  if (!Number.isFinite(value)) return '#879299'
  const colors = palettes[settings.colorMap]
  const normalized = clamp((value - settings.min) / (settings.max - settings.min), 0, 1)
  const bands = settings.levels - 1
  const t = settings.banded ? (Math.min(bands - 1, Math.floor(normalized * bands)) + 0.5) / bands : normalized
  const position = t * (colors.length - 1)
  const first = Math.min(colors.length - 2, Math.floor(position))
  const rgb = [1, 3, 5].map((index) => {
    const a = parseInt(colors[first].slice(index, index + 2), 16)
    const b = parseInt(colors[first + 1].slice(index, index + 2), 16)
    return Math.round(a + (b - a) * (position - first)).toString(16).padStart(2, '0')
  })
  return '#' + rgb.join('')
}

export const variableUnits: Record<string, string> = {
  X: 'm', Y: 'm', Z: 'm', U: 'm/s', V: 'm/s', W: 'm/s', VelocityMag: 'm/s',
  P: 'Pa', T: 'K', Cp: '1', Vorticity: '1/s', T_star: '1',
}
export const formatValue = (value: number) => Number.isFinite(value) ? Number(value.toPrecision(6)).toString() : '—'

export function extractXY(profile: ExtractProfile, equations: Equation[] = [], time = 0) {
  const sample = createSampler(equations, time)
  const { start, end, kind, variable } = profile
  const samples = clamp(Math.round(profile.samples), 2, 401)
  const length = Math.hypot(end.x - start.x, end.y - start.y, end.z - start.z)
  const surfaces = kind === 'Chord Cp' ? ['Upper surface', 'Lower surface'] : [kind === 'Wake U/U_inf' ? 'Wake profile' : 'Polyline']
  const series = surfaces.map((name, surface) => ({
    name,
    points: Array.from({ length: samples }, (_, i) => {
      const t = i / (samples - 1)
      const point = kind === 'Chord Cp'
        ? { x: t, y: airfoilSurface(t, surface === 0), z: 0 }
        : { x: start.x + (end.x - start.x) * t, y: start.y + (end.y - start.y) * t, z: start.z + (end.z - start.z) * t }
      const value = inDomain(point) && (kind === 'Chord Cp' || !insideSolid(point)) ? sample(point)[variable] : NaN
      return { point, x: kind === 'Chord Cp' ? t : kind === 'Wake U/U_inf' ? point.y : t * length,
        y: kind === 'Wake U/U_inf' ? value / reference.speed : value }
    }),
  }))
  return { series, xLabel: kind === 'Chord Cp' ? 'x/c' : kind === 'Wake U/U_inf' ? 'Y [m]' : 'Distance [m]',
    yLabel: kind === 'Wake U/U_inf' ? 'U/U_inf' : variable + (variableUnits[variable] && variableUnits[variable] !== '1' ? ' [' + variableUnits[variable] + ']' : ''),
    invertY: kind === 'Chord Cp' }
}

type QuadraturePoint = { point: Point; area: number; normalX: number; normalY: number }

function zoneQuadrature(zone: Zone): QuadraturePoint[] {
  if (zone === 'Wall_Surface') {
    const n = 192
    return Array.from({ length: n }, (_, i) => {
      const theta = tau * (i + 0.5) / n
      const r = cylinder.radius + 0.0001
      const normalX = Math.cos(theta)
      const normalY = Math.sin(theta)
      return { point: { x: cylinder.x + r * normalX, y: cylinder.y + r * normalY, z: 0 },
        area: tau * cylinder.radius * domain.span / n, normalX, normalY }
    })
  }
  const nx = zone === 'Wake_Slice' ? 12 : 92
  const ny = 56
  const dx = (zone === 'Wake_Slice' ? domain.span : domain.xMax - domain.xMin) / nx
  const dy = (domain.yMax - domain.yMin) / ny
  return Array.from({ length: nx * ny }, (_, i) => {
    const along = (i % nx + 0.5) * dx
    const y = domain.yMin + (Math.floor(i / nx) + 0.5) * dy
    const point = zone === 'Wake_Slice' ? { x: 2.4, y, z: along - domain.span / 2 } : { x: domain.xMin + along, y, z: 0 }
    return { point, area: dx * dy, normalX: Number(zone === 'Wake_Slice'), normalY: 0 }
  }).filter(({ point }) => !insideSolid(point) && (zone !== 'Near_Wall_Zone' || Math.abs(point.y) > 0.75))
}

export function zoneStatistics(zone: Zone, variable: string, equations: Equation[] = [], time = 0) {
  const sample = createSampler(equations, time)
  const values = zoneQuadrature(zone).map(({ point }) => sample(point)[variable]).filter(Number.isFinite)
  return { count: values.length, min: Math.min(...values), max: Math.max(...values),
    mean: values.reduce((total, value) => total + value, 0) / values.length }
}

export function performIntegration(request: IntegrationRequest, equations: Equation[] = [], time = 0): IntegrationResult {
  const { type, zone, variable } = request
  if (type === 'Mass Flow Rate' && zone !== 'Wake_Slice') throw new Error('Select Wake_Slice for the +X normal mass flux.')
  if (type === 'Force' && zone !== 'Wall_Surface') throw new Error('Select Wall_Surface for the cylinder pressure force.')
  const sample = createSampler(equations, time)
  const nodes = zoneQuadrature(zone)
  const area = nodes.reduce((total, node) => total + node.area, 0)
  const note = { Wake_Slice: 'X = 2.4 m · +X plane normal', Wall_Surface: 'Cylinder side · span 0.4 m',
    Fluid_Domain: 'XY mid-plane · solid cutouts omitted', Near_Wall_Zone: 'XY mid-plane · |Y| > 0.75 m' }[zone]
  if (type === 'Area') return { label: 'Area', value: area, unit: 'm²', note }
  let integral = 0
  let forceY = 0
  for (const { point, area: weight, normalX, normalY } of nodes) {
    const values = sample(point)
    if (type === 'Force') {
      const pressure = values.P - reference.pressure
      integral -= pressure * normalX * weight
      forceY -= pressure * normalY * weight
    } else {
      integral += (type === 'Mass Flow Rate' ? reference.density * values.U : values[variable]) * weight
    }
  }
  if (!Number.isFinite(integral)) throw new Error('The selected variable has undefined samples.')
  if (type === 'Mass Flow Rate') return { label: type, value: integral, unit: 'kg/s', note }
  if (type === 'Force') return { label: 'Pressure force magnitude', value: Math.hypot(integral, forceY), unit: 'N',
    note: note + ' · Fx ' + formatValue(integral) + ' N · Fy ' + formatValue(forceY) + ' N · pressure only' }
  const unit = variableUnits[variable] ?? 'variable units'
  return { label: variable + ' integral', value: integral, unit: unit === '1' ? 'm²' : unit + '·m²',
    mean: integral / area, meanUnit: unit, note }
}

export function streamlines(state: TecplotState) {
  const { seed, count } = state.stream
  const sample = createSampler(state.equations, state.time)
  return Array.from({ length: count }, (_, index) => {
    let point = { ...seed, y: seed.y + (index - (count - 1) / 2) * 0.145 }
    const trace: Point[] = []
    for (let step = 0; step < 165 && inDomain(point) && !insideSolid(point); step++) {
      trace.push(point)
      const a = sample(point)
      const scale = 0.037 / Math.max(0.01, Math.hypot(a.U, a.V, a.W))
      const b = sample({ x: point.x + a.U * scale / 2, y: point.y + a.V * scale / 2, z: point.z + a.W * scale / 2 })
      point = { x: point.x + b.U * scale, y: point.y + b.V * scale, z: point.z + b.W * scale }
    }
    return trace
  })
}

export function exportFileStem(input: string) {
  return input.trim().replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 80) || 'airfoil_cylinder'
}

const plotCommand = { '2D Cartesian': 'CARTESIAN2D', '3D Cartesian': 'CARTESIAN3D', 'XY Line': 'XYLINE' }
const yesNo = (flag: boolean) => flag ? 'YES' : 'NO'

function paletteCommands(palette: ColorMap) {
  const name = 'Flow Atlas ' + palette
  const stops = palettes[palette]
  return ['$!CREATECOLORMAP', `  NAME = "${name}"`, `  NUMCONTROLPOINTS = ${stops.length}`,
    ...stops.map((hex, index) => {
      const [r, g, b] = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16))
      const rgb = `R = ${r} G = ${g} B = ${b}`
      return `  CONTROLPOINT ${index + 1} { COLORMAPFRACTION = ${index / (stops.length - 1)} LEADRGB { ${rgb} } TRAILRGB { ${rgb} } }`
    }), `$!GLOBALCONTOUR 1 COLORMAPNAME = "${name}"`]
}

function makeStyleSnippet(state: TecplotState) {
  const { contour, layers } = state
  const active = zoneNames.flatMap((zone, index) => state.zones[zone].visible ? [index + 1] : [])
  const lines = [`$!PLOTTYPE = ${plotCommand[state.plotType]}`]
  if (state.plotType === 'XY Line') {
    lines.push('# Configure line mappings for the extracted data zone in Tecplot.')
    return lines
  }
  lines.push(...(['mesh', 'contour', 'shade', 'vector', 'scatter', 'edge'] as const)
    .map((layer) => `$!FIELDLAYERS SHOW${layer.toUpperCase()} = ${yesNo(layers[layer])}`))
  if (active.length) lines.push(`$!ACTIVEFIELDMAPS = [${active.join(',')}]`)
  else lines.push('$!ACTIVEFIELDMAPS -= [1-4]')
  const varNumber = availableVariables(state.equations).indexOf(contour.variable) + 1
  if (varNumber > 0) lines.push(`$!GLOBALCONTOUR 1 VAR = ${varNumber}`)
  const levels = contourLevelBands(contour)
  const fontPercent = 100 * contour.legendFont / 424
  lines.push(...paletteCommands(contour.colorMap), '$!CONTOURLEVELS NEW', '  CONTOURGROUP = 1', '  RAWDATA',
    String(levels.length), ...levels.map(String),
    `$!GLOBALCONTOUR 1 COLORMAPFILTER { COLORMAPDISTRIBUTION = ${contour.banded ? 'BANDED' : 'CONTINUOUS'} }`,
    `$!GLOBALCONTOUR 1 COLORMAPFILTER { CONTINUOUSCOLOR { CMIN = ${contour.min} CMAX = ${contour.max} } }`,
    `$!GLOBALCONTOUR 1 LEGEND { SHOW = ${yesNo(contour.legend)} XYPOS { X = ${contour.legendPosition === 'Left' ? 6 : 86} Y = 72 } NUMBERTEXTSHAPE { HEIGHT = ${fontPercent} } }`)
  return lines
}

export function generateTecplotLayout(state: TecplotState) {
  return ['#!MC 1410', '# Frame-style snippet for a Tecplot layout with its dataset already attached.',
    '# Paste into a layout saved by Tecplot. Native frame links and extracted line maps must be authored there.',
    `$!FRAMELAYOUT SHOWBORDER = YES`, ...makeStyleSnippet(state), ''].join('\n')
}

export function generateTecplotMacro(state: TecplotState) {
  const stem = exportFileStem(state.export.basename)
  const format = state.export.format === 'EPS' || state.export.format === 'PDF' ? state.export.format : 'PNG'
  const lines = ['#!MC 1410', '# Teaching macro template. Verify zone and variable indices with your own dataset.',
    '# Run in Tecplot with a matching dataset already loaded, or replace and uncomment the example read command.',
    '# $!READDATASET "airfoil_cylinder_flow.szplt"']
  lines.push(...state.equations.map(({ variable, expression }) => expression.includes('{OMEGA_Z}')
    ? `# Calculate {OMEGA_Z} with Analyze > Calculate Variables before applying {${variable}}.`
    : `$!ALTERDATA EQUATION = "{${variable}} = ${expression.replace(/\s+/g, ' ')}"`))
  lines.push(...makeStyleSnippet(state), '$!REDRAW', `$!SAVELAYOUT "${stem}.lay"`)
  if (format === 'PDF') lines.push('# Export PDF from the teaching workbench, or convert vector EPS to PDF.')
  const nativeFormat = format === 'PDF' ? 'EPS' : format
  lines.push('$!EXPORTSETUP', `  EXPORTFORMAT = ${nativeFormat}`, `  EXPORTFNAME = "${stem}.${nativeFormat.toLowerCase()}"`,
    '  EXPORTREGION = ALLFRAMES')
  if (nativeFormat === 'PNG') lines.push(`  IMAGEWIDTH = ${Math.round(state.export.widthIn * state.export.dpi)}`)
  else lines.push('  PRINTRENDERTYPE = VECTOR')
  return [...lines, '$!EXPORT', ''].join('\n')
}
