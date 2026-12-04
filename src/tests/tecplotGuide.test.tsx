import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { contourColor, contourLevelBands, createSampler, extractXY, generateTecplotLayout,
  generateTecplotMacro, performIntegration, previewEquation, zoneStatistics } from '../calculators/tecplotEstimate'
import { initialTecplotCase, profilePresets } from '../knowledge/tecplotLesson'
import { resolveTecplotTarget } from '../knowledge/tecplotReference'
import TecplotGuidePage from '../pages/TecplotGuidePage'
import { OPEN_GLOBAL_SEARCH_EVENT } from '../search/globalSearchIndex'
import { vectorFigure, withPngDensity } from '../tecplotMock/tecplotFigureExport'
import { readTecplotWorkspace, tecplotStorageKey, teachingCsv } from '../tecplotMock/tecplotPersistence'

function QueryReadout() {
  return <output aria-label="Current URL query">{useLocation().search}</output>
}

function mount(query = '') {
  return render(<MemoryRouter initialEntries={['/tecplot-guide' + query]}>
    <TecplotGuidePage /><QueryReadout />
  </MemoryRouter>)
}

function menu(name: string, command: RegExp) {
  const nav = screen.getByRole('navigation', { name: 'Tecplot menus' })
  fireEvent.click(within(nav).getByRole('button', { name }))
  fireEvent.click(within(nav).getByRole('button', { name: command }))
}

function closeDialog() {
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close dialog' }))
}

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

describe('Tecplot teaching workbench', () => {
  it('records loader options and keeps the analytic sample distinct from reference files', () => {
    mount('?step=load-data')
    const dialog = screen.getByRole('dialog', { name: 'Load Data' })
    fireEvent.change(within(dialog).getByRole('combobox', { name: /^Data loader/ }), { target: { value: 'Fluent' } })
    fireEvent.change(within(dialog).getByRole('combobox', { name: /^Variable location/ }), { target: { value: 'Nodal averages' } })
    fireEvent.change(within(dialog).getByLabelText(/^Local file/), {
      target: { files: [new File([], 'reference.cas'), new File([], 'reference.dat')] },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: /^Load teaching case/ }))
    expect(readTecplotWorkspace().dataset).toEqual({
      filename: 'airfoil_cylinder_flow.szplt', loader: 'Fluent', variableLocation: 'Nodal averages',
      sourceFiles: ['reference.cas', 'reference.dat'],
    })
  })

  it('switches plot types, rotates, tiles frames, and reads a profile point', () => {
    mount()
    const select = screen.getByRole('combobox', { name: 'Plot Type' })
    expect(select).toHaveValue('2D Cartesian')
    expect(screen.getByRole('img', { name: /Flow field A 2D Cartesian/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Rotate' }))
    expect(select).toHaveValue('3D Cartesian')
    expect(screen.getByRole('img', { name: /Flow field A 3D Cartesian/ }).querySelector('[data-layer="depth"]')).toBeTruthy()
    fireEvent.change(select, { target: { value: 'XY Line' } })
    const xy = screen.getByRole('img', { name: /Profile A XY Line/ })
    fireEvent.keyDown(xy, { key: 'Enter' })
    expect(screen.getByLabelText('Probe readout')).toHaveTextContent('U/U_inf =')
    fireEvent.click(screen.getByRole('button', { name: 'Frame Tile' }))
    expect(screen.getByRole('img', { name: /Flow field A 2D Cartesian/ })).toBeVisible()
    expect(screen.getByRole('img', { name: /Profile B XY Line/ })).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Frame Layout' }))
    fireEvent.change(within(screen.getByRole('dialog')).getByRole('combobox'), { target: { value: 'Side-by-Side Compare' } })
    fireEvent.click(screen.getByRole('button', { name: /^Apply/ }))
    expect(screen.getByRole('img', { name: /Banded B 2D Cartesian/ })).toBeVisible()
  })

  it('updates the visible layers and applies per-zone styles', () => {
    const { container } = mount()
    const fieldLayer = (name: string) => container.querySelector('[data-layer="' + name + '"]')
    expect(fieldLayer('contour')).toBeTruthy()
    fireEvent.click(screen.getByRole('checkbox', { name: 'Contour' }))
    expect(fieldLayer('contour')).toBeNull()
    fireEvent.click(screen.getByRole('checkbox', { name: 'Mesh' }))
    expect(fieldLayer('mesh')).toBeTruthy()
    fireEvent.click(screen.getByRole('checkbox', { name: 'Vector' }))
    expect(fieldLayer('vector')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Zone Style...' }))
    const dialog = screen.getByRole('dialog', { name: 'Zone Style' })
    fireEvent.click(within(dialog).getByRole('checkbox', { name: 'Wall_Surface visible' }))
    fireEvent.change(within(dialog).getByRole('spinbutton', { name: 'Fluid_Domain translucency' }), { target: { value: '35' } })
    fireEvent.click(within(dialog).getByRole('button', { name: /^Apply/ }))
    expect(screen.getByRole('checkbox', { name: 'Wall_Surface' })).not.toBeChecked()
    expect(fieldLayer('wall')).toBeNull()
    expect(readTecplotWorkspace().zones.Fluid_Domain.translucency).toBe(35)
  })

  it('applies a banded colormap and reports an inverted range', () => {
    const { container } = mount()
    const initialColor = container.querySelector('[data-layer=contour]')?.getAttribute('fill')
    fireEvent.click(screen.getByRole('button', { name: 'Contour...' }))
    const dialog = screen.getByRole('dialog', { name: 'Contour & Multi-Coloring Details' })
    fireEvent.change(within(dialog).getByRole('combobox', { name: /^Variable/ }), { target: { value: 'Cp' } })
    fireEvent.change(within(dialog).getByRole('combobox', { name: /^Distribution/ }), { target: { value: 'Banded' } })
    fireEvent.change(within(dialog).getByRole('spinbutton', { name: /^Levels/ }), { target: { value: '10' } })
    const max = within(dialog).getByRole('spinbutton', { name: /^Maximum/ })
    const apply = within(dialog).getByRole('button', { name: /^Apply/ })
    fireEvent.change(max, { target: { value: '-3' } })
    fireEvent.click(apply)
    expect(within(dialog).getByRole('alert')).toHaveTextContent('minimum < maximum')
    fireEvent.change(max, { target: { value: '2' } })
    fireEvent.click(apply)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(container.querySelector('[data-layer=contour]')?.getAttribute('fill')).not.toBe(initialColor)
    expect(container.querySelectorAll('[data-layer=legend] > rect')).toHaveLength(10)
  })

  it('previews and computes a derived field that can be contoured', () => {
    mount()
    menu('Data', /^Specify Equations/)
    const dialog = screen.getByRole('dialog', { name: 'Specify Equations' })
    const input = within(dialog).getByRole('textbox', { name: /^Equation/ })
    fireEvent.change(input, { target: { value: '{T_star} = {UNKNOWN}' } })
    expect(within(dialog).getByRole('status')).toHaveTextContent('Unknown variable')
    expect(within(dialog).getByRole('button', { name: /^Compute/ })).toBeDisabled()
    fireEvent.click(within(dialog).getByRole('button', { name: '{T_star}' }))
    fireEvent.click(within(dialog).getByRole('button', { name: /^Compute/ }))
    expect(within(dialog).getByText(/Computed.*T_star/)).toBeVisible()
    closeDialog()
    fireEvent.click(screen.getByRole('button', { name: 'Contour...' }))
    expect(within(screen.getByRole('dialog')).getByRole('option', { name: 'T_star' })).toBeInTheDocument()
  })

  it('places slices and streamtraces and computes a cross-section integral', () => {
    const { container } = mount()
    fireEvent.click(screen.getByRole('button', { name: 'Slice Tool' }))
    fireEvent.keyDown(screen.getByRole('img', { name: /Flow field A 2D Cartesian/ }), { key: 'Enter' })
    expect(container.querySelector('[data-layer="slice"]')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Streamtraces...' }))
    let dialog = screen.getByRole('dialog')
    fireEvent.click(within(dialog).getByRole('checkbox', { name: /^Show streamtraces/ }))
    fireEvent.click(within(dialog).getByRole('button', { name: /^Apply/ }))
    expect(container.querySelectorAll('[data-layer=streamtrace] > polyline')).toHaveLength(9)
    menu('Analyze', /^Perform Integration/)
    dialog = screen.getByRole('dialog', { name: 'Perform Integration' })
    fireEvent.click(within(dialog).getByRole('button', { name: /^Integrate/ }))
    expect(within(dialog).getByRole('status')).toHaveTextContent(/Mass Flow Rate.*kg\/s/)
    fireEvent.change(within(dialog).getByRole('combobox', { name: /^Integration Type/ }), { target: { value: 'Force' } })
    fireEvent.click(within(dialog).getByRole('button', { name: /^Integrate/ }))
    expect(within(dialog).getByRole('status')).toHaveTextContent(/Fx .* N · Fy .* N/)
  })

  it('extracts an upper/lower Cp profile into an XY frame and exposes CSV samples', () => {
    mount()
    menu('Data', /^Extract Slice/)
    const dialog = screen.getByRole('dialog', { name: 'Extract Slice / Polyline' })
    fireEvent.change(within(dialog).getByRole('combobox', { name: /^Profile preset/ }), { target: { value: 'Chord Cp' } })
    fireEvent.change(within(dialog).getByRole('spinbutton', { name: /^Samples/ }), { target: { value: '31' } })
    fireEvent.click(within(dialog).getByRole('button', { name: /^Extract to XY Zone/ }))
    const xy = screen.getByRole('img', { name: /Profile B XY Line/ })
    expect(xy.querySelectorAll('[data-layer=xy-series]')).toHaveLength(2)
    expect(screen.getByText(/Extracted XY zone.*31/)).toBeVisible()
    expect(teachingCsv(readTecplotWorkspace()).split('\n')).toHaveLength(63)
  })

  it('shows macro and layout snippets and downloads a generated macro', async () => {
    const files: Blob[] = []
    const linkClick = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
      files.push(blob as Blob)
      return 'blob:tecplot-file'
    })
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    mount()
    fireEvent.click(screen.getByRole('button', { name: 'Export' }))
    const dialog = screen.getByRole('dialog', { name: 'Export & Macro (.mcr)' })
    expect(within(dialog).getByLabelText(/^Script preview/)).toHaveTextContent('IMAGEWIDTH = 3900')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Layout snippet (.lay)' }))
    expect(within(dialog).getByLabelText(/^Script preview/)).toHaveTextContent('$!FRAMELAYOUT')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Macro (.mcr)' }))
    fireEvent.click(within(dialog).getByRole('button', { name: /^Download script/ }))
    expect(linkClick).toHaveBeenCalledOnce()
    expect(await files[0].text()).toContain('$!SAVELAYOUT "airfoil_cylinder.lay"')
  })

  it('resolves step and topic URLs, navigates lesson steps, and dispatches global search', () => {
    const first = mount('?step=specify-equations')
    expect(screen.getByRole('dialog', { name: 'Specify Equations' })).toBeVisible()
    closeDialog()
    fireEvent.click(screen.getByRole('button', { name: 'Next step' }))
    expect(screen.getByLabelText('Current URL query')).toHaveTextContent('?step=slice-streamtrace')
    const search = vi.fn()
    window.addEventListener(OPEN_GLOBAL_SEARCH_EVENT, search, { once: true })
    fireEvent.click(screen.getByRole('button', { name: 'Global Search' }))
    expect(search).toHaveBeenCalledOnce()
    first.unmount()
    mount('?topic=macro-paths')
    expect(screen.getByRole('dialog', { name: 'Export & Macro (.mcr)' })).toBeVisible()
    closeDialog()
    expect(screen.getByRole('heading', { name: /Macro .mcr 批量出图路径问题/ })).toBeVisible()
    fireEvent.click(screen.getByRole('tab', { name: '常见报错排查' }))
    fireEvent.click(screen.getByRole('button', { name: /Equation syntax errors/ }))
    expect(screen.getByLabelText('Current URL query')).toHaveTextContent('?topic=equation-braces')
  })

  it('persists settings, falls back on malformed storage, and resets with undo', () => {
    const first = mount()
    fireEvent.change(screen.getByRole('combobox', { name: 'Language' }), { target: { value: 'en' } })
    fireEvent.change(screen.getByRole('combobox', { name: 'Plot Type' }), { target: { value: 'XY Line' } })
    fireEvent.click(screen.getByRole('button', { name: 'Notes' }))
    first.unmount()
    const second = mount()
    expect(screen.getByRole('combobox', { name: 'Language' })).toHaveValue('en')
    expect(screen.getByRole('combobox', { name: 'Plot Type' })).toHaveValue('XY Line')
    expect(screen.queryByRole('complementary', { name: 'Teaching explanation' })).toBeNull()
    menu('Edit', /^Reset workspace/)
    expect(screen.getByRole('combobox', { name: 'Plot Type' })).toHaveValue('2D Cartesian')
    menu('Edit', /^Undo/)
    expect(screen.getByRole('combobox', { name: 'Plot Type' })).toHaveValue('XY Line')
    second.unmount()
    localStorage.setItem(tecplotStorageKey, '{"version":1,"state":{"plotType":"BROKEN"}}')
    expect(readTecplotWorkspace()).toEqual(initialTecplotCase())
  })
})

describe('Tecplot teaching estimators and export formats', () => {
  it('evaluates brace references, precedence, scientific notation, and chained variables safely', () => {
    const first = previewEquation('{demo} = -2**2 + 2**3**2 + 1e-1 * {X}', [])
    const second = previewEquation('{result} = {demo} / 2', first.equations)
    expect(createSampler(second.equations)({ x: 2, y: 0, z: 0 }).result).toBeCloseTo(254.1)
    expect(() => previewEquation('{bad} = 1 / ({P} - {P})', [])).toThrow('Non-finite')
    expect(() => previewEquation('{bad} = globalThis.alert(1)', [])).toThrow()
    expect(() => previewEquation('{X} = 1', [])).toThrow('reserved')
    expect(() => previewEquation('{constructor} = 1', [])).toThrow('reserved')
    expect(() => previewEquation('{bad} = ({V}', [])).toThrow('parenthesis')
    const ratio = previewEquation('{quotient} = 1 / {demo}', previewEquation('{demo} = 1', []).equations)
    expect(() => previewEquation('{demo} = 0', ratio.equations)).toThrow('{quotient}')
  })

  it('calculates sensible zone statistics and signed integration results with physical units', () => {
    const stats = zoneStatistics('Near_Wall_Zone', 'T')
    expect(stats.min).toBeGreaterThan(293)
    expect(stats.max).toBeGreaterThan(stats.mean)
    const area = performIntegration({ type: 'Area', zone: 'Wake_Slice', variable: 'U' })
    expect(area.value).toBeCloseTo(0.76, 10)
    const flow = performIntegration({ type: 'Mass Flow Rate', zone: 'Wake_Slice', variable: 'P' })
    expect(flow.value).toBeGreaterThan(10)
    expect(flow.value).toBeLessThan(0.76 * 1.225 * 20)
    const scalar = performIntegration({ type: 'Scalar Integral', zone: 'Wake_Slice', variable: 'P' })
    expect(scalar.mean).toBeCloseTo(scalar.value / area.value)
    expect(scalar.meanUnit).toBe('Pa')
    expect(() => performIntegration({ type: 'Force', zone: 'Wake_Slice', variable: 'P' })).toThrow('Wall_Surface')
  })

  it('returns stable band colors, extracted profiles, and escaped script settings', () => {
    const state = initialTecplotCase()
    expect(contourLevelBands({ ...state.contour, levels: 3, max: 4 })).toEqual([0, 2, 4])
    const c = { ...state.contour, levels: 3, max: 4, banded: true }
    expect(contourColor(0.2, c)).toBe(contourColor(0.9, c))
    expect(contourColor(0.2, c)).not.toBe(contourColor(2.2, c))
    expect(extractXY(profilePresets['Chord Cp']).invertY).toBe(true)
    const wake = extractXY(profilePresets['Wake U/U_inf']).series[0].points
    expect(wake[40].y).toBeLessThan(wake[0].y)
    expect(resolveTecplotTarget('tecplot-contour-colormap')?.dialog).toBe('contour')
    const macro = generateTecplotMacro({ ...state, export: { ...state.export, basename: 'x"\na', format: 'PDF' } })
    expect(macro).toContain('SAVELAYOUT "x__a.lay"')
    expect(macro).toContain('EXPORTFORMAT = EPS')
    expect(macro).toContain('COLORMAPNAME = "Flow Atlas Viridis"')
    expect(generateTecplotLayout(state)).toContain('CARTESIAN2D')
  })

  it('writes genuine vector page descriptions and a PNG physical density chunk', async () => {
    const { container } = mount()
    const svg = container.querySelector<SVGSVGElement>('[data-tp-export]')!
    const pdf = vectorFigure([svg], 6.5, 'PDF')
    expect(pdf).toMatch(/^%PDF-1.4/)
    expect(pdf).toContain('/MediaBox [0 0 468')
    expect(pdf).toContain('(Flow field A / VelocityMag) Tj')
    const startXref = Number(pdf.match(/startxref\n(\d+)/)?.[1])
    expect(pdf.slice(startXref, startXref + 4)).toBe('xref')
    expect(vectorFigure([svg], 6.5, 'EPS')).toContain('%%BoundingBox: 0 0 468')
    const source = new Uint8Array(45)
    source.set([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82])
    source.set([73, 69, 78, 68], 37)
    const png = await withPngDensity(new Blob([source]), 600)
    const bytes = new Uint8Array(await png.arrayBuffer())
    expect(Array.from(bytes.slice(37, 41))).toEqual([112, 72, 89, 115])
    expect(new DataView(bytes.buffer).getUint32(41)).toBe(23622)
  })
})
