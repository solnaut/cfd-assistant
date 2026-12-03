export type ComsolStage = 'wizard' | 'parameters' | 'geometry' | 'materials' | 'physics' | 'mesh' | 'study' | 'results'
export type ComsolLanguage = 'en' | 'both' | 'zh'
export interface ComsolStep {
  id: ComsolStage
  title: string
  en: string
  node: string
  instruction: string
  check: string
}

export const meshPresets = ['Extremely fine', 'Extra fine', 'Finer', 'Fine', 'Normal', 'Coarse', 'Coarser', 'Extra coarse', 'Extremely coarse'] as const
export const dimensions = ['3D', '2D Axisymmetric', '2D', '1D Axisymmetric', '1D', '0D'] as const
export const studies = ['Stationary', 'Time Dependent', 'Eigenfrequency', 'Frequency Domain', 'Parametric Sweep'] as const
export type Study = typeof studies[number]
export const parameterKeys = ['L', 'tbb', 'wbb', 'Vtot', 'htc', 'Tamb'] as const
export type Parameter = typeof parameterKeys[number]
export type Parameters = Record<Parameter, number>
export interface Feature {
  id: string
  parent: string
  label: string
}
export interface ComsolModel {
  name: string
  sample: 'busbar' | 'channel' | 'blank'
  dimension: typeof dimensions[number]
  components: typeof dimensions[number][]
  parameters: Parameters
  physics: string[]
  materials: string[]
  couplings: string[]
  radiation: boolean
  meshMode: 'Physics-controlled' | 'User-controlled'
  size: typeof meshPresets[number]
  study: Study
  sweep: boolean
  coupling: 'Fully Coupled' | 'Segregated'
  linear: 'Direct' | 'Iterative'
  geometryBuilt: boolean
  meshBuilt: boolean
  features: Feature[]
  deleted: string[]
  settings: Record<string, string | boolean | number>
}
