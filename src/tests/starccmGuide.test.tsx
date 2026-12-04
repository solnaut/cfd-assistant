import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { Link, MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { convergenceHistory, convergencePoint, estimateStarCcm, firstPrismLayer, heatBalance, stoppingReason } from '../calculators/starccmEstimate'
import { initialStarCcmCase, simulationTree, starCcmSteps } from '../knowledge/starccmLesson'
import { resolveStarCcmTarget, starccmReference, treePath } from '../knowledge/starccmReference'
import type { StarCcmCase, TreeNode } from '../models/starccmLesson'
import StarCcmGuidePage from '../pages/StarCcmGuidePage'
import { OPEN_GLOBAL_SEARCH_EVENT } from '../search/globalSearchIndex'
import { downloadTeachingFile, readWorkspace, starCcmStorageKey } from '../starccmMock/starccmPersistence'

vi.mock('../starccmMock/starccmPersistence', async (importOriginal) => ({
  ...await importOriginal<typeof import('../starccmMock/starccmPersistence')>(),
  downloadTeachingFile: vi.fn(),
}))

const tree = () => within(screen.getByRole('tree', { name: 'Simulation Tree' }))
const properties = () => within(screen.getByRole('region', { name: 'Properties' }))
const console = () => within(screen.getByRole('log', { name: 'Simulation output' }))
const toolbar = () => within(screen.getByRole('group', { name: 'Simulation commands' }))
const view = (name: string | RegExp) => screen.getByRole('tab', { name })
const modal = (name: string) => within(screen.getByRole('dialog', { name }))
const click = (element: HTMLElement) => fireEvent.click(element)
const change = (element: HTMLElement, value: string | number) => fireEvent.change(element, { target: { value } })
const command = (name: string) => click(toolbar().getByRole('button', { name }))
const select = (name: string) => click(tree().getByRole('button', { name }))
const setEnglish = () => change(screen.getByRole('combobox', { name: 'Language' }), 'en')

function visit(url = '/starccm-guide') {
  const app = render(<MemoryRouter initialEntries={[url]}>
    <StarCcmGuidePage />
    <Link to="/starccm-guide?topic=troubleshoot-prism">Find prism topic</Link>
    <Link to="/starccm-guide?step=boundary-conditions">Find boundary lesson</Link>
  </MemoryRouter>)
  setEnglish()
  return app
}

function importParts() {
  select('Parts')
  click(properties().getByRole('button', { name: 'Import Sample Parts' }))
}

function assign(coupled = true) {
  select('Regions')
  click(properties().getByRole('button', { name: 'Assign Parts to Regions' }))
  const dialog = modal('Assign Parts to Regions')
  const contact = dialog.getByRole('checkbox', { name: 'Create CHT Contact Interface' })
  if ((contact as HTMLInputElement).checked !== coupled) click(contact)
  click(dialog.getByRole('button', { name: 'Assign Regions' }))
}

function setupMesh() {
  importParts()
  assign()
  command('Execute Surface Mesh')
  command('Execute Volume Mesh')
}

beforeEach(() => {
  localStorage.clear()
  vi.mocked(downloadTeachingFile).mockClear()
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('STAR-CCM+ teaching workbench', () => {
  it('expands the tree, syncs live properties and highlights the case geometry', () => {
    visit()
    expect(tree().queryByRole('button', { name: 'Inlet' })).not.toBeInTheDocument()
    click(tree().getByRole('button', { name: 'Expand Fluid_Coolant' }))
    select('Inlet')
    expect(properties().getByRole('heading', { name: 'Inlet' })).toBeVisible()
    change(properties().getByRole('spinbutton', { name: 'Mass Flow Rate (kg/s)' }), '0.045')
    expect(readWorkspace().model.boundaries.flowRate).toBe(0.045)
    click(tree().getByRole('button', { name: 'Collapse Fluid_Coolant' }))
    expect(tree().queryByRole('button', { name: 'Inlet' })).not.toBeInTheDocument()
    importParts()
    expect(console().getByText(/Imported 2 Parts/)).toBeVisible()
    click(screen.getByRole('button', { name: 'CHT Interface' }))
    expect(screen.getByRole('button', { name: 'CHT Interface' })).toHaveAttribute('aria-pressed', 'true')
    click(screen.getByRole('button', { name: 'Outlet' }))
    expect(properties().getByRole('spinbutton', { name: 'Gauge Pressure (Pa)' })).toHaveValue(0)
  })

  it('tracks surface and volume stages and invalidates mesh after a mesher change', () => {
    visit()
    command('Execute Surface Mesh')
    expect(console().getByText(/Import the cold-plate Parts before/)).toBeVisible()
    importParts()
    command('Execute Volume Mesh')
    expect(console().getByText(/Execute Surface Mesh before Volume Mesh/)).toBeVisible()
    select('Automated Mesh')
    click(properties().getByRole('button', { name: 'Mesh Pipeline' }))
    const dialog = modal('Automated Mesh Pipeline')
    expect(dialog.getByRole('img', { name: 'Prism layers cross-section' })).toBeVisible()
    change(dialog.getByRole('combobox', { name: 'Volume Mesher' }), 'Trimmed')
    change(dialog.getByRole('spinbutton', { name: 'Base Size (mm)' }), '1.6')
    click(dialog.getByRole('button', { name: 'Apply & Execute Mesh' }))
    expect(console().getByText(/Surface mesh generated/)).toBeVisible()
    expect(console().getByText(/Trimmed volume mesh generated/)).toBeVisible()
    expect(view('Mesh Scene')).toHaveAttribute('aria-selected', 'true')
    expect(readWorkspace().model.meshStage).toBe('volume')
    change(properties().getByRole('combobox', { name: 'Volume Mesher' }), 'Polyhedral')
    expect(readWorkspace().model.meshStage).toBe('none')
    command('Execute Surface Mesh')
    expect(readWorkspace().model.meshStage).toBe('surface')
    command('Execute Volume Mesh')
    expect(console().getByText(/Polyhedral volume mesh generated/)).toBeVisible()
  })

  it('checks the interface and both energy models before initialization', () => {
    visit()
    importParts()
    assign(false)
    command('Execute Surface Mesh')
    command('Execute Volume Mesh')
    command('Initialize Solution')
    expect(console().getByText(/Enable the fluid–solid CHT Contact Interface/)).toBeVisible()
    assign(true)
    select('Fluid_Physics')
    click(properties().getByRole('button', { name: 'Select Models' }))
    const dialog = modal('Select Models')
    change(dialog.getByRole('combobox', { name: 'Turbulence Model' }), 'Realizable k-Epsilon')
    expect(dialog.getByText('Realizable k-Epsilon', { selector: 'li' })).toBeVisible()
    click(dialog.getByRole('button', { name: 'Solid_Physics' }))
    click(dialog.getByRole('checkbox', { name: 'Solid Energy' }))
    click(dialog.getByRole('button', { name: 'Apply Models' }))
    expect(properties().getByRole('combobox', { name: 'Turbulence Model' })).toHaveValue('Realizable k-Epsilon')
    command('Initialize Solution')
    expect(console().getByText(/Enable Energy in both/)).toBeVisible()
    select('Solid_Physics')
    click(properties().getByRole('checkbox', { name: 'Solid Energy' }))
    command('Initialize Solution')
    expect(console().getByText(/Solution initialized for two regions/)).toBeVisible()
  })

  it('runs, stops manually, resumes and reaches the maximum step limit', () => {
    vi.useFakeTimers()
    visit()
    setupMesh()
    command('Stopping Criteria')
    const dialog = modal('Stopping Criteria')
    change(dialog.getByRole('spinbutton', { name: 'Maximum Steps' }), '28')
    click(dialog.getByRole('button', { name: 'Apply Reports & Criteria' }))
    command('Initialize Solution')
    command('Step')
    expect(console().getByText(/Iteration 1 · residuals and monitors sampled/)).toBeVisible()
    command('Run')
    act(() => vi.advanceTimersByTime(150))
    command('Stop')
    expect(console().getByText(/Run stopped by user at iteration 11/)).toBeVisible()
    click(view('Monitor Plot'))
    expect(screen.getByRole('img', { name: 'Pressure Drop history' })).toBeVisible()
    expect(screen.getByRole('img', { name: 'Maximum Battery Temperature history' })).toBeVisible()
    expect(screen.getByRole('img', { name: 'CHT Heat Balance history' })).toBeVisible()
    command('Run')
    act(() => vi.advanceTimersByTime(600))
    expect(view('Residuals Plot')).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('img', { name: 'Log residual history' })).toBeVisible()
    expect(screen.getByRole('button', { name: /^Continuity / })).toBeVisible()
    expect(console().getByText(/Maximum Steps reached at iteration 28/)).toBeVisible()
    expect(readWorkspace().model.iteration).toBe(28)
  })

  it('applies a field function, creates a vector scene, manages reports and opens the crosswalk', () => {
    visit()
    importParts()
    command('Field Functions')
    const field = modal('Field Functions Editor')
    change(field.getByRole('textbox', { name: 'Function Name' }), 'Coolant gauge offset')
    change(field.getByRole('combobox', { name: 'Source Field' }), 'pressure')
    change(field.getByRole('spinbutton', { name: 'Offset' }), '125')
    expect(field.getByText('$StaticPressure + 125')).toBeVisible()
    click(field.getByRole('button', { name: 'Apply Field Function' }))
    expect(view('Scalar Scene')).toHaveAttribute('aria-selected', 'true')
    expect(within(screen.getByRole('tabpanel')).getByRole('combobox', { name: 'Field Function' })).toHaveValue('custom')
    expect(screen.getByRole('img', { name: 'Cold plate scalar contour' })).toBeVisible()
    command('Create Vector Scene')
    expect(view('Vector Scene')).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('img', { name: 'Cold plate flow vectors' })).toBeVisible()
    command('Stopping Criteria')
    const criteria = modal('Stopping Criteria')
    click(criteria.getByRole('checkbox', { name: 'Asymptotic Criterion' }))
    change(criteria.getByRole('combobox', { name: 'Criteria Monitor' }), 'pressureDrop')
    expect(criteria.getByRole('spinbutton', { name: 'Tolerance (Pa)' })).toBeVisible()
    click(criteria.getByRole('button', { name: 'Reports & Monitors' }))
    click(criteria.getByRole('checkbox', { name: 'Monitor · Pressure Drop' }))
    click(criteria.getByRole('button', { name: 'Stopping Criteria' }))
    expect(criteria.getByText(/Enable the selected report and its monitor/)).toBeVisible()
    click(criteria.getByRole('button', { name: 'Apply Reports & Criteria' }))
    expect(readWorkspace().model.reports.monitored.pressureDrop).toBe(false)
    command('Fluent Concept Comparison')
    const concept = modal('STAR-CCM+ vs Fluent')
    expect(concept.getByText('Parts / Part Surfaces')).toBeVisible()
    expect(concept.getByText('Physics Continua')).toBeVisible()
    expect(concept.getByText(/Custom Field Functions/)).toBeVisible()
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('starts a re-enabled monitor at the next sample and stops on its asymptotic window', () => {
    vi.useFakeTimers()
    visit()
    setupMesh()
    command('Stopping Criteria')
    let dialog = modal('Stopping Criteria')
    click(dialog.getByRole('button', { name: 'Reports & Monitors' }))
    click(dialog.getByRole('checkbox', { name: 'Monitor · Maximum Battery Temperature' }))
    click(dialog.getByRole('button', { name: 'Apply Reports & Criteria' }))
    command('Initialize Solution')
    command('Step')
    command('Stopping Criteria')
    dialog = modal('Stopping Criteria')
    click(dialog.getByRole('checkbox', { name: 'Asymptotic Criterion' }))
    change(dialog.getByRole('spinbutton', { name: 'Window (samples)' }), '2')
    change(dialog.getByRole('spinbutton', { name: 'Tolerance (°C)' }), '1')
    click(dialog.getByRole('button', { name: 'Reports & Monitors' }))
    click(dialog.getByRole('checkbox', { name: 'Monitor · Maximum Battery Temperature' }))
    click(dialog.getByRole('button', { name: 'Apply Reports & Criteria' }))
    expect(readWorkspace().model.monitorStart.maxTemperature).toBe(2)
    command('Run')
    act(() => vi.advanceTimersByTime(150))
    expect(console().getByText(/Asymptotic Criterion reached at iteration 3/)).toBeVisible()
    expect(readWorkspace().model.stopReason).toBe('asymptotic')
  })

  it('deep-links to a step and a topic without remounting and searches the notes catalog', () => {
    visit('/starccm-guide?step=physics-continua')
    expect(properties().getByRole('heading', { name: 'Fluid_Physics' })).toBeVisible()
    expect(screen.getByRole('combobox', { name: 'Lesson step' })).toHaveValue('physics-continua')
    click(screen.getByRole('link', { name: 'Find prism topic' }))
    expect(properties().getByRole('heading', { name: 'Prism Layer Mesher' })).toBeVisible()
    const notes = within(screen.getByRole('complementary', { name: 'Teaching Explanation' }))
    expect(notes.getByRole('heading', { name: 'Prism collapse or abrupt core transition' })).toBeVisible()
    click(notes.getByRole('button', { name: 'All functions' }))
    change(notes.getByRole('searchbox', { name: 'Filter teaching notes' }), 'heat balance')
    expect(notes.getByRole('button', { name: /CHT Heat Balance/ })).toBeVisible()
    click(screen.getByRole('link', { name: 'Find boundary lesson' }))
    expect(properties().getByRole('heading', { name: 'Inlet' })).toBeVisible()
    expect(screen.getByRole('combobox', { name: 'Lesson step' })).toHaveValue('boundary-conditions')
  })

  it('persists workspace and solver data, exports JSON and CSV, then resets', () => {
    const first = visit()
    setupMesh()
    command('Initialize Solution')
    command('Step')
    click(view('Monitor Plot'))
    first.unmount()
    visit()
    expect(view('Monitor Plot')).toHaveAttribute('aria-selected', 'true')
    expect(readWorkspace().model.iteration).toBe(1)
    command('Save Sim JSON')
    command('Export CSV')
    const [json, csv] = vi.mocked(downloadTeachingFile).mock.calls
    expect(json[0]).toBe('battery_coldplate_cht.teaching.json')
    expect(JSON.parse(json[1]).history).toHaveLength(1)
    expect(csv[0]).toBe('battery_coldplate_cht.teaching.csv')
    expect(csv[1]).toMatch(/pressure_drop_pa[\s\S]*sample,1/)
    command('New / Reset')
    click(modal('New / Reset Case').getByRole('button', { name: 'Reset Case' }))
    expect(readWorkspace().model).toEqual(initialStarCcmCase())
    expect(view(/Geometry Scene/)).toHaveAttribute('aria-selected', 'true')
  })

  it('falls back when browser storage is corrupt or unavailable and emits global search', () => {
    localStorage.setItem(starCcmStorageKey, '{"model":{"mesh":{"baseSize":0},"iteration":9999,"initialized":true},"selected":"unknown"}')
    expect(readWorkspace().model.mesh.baseSize).toBe(initialStarCcmCase().mesh.baseSize)
    expect(readWorkspace().model.iteration).toBe(0)
    localStorage.setItem(starCcmStorageKey, '{')
    expect(readWorkspace().selected).toBe('parts')
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked') })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
    visit()
    importParts()
    const event = vi.fn()
    window.addEventListener(OPEN_GLOBAL_SEARCH_EVENT, event, { once: true })
    click(screen.getByRole('button', { name: 'Global Search' }))
    expect(event).toHaveBeenCalledOnce()
    click(screen.getByRole('button', { name: 'Teaching Disclaimer' }))
    expect(modal('Teaching Disclaimer').getByText(/independent, open-source teaching simulation/)).toBeVisible()
  })
})

describe('Cold-plate estimator and catalog', () => {
  function coupledCase(): StarCcmCase {
    return { ...initialStarCcmCase(), imported: true, assigned: true, interfaceEnabled: true, meshStage: 'volume' }
  }

  it('estimates staged mesh resolution, prism spacing and clearance from the settings', () => {
    const model = coupledCase()
    const baseline = estimateStarCcm(model)
    const refined = estimateStarCcm({ ...model, mesh: { ...model.mesh, baseSize: 1 } })
    const trimmed = estimateStarCcm({ ...model, mesh: { ...model.mesh, mesher: 'Trimmed' } })
    const overlap = estimateStarCcm({ ...model, mesh: { ...model.mesh, prismThickness: 2.1 } })
    expect(refined.surfaceCells).toBeGreaterThan(baseline.surfaceCells)
    expect(refined.volumeCells).toBeGreaterThan(baseline.volumeCells)
    expect(trimmed.volumeCells).not.toBe(baseline.volumeCells)
    expect(overlap.cellQuality).toBeLessThan(baseline.cellQuality)
    expect(overlap.skewnessAngle).toBeGreaterThan(baseline.skewnessAngle)
    expect(firstPrismLayer({ ...model.mesh, prismStretching: 1 })).toBeCloseTo(0.18)
    expect(firstPrismLayer({ ...model.mesh, prismEnabled: false })).toBe(0)
    expect(baseline.yPlus).toBeGreaterThan(0)
    expect(baseline.totalThickness).toBeCloseTo(model.mesh.prismThickness)
  })

  it('tracks pressure drop, temperature, heat balance and convergence in report units', () => {
    const model = coupledCase()
    const early = convergencePoint(model, 2)
    const late = convergencePoint(model, 240)
    expect(late.pressureDrop).toBeGreaterThan(early.pressureDrop)
    expect(late.maxTemperature).toBeGreaterThan(early.maxTemperature)
    expect(late.residuals.Continuity!).toBeLessThan(early.residuals.Continuity!)
    expect(late.heatBalance).toBeLessThan(1)
    expect(heatBalance(450, 441)).toBeCloseTo(2)
    expect(heatBalance(0, 0)).toBe(0)
    expect(convergencePoint({ ...model, interfaceEnabled: false }, 240).heatBalance).toBe(100)
    expect(convergencePoint({ ...model, fluid: { ...model.fluid, viscousRegime: 'Laminar' } }, 240).residuals.Tke).toBeUndefined()
    expect(convergenceHistory({ ...model, iteration: 10 })).toHaveLength(10)
    const monitored = { ...model, stopping: { ...model.stopping, asymptotic: true, window: 12 } }
    expect(stoppingReason(monitored, 12)).toBeNull()
    expect(stoppingReason(monitored, 220)).toBe('asymptotic')
    expect(stoppingReason(monitored, 240)).toBe('maximum')
    expect(stoppingReason({ ...monitored, reports: { ...monitored.reports, monitored: { ...model.reports.monitored, maxTemperature: false } } }, 220)).toBeNull()
  })

  it('resolves every tree node, guided step and troubleshooting entry', () => {
    const nodes = (items: readonly TreeNode[]): TreeNode[] => items.flatMap((node) => [node, ...nodes(node.children ?? [])])
    for (const node of nodes(simulationTree)) {
      expect(resolveStarCcmTarget(node.id)?.node).toBe(node.id)
      expect(treePath(node.id).at(-1)).toBe(node.id)
    }
    expect(new Set(starCcmSteps.map(({ id }) => id)).size).toBe(8)
    expect(starccmReference.filter(({ kind }) => kind === 'troubleshooting')).toHaveLength(5)
    expect(resolveStarCcmTarget('does-not-exist')).toBeUndefined()
  })
})
