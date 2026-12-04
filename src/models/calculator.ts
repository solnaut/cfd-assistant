import type { UnitCategory } from '../units/conversions'

export type CalculatorAvailability = 'available' | 'planned' | 'research-only'

export type CalculatorImplementationId =
  | 'biot-number'
  | 'boundary-layer-mesh'
  | 'cfl-time-step'
  | 'conduction-heat-transfer'
  | 'convective-heat-transfer'
  | 'compressible-isentropic-flow'
  | 'fan-operating-point'
  | 'fourier-number'
  | 'grashof-number'
  | 'grid-convergence-gci'
  | 'heat-flux'
  | 'hydraulic-diameter'
  | 'ideal-gas-speed-of-sound'
  | 'inlet-turbulence'
  | 'laminar-pipe-pressure-drop'
  | 'mass-flow-rate'
  | 'mean-velocity'
  | 'mesh-compute-resource'
  | 'nusselt-number'
  | 'mach-number'
  | 'peclet-number'
  | 'pipe-pressure-drop'
  | 'porous-media-coefficients'
  | 'prandtl-number'
  | 'rayleigh-number'
  | 'radiation-optical-thickness'
  | 'reynolds-number'
  | 'rotating-time-step'
  | 'temperature-rise'
  | 'thermal-resistance'
  | 'thermal-cooling-flow'
  | 'total-time-steps'
  | 'y-plus-first-layer-height'

export interface CalculatorCategory {
  id: string
  name: string
  eyebrow: string
  description: string
  icon: 'mesh' | 'time' | 'dimensionless' | 'pipe' | 'heat'
}

export interface CalculatorInputDefinition {
  id: string
  label: string
  quantity: string
  kind?: 'number' | 'select'
  unitCategory?: UnitCategory
  defaultUnit?: string
  defaultValue?: number | string
  required: boolean
  helperText?: string
  integer?: boolean
  min?: number
  options?: CalculatorInputOptionDefinition[]
}

export interface CalculatorInputOptionDefinition {
  id: string
  label: string
  disabled?: boolean
  helperText?: string
}

export interface CalculatorOutputDefinition {
  id: string
  label: string
  quantity: string
  unitCategory?: UnitCategory
  defaultUnit?: string
}

export interface CalculatorFormulaDefinition {
  id?: string
  title: string
  latex: string
  plainText: string
  description?: string
  variables?: CalculatorVariableDefinition[]
}

export interface CalculatorVariableDefinition {
  symbol: string
  displaySymbol?: string
  name: string
  unit: string
  description: string
}

export interface CalculatorSourceDefinition {
  label: string
  title: string
  organization: string
  url: string
  accessedAt: string
}

export interface CalculatorModeDefinition {
  id: string
  label: string
  description: string
  inputIds: string[]
  formulaIds: string[]
}

export interface CalculatorDefinition {
  id: string
  name: string
  shortName: string
  categoryId: string
  summary: string
  availability: CalculatorAvailability
  implementationId?: CalculatorImplementationId
  inputs: CalculatorInputDefinition[]
  outputs: CalculatorOutputDefinition[]
  resultPreview: string[]
  modes?: CalculatorModeDefinition[]
  defaultModeId?: string
  commonFormulaIds?: string[]
  formula?: CalculatorFormulaDefinition
  formulas?: CalculatorFormulaDefinition[]
  variables?: CalculatorVariableDefinition[]
  scope?: string[]
  notes?: string[]
  sources?: CalculatorSourceDefinition[]
  updatedAt?: string
}
