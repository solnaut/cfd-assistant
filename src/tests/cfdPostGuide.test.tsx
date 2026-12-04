import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { cfdPostField, cfdPostPictureSize, cfdPostRange, evaluateCfdPostCel, evaluateCfdPostQuery, sampleCfdPostLine } from '../calculators/cfdPostEstimate'
import { CFD_POST_STORAGE_KEY, cfdPostChartCsv, readCfdPostWorkspace, withCfdPostPngDpi } from '../cfdPostMock/cfdPostPersistence'
import { cfdPostExpressionPresets, createCfdPostWorkspace } from '../knowledge/cfdPostLesson'
import CfdPostGuidePage from '../pages/CfdPostGuidePage'
import { OPEN_GLOBAL_SEARCH_EVENT } from '../search/globalSearchIndex'

function mount(path = '/cfd-post') {
  return render(<MemoryRouter initialEntries={[path]}><CfdPostGuidePage /></MemoryRouter>)
}

function press(name: string | RegExp) { fireEvent.click(screen.getByRole('button', { name })) }

function loadTeachingResults() {
  press('Load Results')
  press(/Load Teaching Results/)
}

beforeEach(() => { localStorage.clear() })

describe('CFD-Post workspace', () => {
  it('exposes all four data tabs and updates the field from the variable list', () => {
    mount()
    loadTeachingResults()
    for (const name of ['Outline', 'Variables', 'Expressions', 'Calculators']) expect(screen.getByRole('tab', { name })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: 'Variables' }))
    press(/Temperature · 温度/)
    const field = screen.getByRole('img', { name: 'Case A field viewport' })
    expect(field).toHaveAttribute('data-variable', 'Temperature')
    press(/^Pressure · 静压/)
    expect(field).toHaveAttribute('data-variable', 'Pressure')
    expect(screen.getByLabelText(/Color variable/)).toHaveValue('Pressure')
    fireEvent.click(screen.getByRole('tab', { name: 'Expressions' }))
    expect(screen.getByRole('button', { name: /^PressureDrop/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: 'Calculators' }))
    expect(within(screen.getByRole('tabpanel')).getByRole('button', { name: /Function Calculator/ })).toBeInTheDocument()
  })

  it('creates, edits, hides and deletes a live section object', () => {
    mount()
    loadTeachingResults()
    press('Plane')
    const field = screen.getByRole('img', { name: 'Case A field viewport' })
    const objectId = readCfdPostWorkspace().selected
    const layer = () => field.querySelector(`[data-object="${objectId}"]`)
    const initialShape = layer()?.querySelector('polygon')?.getAttribute('points')
    fireEvent.change(screen.getByLabelText(/Normal axis/), { target: { value: 'X' } })
    fireEvent.change(screen.getByLabelText(/Plane position/), { target: { value: '1.2' } })
    expect(field).toHaveAttribute('data-plane-position', '1.2')
    expect(layer()?.querySelector('polygon')?.getAttribute('points')).not.toBe(initialShape)
    press('Color')
    fireEvent.change(screen.getByLabelText(/Range · 色标范围/), { target: { value: 'Local' } })
    expect(field.querySelector('[data-range="Local"]')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('checkbox', { name: 'Show Plane 2' }))
    expect(layer()).toBeNull()
    press('Delete selected object')
    expect(screen.queryByRole('checkbox', { name: 'Show Plane 2' })).not.toBeInTheDocument()
    press('+X')
    expect(screen.getByRole('img', { name: 'Case A field viewport' })).toHaveAttribute('data-camera', '+X')
  })

  it('evaluates both averaging methods using the same query inputs', () => {
    mount()
    loadTeachingResults()
    press('Function Calculator')
    const modal = screen.getByRole('dialog', { name: 'Function Calculator' })
    press(/Evaluate/)
    expect(within(modal).getByText('Σ(φ ρ uₙ ΔA) / Σ(ρ uₙ ΔA)')).toBeInTheDocument()
    const first = within(modal).getByRole('status').textContent
    fireEvent.change(within(modal).getByLabelText(/^Function/), { target: { value: 'areaAve' } })
    press(/Evaluate/)
    expect(within(modal).getByText('Σ(φ ΔA) / ΣΔA')).toBeInTheDocument()
    expect(within(modal).getByRole('status').textContent).not.toBe(first)
    press('Close dialog')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('previews, saves and deletes a named CEL expression', () => {
    mount()
    press('CEL Expression Editor')
    const modal = screen.getByRole('dialog', { name: 'CEL Expression Editor' })
    press('WallTemperature')
    expect(within(modal).getByRole('status')).toHaveTextContent('K')
    fireEvent.change(within(modal).getByLabelText('Expression name'), { target: { value: 'HotWall' } })
    press(/Save Expression/)
    expect(screen.getByRole('tab', { name: 'Expressions' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('button', { name: /HotWall.*K/ })).toBeInTheDocument()
    press('Delete expression HotWall')
    expect(screen.queryByRole('button', { name: /HotWall/ })).not.toBeInTheDocument()
  })

  it('compares A, B and a signed difference and can turn the comparison off', () => {
    mount()
    press('Case Comparison')
    press(/Apply Comparison/)
    expect(screen.getByRole('button', { name: 'Case Comparison Split' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('img', { name: 'Case A field viewport' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Case B field viewport' })).toBeInTheDocument()
    press('B − A')
    expect(screen.getByRole('img', { name: 'Case B minus Case A field viewport' })).toBeInTheDocument()
    press('Case Comparison')
    fireEvent.click(screen.getByLabelText('Include Case B'))
    press(/Apply Comparison/)
    expect(screen.queryByRole('button', { name: 'B − A' })).not.toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Case A field viewport' })).toBeInTheDocument()
  })

  it('switches among chart, sample table, and picture output settings', () => {
    mount()
    loadTeachingResults()
    press('Line / Chart')
    expect(screen.getByRole('dialog', { name: 'Chart & Line Extraction' })).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText(/Sample count/), { target: { value: '7' } })
    press(/Show Chart/)
    expect(screen.getByRole('img', { name: 'Line profile chart' })).toBeInTheDocument()
    press('Table')
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(8)
    press('Chart Viewer')
    press('Save Picture')
    expect(screen.getByRole('dialog', { name: 'Save Picture & Report' })).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('DPI'), { target: { value: '600' } })
    expect(screen.getByText('101.6 × 67.7 mm @ 600 DPI')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('DPI'), { target: { value: '0' } })
    expect(screen.getByRole('button', { name: /Export PNG/ })).toBeDisabled()
    press('Close dialog')
  })

  it('opens the animation, shortcut and teaching statement panels', () => {
    vi.useFakeTimers()
    try {
      mount()
      loadTeachingResults()
      press('Animation')
      const modal = screen.getByRole('dialog', { name: 'Animation' })
      expect(within(modal).getByLabelText(/Animated plane/)).toHaveValue('junction')
      press(/^Play/)
      act(() => { vi.advanceTimersByTime(240) })
      expect(Number(readCfdPostWorkspace().objects[0].position)).toBeGreaterThan(0)
      press('Close dialog')
      press(/Pause Animation/)
      fireEvent.keyDown(window, { key: '?' })
      fireEvent.keyDown(screen.getByRole('dialog', { name: 'Shortcuts' }), { key: 'Escape' })
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      press(/教学复刻声明/)
      expect(screen.getByRole('dialog', { name: 'Teaching Simulation' })).toHaveTextContent('示意教学模型')
    } finally { vi.useRealTimers() }
  })

  it('links to a guide step or a troubleshooting topic and dispatches global search', () => {
    const first = mount('/cfd-post?step=save-picture')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('出图与汇总')
    first.unmount()
    mount('/cfd-post?topic=mesh-mapping')
    expect(screen.getByRole('heading', { name: /工况网格映射失败/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('工况对比')
    const listener = vi.fn()
    window.addEventListener(OPEN_GLOBAL_SEARCH_EVENT, listener, { once: true })
    press('Global Search')
    expect(listener).toHaveBeenCalledOnce()
  })

  it('persists notes and edits across mounts, accepts corrupt storage and resets', () => {
    localStorage.setItem(CFD_POST_STORAGE_KEY, '{bad-json')
    const first = mount()
    press('Notes')
    fireEvent.change(screen.getByLabelText(/Teaching notes/), { target: { value: 'Compare the two outlet paths.' } })
    press('Mesh overlay')
    first.unmount()
    mount()
    expect(screen.getByLabelText(/Teaching notes/)).toHaveValue('Compare the two outlet paths.')
    expect(screen.getByRole('button', { name: 'Mesh overlay' })).toHaveAttribute('aria-pressed', 'true')
    press(/Reset Workspace/)
    expect(screen.queryByLabelText(/Teaching notes/)).not.toBeInTheDocument()
    expect(readCfdPostWorkspace().note).toBe('')
  })
})

describe('CFD-Post teaching evaluator', () => {
  it('applies distinct weights, validates wall use, and returns dimensional integrals', () => {
    const { query } = createCfdPostWorkspace()
    const mass = evaluateCfdPostQuery(query, 'A')
    const area = evaluateCfdPostQuery({ ...query, fn: 'areaAve' }, 'A')
    expect(mass).toMatchObject({ ok: true, unit: 'K' })
    expect(area).toMatchObject({ ok: true, unit: 'K' })
    if (mass.ok && area.ok) expect(Math.abs(mass.value - area.value)).toBeGreaterThan(0.1)
    expect(evaluateCfdPostQuery({ ...query, location: 'wall_hot' }, 'A').ok).toBe(false)
    expect(evaluateCfdPostQuery({ ...query, fn: 'areaInt', location: 'wall_hot', variable: 'Wall Heat Flux' }, 'A')).toMatchObject({ ok: true, unit: 'W' })
    expect(evaluateCfdPostQuery({ ...query, fn: 'force', location: 'inlet' }, 'A')).toMatchObject({ ok: true, unit: 'N' })
  })

  it('evaluates CEL safely with dimensions, explicit cases, and named references', () => {
    expect(evaluateCfdPostCel('2 * (3 + 4)^2 - 18 / 3', 'A')).toMatchObject({ ok: true, value: 92, unit: '1' })
    expect(evaluateCfdPostCel('2[Pa] + 3[K]', 'A').ok).toBe(false)
    expect(evaluateCfdPostCel('1 / 0', 'A').ok).toBe(false)
    expect(evaluateCfdPostCel('window.alert(1)', 'A').ok).toBe(false)
    expect(evaluateCfdPostCel('Loop', 'A', [{ name: 'Loop', formula: 'Loop + 1' }]).ok).toBe(false)
    expect(evaluateCfdPostCel('PressureDrop + 100[Pa]', 'A', cfdPostExpressionPresets)).toMatchObject({ ok: true, unit: 'Pa' })
    expect(evaluateCfdPostCel(cfdPostExpressionPresets[2].formula, 'A')).toMatchObject({ ok: true, unit: 'W/(m²·K)' })
    const formula = cfdPostExpressionPresets[3].formula
    expect(evaluateCfdPostCel(formula, 'A', [], false).ok).toBe(false)
    expect(evaluateCfdPostCel(formula, 'A')).toMatchObject({ ok: true, value: expect.any(Number), unit: 'K' })
  })

  it('samples bounded domain coordinates and computes B − A with a symmetric scale', () => {
    const coordinate = [1, 0, 0] as [number, number, number]
    expect(cfdPostField('Temperature', coordinate, 'Difference')).toBeCloseTo(cfdPostField('Temperature', coordinate, 'B')! - cfdPostField('Temperature', coordinate, 'A')!)
    const range = cfdPostRange('Temperature', [-5, 2], 'Difference', false)
    expect(range).toEqual([-5, 5])
    const workspace = createCfdPostWorkspace()
    const chart = { ...workspace.chart, start: [-5, 0, 0] as [number, number, number], samples: 5 }
    const samples = sampleCfdPostLine(chart, 'A')
    expect(samples[0].value).toBeNull()
    expect(samples.at(-1)?.distance).toBeCloseTo(0.4)
    expect(cfdPostChartCsv({ ...workspace, chart }).split('\r\n')).toHaveLength(6)
  })

  it('validates export dimensions and inserts one physical-density PNG chunk', async () => {
    const picture = { ...createCfdPostWorkspace().picture, dpi: 600 }
    expect(cfdPostPictureSize(picture)).toMatchObject({ valid: true, widthMm: 101.6 })
    expect(cfdPostPictureSize({ ...picture, width: 8192, height: 8192 }).valid).toBe(false)
    const png = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jMioAAAAASUVORK5CYII='), character => character.charCodeAt(0))
    const blob = withCfdPostPngDpi(png, 600)
    const bytes = new Uint8Array(await new Promise<ArrayBuffer>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result as ArrayBuffer)
      reader.onerror = reject
      reader.readAsArrayBuffer(blob)
    }))
    expect(blob.type).toBe('image/png')
    expect(String.fromCharCode(...bytes.slice(37, 41))).toBe('pHYs')
    expect(new DataView(bytes.buffer).getUint32(41)).toBe(23622)
    expect(bytes[49]).toBe(1)
    expect(bytes.slice(54)).toEqual(png.slice(33))
  })
})
