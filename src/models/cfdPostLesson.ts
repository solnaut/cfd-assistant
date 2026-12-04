export type CfdPostLanguage = 'en' | 'zh' | 'both'
export type Bilingual = readonly [english: string, chinese: string]
export function cfdPostText(language: CfdPostLanguage, [english, chinese]: Bilingual) {
  return language === 'en' ? english : language === 'zh' ? chinese : `${english} · ${chinese}`
}
export const cfdPostTabs = ['Outline', 'Variables', 'Expressions', 'Calculators'] as const
export type CfdPostTab = typeof cfdPostTabs[number]
export const cfdPostObjectKinds = ['Plane', 'IsoSurface', 'Streamline', 'Vector', 'VolumeRendering', 'Line', 'Contour'] as const
export type CfdPostObjectKind = typeof cfdPostObjectKinds[number]
export const cfdPostVariables = ['Velocity', 'Pressure', 'Total Pressure', 'Temperature', 'Turbulence Eddy Viscosity', 'Wall Yplus', 'Wall Heat Flux'] as const
export type CfdPostVariable = typeof cfdPostVariables[number]
export const cfdPostFunctions = ['massFlowAve', 'areaAve', 'force', 'areaInt', 'minVal', 'maxVal'] as const
export type CfdPostFunction = typeof cfdPostFunctions[number]
export const cfdPostLocations = ['inlet', 'outlet', 'outlet_branch', 'wall_hot', 'mid_plane'] as const
export type CfdPostLocation = typeof cfdPostLocations[number]
export const cfdPostPalettes = ['Viridis', 'Rainbow', 'Cool-Warm', 'Thermal'] as const
export type CfdPostPalette = typeof cfdPostPalettes[number]
export type CfdPostAxis = 'X' | 'Y' | 'Z'
export type CfdPostCamera = `+${CfdPostAxis}` | 'Iso' | 'Fit'
export interface CfdPostViewTransform { yaw: number; pitch: number; zoom: number }
export type CfdPostCase = 'A' | 'B' | 'Difference'
export type CfdPostView = '3D Viewer' | 'Chart Viewer' | 'Table Viewer' | 'Case Comparison Split'
export type CfdPostDetailsTab = 'Geometry' | 'Color' | 'Render' | 'View' | 'Definition'
export type CfdPostPoint = [x: number, y: number, z: number]

export interface CfdPostObject {
  id: string
  kind: CfdPostObjectKind
  name: string
  visible: boolean
  variable: CfdPostVariable
  axis: CfdPostAxis
  position: number
  isoValue: number
  location: CfdPostLocation
  sourceId: string
  opacity: number
  density: number
  lighting: boolean
  palette: CfdPostPalette
  range: 'Local' | 'Global'
}

export interface CfdPostExpression { name: string; formula: string }

export interface CfdPostQuery {
  fn: CfdPostFunction
  location: CfdPostLocation
  variable: CfdPostVariable
  fluid: 'All Fluids' | 'Water'
  direction: CfdPostAxis
}

export interface CfdPostChart {
  variable: CfdPostVariable
  start: CfdPostPoint
  end: CfdPostPoint
  samples: number
  showBoth: boolean
}

export interface CfdPostComparison {
  loaded: boolean
  compare: boolean
  active: CfdPostCase
  datasetNames: { A: string; B: string }
}

export interface CfdPostPicture { width: number; height: number; dpi: number; white: boolean; legend: boolean }
export interface CfdPostWorkspace {
  language: CfdPostLanguage
  tab: CfdPostTab
  detailsTab: CfdPostDetailsTab
  objects: CfdPostObject[]
  selected: string
  variable: CfdPostVariable
  expressions: CfdPostExpression[]
  query: CfdPostQuery
  chart: CfdPostChart
  comparison: CfdPostComparison
  picture: CfdPostPicture
  view: CfdPostView
  camera: CfdPostCamera
  transform: CfdPostViewTransform
  mesh: boolean
  guide: boolean
  notes: boolean
  note: string
  step: CfdPostStepId
}

export type CfdPostStepId = 'load-results' | 'plane-contour' | 'streamline-vector' | 'isosurface-volume' | 'cel-expressions' | 'function-calculator' | 'chart-compare' | 'save-picture'
export type CfdPostDialog = 'load-results' | 'case-comparison' | 'cel-expressions' | 'function-calculator' | 'chart-compare' | 'save-picture' | 'animation' | 'shortcuts' | 'disclaimer'

export interface CfdPostStep {
  id: CfdPostStepId
  title: Bilingual
  instruction: Bilingual
  check: Bilingual
  action: CfdPostDialog | CfdPostObjectKind
}

export interface CfdPostReferenceEntry {
  id: string
  kind: 'command' | 'object' | 'syntax' | 'troubleshooting'
  title: Bilingual
  body: Bilingual
  step: CfdPostStepId
  source?: string
}
