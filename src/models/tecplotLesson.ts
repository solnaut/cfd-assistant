export const plotTypes = ['3D Cartesian', '2D Cartesian', 'XY Line'] as const
export const layerNames = ['mesh', 'contour', 'shade', 'vector', 'edge', 'scatter', 'boundary'] as const
export const zoneNames = ['Fluid_Domain', 'Near_Wall_Zone', 'Wake_Slice', 'Wall_Surface'] as const
export const variableNames = ['X', 'Y', 'Z', 'U', 'V', 'W', 'P', 'T', 'VelocityMag', 'Cp', 'Vorticity'] as const
export const colorMaps = ['Viridis', 'Diverging Blue-Red', 'Magma', 'Small Rainbow', 'Grayscale'] as const
export const frameModes = ['Single Frame', 'Tile Contour + XY Line', 'Side-by-Side Compare'] as const
export const integrationTypes = ['Area', 'Mass Flow Rate', 'Scalar Integral', 'Force'] as const
export const exportFormats = ['PNG', 'EPS', 'PDF', '.lay', '.mcr'] as const
export const loaders = ['Tecplot SZPLT', 'Fluent', 'CGNS'] as const
export const variableLocations = ['Native', 'Cell-centered', 'Nodal averages'] as const

export type PlotType = typeof plotTypes[number]
export type Layer = typeof layerNames[number]
export type Zone = typeof zoneNames[number]
export type Variable = typeof variableNames[number]
export type ColorMap = typeof colorMaps[number]
export type FrameMode = typeof frameModes[number]
export type Language = 'en' | 'zh' | 'both'
export type Point = { x: number; y: number; z: number }
export type FieldSample = Record<Variable, number> & Record<string, number>
export type ZoneStyle = { visible: boolean; mesh: boolean; contour: boolean; scatter: boolean; translucency: number }
export type ContourSettings = {
  variable: string; colorMap: ColorMap; levels: number; min: number; max: number
  banded: boolean; legend: boolean; legendPosition: 'Left' | 'Right'; legendFont: number
}
export type SliceSettings = { enabled: boolean; axis: 'X' | 'Y' | 'Z'; position: number }
export type IsoSettings = { enabled: boolean; variable: string; value: number }
export type StreamSettings = { enabled: boolean; seed: Point; count: number }
export type Equation = { variable: string; expression: string }
export type ExtractProfile = {
  kind: 'Chord Cp' | 'Wake U/U_inf' | 'Custom Polyline'; start: Point; end: Point; variable: string; samples: number
}
export type IntegrationRequest = { type: typeof integrationTypes[number]; zone: Zone; variable: string }
export type IntegrationResult = { label: string; value: number; unit: string; mean?: number; meanUnit?: string; note: string }
export type ExportSettings = { format: typeof exportFormats[number]; dpi: number; widthIn: number; basename: string }
export type ViewSettings = { zoom: number; panX: number; panY: number; yaw: number; pitch: number }
export type TecplotState = {
  dataset: { filename: string; loader: typeof loaders[number]; variableLocation: typeof variableLocations[number]; sourceFiles: string[] }
  plotType: PlotType; layers: Record<Layer, boolean>; zones: Record<Zone, ZoneStyle>
  contour: ContourSettings; slice: SliceSettings; iso: IsoSettings; stream: StreamSettings
  equations: Equation[]; frameMode: FrameMode; profile: ExtractProfile; extracted: boolean
  integration: IntegrationRequest; export: ExportSettings; view: ViewSettings
  vector: { spacing: number; scale: number }; axes: boolean; caption: string; time: number
  language: Language; guide: boolean; notes: boolean; annotation: string
}
export type DialogId = 'load' | 'zones' | 'contour' | 'equations' | 'extract' | 'integration' |
  'export' | 'slice' | 'iso' | 'stream' | 'vector' | 'axes' | 'frame' | 'caption' | 'animate' | 'disclaimer'
export interface GuidedStep {
  id: string; title: string; en: string; objective: string; objectiveEn: string; check: string; dialog: DialogId
}
export interface TecplotReferenceEntry {
  id: string; title: string; en: string; category: 'Menu' | 'Plot Sidebar' | 'Publication' | 'Troubleshooting'
  path: string; description: string; check: string; descriptionEn?: string; checkEn?: string
  dialog?: DialogId; step?: string; source?: string
}
