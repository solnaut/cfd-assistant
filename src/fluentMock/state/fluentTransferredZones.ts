import type { FluentMockDialog } from '../fluentTypes'
import { createInitialFluentSimState, fluentSimReducer, type FluentSimState, type HighlightedBoundary } from './fluentSimState'

export type ZoneKind = 'boundary' | 'cell'
export interface TransferredZone {
  id: string
  kind: ZoneKind
  name: string
  type: string
  targetControlId: string
  boundary: HighlightedBoundary
}

// Route by the assigned type, never by a name like "inlet" that the user can change.
const boundaryTypes = new Map<string, HighlightedBoundary>([
  ['velocity-inlet', 'inlet'], ['mass-flow-inlet', 'inlet'], ['pressure-inlet', 'inlet'],
  ['pressure-outlet', 'outlet'], ['pressure-far-field', 'outlet'], ['outflow', 'outlet'],
  ['wall', 'wall'], ['symmetry', 'symmetry'], ['interface', null],
])

export function transferredZones(mesh: FluentSimState['meshInfo'], kind: ZoneKind): TransferredZone[] {
  if (!mesh.transferredFromMeshing) return []
  const zones = kind === 'cell' ? mesh.cellZoneSummary : mesh.boundarySummary
  return (zones ?? []).map(({ name, type }, index) => {
    const key = type.toLowerCase()
    const targetControlId = kind === 'cell'
      ? (key === 'solid' || key === 'fluid' ? 'cell-zone-' + key : '')
      : (boundaryTypes.has(key) ? 'bc-' + key : '')
    return { id: `handoff-${kind}-${index}`, kind, name, type, targetControlId, boundary: boundaryTypes.get(key) ?? null }
  })
}

export function zoneListText(state: FluentSimState, filter: string) {
  const mesh = state.meshInfo
  const list = (kind: ZoneKind) => transferredZones(mesh, kind).map(row => `${row.name} (${row.type})`).join(', ') || '未提供'
  const cells = mesh.transferredFromMeshing ? list('cell') : `fluid-domain (${state.cellZoneMaterial})`
  const faces = mesh.transferredFromMeshing ? list('boundary') : 'velocity-inlet, mass-flow-inlet, pressure-outlet, wall-heated, symmetry-plane'
  const parts = []
  if (filter !== 'Boundary Zones') parts.push('Cell zones: ' + cells)
  if (filter !== 'Cell Zones') parts.push('Boundary zones: ' + faces)
  return `[Mesh Info: ${filter}] ${mesh.source ?? '课程示例'} · ${parts.join(' | ')}`
}

// A handoff contains names/types, not Fluent field values. Start from teaching
// defaults, retain the case's active models, and overlay only this zone's inputs.
export function previewZone(
  state: FluentSimState, zone: TransferredZone, dialog: FluentMockDialog, draft?: Record<string, string | boolean>,
) {
  const sample = createInitialFluentSimState()
  const overrides = { ...state.controlOverrides }
  for (const control of dialog.controls) delete overrides[control.valueId ?? control.id]
  const base = { ...state, controlOverrides: overrides }
  if (zone.kind === 'boundary') {
    base.boundaries = sample.boundaries
    if (zone.type === 'symmetry') base.boundaries.symmetry.name = zone.name
  } else {
    base.cellZoneMaterial = sample.cellZoneMaterial
    base.cellZoneSolidMaterial = sample.cellZoneSolidMaterial
    base.cellZoneFrameMotion = sample.cellZoneFrameMotion
    base.cellZonePorous = sample.cellZonePorous
    base.cellZoneSolidHeatGen = sample.cellZoneSolidHeatGen
    base.cellZoneSolidFixedTemp = sample.cellZoneSolidFixedTemp
  }
  const values = { ...state.meshInfo.zoneSettings?.[zone.id], ...draft }
  return Object.entries(values).reduce((view, [controlId, value]) =>
    fluentSimReducer(view, { type: 'SET_CONTROL_VALUE', controlId, value }), base)
}
