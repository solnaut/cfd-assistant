import { estimateStarCcm, stoppingReason } from '../calculators/starccmEstimate'
import { initialStarCcmCase } from '../knowledge/starccmLesson'
import { reportIds } from '../models/starccmLesson'
import type { BoundarySettings, FieldFunction, FluidPhysics, MeshSettings, ReportsSettings, SceneId, SolidPhysics, StarCcmCase, StoppingSettings } from '../models/starccmLesson'

export const limits = {
  baseSize: [0.4, 12, 0.1],
  prismLayers: [1, 16, 1],
  prismStretching: [1, 2, 0.01],
  prismThickness: [0.05, 3, 0.05],
  flowRate: [0.003, 0.2, 0.001],
  inletTemperature: [0, 95, 0.1],
  outletPressure: [-30000, 100000, 1],
  heatLoad: [0, 2000, 1],
  maxSteps: [1, 1500, 1],
  window: [2, 100, 1],
  tolerance: [0.001, 1000, 0.001],
  offset: [-100000, 100000, 0.01],
  section: [0, 100, 1],
} as const

export type CaseEdit =
  | { kind: 'mesh'; value: MeshSettings }
  | { kind: 'models'; fluid: FluidPhysics; solid: SolidPhysics }
  | { kind: 'boundaries'; value: BoundarySettings }
  | { kind: 'reports'; reports: ReportsSettings; stopping: StoppingSettings }
  | { kind: 'field'; value: FieldFunction }
  | { kind: 'scalar'; value: StarCcmCase['scalarField'] }
  | { kind: 'section'; value: number }
  | { kind: 'scene'; value: SceneId }
  | { kind: 'assign'; coupled: boolean }
  | { kind: 'import' | 'surface' | 'volume' | 'initialize' | 'step' | 'reset' | 'stop' }

export interface ConsoleLine {
  time: string
  message: string
  level: 'info' | 'warning' | 'result'
}
export interface Runtime {
  model: StarCcmCase
  running: boolean
  console: ConsoleLine[]
}

type Action = (CaseEdit | { kind: 'run' | 'tick' } | { kind: 'notice'; message: string; warning?: boolean }) & { time: string }

function write(runtime: Runtime, time: string, message: string, level: ConsoleLine['level'] = 'info'): Runtime {
  return { ...runtime, console: [...runtime.console.slice(-99), { time, message, level }] }
}

function invalidated(model: StarCcmCase): StarCcmCase {
  return { ...model, monitorStart: { pressureDrop: 1, maxTemperature: 1, heatBalance: 1 }, initialized: false, iteration: 0, stopReason: null }
}

export function initializationIssue(model: StarCcmCase) {
  if (!model.imported || !model.assigned) return 'Assign Parts to Regions before initializing.'
  if (model.meshStage !== 'volume') return 'Execute Volume Mesh before initializing.'
  if (!model.interfaceEnabled) return 'Enable the fluid–solid CHT Contact Interface.'
  if (!model.fluid.energy || !model.solid.energy) return 'Enable Energy in both Physics Continua.'
  if (model.fluid.time !== model.solid.time) return 'Select matching Time models in both Physics Continua.'
  if (model.fluid.time !== 'Steady') return 'Select Steady for this teaching run. Unsteady selection is available for inspection.'
  return null
}

export function initialRuntime(model: StarCcmCase): Runtime {
  return { model, running: false, console: [{ time: '00:00:00', message: model.name + ' · Teaching workspace ready.', level: 'info' }] }
}

export function simulationReducer(runtime: Runtime, action: Action): Runtime {
  const { model } = runtime
  const info = (message: string) => write(runtime, action.time, message)
  const warning = (message: string) => write(runtime, action.time, message, 'warning')
  const commit = (next: StarCcmCase, message: string, level: ConsoleLine['level'] = 'info') =>
    write({ ...runtime, model: next, running: next.initialized && runtime.running }, action.time, message, level)
  switch (action.kind) {
    case 'reset':
      return write(initialRuntime(initialStarCcmCase()), action.time, 'Teaching case reset.')
    case 'notice':
      return action.warning ? warning(action.message) : info(action.message)
    case 'import':
      return model.imported ? info('Coolant_Path and Al_Cold_Plate already available.')
        : commit({ ...model, imported: true }, 'Imported 2 Parts: Coolant_Path, Al_Cold_Plate.')
    case 'assign':
      if (!model.imported) return warning('Import the cold-plate Parts first.')
      if (model.assigned && model.interfaceEnabled === action.coupled) return info('Current region assignment retained.')
      return commit(invalidated({ ...model, assigned: true, interfaceEnabled: action.coupled }),
        action.coupled ? 'Assigned Fluid_Coolant and Solid_AlPlate. Created CHT Contact Interface.'
          : 'Assigned Fluid_Coolant and Solid_AlPlate. CHT Contact Interface disabled.')
    case 'mesh':
      if (JSON.stringify(model.mesh) === JSON.stringify(action.value)) return runtime
      return commit(invalidated({ ...model, mesh: action.value, meshStage: 'none' }), 'Automated Mesh settings updated. Execute both mesh stages.')
    case 'surface':
      if (!model.imported) return warning('Import the cold-plate Parts before executing Automated Mesh.')
      return commit(invalidated({ ...model, meshStage: 'surface' }),
        'Surface mesh generated: ' + estimateStarCcm(model).surfaceCells.toLocaleString() + ' estimated faces.' +
          (model.mesh.surfaceRemesher ? '' : ' Using the sample tessellation.'), 'result')
    case 'volume': {
      if (model.meshStage === 'none') return warning('Execute Surface Mesh before Volume Mesh.')
      const estimate = estimateStarCcm(model)
      const generated = commit(invalidated({ ...model, meshStage: 'volume', scenes: [...new Set([...model.scenes, 'mesh' as const])] }),
        model.mesh.mesher + ' volume mesh generated: ' + estimate.volumeCells.toLocaleString() + ' estimated cells.', 'result')
      return estimate.thicknessRatio >= 0.8 || estimate.transition > 12
        ? write(generated, action.time, 'Inspect prism clearance and the core transition in Mesh Scene.', 'warning')
        : generated
    }
    case 'models':
      if (JSON.stringify([model.fluid, model.solid]) === JSON.stringify([action.fluid, action.solid])) return runtime
      return commit(invalidated({ ...model, fluid: action.fluid, solid: action.solid }), 'Physics Continua updated. Initialize again before running.')
    case 'boundaries':
      if (JSON.stringify(model.boundaries) === JSON.stringify(action.value)) return runtime
      return commit(invalidated({ ...model, boundaries: action.value }), 'Boundary conditions updated. Initialize again before running.')
    case 'reports': {
      const monitorStart = { ...model.monitorStart }
      for (const id of reportIds) {
        if (action.reports.enabled[id] && action.reports.monitored[id] && (!model.reports.enabled[id] || !model.reports.monitored[id])) {
          monitorStart[id] = model.iteration + 1
        }
      }
      return commit({ ...model, reports: action.reports, monitorStart, stopping: action.stopping, stopReason: null },
        'Reports, monitors and stopping criteria updated.')
    }
    case 'field':
      return commit({ ...model, fieldFunction: action.value, scalarField: 'custom' }, 'Field Function updated and selected in Scalar Scene.')
    case 'scalar':
      return { ...runtime, model: { ...model, scalarField: action.value } }
    case 'section':
      return { ...runtime, model: { ...model, section: action.value } }
    case 'scene':
      return commit({ ...model, scenes: [...new Set([...model.scenes, action.value])] }, 'Opened ' + action.value + ' scene.')
    case 'initialize': {
      const issue = initializationIssue(model)
      if (issue) return warning(issue)
      return write({ ...runtime, running: false, model: { ...invalidated(model), initialized: true } },
        action.time, 'Solution initialized for two regions.', 'result')
    }
    case 'stop':
      return runtime.running
        ? write({ ...runtime, running: false, model: { ...model, stopReason: 'manual' } }, action.time, 'Run stopped by user at iteration ' + model.iteration + '.')
        : info('No active run.')
    case 'run':
    case 'step':
    case 'tick': {
      if (action.kind === 'tick' && !runtime.running) return runtime
      if (!model.initialized) return warning('Initialize Solution before advancing iterations.')
      const existing = model.iteration ? stoppingReason(model, model.iteration) : null
      if (existing) {
        return write({ ...runtime, running: false, model: { ...model, stopReason: existing } }, action.time,
          'Stopping criterion already satisfied at iteration ' + model.iteration + '.')
      }
      if (action.kind === 'run') {
        if (runtime.running) return runtime
        return write({ ...runtime, running: true, model: { ...model, stopReason: null } }, action.time, 'Running teaching iterations…')
      }
      let iteration = model.iteration
      let reason: StarCcmCase['stopReason'] = null
      const steps = action.kind === 'step' ? 1 : 5
      for (let index = 0; index < steps && !reason; index++) {
        reason = stoppingReason(model, ++iteration)
      }
      const next = { ...runtime, model: { ...model, iteration, stopReason: reason }, running: runtime.running && !reason }
      if (reason) return write(next, action.time, (reason === 'maximum' ? 'Maximum Steps' : 'Asymptotic Criterion') + ' reached at iteration ' + iteration + '.', 'result')
      return action.kind === 'step' || iteration % 20 === 0 ? write(next, action.time, 'Iteration ' + iteration + ' · residuals and monitors sampled.') : next
    }
  }
}
