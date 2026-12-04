import { createCfdPostWorkspace, cfdPostSampleFiles, cfdPostSteps } from '../knowledge/cfdPostLesson'
import { cfdPostFunctions, cfdPostLocations, cfdPostObjectKinds, cfdPostPalettes, cfdPostTabs, cfdPostVariables } from '../models/cfdPostLesson'
import { cfdPostChartSeries, cfdPostLengthScale, evaluateCfdPostCel, evaluateCfdPostQuery, formatCfdPostValue, cfdPostVariableUnits, validCfdPostExpressionName } from '../calculators/cfdPostEstimate'
import type { CfdPostPicture, CfdPostPoint, CfdPostWorkspace } from '../models/cfdPostLesson'

export const CFD_POST_STORAGE_KEY = 'cfd-assistant.cfd-post.workspace.v1'

function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}
function choice<T extends string>(value: unknown, options: readonly T[], fallback: T): T {
  return options.find(option => option === value) ?? fallback
}
function string(value: unknown, fallback: string, length: number) {
  return typeof value === 'string' ? value.slice(0, length) : fallback
}
function number(value: unknown, fallback: number, min: number, max: number) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback
}
function bool(value: unknown, fallback: boolean) { return typeof value === 'boolean' ? value : fallback }
function point(value: unknown, fallback: CfdPostPoint): CfdPostPoint {
  return Array.isArray(value) && value.length === 3 ? [number(value[0], fallback[0], -5, 5), number(value[1], fallback[1], -5, 5), number(value[2], fallback[2], -5, 5)] : fallback
}

export function readCfdPostWorkspace(): CfdPostWorkspace {
  const defaults = createCfdPostWorkspace()
  try {
    const stored = localStorage.getItem(CFD_POST_STORAGE_KEY)
    if (!stored || stored.length > 150_000) return defaults
    const saved = record(JSON.parse(stored))
    const ids = new Set<string>()
    const objects = Array.isArray(saved.objects) ? saved.objects.slice(0, 64).flatMap((value: unknown) => {
      const object = record(value)
      const id = string(object.id, '', 80)
      const kind = cfdPostObjectKinds.find(option => option === object.kind)
      if (!id || !kind || ids.has(id)) return []
      ids.add(id)
      return [{ id, kind, name: string(object.name, kind, 64), visible: bool(object.visible, true),
        variable: choice(object.variable, cfdPostVariables, 'Temperature'), axis: choice(object.axis, ['X', 'Y', 'Z'], 'Z'),
        position: number(object.position, 0, -3.4, 3.4), isoValue: number(object.isoValue, 318, -1e9, 1e9),
        location: choice(object.location, cfdPostLocations, 'inlet'), sourceId: string(object.sourceId, '', 80),
        opacity: number(object.opacity, 0.8, 0, 1), density: Math.round(number(object.density, 8, 2, 24)),
        lighting: bool(object.lighting, true), palette: choice(object.palette, cfdPostPalettes, 'Viridis'),
        range: choice(object.range, ['Local', 'Global'], 'Global') }]
    }) : defaults.objects
    const storedSelected = string(saved.selected, defaults.selected, 80)
    const expressionNames = new Set<string>()
    const expressions = Array.isArray(saved.expressions) ? saved.expressions.slice(0, 40).flatMap((value: unknown) => {
      const item = record(value)
      const name = string(item.name, '', 64)
      const formula = string(item.formula, '', 1024)
      if (!validCfdPostExpressionName(name) || !formula || expressionNames.has(name)) return []
      expressionNames.add(name)
      return [{ name, formula }]
    }) : defaults.expressions
    const comparison = record(saved.comparison)
    const loaded = bool(comparison.loaded, false)
    const compare = loaded && bool(comparison.compare, false)
    const names = record(comparison.datasetNames)
    const query = record(saved.query)
    const chart = record(saved.chart)
    const picture = record(saved.picture)
    const transform = record(saved.transform)
    const view = choice(saved.view, ['3D Viewer', 'Chart Viewer', 'Table Viewer', 'Case Comparison Split'], '3D Viewer')
    return {
      language: choice(saved.language, ['en', 'zh', 'both'], defaults.language), tab: choice(saved.tab, cfdPostTabs, defaults.tab),
      detailsTab: choice(saved.detailsTab, ['Geometry', 'Color', 'Render', 'View', 'Definition'], defaults.detailsTab),
      objects, selected: objects.some(item => item.id === storedSelected) ? storedSelected : objects[0]?.id ?? '',
      variable: choice(saved.variable, cfdPostVariables, defaults.variable), expressions,
      query: { fn: choice(query.fn, cfdPostFunctions, defaults.query.fn), location: choice(query.location, cfdPostLocations, defaults.query.location),
        variable: choice(query.variable, cfdPostVariables, defaults.query.variable), fluid: choice(query.fluid, ['All Fluids', 'Water'], 'All Fluids'),
        direction: choice(query.direction, ['X', 'Y', 'Z'], 'X') },
      chart: { variable: choice(chart.variable, cfdPostVariables, defaults.chart.variable), start: point(chart.start, defaults.chart.start),
        end: point(chart.end, defaults.chart.end), samples: Math.round(number(chart.samples, defaults.chart.samples, 2, 201)), showBoth: bool(chart.showBoth, true) },
      comparison: { loaded, compare, active: compare ? choice(comparison.active, ['A', 'B', 'Difference'], 'A') : 'A',
        datasetNames: { A: string(names.A, defaults.comparison.datasetNames.A, 64), B: string(names.B, defaults.comparison.datasetNames.B, 64) } },
      picture: { width: Math.round(number(picture.width, defaults.picture.width, 0, 8192)), height: Math.round(number(picture.height, defaults.picture.height, 0, 8192)),
        dpi: Math.round(number(picture.dpi, defaults.picture.dpi, 0, 2400)), white: bool(picture.white, true), legend: bool(picture.legend, true) },
      view: !compare && view === 'Case Comparison Split' ? '3D Viewer' : view, camera: choice(saved.camera, ['Iso', '+X', '+Y', '+Z', 'Fit'], 'Iso'),
      transform: { yaw: number(transform.yaw, 0, -2 * Math.PI, 2 * Math.PI), pitch: number(transform.pitch, 0, -1.3, 1.3), zoom: number(transform.zoom, 1, 0.6, 1.65) },
      mesh: bool(saved.mesh, false), guide: bool(saved.guide, true), notes: bool(saved.notes, false), note: string(saved.note, '', 4000),
      step: choice(saved.step, cfdPostSteps.map(step => step.id), defaults.step),
    }
  } catch {
    return defaults
  }
}

export function saveCfdPostWorkspace(workspace: CfdPostWorkspace) {
  try { localStorage.setItem(CFD_POST_STORAGE_KEY, JSON.stringify(workspace)) } catch { /* The workspace remains usable without storage. */ }
}

export function downloadCfdPostFile(contents: Blob, name: string) {
  const url = URL.createObjectURL(contents)
  const link = document.createElement('a')
  link.download = name
  link.href = url
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function cfdPostChartCsv(workspace: CfdPostWorkspace) {
  const { chart } = workspace
  const profiles = cfdPostChartSeries(workspace)
  const unit = cfdPostVariableUnits[chart.variable]
  const header = ['Distance [m]', 'X [m]', 'Y [m]', 'Z [m]', ...profiles.map(({ active }) => `${chart.variable} (${active}) [${unit}]`)].join(',')
  return [header, ...profiles[0].samples.map(({ distance, point }, i) => [formatCfdPostValue(distance), ...point.map(value => formatCfdPostValue(value * cfdPostLengthScale)), ...profiles.map(({ samples }) => {
    const value = samples[i].value
    return value === null ? '' : formatCfdPostValue(value)
  })].join(','))].join('\r\n')
}

export function cfdPostSummary(workspace: CfdPostWorkspace) {
  const { comparison } = workspace
  return { mode: 'synthetic teaching data', files: cfdPostSampleFiles, difference: 'B - A', workspace,
    functions: comparison.loaded ? evaluateCfdPostQuery(workspace.query, comparison.active) : null,
    expressions: comparison.loaded ? workspace.expressions.map(expression => ({ ...expression,
      result: evaluateCfdPostCel(expression.formula, comparison.active, workspace.expressions, comparison.compare) })) : [] }
}

function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff
  for (const byte of bytes) {
    crc ^= byte
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1))
  }
  return (crc ^ 0xffffffff) >>> 0
}

export function withCfdPostPngDpi(png: Uint8Array, dpi: number) {
  const density = new Uint8Array(21)
  const header = new DataView(density.buffer)
  header.setUint32(0, 9)
  density.set([112, 72, 89, 115], 4)
  const ppm = Math.round(dpi / 0.0254)
  header.setUint32(8, ppm)
  header.setUint32(12, ppm)
  density[16] = 1
  header.setUint32(17, crc32(density.slice(4, 17)))
  const source = new DataView(png.buffer, png.byteOffset, png.byteLength)
  const chunks = [png.slice(0, 8)]
  for (let offset = 8; offset + 12 <= png.length;) {
    const end = offset + 12 + source.getUint32(offset)
    if (end > png.length) throw new Error('Invalid PNG export.')
    const type = String.fromCharCode(...png.subarray(offset + 4, offset + 8))
    if (!['pHYs', 'tEXt', 'iTXt', 'zTXt', 'eXIf'].includes(type)) chunks.push(png.slice(offset, end))
    if (type === 'IHDR') chunks.push(density)
    offset = end
  }
  return new Blob(chunks.map(chunk => Uint8Array.from(chunk).buffer), { type: 'image/png' })
}

export async function exportCfdPostPng(svg: SVGSVGElement, picture: CfdPostPicture) {
  const { width, height, dpi } = picture
  const markup = new XMLSerializer().serializeToString(svg)
  const source = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const image = new Image()
    image.src = source
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas rendering is unavailable.')
    const ratio = Math.min(width / image.naturalWidth, height / image.naturalHeight)
    const drawnWidth = image.naturalWidth * ratio
    const drawnHeight = image.naturalHeight * ratio
    context.fillStyle = picture.white ? '#ffffff' : '#101f2a'
    context.fillRect(0, 0, width, height)
    context.drawImage(image, (width - drawnWidth) / 2, (height - drawnHeight) / 2, drawnWidth, drawnHeight)
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(result => result ? resolve(result) : reject(new Error('PNG encoding failed.')), 'image/png'))
    downloadCfdPostFile(withCfdPostPngDpi(new Uint8Array(await blob.arrayBuffer()), dpi), 'valve-manifold.png')
  } finally {
    URL.revokeObjectURL(source)
  }
}
