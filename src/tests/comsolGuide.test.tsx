import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ComsolGuidePage from '../pages/ComsolGuidePage'
import { comsolReferenceByPath, comsolReferenceEntries, comsolReferenceLink, comsolTroubleshooting } from '../knowledge/comsolReference'
import { comsolSteps, newComsolModel } from '../knowledge/comsolLesson'
import { estimateBusbar } from '../calculators/comsolBusbarEstimate'
import { comsolJson, parseComsolModel } from '../comsolMock/comsolFiles'
import { baseNodes } from '../comsolMock/comsolModelTree'
import { ribbon, physicsTabs } from '../comsolMock/comsolRibbonData'
import { ComsolIcon } from '../comsolMock/ComsolIcons'

function open(path = '/comsol-guide') {
  return render(<MemoryRouter initialEntries={[path]}><ComsolGuidePage /></MemoryRouter>)
}
function button(name: string, scope: HTMLElement = document.body) {
  fireEvent.click(within(scope).getByRole('button', { name }))
}
function tabs(name: string, scope: HTMLElement = document.body) {
  return within(scope).getByRole('tablist', { name })
}
function choose(group: string, name: string, scope: HTMLElement = document.body) {
  const list = tabs(group, scope)
  const tab = within(list).getByRole('tab', { name })
  fireEvent.click(tab)
  expect(tab).toHaveAttribute('aria-selected', 'true')
  const id = tab.getAttribute('aria-controls')!
  const panel = document.getElementById(id)!
  expect(panel).toHaveAttribute('aria-labelledby', tab.id)
  expect(panel).not.toBeEmptyDOMElement()
  return panel
}
function node(id: string) {
  const control = document.querySelector<HTMLButtonElement>('[data-node="' + id + '"]')
  expect(control, id).not.toBeNull()
  fireEvent.click(control!)
  const settings = document.querySelector<HTMLElement>('[data-settings-node="' + id + '"]')!
  expect(settings, id).toBeInTheDocument()
  return settings
}
const dialog = () => screen.getByRole('dialog')
const close = () => button('Close dialog', dialog())
const mainTabs = ['File', 'Home', 'Definitions', 'Geometry', 'Materials', 'Physics', 'Mesh', 'Study', 'Results', 'Developer']
const preferences = ['General', 'User Interface', 'Graphics and Plot Windows', 'Files', 'Multicore and Cluster', 'Results', 'Geometry', 'Mesh', 'Security', 'Updates']
const solver = ['General', 'Fully Coupled / Segregated', 'Direct / Iterative', 'Time Stepping', 'Log & Output']
const share = ['Data', 'Image', 'Animation', 'Report']
const plot = ['Data', 'Expression', 'Coloring and Style', 'Selection']

afterEach(() => { vi.useRealTimers(); localStorage.clear() })

describe('COMSOL teaching workbench', { timeout: 45_000 }, () => {
  it('audits each main and contextual ribbon, the file workspace, and all six output tabs', () => {
    const fallback = render(<ComsolIcon name="model" />)
    const fallbackGlyph = fallback.container.querySelector('svg')!.innerHTML
    fallback.unmount()
    open()
    expect(within(tabs('Ribbon')).getAllByRole('tab')).toHaveLength(10)
    for (const name of mainTabs) {
      const panel = choose('Ribbon', name)
      if (name === 'File') {
        const inventory = ['New', 'Open', 'Save / Export', 'Application Libraries', 'Import', 'Preferences', 'Shortcuts', 'About']
        expect(within(tabs('File Backstage', dialog())).getAllByRole('tab')).toHaveLength(inventory.length)
        for (const file of inventory) expect(within(choose('File Backstage', file, dialog())).getAllByRole('button').length).toBeGreaterThan(0)
        close()
      } else {
        const groups = ribbon.find(({ title }) => title === name)!.groups
        for (const group of groups) {
          const controls = within(within(panel).getByRole('region', { name: group.title })).getAllByRole('button')
          expect(controls).toHaveLength(group.commands.length)
          const glyphs = controls.map((control) => control.querySelector('svg')?.innerHTML)
          expect(glyphs).not.toContain(undefined)
          expect(glyphs).not.toContain(fallbackGlyph)
          expect(new Set(glyphs).size, group.title).toBe(controls.length)
        }
      }
    }
    expect(within(tabs('Ribbon')).queryByRole('tab', { name: 'Plot' })).toBeNull()
    node('temperature')
    expect(within(choose('Ribbon', 'Plot')).getAllByRole('button')).toHaveLength(11)
    node('wp1')
    expect(within(choose('Ribbon', 'Work Plane / Sketch')).getAllByRole('button')).toHaveLength(8)
    button('Circle', choose('Ribbon', 'Work Plane / Sketch'))
    expect(screen.getByRole('button', { name: 'Circle 1' })).toBeInTheDocument()
    for (const name of ['Messages', 'Progress', 'Log', 'Convergence Plot 1', 'Table 1', 'Selection List']) choose('Output', name)
    const help = screen.getByRole('complementary', { name: '教学说明' })
    expect(within(tabs('教学说明', help)).getAllByRole('tab')).toHaveLength(3)
    expect(within(choose('教学说明', '当前节点', help)).getByRole('heading', { level: 3 })).toBeVisible()
    expect(within(choose('教学说明', '全部功能', help)).getByRole('textbox')).toBeVisible()
    expect(within(choose('教学说明', '常见报错排查', help)).getAllByRole('button').length).toBeGreaterThan(0)
    button('Domain 1 · Copper busbar')
    expect(screen.getByRole('button', { name: 'Domain 1 · Copper busbar' })).toHaveAttribute('aria-pressed', 'true')
    expect(document.querySelector('[data-comsol-scene] polygon[fill="#2563eb"]')).not.toBeNull()
  })

  const dialogTitles: Record<string, string> = {
    physics: 'Add Physics / Add Multiphysics', multiphysics: 'Add Physics / Add Multiphysics',
    preferences: 'Preferences', material: 'Material Browser', statistics: 'Mesh Statistics',
    solver: 'Solver Settings', builder: 'Application Builder', share: 'Export / Report', wizard: 'Model Wizard',
  }

  it.each(comsolReferenceEntries.filter(({ target }) => target?.startsWith('dialog:')))('opens the reference dialog for $path', ({ path, target, title }) => {
    open(comsolReferenceLink(path))
    const [, kind, ...rest] = target!.split(':')
    const modal = screen.getByRole('dialog', { name: dialogTitles[kind] })
    const selected = kind === 'multiphysics' ? physicsTabs[1] : kind === 'physics' ? physicsTabs[0] : rest.join(':')
    expect(within(modal).getByRole('tab', { name: selected })).toHaveAttribute('aria-selected', 'true')
    expect(within(modal).getByRole('tabpanel')).not.toBeEmptyDOMElement()
    if (kind === 'multiphysics') expect(within(modal).getByRole('button', { name: title })).toBeVisible()
    expect(screen.queryByRole('dialog', { name: 'Import Teaching JSON' })).not.toBeInTheDocument()
  })

  it('opens the Model Wizard at startup only after enabling the saved preference', () => {
    const desktop = open()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    choose('Ribbon', 'File')
    button('Open Preferences', choose('File Backstage', 'Preferences', dialog()))
    const startup = within(dialog()).getByRole('checkbox', { name: 'Show Model Wizard on startup' })
    expect(startup).not.toBeChecked()
    fireEvent.click(startup)
    expect(startup).toBeChecked()
    desktop.unmount()

    open()
    expect(screen.getByRole('dialog', { name: 'Model Wizard' })).toBeVisible()
  })

  it('preserves Copper material contents after a node label edit', () => {
    open()
    const settings = within(node('mat-copper'))
    const table = settings.getByRole('table')
    const contents = table.textContent
    expect(settings.getByText('Material Contents')).toBeVisible()
    fireEvent.change(settings.getByRole('textbox', { name: 'Node label' }), { target: { value: 'Power bus' } })
    expect(screen.getByRole('button', { name: 'Power bus' })).toHaveAttribute('aria-current', 'true')
    expect(settings.getByRole('table').textContent).toBe(contents)
  })

  it('localizes the Ribbon, Output, and both tree views while preserving control names', () => {
    open()
    const language = screen.getByRole('combobox', { name: 'Language' })
    const home = within(tabs('Ribbon')).getByRole('tab', { name: 'Home' })
    const messages = within(tabs('Output')).getByRole('tab', { name: 'Messages' })
    const tree = within(screen.getByRole('region', { name: 'Model Builder' }))
    const modelLabel = 'busbar_multiphysics.mph'
    const model = () => tree.getByRole('button', { name: modelLabel })
    const filter = tree.getByRole('textbox', { name: 'Filter tree' })

    for (const [mode, ribbonLabel, outputLabel, nodeLabel] of [
      ['en', 'Home', 'Messages', modelLabel],
      ['both', 'Home 开始', 'Messages 消息', modelLabel + '教学模型'],
      ['zh', '开始', '消息', '教学模型'],
    ]) {
      fireEvent.change(language, { target: { value: mode } })
      expect(home.textContent).toBe(ribbonLabel)
      expect(messages.textContent).toBe(outputLabel)
      expect(model().textContent).toBe(nodeLabel)
      fireEvent.change(filter, { target: { value: '教学模型' } })
      expect(model().textContent).toBe(nodeLabel)
      expect(model()).toHaveAttribute('type', 'button')
      expect(model()).toHaveAttribute('aria-current', 'true')
      expect(model()).toHaveAttribute('title', modelLabel + ' · 教学模型')
      fireEvent.change(filter, { target: { value: '' } })
    }
  })

  it('opens every model node and nested settings group in the fully enabled teaching tree', () => {
    open()
    choose('Ribbon', 'File')
    choose('File Backstage', 'Application Libraries', dialog())
    button('Conjugate Heat Transfer Channel', dialog())
    button('Parametric Sweep', choose('Ribbon', 'Study'))
    button('Show More Options')
    const inventory = [...baseNodes.map(({ id }) => id), 'mat-copper', 'mat-titanium-beta-21s', 'mat-air']
    expect(document.querySelectorAll('[data-node]')).toHaveLength(inventory.length)
    let settingsTabs = 0
    for (const id of inventory) {
      const settings = node(id)
      expect(within(settings).getByRole('heading', { level: 3 })).toBeInTheDocument()
      expect(within(settings).getByText('Constraint Settings')).toBeInTheDocument()
      expect(within(settings).getByText('Equation View')).toBeInTheDocument()
      const kind = baseNodes.find((item) => item.id === id)?.kind
      const expected = kind === 'solver' ? solver : kind === 'plot' ? plot : kind === 'share' ? share : []
      if (expected.length) expect(within(tabs(kind + ' settings', settings)).getAllByRole('tab')).toHaveLength(expected.length)
      for (const tab of expected) {
        expect(choose(kind + ' settings', tab, settings).querySelector('input,select')).not.toBeNull()
        settingsTabs++
      }
    }
    expect(settingsTabs).toBe(91)
    button('Collapse All')
    expect(document.querySelectorAll('[data-node]')).toHaveLength(1)
    button('Expand All')
    fireEvent.change(screen.getByRole('textbox', { name: 'Filter tree' }), { target: { value: 'titanium' } })
    expect(document.querySelectorAll('[data-node]')).toHaveLength(2)
  })

  it('audits every secondary dialog tab using the visible command paths', () => {
    open()
    choose('Ribbon', 'File')
    button('Open Preferences', choose('File Backstage', 'Preferences', dialog()))
    for (const name of preferences) expect(choose('Preferences sections', name, dialog()).querySelector('input, select')).not.toBeNull()
    close()
    button('Add Physics', choose('Ribbon', 'Physics'))
    for (const name of ['Physics Interfaces', 'Multiphysics Couplings']) expect(choose('Physics library', name, dialog()).querySelector('input')).not.toBeNull()
    close()
    button('Browse Materials', choose('Ribbon', 'Materials'))
    for (const name of ['Built-In', 'AC/DC', 'Heat Transfer', 'Liquids & Gases', 'Semiconductors / MEMS', 'User-Defined']) {
      expect(within(choose('Material library', name, dialog())).getByRole('table')).toBeInTheDocument()
    }
    close()
    button('Statistics', choose('Ribbon', 'Mesh'))
    for (const name of ['Summary', 'Quality Histogram', 'Domain Breakdown']) choose('Mesh Statistics sections', name, dialog())
    close()
    button('Direct / Iterative', choose('Ribbon', 'Study'))
    for (const name of solver) expect(choose('Solver sections', name, dialog()).querySelector('input, select')).not.toBeNull()
    close()
    button('Application Builder', choose('Ribbon', 'Developer'))
    for (const name of ['Form Editor', 'Method Editor', 'Main Window', 'Declarations']) expect(choose('Application Builder sections', name, dialog()).querySelector('input')).not.toBeNull()
    close()
    button('Report', choose('Ribbon', 'Results'))
    for (const name of share) expect(choose('Export / Report sections', name, dialog()).querySelector('input, select')).not.toBeNull()
    close()
    button('Model Wizard', document.querySelector('.cs-app-actions')!)
    for (const name of ['New', 'Space Dimension', 'Select Physics', 'Select Study']) choose('Model Wizard steps', name, dialog())
    close()
    choose('Ribbon', 'File')
    button('View Shortcuts', choose('File Backstage', 'Shortcuts', dialog()))
    expect(within(dialog()).getByText('F8')).toBeInTheDocument()
    close()
    button('教学复刻声明')
    expect(within(dialog()).getByText(/No finite-element solve/)).toBeInTheDocument()
  })

  it('supports wizard inputs, searchable physics with removal, a blank model and tutorial loading', () => {
    open()
    button('Model Wizard', document.querySelector('.cs-app-actions')!)
    button('Blank Model', dialog())
    expect(screen.queryByRole('button', { name: 'Electric Currents (ec)' })).toBeNull()
    button('Model Wizard', document.querySelector('.cs-app-actions')!)
    button('Model Wizard', dialog())
    button('2D Axisymmetric', dialog())
    button('Next', dialog())
    fireEvent.change(within(dialog()).getByRole('textbox', { name: 'Search' }), { target: { value: 'electric currents' } })
    button('Electric Currents', dialog())
    button('Add', dialog())
    button('Remove Electric Currents', dialog())
    button('Add Joule Heating preset', dialog())
    button('Next', dialog())
    button('Time Dependent', dialog())
    button('Done', dialog())
    expect(node('study-step')).toHaveTextContent('Time Dependent')
    button('Model Wizard', document.querySelector('.cs-app-actions')!)
    button('Open Busbar Tutorial', dialog())
    expect(screen.getByRole('button', { name: 'busbar_multiphysics.mph' })).toBeInTheDocument()
    expect(node('study-step')).toHaveTextContent('Stationary')
  })

  it('adds laminar flow and the nonisothermal coupling through their own tabs', () => {
    open()
    button('Add Physics', choose('Ribbon', 'Physics'))
    button('Laminar Flow', dialog())
    button('Add to Component 1', dialog())
    close()
    expect(node('spf')).toHaveTextContent('Laminar Flow (spf)')
    expect(node('ht')).toHaveTextContent('Heat Transfer in Solids and Fluids (ht)')
    button('Add Multiphysics', choose('Ribbon', 'Physics'))
    button('Nonisothermal Flow', dialog())
    button('Add to Component 1', dialog())
    close()
    expect(node('nitf')).toHaveTextContent('Nonisothermal Flow 1 (nitf1)')
    choose('Output', 'Selection List')
    expect(screen.getByRole('button', { name: 'Domain 5 · Air channel' })).toBeInTheDocument()
  })

  it('builds, computes, switches plots, updates snapshots and invalidates upstream edits', () => {
    vi.useFakeTimers()
    open()
    node('parameters')
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Vtot' }), { target: { value: '0.03' } })
    fireEvent.change(screen.getByRole('spinbutton', { name: 'htc' }), { target: { value: '16' } })
    button('Build All Objects', node('geometry'))
    button('Build All', node('mesh'))
    button('Compute', node('study'))
    expect(screen.getByRole('progressbar', { name: 'Compute progress' })).toHaveValue(0)
    act(() => { vi.advanceTimersByTime(480) })
    expect(screen.getByRole('progressbar', { name: 'Compute progress' })).toHaveValue(40)
    expect(choose('Output', 'Log')).toHaveTextContent('Degrees of freedom')
    expect(within(choose('Output', 'Convergence Plot 1')).getByRole('img')).toBeInTheDocument()
    act(() => { vi.advanceTimersByTime(800) })
    expect(choose('Output', 'Log')).toHaveTextContent('PARDISO')
    const table = choose('Output', 'Table 1')
    expect(table).toHaveTextContent('Maximum temperature')
    expect(table).toHaveTextContent('Terminal current')
    expect(table).toHaveTextContent('Joule power')
    const before = table.textContent
    node('sweep-plot')
    expect(screen.getByRole('img', { name: /Parametric Sweep ·/ })).toBeInTheDocument()
    node('temperature')
    const original = document.querySelector('[data-comsol-scene] polygon')?.getAttribute('points')
    const tools = screen.getByRole('region', { name: 'Graphics' })
    for (const name of ['Zoom In', 'Zoom Out', 'Zoom Box', 'Zoom Extents', 'Go to Default View', 'XY View', 'YZ View', 'ZX View',
      'Wireframe Rendering', 'Transparency', 'Clip Plane', 'Select Domains', 'Select Boundaries', 'Scene Light']) button(name, tools)
    expect(document.querySelector('[data-comsol-scene] polygon')?.getAttribute('points')).not.toBe(original)
    const urlDescriptor = Object.getOwnPropertyDescriptor(URL, 'createObjectURL')
    const revokeDescriptor = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL')
    const download = vi.fn(() => 'blob:teaching')
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: download })
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() })
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    try {
      button('Image Snapshot', tools)
      button('Export CSV', table)
      expect(download).toHaveBeenCalledTimes(2)
      act(() => { vi.advanceTimersByTime(1000) })
    } finally {
      click.mockRestore()
      if (urlDescriptor) Object.defineProperty(URL, 'createObjectURL', urlDescriptor); else Reflect.deleteProperty(URL, 'createObjectURL')
      if (revokeDescriptor) Object.defineProperty(URL, 'revokeObjectURL', revokeDescriptor); else Reflect.deleteProperty(URL, 'revokeObjectURL')
    }
    node('parameters')
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Vtot' }), { target: { value: '0.015' } })
    expect(table).toHaveTextContent('Previous result · stale')
    button('Compute', node('study'))
    button('Stop', choose('Output', 'Progress'))
    act(() => { vi.advanceTimersByTime(1400) })
    expect(choose('Output', 'Log')).toHaveTextContent('Teaching compute stopped')
    button('Compute', node('study'))
    act(() => { vi.advanceTimersByTime(1250) })
    expect(choose('Output', 'Table 1').textContent).not.toBe(before)
  })

  it('validates the entire eight-step workflow and resets inputs', () => {
    vi.useFakeTimers()
    open('/comsol-guide?step=wizard')
    button('Validate & Continue')
    expect(document.querySelector('[data-settings-node="parameters"]')).not.toBeNull()
    button('Validate & Continue')
    button('Validate & Continue')
    expect(screen.getByRole('link', { name: /几何与联合体/ })).toHaveAttribute('aria-current', 'step')
    button('Build All Objects')
    button('Validate & Continue')
    button('Validate & Continue')
    button('Validate & Continue')
    button('Build All', document.querySelector('.cs-settings')!)
    button('Validate & Continue')
    button('Compute', document.querySelector('.cs-settings')!)
    act(() => { vi.advanceTimersByTime(1250) })
    button('Validate & Continue')
    button('Evaluate', document.querySelector('.cs-settings')!)
    button('Finish Guide')
    expect(screen.getByRole('link', { name: /✓.*结果与派生值/ })).toBeInTheDocument()
    button('Reset Model')
    expect(screen.getByRole('link', { name: /8.*结果与派生值/ })).toBeInTheDocument()
  })

  it.each([
    ['model/ground', 'Ground 1'],
    ['plot/coloring-and-style', 'Color table'],
    ['preferences/security', 'Allow teaching model imports'],
    ['missing', '未找到该知识条目，已显示当前模型节点。'],
  ])('opens or recovers topic link %s', (path, expected) => {
    open(comsolReferenceLink(path))
    expect(screen.getAllByText(expected).length).toBeGreaterThan(0)
    if (screen.queryByRole('dialog')) { close(); expect(screen.queryByRole('dialog')).toBeNull() }
  })

  it('has independent knowledge addresses, targets and search-ready bilingual entries', () => {
    expect(comsolReferenceEntries.length).toBeGreaterThanOrEqual(260)
    expect(comsolReferenceByPath.size).toBe(comsolReferenceEntries.length)
    expect(new Set(comsolSteps.map(({ id }) => id)).size).toBe(8)
    expect(comsolTroubleshooting).toHaveLength(6)
    for (const entry of comsolReferenceEntries) {
      expect(entry.title && entry.zh && entry.summary && entry.en && entry.target, entry.path).toBeTruthy()
      expect(new URL(comsolReferenceLink(entry.path), 'https://test.invalid').searchParams.get('topic')).toBe(entry.path)
      if (entry.target?.startsWith('node:')) expect(baseNodes.some(({ id }) => id === entry.target?.slice(5))).toBe(true)
    }
  })
})

describe('busbar teaching estimate and file boundary', () => {
  it('responds across parameter changes and round-trips only validated teaching files', () => {
    const model = newComsolModel('busbar')
    const before = estimateBusbar(model)
    const driven = estimateBusbar({ ...model, parameters: { ...model.parameters, Vtot: 0.04 } })
    const cooled = estimateBusbar({ ...model, parameters: { ...model.parameters, htc: 25 } })
    expect(driven.power).toBeCloseTo(before.power * 4)
    expect(cooled.max).toBeLessThan(before.max)
    expect(estimateBusbar({ ...model, size: 'Fine' }).elements).toBeGreaterThan(before.elements)
    expect(estimateBusbar({ ...model, radiation: false }).max).toBeGreaterThan(before.max)
    expect(estimateBusbar(newComsolModel('channel')).max).toBeLessThan(before.max)
    expect(parseComsolModel(comsolJson(model))).toEqual(model)
    expect(parseComsolModel(JSON.stringify({ model }))).toBeUndefined()
    expect(parseComsolModel(comsolJson({ ...model, parameters: { ...model.parameters, Vtot: NaN } }))).toBeUndefined()
  })
})
