export const bodyNames = ['Fluid_Volume', 'Solid_Housing'] as const
export const selectionNames = ['inlet_main', 'inlet_side', 'outlet', 'wall_manifold', 'fluid_zone', 'solid_housing'] as const
export const methods = ['Automatic', 'Tetrahedrons', 'Hex Dominant', 'Sweep', 'MultiZone', 'Cartesian'] as const
export const metricNames = ['Orthogonal Quality', 'Skewness', 'Aspect Ratio', 'Element Quality', 'Jacobian Ratio'] as const
export const controlKinds = ['Method', 'Body Sizing', 'Face Sizing', 'Edge Sizing', 'Contact Sizing', 'Inflation', 'Face Meshing', 'Match Control', 'Pinch', 'Refinement', 'Mesh Edit', 'Node Merge', 'Mesh Connection'] as const
export type Metric = typeof metricNames[number]
export type ControlKind = typeof controlKinds[number]
export type Language = 'en' | 'both' | 'zh'
export type Value = string | number | boolean
export type Values = Record<string, Value>

export interface Field {
  key: string
  label: string
  zh: string
  initial: Value
  choices?: readonly string[]
  min?: number
  max?: number
  integer?: boolean
  advice: string
}

export interface MeshControl {
  id: string
  kind: ControlKind
  suppressed: boolean
  values: Values
}

export interface WorksheetRow {
  id: string
  type: 'generation' | 'criteria'
  target: string
  rule: string
}

export interface MeshingCase {
  settings: Values
  controls: MeshControl[]
  worksheet: WorksheetRow[]
  properties: Record<string, Values>
  customSelections: string[]
  completed: string[]
}

export interface SectionPlane {
  axis: 'X' | 'Y' | 'Z'
  enabled: boolean
  position: number
  flip: boolean
  showWholeElements: boolean
}

export interface MeshingStep {
  id: string
  title: string
  en: string
  instruction: string
  target: string
}

export interface FlowInputs {
  speed: number
  diameter: number
  viscosity: number
  target: number
}

export interface MetricSeries {
  min: number
  max: number
  average: number
  stdDev: number
  bins: { from: number; to: number; count: number }[]
  samples: number[]
  worst: { id: number; value: number; sample: number }[]
}

export interface MeshEstimate {
  nodes: number
  elements: number
  surfaceFaces: number
  minOrthogonalQuality: number
  avgOrthogonalQuality: number
  maxSkewness: number
  avgSkewness: number
  maxAspectRatio: number
  minElementQuality: number
  minJacobianRatio: number
  firstLayerHeightMm: number
  inflationTotalThicknessMm: number
  estimatedYPlus: number
  targetFirstLayerHeightMm: number
  layerHeightsMm: number[]
  method: typeof methods[number]
  metrics: Record<Metric, MetricSeries>
  histogram: MetricSeries['bins']
  warnings: string[]
  readiness: 'Ready for Fluent' | 'Needs Improvement'
}
