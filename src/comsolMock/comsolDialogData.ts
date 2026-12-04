import { materialTabs, preferenceTabs } from './comsolRibbonData'

export const physicsGroups: Record<string, readonly (readonly [name: string, variables: string])[]> = {
  'AC/DC': [['Electric Currents', 'V'], ['Electrostatics', 'V']],
  'Fluid Flow': [['Laminar Flow', 'u, v, w, p'], ['Creeping Flow', 'u, v, w, p']],
  'Heat Transfer': [['Heat Transfer in Solids', 'T'], ['Heat Transfer in Fluids', 'T']],
  'Structural Mechanics': [['Solid Mechanics', 'u, v, w'], ['Shell', 'u, v, w, θ']],
  'Chemical Species': [['Transport of Diluted Species', 'c'], ['Transport of Concentrated Species', 'ω']],
  Mathematics: [['Coefficient Form PDE', 'u'], ['General Form PDE', 'u']],
}

export const couplingOptions = [
  ['Joule Heating', 'V → Q → T', ['Electric Currents', 'Heat Transfer in Solids']],
  ['Nonisothermal Flow', 'u, p ↔ T', ['Laminar Flow', 'Heat Transfer in Solids']],
  ['Thermal Expansion', 'T → displacement', ['Heat Transfer in Solids', 'Solid Mechanics']],
  ['FSI', 'fluid stress ↔ displacement', ['Laminar Flow', 'Solid Mechanics']],
] as const

export const materialGroups: Record<typeof materialTabs[number], readonly string[]> = {
  'Built-In': ['Copper', 'Titanium beta-21S', 'Air', 'Water, liquid', 'Aluminum', 'Silicon'],
  'AC/DC': ['Copper', 'Aluminum', 'Silicon'],
  'Heat Transfer': ['Copper', 'Titanium beta-21S', 'Aluminum'],
  'Liquids & Gases': ['Air', 'Water, liquid'],
  'Semiconductors / MEMS': ['Silicon', 'Aluminum'],
  'User-Defined': [],
}

export interface FieldSpec {
  id: string
  label: string
  value: string | boolean | number
  options?: string[]
}
type FieldRow = [id: string, label: string, value: FieldSpec['value'], options?: string[]]
export const fields = (...rows: FieldRow[]): FieldSpec[] => rows.map(([id, label, value, options]) => ({ id, label, value, options }))

export const preferences: Record<typeof preferenceTabs[number], FieldSpec[]> = {
  General: fields(
    ['units', 'Default units', 'SI', ['SI', 'CGS', 'US customary']],
    ['startup', 'Show Model Wizard on startup', false],
    ['autosave', 'Save recovery files', true],
    ['langSync', 'Keep English symbol labels', true],
  ),
  'User Interface': fields(
    ['density', 'Workspace spacing', 'Comfortable', ['Comfortable', 'Compact']],
    ['tips', 'Show command tooltips', true],
    ['showEqPreview', 'Show equation preview in Settings', true],
    ['ribbonCollapse', 'Auto-switch contextual ribbon tabs', true],
  ),
  'Graphics and Plot Windows': fields(
    ['light', 'Scene light', true],
    ['palette', 'Default color table', 'RainbowLight', ['RainbowLight', 'ThermalLight', 'Viridis', 'Plasma']],
    ['antialias', 'Viewport antialiasing', true],
    ['wireOverlay', 'Show wireframe edges on surface plot', false],
  ),
  Files: fields(
    ['filename', 'Default export name', 'busbar'],
    ['json', 'Format teaching JSON', true],
    ['includeMeta', 'Include solver metadata in export', true],
  ),
  'Multicore and Cluster': fields(
    ['threads', 'Teaching log threads', 4],
    ['host', 'Execution preview', 'Local (demo)', ['Local (demo)', 'Cluster (demo)']],
    ['blas', 'Linear algebra backend', 'MKL (teaching)', ['MKL (teaching)', 'OpenBLAS (teaching)']],
  ),
  Results: fields(
    ['digits', 'Table precision', '4', ['3', '4', '6']],
    ['plots', 'Open default plot after Compute', true],
    ['autoScaleLegend', 'Auto-range color legend', true],
  ),
  Geometry: fields(
    ['internal', 'Keep interior boundaries by default', true],
    ['tolerance', 'Default relative repair tolerance', 0.000001],
    ['defaultKernel', 'Geometry representation', 'COMSOL Kernel (teaching)', ['COMSOL Kernel (teaching)', 'CAD Import Preview']],
  ),
  Mesh: fields(
    ['size', 'Default element size', 'Normal', ['Fine', 'Normal', 'Coarse']],
    ['showmesh', 'Open mesh view after build', true],
    ['warnQuality', 'Warn if min quality below', 0.1],
  ),
  Security: fields(
    ['import', 'Allow teaching model imports', true],
    ['confirm', 'Confirm replacing edited model', true],
    ['methods', 'Allow Application Builder method playback', true],
  ),
  Updates: fields(
    ['stream', 'Release notes channel', 'Stable', ['Stable', 'Preview']],
    ['notes', 'Show local release notes', false],
    ['offline', 'Offline teaching documentation mode', true],
  ),
}

export const solverFields = [
  fields(
    ['tolerance', 'Relative tolerance', 0.001],
    ['iterations', 'Maximum iterations', 25],
    ['scale', 'Dependent-variable scaling', 'Automatic', ['Automatic', 'Manual']],
    ['linearity', 'Linearity', 'Automatic', ['Automatic', 'Linear', 'Nonlinear']],
  ),
  fields(
    ['nonlinearMethod', 'Nonlinear method', 'Constant (Newton)', ['Constant (Newton)', 'Automatic (Newton)', 'Automatic highly nonlinear (Newton)']],
    ['damping', 'Damping factor', 1],
    ['groups', 'Variable group order', 'Electric → Thermal', ['Electric → Thermal', 'Thermal → Electric']],
    ['termination', 'Termination technique', 'Tolerance', ['Tolerance', 'Iterations', 'Iterations or tolerance']],
  ),
  fields(
    ['pardiso', 'Direct solver', 'PARDISO', ['PARDISO', 'MUMPS', 'SPOOLES']],
    ['gmres', 'Iterative solver', 'GMRES', ['GMRES', 'BiCGStab', 'FGMRES']],
    ['preconditioner', 'Preconditioner', 'Algebraic Multigrid', ['Algebraic Multigrid', 'Incomplete LU', 'Geometric Multigrid']],
    ['pivoting', 'Pivot perturbation', 1e-13],
  ),
  fields(
    ['times', 'Output times (s)', 'range(0,1,20)'],
    ['method', 'Time stepping method', 'BDF', ['BDF', 'Generalized alpha']],
    ['maxStep', 'Maximum time step (s)', 1],
    ['bdfOrder', 'Maximum BDF order', 5],
  ),
  fields(
    ['level', 'Log detail', 'Detailed', ['Detailed', 'Brief', 'Minimal']],
    ['output', 'Store output', 'All requested steps', ['All requested steps', 'Last step']],
    ['convergencePlot', 'Generate default convergence plot', true],
  ),
]

export const plotFields = [
  fields(['dataset', 'Dataset', 'Study 1/Solution 1', ['Study 1/Solution 1', 'Cut Plane 1', 'Cut Line 3D 1']], ['parameter', 'Parameter value index', 1]),
  fields(['expression', 'Expression', 'T'], ['unit', 'Display unit', 'K', ['K', '°C', 'V', 'A/m²', 'm/s']], ['levels', 'Number of levels', 6]),
  fields(['colors', 'Color table', 'RainbowLight', ['RainbowLight', 'ThermalLight', 'Viridis', 'Plasma']], ['legend', 'Show color legend', true], ['opacity', 'Opacity (%)', 100]),
  fields(['selection', 'Plot selection', 'All domains', ['All domains', 'Busbar', 'Titanium bolts', 'Air channel']]),
]

export const shareFields = [
  fields(['quantity', 'Data source', 'Derived values', ['Derived values', 'Parametric sweep', 'Convergence']], ['delimiter', 'Separator', 'Comma', ['Comma', 'Semicolon', 'Tab']]),
  fields(['name', 'Image filename', 'busbar'], ['background', 'Include background', true]),
  fields(['frame', 'Frame', 1], ['frames', 'Frames', '12', ['6', '12', '24']], ['play', 'Preview animation', false]),
  fields(['title', 'Report title', 'Busbar teaching report'], ['include', 'Include estimated results', true], ['units', 'Include input units', true]),
]

export const builderFields = [
  fields(['caption', 'Input label', 'Terminal voltage'], ['submit', 'Button label', 'Compute']),
  fields(['body', 'Method body', 'computeTeachingModel();'], ['record', 'Include recorded actions', true]),
  fields(['title', 'Application title', 'Busbar calculator'], ['show', 'Show output metrics', true]),
  fields(['variable', 'Application variable', 'Vtot'], ['initial', 'Default value (V)', 0.02]),
]

export const backstage = [
  [['Model Wizard', 'wizard'], ['Blank Model', 'blank']],
  [['Sample Busbar', 'sample'], ['Saved Browser Model', 'restore'], ['Import Teaching JSON', 'import-json']],
  [['Save Browser', 'save'], ['Export Teaching JSON', 'json'], ['Export Image', 'snapshot']],
  [['Busbar Joule Heating', 'sample'], ['Conjugate Heat Transfer Channel', 'sample-channel']],
  [['CAD', 'import-cad'], ['Mesh', 'import-mesh'], ['Data', 'import-data']],
  [['Open Preferences', 'preferences']],
  [['View Shortcuts', 'shortcuts']],
  [['Teaching Declaration', 'declaration']],
] as const
