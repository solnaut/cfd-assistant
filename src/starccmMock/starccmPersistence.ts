import { initialStarCcmCase, starCcmSteps, viewNames } from '../knowledge/starccmLesson'
import { resolveStarCcmTarget, treePath } from '../knowledge/starccmReference'
import { fieldIds, reportIds } from '../models/starccmLesson'
import type { Language, SceneId, StarCcmCase, StepId, ViewportId } from '../models/starccmLesson'
import { initializationIssue, limits } from './starccmRuntime'

export const starCcmStorageKey = 'cfd-assistant.starccm.workspace.v1'
const scenes = ['geometry', 'mesh', 'scalar', 'vector'] as const

export type NoteTab = 'current' | 'catalog' | 'troubleshooting'

export interface Workspace {
  model: StarCcmCase
  language: Language
  notes: boolean
  guided: boolean
  step: StepId
  selected: string
  expanded: string[]
  view: ViewportId
  topic?: string
  notesTab: NoteTab
}

export function defaultWorkspace(): Workspace {
  return {
    model: initialStarCcmCase(), language: 'both', notes: true, guided: true,
    step: 'import-parts', selected: 'parts', expanded: ['geometry', 'parts', 'operations', 'continua', 'regions', 'scenes'],
    view: 'geometry', notesTab: 'current',
  }
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

function pick<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.find((item) => item === value) ?? fallback
}

function flag(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function inRange(value: unknown, min: number, max: number, fallback: number, integer = false): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max &&
    (!integer || Number.isInteger(value)) ? value : fallback
}

function numeric(value: unknown, name: keyof typeof limits, fallback: number): number {
  const [min, max, step] = limits[name]
  return inRange(value, min, max, fallback, step === 1)
}

function flags(value: unknown) {
  const items = record(value)
  return { pressureDrop: flag(items.pressureDrop, true), maxTemperature: flag(items.maxTemperature, true), heatBalance: flag(items.heatBalance, true) }
}

function recoverCase(value: unknown): StarCcmCase {
  const base = initialStarCcmCase()
  const saved = record(value)
  const mesh = record(saved.mesh)
  const fluid = record(saved.fluid)
  const solid = record(saved.solid)
  const conditions = record(saved.boundaries)
  const reports = record(saved.reports)
  const monitorStart = record(saved.monitorStart)
  const stopping = record(saved.stopping)
  const field = record(saved.fieldFunction)
  const times = ['Steady', 'Implicit Unsteady'] as const
  const imported = flag(saved.imported, false)
  const assigned = imported && flag(saved.assigned, false)
  const savedScenes = Array.isArray(saved.scenes) ? saved.scenes : base.scenes
  const model: StarCcmCase = {
    ...base,
    imported,
    assigned,
    interfaceEnabled: assigned && flag(saved.interfaceEnabled, false),
    mesh: {
      surfaceRemesher: flag(mesh.surfaceRemesher, base.mesh.surfaceRemesher),
      mesher: pick(mesh.mesher, ['Polyhedral', 'Trimmed'], base.mesh.mesher),
      baseSize: numeric(mesh.baseSize, 'baseSize', base.mesh.baseSize),
      prismEnabled: flag(mesh.prismEnabled, base.mesh.prismEnabled),
      prismLayers: numeric(mesh.prismLayers, 'prismLayers', base.mesh.prismLayers),
      prismStretching: numeric(mesh.prismStretching, 'prismStretching', base.mesh.prismStretching),
      prismThickness: numeric(mesh.prismThickness, 'prismThickness', base.mesh.prismThickness),
    },
    meshStage: imported ? pick(saved.meshStage, ['none', 'surface', 'volume'], 'none') : 'none',
    fluid: {
      ...base.fluid,
      time: pick(fluid.time, times, base.fluid.time),
      material: pick(fluid.material, ['Water', 'Water-Glycol'], base.fluid.material),
      flow: pick(fluid.flow, ['Segregated Flow', 'Coupled Flow'], base.fluid.flow),
      viscousRegime: pick(fluid.viscousRegime, ['Laminar', 'Turbulent'], base.fluid.viscousRegime),
      turbulence: pick(fluid.turbulence, ['Realizable k-Epsilon', 'SST k-Omega'], base.fluid.turbulence),
      energy: flag(fluid.energy, base.fluid.energy),
      gravity: flag(fluid.gravity, base.fluid.gravity),
    },
    solid: { ...base.solid, time: pick(solid.time, times, base.solid.time), energy: flag(solid.energy, base.solid.energy) },
    boundaries: {
      flowRate: numeric(conditions.flowRate, 'flowRate', base.boundaries.flowRate),
      inletTemperature: numeric(conditions.inletTemperature, 'inletTemperature', base.boundaries.inletTemperature),
      outletPressure: numeric(conditions.outletPressure, 'outletPressure', base.boundaries.outletPressure),
      heatLoad: numeric(conditions.heatLoad, 'heatLoad', base.boundaries.heatLoad),
    },
    reports: { enabled: flags(reports.enabled), monitored: flags(reports.monitored) },
    stopping: {
      maxSteps: numeric(stopping.maxSteps, 'maxSteps', base.stopping.maxSteps),
      asymptotic: flag(stopping.asymptotic, base.stopping.asymptotic),
      monitor: pick(stopping.monitor, reportIds, base.stopping.monitor),
      window: numeric(stopping.window, 'window', base.stopping.window),
      tolerance: numeric(stopping.tolerance, 'tolerance', base.stopping.tolerance),
    },
    fieldFunction: {
      name: typeof field.name === 'string' && field.name.trim() ? field.name.trim().slice(0, 56) : base.fieldFunction.name,
      source: pick(field.source, fieldIds, base.fieldFunction.source),
      offset: numeric(field.offset, 'offset', base.fieldFunction.offset),
    },
    scalarField: pick(saved.scalarField, [...fieldIds, 'custom'], base.scalarField),
    section: numeric(saved.section, 'section', base.section),
    scenes: scenes.filter((scene): scene is SceneId => savedScenes.includes(scene)),
  }
  if (flag(saved.initialized, false) && !initializationIssue(model)) {
    model.initialized = true
    model.iteration = inRange(saved.iteration, 0, limits.maxSteps[1], 0, true)
    for (const id of reportIds) model.monitorStart[id] = inRange(monitorStart[id], 1, model.iteration + 1, 1, true)
    if (model.iteration && typeof saved.stopReason === 'string') {
      model.stopReason = (['maximum', 'asymptotic', 'manual'] as const).find((reason) => reason === saved.stopReason) ?? null
    }
  }
  return model
}

export function readWorkspace(): Workspace {
  const base = defaultWorkspace()
  try {
    const saved = record(JSON.parse(localStorage.getItem(starCcmStorageKey) ?? '{}'))
    const selected = typeof saved.selected === 'string' && treePath(saved.selected).length ? saved.selected : base.selected
    const topic = typeof saved.topic === 'string' ? resolveStarCcmTarget(saved.topic) : undefined
    const view = pick(saved.view, Object.keys(viewNames) as ViewportId[], base.view)
    const model = recoverCase(saved.model)
    return {
      model,
      selected,
      topic: topic?.node === selected ? topic.entry.id : undefined,
      notesTab: pick(saved.notesTab, ['current', 'catalog', 'troubleshooting'], base.notesTab),
      view: view === 'vector' && !model.scenes.includes('vector') ? base.view : view,
      language: pick(saved.language, ['en', 'zh', 'both'], base.language),
      guided: flag(saved.guided, base.guided),
      notes: flag(saved.notes, base.notes),
      step: pick(saved.step, starCcmSteps.map(({ id }) => id), base.step),
      expanded: Array.isArray(saved.expanded)
        ? [...new Set(saved.expanded.filter((id): id is string => typeof id === 'string' && treePath(id).length > 0))]
        : base.expanded,
    }
  } catch {
    return base
  }
}

export function saveWorkspace(workspace: Workspace): boolean {
  try {
    localStorage.setItem(starCcmStorageKey, JSON.stringify(workspace))
    return true
  } catch {
    return false
  }
}

export function downloadTeachingFile(name: string, contents: string, type: string): void {
  const url = URL.createObjectURL(new Blob([contents], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 500)
}
