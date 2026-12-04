import { fireEvent, render, screen, within } from '@testing-library/react'
import { Link, MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../App'
import SpaceClaimGuidePage from '../pages/SpaceClaimGuidePage'
import { estimateSpaceClaimGeometry } from '../calculators/spaceclaimGeometryEstimate'
import { spaceclaimSteps } from '../knowledge/spaceclaimLesson'
import { resolveSpaceClaimTarget, spaceclaimReference } from '../knowledge/spaceclaimReference'
import { bottomTabs, dialogTabs, explanationTabs, managerTabs, propertiesTabs, ribbonGroups, ribbonTabs, type RibbonTab } from '../knowledge/spaceclaimReference/catalog'
import { optionsKey, preferenceFields, type PreferenceKey } from '../knowledge/spaceclaimReference/dialogLessons'
import { defectKeys, nodeKeys } from '../models/spaceclaimLesson'
import { initialLesson, lessonStorageKey, parseSpaceClaimLesson, playTeachingScript, spaceclaimJson } from '../spaceclaimMock/spaceclaimState'

function visit(query = '') {
  return render(<MemoryRouter initialEntries={['/spaceclaim-guide' + query]}><SpaceClaimGuidePage /></MemoryRouter>)
}

const scope = (name: string) => within(screen.getByRole('region', { name }))
const tab = (list: string, name: string) => within(screen.getByRole('tablist', { name: list })).getByRole('tab', { name })
const selectTab = (list: string, name: string) => fireEvent.click(tab(list, name))
const selectRibbon = (name: RibbonTab) => selectTab('Ribbon tabs', name)
const ribbonCommand = (name: string) => within(screen.getByRole('tabpanel', { name: selectedRibbon() })).getByRole('button', { name })
const selectedRibbon = () => within(screen.getByRole('tablist', { name: 'Ribbon tabs' })).getByRole('tab', { selected: true }).getAttribute('aria-label') ?? ''
const modal = () => within(screen.getByRole('dialog'))
const close = () => fireEvent.click(modal().getByRole('button', { name: 'Close dialog' }))

function auditTabs(list: string, names: readonly string[], findPanel = (name: string) => screen.getByRole('tabpanel', { name })) {
  expect(within(screen.getByRole('tablist', { name: list })).getAllByRole('tab')).toHaveLength(names.length)
  for (const name of names) {
    selectTab(list, name)
    expect(tab(list, name)).toHaveAttribute('aria-selected', 'true')
    expect(findPanel(name)).not.toBeEmptyDOMElement()
  }
}

beforeEach(() => localStorage.clear())

describe('SpaceClaim teaching workbench', { timeout: 15000 }, () => {
  it('owns its route, links to workbenches, and exposes the global search trigger', () => {
    render(<MemoryRouter initialEntries={['/spaceclaim-guide']}><App /></MemoryRouter>)
    expect(screen.queryByRole('navigation', { name: 'Primary navigation' })).toBeNull()
    const nav = within(screen.getByRole('navigation', { name: 'Workbench switcher' }))
    expect(nav.getByRole('link', { name: 'SpaceClaim' })).toHaveAttribute('aria-current', 'page')
    expect(nav.getByRole('link', { name: 'Ansys Meshing' })).toHaveAttribute('href', '/ansys-meshing')
    expect(nav.getAllByRole('link')).toHaveLength(10)
    fireEvent.click(screen.getByRole('button', { name: '全站搜索' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('renders all 12 ribbon tabs and gives every command instance an independent multicolor SVG glyph', () => {
    const { container } = visit()
    expect(within(screen.getByRole('tablist', { name: 'Ribbon tabs' })).getAllByRole('tab')).toHaveLength(12)
    expect(within(screen.getByRole('list', { name: 'Assembly structure' })).getAllByRole('button').map((button) =>
      button.querySelector('svg')?.getAttribute('data-glyph'))).toEqual(['document', 'housing', 'bonnet', 'bolts', 'planes'])
    selectRibbon('File')
    expect(screen.getByRole('dialog', { name: 'File Backstage' })).toBeInTheDocument()
    close()
    const seen = new Set<string>()
    for (const name of ribbonTabs.slice(1)) {
      selectRibbon(name)
      const content = screen.getByRole('tabpanel', { name })
      const commands = ribbonGroups[name].flatMap((group) => group.commands)
      expect(within(content).getAllByRole('button')).toHaveLength(commands.length)
      for (const command of commands) {
        const svg = within(content).getByRole('button', { name: command.name }).querySelector('svg')
        expect(svg?.getAttribute('data-glyph'), name + '/' + command.name).toBeTruthy()
        const paths = [...(svg?.querySelectorAll('path') ?? [])]
        expect(new Set(paths.map((path) => path.getAttribute('fill'))).size).toBeGreaterThan(1)
        const signature = paths.map((path) => path.getAttribute('d')).join('|')
        expect(seen.has(signature), name + '/' + command.name).toBe(false)
        seen.add(signature)
      }
    }
    expect(container.querySelectorAll('.sc-qat svg')).toHaveLength(8)
    selectRibbon('Assembly')
    fireEvent.click(ribbonCommand('Align'))
    fireEvent.click(screen.getByRole('button', { name: 'Preview Align' }))
    expect(scope('T-Junction Valve Manifold').getByText('Align · 15 · Faces')).toBeInTheDocument()
  })

  it('audits every dock tab and keeps English tab names while localizing the displayed tree', () => {
    visit()
    auditTabs('Manager tabs', managerTabs)
    auditTabs('Properties tabs', propertiesTabs)
    auditTabs('Bottom tabs', bottomTabs)
    auditTabs('Explanation tabs', explanationTabs)
    selectTab('Manager tabs', 'Structure')
    const housing = screen.getByRole('button', { name: 'Main Housing' })
    expect(housing).toHaveTextContent('Main Housing · 主管壳体')
    fireEvent.change(screen.getByLabelText('Language'), { target: { value: 'en' } })
    expect(housing).toHaveTextContent(/^Main Housing$/)
    expect(tab('Manager tabs', 'Structure')).toHaveTextContent(/^Structure$/)
    fireEvent.change(screen.getByLabelText('Language'), { target: { value: 'zh' } })
    expect(housing).toHaveTextContent(/^主管壳体$/)
    expect(tab('Manager tabs', 'Structure')).toHaveTextContent(/^结构树$/)
    expect(tab('Ribbon tabs', 'Design')).toHaveTextContent(/^设计$/)
    fireEvent.keyDown(tab('Manager tabs', 'Structure'), { key: 'End' })
    expect(tab('Manager tabs', 'Views')).toHaveAttribute('aria-selected', 'true')
  })

  it.each(Object.entries(dialogTabs))('audits every %s dialog tab', (name, tabs) => {
    const entry = spaceclaimReference.find(({ target }) => target === 'dialog:' + name)
    expect(entry).toBeDefined()
    visit('?topic=' + entry?.id)
    expect(screen.getByRole('dialog', { name })).toBeInTheDocument()
    auditTabs(name + ' tabs', tabs, (title) => modal().getByRole('tabpanel', { name: title }))
    fireEvent.keyDown(modal().getByRole('button', { name: 'Close dialog' }), { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('persists every Options pane setting and applies display preferences', () => {
    const { unmount, container } = visit('?topic=spaceclaim-options')
    for (const title of dialogTabs['SpaceClaim Options']) {
      selectTab('SpaceClaim Options tabs', title)
      const field = preferenceFields[title as PreferenceKey]
      fireEvent.change(modal().getByLabelText(field.label), { target: { value: field.choices[1] } })
      expect(JSON.parse(localStorage.getItem(optionsKey) ?? '{}')[title]).toBe(field.choices[1])
    }
    close()
    expect(container.querySelector('.sc-viewport')).toHaveAttribute('data-theme', 'Slate')
    expect(container.querySelector('[data-defect]')).toBeNull()
    unmount()
    visit('?topic=spaceclaim-options-units')
    expect(modal().getByLabelText('Display length')).toHaveValue('cm')
  }, 15_000)

  it('repairs the four defects, enforces extraction conditions, creates bodies, and updates topology with undo and redo', () => {
    const { container } = visit()
    const viewport = scope('CAD viewport')
    selectRibbon('Prepare')
    fireEvent.click(ribbonCommand('Volume Extract'))
    selectTab('Volume Extract tabs', 'Volume Preview')
    expect(modal().getByRole('button', { name: 'Extract Fluid Volume' })).toBeDisabled()
    close()
    selectRibbon('Repair')
    fireEvent.click(ribbonCommand('Stitch'))
    fireEvent.click(ribbonCommand('Extra Edges'))
    selectRibbon('Prepare')
    fireEvent.click(ribbonCommand('Interference'))
    fireEvent.click(ribbonCommand('Rounds'))
    for (const key of defectKeys) expect(screen.getByTestId('defect-' + key)).toHaveTextContent(/^0$/)
    expect(container.querySelector('[data-defect]')).toBeNull()

    fireEvent.click(ribbonCommand('Volume Extract'))
    fireEvent.click(modal().getByLabelText('outlet'))
    selectTab('Volume Extract tabs', 'Volume Preview')
    expect(modal().getByRole('button', { name: 'Extract Fluid Volume' })).toBeDisabled()
    selectTab('Volume Extract tabs', 'Select Faces')
    fireEvent.click(modal().getByLabelText('outlet'))
    selectTab('Volume Extract tabs', 'Volume Preview')
    fireEvent.click(modal().getByRole('button', { name: 'Extract Fluid Volume' }))
    expect(screen.getByRole('button', { name: 'Internal Fluid Volume' })).toBeInTheDocument()
    expect(container.querySelector('[data-node="fluid"] svg')).toHaveAttribute('data-glyph', 'fluid')

    const previousVolume = screen.getByTestId('enclosure-volume').textContent
    fireEvent.click(ribbonCommand('Enclosure'))
    fireEvent.change(modal().getByLabelText('Cushion (%)'), { target: { value: '75' } })
    fireEvent.change(modal().getByLabelText('Enclosure shape'), { target: { value: 'Cylinder' } })
    selectTab('Enclosure tabs', 'Alignment & Scope')
    fireEvent.change(modal().getByLabelText('Alignment'), { target: { value: 'Main Axis' } })
    selectTab('Enclosure tabs', 'Interference & Output')
    fireEvent.click(modal().getByRole('button', { name: 'Create Enclosure' }))
    expect(screen.getByRole('button', { name: 'External Enclosure' })).toBeInTheDocument()
    expect(container.querySelector('[data-node="enclosure"] svg')).toHaveAttribute('data-glyph', 'enclosure')
    expect(screen.getByTestId('enclosure-volume').textContent).not.toBe(previousVolume)

    fireEvent.click(ribbonCommand('Share'))
    fireEvent.change(modal().getByRole('combobox', { name: 'Share Topology' }), { target: { value: 'Share' } })
    selectTab('Share Topology tabs', 'Shared Pairs')
    expect(modal().getByTestId('conformal-faces')).toHaveTextContent(/^3$/)
    close()
    selectTab('Bottom tabs', 'Share Topology')
    const dock = scope('Geometry and script dock')
    fireEvent.change(dock.getByRole('combobox', { name: 'Share Topology' }), { target: { value: 'Merge' } })
    expect(dock.getByTestId('conformal-faces')).toHaveTextContent(/^1$/)
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    expect(dock.getByTestId('conformal-faces')).toHaveTextContent(/^3$/)
    fireEvent.click(screen.getByRole('button', { name: 'Redo' }))
    expect(dock.getByTestId('conformal-edges')).toHaveTextContent(/^2$/)
    fireEvent.click(viewport.getByRole('button', { name: 'Section Mode' }))
    expect(viewport.getByText('X–Z · 纵向半剖')).toBeInTheDocument()
  }, 15_000)

  it('updates parameters, manages named selections, and restores a validated JSON document', () => {
    visit()
    selectTab('Manager tabs', 'Groups')
    const oldVolume = screen.getByTestId('fluid-volume').textContent
    fireEvent.change(screen.getByLabelText('D_inlet'), { target: { value: '64' } })
    expect(screen.getByTestId('hydraulic-diameter')).toHaveTextContent('64.00 mm')
    expect(screen.getByTestId('fluid-volume').textContent).not.toBe(oldVolume)
    fireEvent.change(screen.getByLabelText('Named selection name'), { target: { value: 'inlet_teaching' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add Named Selection' }))
    expect(screen.getByRole('button', { name: 'inlet_teaching' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    expect(parseSpaceClaimLesson(localStorage.getItem(lessonStorageKey) ?? '').namedSelections.at(-1)?.name).toBe('inlet_teaching')
    fireEvent.click(screen.getByRole('button', { name: 'Delete inlet_teaching' }))
    expect(screen.queryByRole('button', { name: 'inlet_teaching' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Open' }))
    fireEvent.click(modal().getByRole('button', { name: 'Restore saved lesson' }))
    close()
    selectTab('Manager tabs', 'Groups')
    expect(screen.getByRole('button', { name: 'inlet_teaching' })).toBeInTheDocument()
    expect(screen.getByTestId('hydraulic-diameter')).toHaveTextContent('64.00 mm')
    const baseline = initialLesson()
    expect(parseSpaceClaimLesson(spaceclaimJson(baseline))).toEqual(baseline)
    expect(() => parseSpaceClaimLesson('{"version":1}')).toThrow()
    expect(() => parseSpaceClaimLesson(spaceclaimJson({ ...baseline, parameters: { ...baseline.parameters, D_inlet: 0 } }))).toThrow(/D_inlet/)
    expect(() => parseSpaceClaimLesson(spaceclaimJson({ ...baseline, defects: { ...baseline.defects, gaps: -1 } }))).toThrow(/gaps/)
  })

  it('progresses through all eight guide steps, honors a step deep link and resets', () => {
    visit('?step=inspect')
    const guide = scope('8-Step Guide')
    for (let index = 0; index < 8; index++) {
      expect(guide.getByLabelText('Guide step')).toHaveValue(String(index))
      fireEvent.click(guide.getByRole('button', { name: 'Complete Step' }))
      if (screen.queryByRole('dialog')) close()
    }
    expect(guide.getByText(/8 \/ 8 steps completed/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Reset CAD' }))
    expect(screen.queryByRole('region', { name: '8-Step Guide' })).toBeNull()
    expect(screen.getByTestId('hydraulic-diameter')).toHaveTextContent('50.00 mm')
    selectTab('Bottom tabs', 'Check Geometry')
    expect(screen.getByTestId('defect-gaps')).toHaveTextContent(/^2$/)
  })

  it('records and replays supported prep commands atomically', () => {
    visit()
    selectRibbon('Scripting')
    fireEvent.click(ribbonCommand('Record'))
    selectRibbon('Repair')
    fireEvent.click(ribbonCommand('Gaps'))
    selectTab('Bottom tabs', 'Script Editor')
    const editor = screen.getByRole('textbox', { name: 'spaceclaim_prep.py' })
    expect(editor).toHaveProperty('value', expect.stringContaining('prep.repair("gaps")'))
    const baseline = initialLesson()
    expect(() => playTeachingScript({ ...baseline, script: 'prep.repair("gaps")\nopen("file")' })).toThrow(/2/)
    expect(baseline.defects.gaps).toBe(2)
    fireEvent.change(editor, { target: { value: 'prep.set_parameter("D_branch", 40)\nprep.repair("interferences")\nprep.extract_volume()' } })
    fireEvent.click(screen.getByRole('button', { name: 'Run Script' }))
    expect(screen.getByRole('button', { name: 'Internal Fluid Volume' })).toBeInTheDocument()
    expect(estimateSpaceClaimGeometry(baseline).readiness).toBe(10)
  })

  it('resolves every reference entry to the audited docks, tabs, tree nodes or commands', () => {
    expect(spaceclaimReference.length).toBeGreaterThanOrEqual(200)
    expect(new Set(spaceclaimReference.map(({ id }) => id)).size).toBe(spaceclaimReference.length)
    for (const entry of spaceclaimReference) {
      expect(entry.detail, entry.id).toBeTruthy()
      const target = resolveSpaceClaimTarget(entry.target)
      expect(target, entry.id).toBeDefined()
      if (target?.kind === 'node') expect(nodeKeys).toContain(target.value)
    }
    visit('?topic=volume-extract-volume-preview')
    expect(tab('Volume Extract tabs', 'Volume Preview')).toHaveAttribute('aria-selected', 'true')
    close()
    selectTab('Explanation tabs', '全部功能')
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search SpaceClaim references' }), { target: { value: '无法预览流体域' } })
    fireEvent.click(screen.getByRole('button', { name: /Fluid preview blocked/ }))
    fireEvent.click(screen.getByRole('button', { name: '定位此条目' }))
    expect(tab('Volume Extract tabs', 'Volume Preview')).toHaveAttribute('aria-selected', 'true')
  })
})


it('applies a new SpaceClaim topic and step while the same workbench stays mounted', () => {
  render(<MemoryRouter initialEntries={['/spaceclaim-guide']}>
    <SpaceClaimGuidePage />
    <Link to="/spaceclaim-guide?topic=no-shared-pairs">Find shared pairs</Link>
    <Link to={'/spaceclaim-guide?step=' + spaceclaimSteps[0].id}>Find first geometry step</Link>
  </MemoryRouter>)
  fireEvent.click(screen.getByRole('link', { name: 'Find shared pairs' }))
  expect(screen.getByRole('dialog', { name: 'Share Topology' })).toBeInTheDocument()
  expect(screen.getByRole('tab', { name: 'Validation' })).toHaveAttribute('aria-selected', 'true')
  close()
  fireEvent.click(screen.getByRole('link', { name: 'Find first geometry step' }))
  expect(screen.getByRole('button', { name: '8-Step Guide' })).toHaveAttribute('aria-expanded', 'true')
})

it('renders SpaceClaim Tool Guides, rich tool options, and extended vertical Options preferences', () => {
  visit()
  expect(screen.getByText('Tool Guides')).toBeInTheDocument()
  fireEvent.click(ribbonCommand('Pull'))
  expect(screen.getByLabelText(/Pull Mode/)).toBeInTheDocument()
  expect(screen.getByLabelText(/Pull Both Sides/)).toBeInTheDocument()
  selectRibbon('File')
  fireEvent.click(modal().getByRole('tab', { name: 'SpaceClaim Options' }))
  fireEvent.click(modal().getByRole('button', { name: 'Open SpaceClaim Options' }))
  expect(modal().getByRole('tablist', { name: 'SpaceClaim Options tabs' })).toHaveAttribute('aria-orientation', 'vertical')
  const toolGuidesToggle = modal().getByLabelText('Show viewport Tool Guides')
  expect(toolGuidesToggle).toBeChecked()
  fireEvent.click(toolGuidesToggle)
  expect(toolGuidesToggle).not.toBeChecked()
  close()
  expect(screen.queryByText('Tool Guides')).toBeNull()
})
