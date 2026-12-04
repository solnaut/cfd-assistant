export const parameterDefinitions = {
  D_inlet: { label: '主管内径', unit: 'mm', value: 50, min: 10, max: 90 },
  D_branch: { label: '支管内径', unit: 'mm', value: 32, min: 8, max: 70 },
  L_main: { label: '主管长度', unit: 'mm', value: 220, min: 140, max: 400 },
  t_wall: { label: '壁厚', unit: 'mm', value: 6, min: 1, max: 18 },
  R_fillet: { label: '小凸台圆角半径', unit: 'mm', value: 1.5, min: 0, max: 8 },
  Cushion: { label: '外流盒余量', unit: '%', value: 50, min: 0, max: 200 },
} as const

export type Parameter = keyof typeof parameterDefinitions
export type Parameters = Record<Parameter, number>
export type Language = 'en' | 'both' | 'zh'
export type CadMode = '3D Mode' | 'Section Mode' | 'Sketch Mode'
export const topologyModes = ['None', 'Share', 'Merge', 'Group'] as const
export type Topology = typeof topologyModes[number]
export const defectKeys = ['gaps', 'extraEdges', 'smallRounds', 'interferences'] as const
export type Defect = typeof defectKeys[number]
export const nodeKeys = ['document', 'housing', 'bonnet', 'bolts', 'fluid', 'enclosure', 'planes'] as const
export type NodeId = typeof nodeKeys[number]
export const layerKeys = ['0 - Default', 'Fluid_Domain', 'Solid_Walls', 'Construction'] as const
export type Layer = typeof layerKeys[number]
export const faceKeys = ['inlet_main', 'inlet_side', 'outlet', 'wall_manifold', 'fluid_zone', 'solid_housing'] as const
export type Face = typeof faceKeys[number]
export const viewKeys = ['Isometric', 'Trimetric', 'Front (+X)', 'Top (+Z)', 'Right (+Y)', 'Section X-Z'] as const
export type View = typeof viewKeys[number]
export type NamedSelection = { name: string; face: Face; custom: boolean }

export type SpaceClaimLesson = {
  parameters: Parameters
  defects: Record<Defect, number>
  fluidExtracted: boolean
  enclosureCreated: boolean
  enclosureShape: 'Box' | 'Cylinder'
  enclosureAlignment: 'World' | 'Main Axis'
  enclosureScope: 'Assembly' | 'Main Housing'
  shareTopology: Topology
  housingSuppressed: boolean
  names: Record<NodeId, string>
  visibility: Record<NodeId, boolean>
  layers: Record<Layer, boolean>
  namedSelections: NamedSelection[]
  completed: string[]
  script: string
}

export type SpaceClaimStep = { id: string; title: string; zh: string; instruction: string; target: import('./spaceclaimReference').ReferenceTarget }
