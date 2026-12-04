import { availableVariables, createSampler, extractXY, performIntegration } from '../calculators/tecplotEstimate'
import { initialTecplotCase } from '../knowledge/tecplotLesson'
import { colorMaps, exportFormats, frameModes, integrationTypes, loaders, plotTypes, variableLocations, zoneNames } from '../models/tecplotLesson'
import type { TecplotState } from '../models/tecplotLesson'

export const tecplotStorageKey = 'cfd-assistant:tecplot:v1'
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value)
const within = (n: number, low: number, high: number) => Number.isFinite(n) && n >= low && n <= high

function hasShape(candidate: unknown, template: unknown): boolean {
  if (Array.isArray(template)) return Array.isArray(candidate)
  if (record(template)) return record(candidate) && Object.entries(template).every(([key, value]) => hasShape(candidate[key], value))
  return typeof candidate === typeof template && (typeof candidate !== 'number' || Number.isFinite(candidate))
}

function isWorkspace(candidate: unknown): candidate is TecplotState {
  if (!hasShape(candidate, initialTecplotCase())) return false
  const state = candidate as TecplotState
  const { contour, export: settings, view, vector, equations, profile, stream, slice, iso, integration, zones } = state
  if (equations.length > 32 || !equations.every((entry) => record(entry) && typeof entry.variable === 'string' &&
    /^[A-Za-z_][A-Za-z_0-9]{0,31}$/.test(entry.variable) &&
    !['X', 'Y', 'Z', 'OMEGA_Z', '__proto__', 'constructor', 'prototype'].includes(entry.variable) &&
    typeof entry.expression === 'string' && entry.expression.length <= 400) ||
    new Set(equations.map(({ variable }) => variable)).size !== equations.length) return false
  const variables = availableVariables(equations)
  return plotTypes.includes(state.plotType) && frameModes.includes(state.frameMode) &&
    loaders.includes(state.dataset.loader) && variableLocations.includes(state.dataset.variableLocation) &&
    state.dataset.sourceFiles.length <= 8 && state.dataset.sourceFiles.every((file) => typeof file === 'string' && file.length <= 260) &&
    ['en', 'zh', 'both'].includes(state.language) &&
    colorMaps.includes(contour.colorMap) && contour.min < contour.max && Number.isFinite(contour.max - contour.min) &&
    within(contour.levels, 2, 64) &&
    Number.isInteger(contour.levels) && ['Left', 'Right'].includes(contour.legendPosition) &&
    within(contour.legendFont, 8, 20) && ['X', 'Y', 'Z'].includes(slice.axis) &&
    ['Chord Cp', 'Wake U/U_inf', 'Custom Polyline'].includes(profile.kind) &&
    within(profile.samples, 2, 401) && within(stream.count, 1, 21) && Number.isInteger(stream.count) &&
    variables.includes(profile.variable) && variables.includes(iso.variable) && variables.includes(contour.variable) &&
    variables.includes(integration.variable) && integrationTypes.includes(integration.type) && zoneNames.includes(integration.zone) &&
    exportFormats.includes(settings.format) && within(settings.dpi, 72, 1200) && within(settings.widthIn, 2, 10) &&
    within(view.zoom, 0.4, 4) && within(vector.spacing, 2, 10) && within(vector.scale, 0.2, 3) &&
    Number.isInteger(vector.spacing) && zoneNames.every((zone) => within(zones[zone].translucency, 0, 90))
}

export function readTecplotWorkspace(): TecplotState {
  try {
    const entry: unknown = JSON.parse(localStorage.getItem(tecplotStorageKey) ?? 'null')
    if (record(entry) && entry.version === 1 && isWorkspace(entry.state)) {
      createSampler(entry.state.equations)
      return entry.state
    }
  } catch {
    // Storage can be blocked or come from an older workspace.
  }
  return initialTecplotCase()
}

export function saveTecplotWorkspace(state: TecplotState) {
  try { localStorage.setItem(tecplotStorageKey, JSON.stringify({ version: 1, state })) }
  catch { /* The current session remains usable when storage is blocked. */ }
}

export function downloadTecplotFile(name: string, content: Blob | string, type = 'text/plain') {
  const href = URL.createObjectURL(typeof content === 'string' ? new Blob([content], { type }) : content)
  const link = document.createElement('a')
  link.href = href
  link.download = name
  document.body.append(link)
  try { link.click() }
  finally {
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(href), 1000)
  }
}

export function teachingSummary(state: TecplotState) {
  let integration
  try { integration = performIntegration(state.integration, state.equations, state.time) }
  catch { integration = null }
  return { schema: 1, dataset: state.dataset, synthetic: true, state, integration,
    profiles: extractXY(state.profile, state.equations, state.time) }
}

export function teachingCsv(state: TecplotState) {
  const profile = extractXY(state.profile, state.equations, state.time)
  return ['Series,X_m,Y_m,Z_m,Axis_Value,Plotted_Value',
    ...profile.series.flatMap((series) => series.points.map(({ point, x, y }) =>
      [series.name, point.x, point.y, point.z, x, Number.isFinite(y) ? y : ''].join(','))),
  ].join('\n')
}
