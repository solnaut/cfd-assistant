export type Language = 'en' | 'zh' | 'both'
export type TextPair = readonly [english: string, chinese: string]

export interface TreeNode {
  id: string
  name: TextPair
  icon: 'folder' | 'part' | 'mesh' | 'physics' | 'plot' | 'scene' | 'settings'
  children?: readonly TreeNode[]
}

export interface MeshSettings {
  surfaceRemesher: boolean
  mesher: 'Polyhedral' | 'Trimmed'
  baseSize: number
  prismEnabled: boolean
  prismLayers: number
  prismStretching: number
  prismThickness: number
}

export interface FluidPhysics {
  space: 'Three Dimensional'
  time: 'Steady' | 'Implicit Unsteady'
  material: 'Water' | 'Water-Glycol'
  flow: 'Segregated Flow' | 'Coupled Flow'
  equationOfState: 'Constant Density'
  viscousRegime: 'Laminar' | 'Turbulent'
  turbulence: 'Realizable k-Epsilon' | 'SST k-Omega'
  energy: boolean
  gravity: boolean
}

export interface SolidPhysics {
  space: 'Three Dimensional'
  time: FluidPhysics['time']
  material: 'Aluminum'
  energy: boolean
}

export interface BoundarySettings {
  flowRate: number
  inletTemperature: number
  outletPressure: number
  heatLoad: number
}

export const reportIds = ['pressureDrop', 'maxTemperature', 'heatBalance'] as const
export type ReportId = typeof reportIds[number]
export interface ReportsSettings {
  enabled: Record<ReportId, boolean>
  monitored: Record<ReportId, boolean>
}

export interface StoppingSettings {
  maxSteps: number
  asymptotic: boolean
  monitor: ReportId
  window: number
  tolerance: number
}

export const fieldIds = ['temperature', 'velocity', 'pressure'] as const
export type FieldId = typeof fieldIds[number]
export interface FieldFunction {
  name: string
  source: FieldId
  offset: number
}

export const residualIds = ['Continuity', 'X-Momentum', 'Y-Momentum', 'Z-Momentum', 'Energy', 'Tke', 'Tdr'] as const
export type ResidualId = typeof residualIds[number]
export interface ConvergencePoint {
  iteration: number
  residuals: Partial<Record<ResidualId, number>>
  pressureDrop: number
  maxTemperature: number
  heatRemoved: number
  heatBalance: number
}

export type SceneId = 'geometry' | 'mesh' | 'scalar' | 'vector'
export type ViewportId = SceneId | 'residuals' | 'monitors'
export type StepId = 'import-parts' | 'assign-regions-interfaces' | 'automated-mesh' | 'physics-continua'
  | 'boundary-conditions' | 'reports-monitors-stopping' | 'run-residuals' | 'scenes-post'

export interface GuidedStep {
  id: StepId
  title: TextPair
  node: string
  view: ViewportId
  instruction: TextPair
  observation: TextPair
}

export interface ReferenceEntry {
  id: string
  name: TextPair
  node: string
  summary: TextPair
  detail: TextPair
  kind: 'reference' | 'troubleshooting'
  source?: string
}

export interface StarCcmCase {
  name: string
  imported: boolean
  assigned: boolean
  interfaceEnabled: boolean
  mesh: MeshSettings
  meshStage: 'none' | 'surface' | 'volume'
  fluid: FluidPhysics
  solid: SolidPhysics
  boundaries: BoundarySettings
  reports: ReportsSettings
  monitorStart: Record<ReportId, number>
  stopping: StoppingSettings
  fieldFunction: FieldFunction
  scalarField: FieldId | 'custom'
  section: number
  scenes: SceneId[]
  initialized: boolean
  iteration: number
  stopReason: 'maximum' | 'asymptotic' | 'manual' | null
}
