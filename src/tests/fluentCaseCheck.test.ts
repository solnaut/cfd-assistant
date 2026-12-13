import { describe, expect, it } from 'vitest'
import { fluentDialogs } from '../fluentMock/fluentDialogs'
import {
  createInitialFluentSimState, fluentSimReducer, type FluentSimState,
} from '../fluentMock/state/fluentSimState'
import { parseAndExecuteTui } from '../fluentMock/state/fluentTuiCommands'

function set(state: FluentSimState, controlId: string, value: string | boolean) {
  return fluentSimReducer(state, { type: 'SET_CONTROL_VALUE', controlId, value })
}

function check(state: FluentSimState) {
  const result = fluentSimReducer(state, parseAndExecuteTui('/solve/check-case', state))
  return result.consoleLogs.filter(entry => entry.id >= state.nextLogId)
}

const options = fluentDialogs.find(dialog => dialog.id === 'case-check-dialog')!.controls
  .filter(control => control.controlType === 'checkbox').map(control => control.id)

function only(state: FluentSimState, option: string) {
  return options.reduce((next, id) => set(next, id, id === option), state)
}

describe('Fluent Case Check teaching diagnostics', () => {
  it('reports missing steps without solving, and rechecks the current state independently of console history', () => {
    const initial = createInitialFluentSimState()
    const first = check(initial)
    expect(first.filter(entry => entry.text.includes('[Case Check]'))).toHaveLength(1)
    expect(first.at(-1)).toMatchObject({ kind: 'warning', text: expect.stringContaining('Check Case completed') })
    expect(first.filter(entry => entry.kind === 'warning').map(entry => entry.text).join(' ')).toMatch(/Mesh Check.*Initialization/)
    expect(initial.initialization.isInitialized).toBe(false)
    expect(initial.meshChecked).toBe(false)
    const mesh = fluentSimReducer(initial, { type: 'RUN_MESH_CHECK' })
    expect(mesh.meshChecked).toBe(true)
    const ready = fluentSimReducer(mesh, { type: 'RUN_INITIALIZE' })
    const rerun = check(fluentSimReducer(ready, { type: 'CLEAR_CONSOLE' }))
    expect(rerun.at(-1)?.kind).toBe('success')
    expect(rerun.some(entry => entry.text.includes('真实单元体积'))).toBe(true)
    expect(ready.runCalculation.hasCalculated).toBe(false)
    expect(check({ ...mesh, sessionFiles: { data: 'demo.dat.h5' } }).at(-1)?.kind).toBe('success')
  })

  it('honors all eight checkboxes, including empty selection and hidden initialization', () => {
    expect(options).toHaveLength(8)
    const initial = createInitialFluentSimState()
    const results = options.map(id => check(only(initial, id)))
    expect(results.every(entries => entries.length === 3)).toBe(true)
    expect(new Set(results.map(entries => entries[1].text)).size).toBe(8)
    const quality = check(only(initial, 'cc-check-quality'))
    expect(quality[1].text).toContain('0.21')
    expect(quality.map(item => item.text).join(' ')).not.toMatch(/Initialization|Initialize/)
    const none = check(only(initial, ''))
    expect(none).toHaveLength(2)
    expect(none.at(-1)).toMatchObject({ kind: 'warning', text: expect.stringContaining('至少勾选') })
  })

  it('invalidates checks on mesh changes and does not invent a check when volume was skipped', () => {
    const initial = createInitialFluentSimState()
    const partial = fluentSimReducer(set(initial, 'mesh-check-negative-volume', false), { type: 'RUN_MESH_CHECK' })
    expect(partial.meshChecked).toBe(false)
    expect(partial.consoleLogs.some(entry => entry.text.includes('minimum volume ='))).toBe(false)
    const mesh = fluentSimReducer(initial, { type: 'RUN_MESH_CHECK' })
    expect(fluentSimReducer(mesh, { type: 'RUN_ADAPT_REFINE' }).meshChecked).toBe(false)
    expect(fluentSimReducer(mesh, { type: 'CONVERT_TO_POLYHEDRA' }).meshChecked).toBe(false)
    expect(fluentSimReducer(mesh, { type: 'RUN_MESH_SMOOTH_OR_SWAP', mode: 'smooth' }).meshChecked).toBe(false)
    expect(fluentSimReducer(mesh, { type: 'RESET_CASE' }).meshChecked).toBe(false)
  })

  it('checks transferred types rather than guessing from names, and clears them on replacement', () => {
    const state = fluentSimReducer(createInitialFluentSimState(), { type: 'RUN_MESH_CHECK' })
    const boundarySummary = [{ name: 'feed_A', type: 'velocity-inlet' }, { name: 'outlet', type: 'wall' }]
    const transfer = fluentSimReducer(state, { type: 'APPLY_MESHING_HANDOFF', handoff: {
      fromMeshing: true, dimension: '3d', doublePrecision: true, processes: 4, meshType: 'polyhedra',
      cellCount: 9000, surfaceFaceCount: 1600, minOrthogonalQuality: 0.42, maxSkewness: 0.7,
      boundaryLayers: 3, boundarySummary,
    } })
    expect(transfer.meshChecked).toBe(false)
    expect(transfer.meshInfo.boundarySummary).toEqual(boundarySummary)
    const pairing = check(only(transfer, 'cc-check-bc-balance'))
    expect(pairing[1]).toMatchObject({ kind: 'warning', text: expect.stringContaining('出口 0') })
    expect(check(only(transfer, 'cc-check-zones'))[1].text).toContain('feed_A')
    const dialog = fluentDialogs.find(item => item.id === 'ribbon-read-mesh-dialog')!
    const loaded = set(transfer, dialog.controls[0].id, 'new.msh.h5')
    const replaced = fluentSimReducer(loaded, { type: 'RUN_FILE_OPERATION', dialog })
    expect(replaced.meshInfo.boundarySummary).toBeUndefined()
    expect(check(only(replaced, 'cc-check-zones'))[1].text).not.toContain('feed_A')
  })

  it('checks the active time mode with the same rules as Calculate, plus relevant relaxation inputs', () => {
    const steady = set(only(createInitialFluentSimState(), 'cc-check-disc'), 'run-iterations', '0')
    expect(check(steady)[1]).toMatchObject({ kind: 'warning', text: expect.stringContaining('Iterations') })
    const transient = fluentSimReducer(steady, { type: 'SET_TIME_FORMULATION', value: 'transient' })
    expect(check(transient).at(-1)?.kind).toBe('success')
    expect(check(set(transient, 'run-time-step-inline', '-0.1 s'))[1].text).toContain('Time Step Size')
    expect(check(set(transient, 'controls-urf-momentum', ''))[1].text).toContain('Momentum')
    expect(check(set(steady, 'cc-check-disc', false))).toHaveLength(2)
  })

  it('does not report success for a file name with no mesh statistics or for stale geometry checks', () => {
    const initial = only(createInitialFluentSimState(), 'cc-check-quality')
    const file = { ...initial, sessionFiles: { case: 'unparsed.cas.h5' } }
    expect(check(file)[1].kind).toBe('warning')
    expect(check(file).at(-1)?.kind).toBe('warning')
    const mesh = fluentSimReducer(initial, { type: 'RUN_MESH_CHECK' })
    expect(set(mesh, 'mesh-scale-factor', '0.001').meshChecked).toBe(false)
    expect(set(mesh, 'mesh-scale-factor', mesh.meshScale.factor).meshChecked).toBe(true)
    const edited = fluentSimReducer(mesh, { type: 'RUN_ZONE_OPERATION', operation: 'delete' })
    expect(edited.meshChecked).toBe(false)
    expect(check(only(edited, 'cc-check-zones'))[1].kind).toBe('warning')
  })

  it('flags invalid active relaxation fields without checking hidden model controls', () => {
    const baseline = only(createInitialFluentSimState(), 'cc-check-disc')
    const emptyPressure = set(baseline, 'controls-urf-pressure', '')
    expect(check(emptyPressure)[1].kind).toBe('warning')
    const coupled = set(emptyPressure, 'methods-pressure-velocity', 'Coupled')
    expect(check(coupled)[1].kind).toBe('output')
    expect(check(set(coupled, 'controls-exp-pressure', 'NaN'))[1].kind).toBe('warning')
    const badOmega = set(coupled, 'controls-urf-omega', 'NaN')
    expect(check(badOmega)[1]).toMatchObject({ kind: 'warning', text: expect.stringContaining('Specific Dissipation Rate') })
    expect(check(fluentSimReducer(badOmega, { type: 'SET_VISCOUS_MODEL', model: 'laminar' }))[1].kind).toBe('output')
    expect(check(set(baseline, 'controls-urf-density', 'NaN'))[1].kind).toBe('warning')
  })

  it('recognizes sample SI suffixes and rejects malformed constant-property inputs', () => {
    const baseline = only(createInitialFluentSimState(), 'cc-check-materials')
    const density = set(baseline, 'fluid-density', '1.225 kg/m³')
    const viscosity = set(density, 'fluid-viscosity', '1.7894e-5 Pa·s')
    expect(check(viscosity)[1].kind).toBe('output')
    for (const raw of ['bad', '1e999', '1.2abc']) {
      expect(check(set(viscosity, 'fluid-density', raw))[1]).toMatchObject({ kind: 'warning', text: expect.stringContaining('Density') })
    }
    const alternative = set(set(viscosity, 'fluid-density', ''), 'material-density-method', 'ideal-gas')
    expect(check(alternative)[1].kind).toBe('output')
  })

  it('reports active material and model issues but ignores inactive thermal fields', () => {
    const fluid = only(createInitialFluentSimState(), 'cc-check-materials')
    expect(check(set(fluid, 'cell-zone-fluid-material', 'missing'))[1].kind).toBe('warning')
    const noK = set(fluid, 'fluid-thermal-conductivity', '')
    expect(check(noK).at(-1)?.kind).toBe('success')
    const heat = fluentSimReducer(noK, { type: 'SET_ENERGY_ENABLED', enabled: true })
    expect(check(heat)[1]).toMatchObject({ kind: 'warning', text: expect.stringContaining('Thermal Conductivity') })
    const frozen = set(only(heat, 'cc-check-models'), 'solution-controls-energy', false)
    expect(check(frozen)[1]).toMatchObject({ kind: 'warning', text: expect.stringContaining('Energy') })
  })
})
