import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { countByCategory, searchGlobalIndex } from '../search/globalSearchIndex'
import { clearCfdWorkbenchSync, readCfdWorkbenchSync } from '../utils/cfdWorkbenchSync'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  clearCfdWorkbenchSync()
})

describe('Full-site 10-workbench & zero-API toolkit integration', () => {
  it('displays all ten workbenches and the engineering toolkit on HomePage', () => {
    renderAt('/')
    for (const label of [
      'SpaceClaim 几何工作台',
      'Ansys Meshing 网格工作台',
      'Fluent Meshing 网格工作台',
      'Fluent Solution 求解工作台',
      'Icepak 电子散热工作台',
      'COMSOL 多物理场工作台',
      'STAR-CCM+ 仿真工作台',
      'CFD-Post 后处理工作台',
      'Tecplot 360 后处理工作台',
      'MATLAB & Simulink 建模工作台',
    ]) {
      expect(screen.getByRole('heading', { name: label })).toBeInTheDocument()
    }
    const toolkitLinks = screen.getAllByRole('link', { name: /CFD 工程工具箱/ })
    expect(toolkitLinks.length).toBeGreaterThanOrEqual(2)
    for (const link of toolkitLinks) {
      expect(link).toHaveAttribute('href', '/cfd-toolkit')
    }
  })

  it('mounts the new workbench routes in full-bleed workbench shell with 11 switcher links', () => {
    for (const route of ['/cfd-post', '/tecplot-guide', '/starccm-guide', '/matlab-guide']) {
      const { unmount } = renderAt(route)
      expect(screen.queryByRole('navigation', { name: 'Primary navigation' })).toBeNull()
      const switcher = within(screen.getByRole('navigation', { name: 'Workbench switcher' }))
      expect(switcher.getAllByRole('link')).toHaveLength(11)
      expect(switcher.getByRole('link', { name: 'MATLAB & Simulink' })).toHaveAttribute('href', '/matlab-guide')
      unmount()
    }
  })

  it('mounts the CFD engineering toolkit route inside the standard site shell', () => {
    renderAt('/cfd-toolkit')
    expect(screen.getByRole('navigation', { name: 'Primary navigation' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /CFD 工程工具箱/ })).toBeInTheDocument()
  })

  it('indexes CFD-Post, Tecplot 360, STAR-CCM+, toolkit tabs, and new calculators in global search', () => {
    expect(searchGlobalIndex('CEL', 'cfd-post').length).toBeGreaterThan(0)
    expect(searchGlobalIndex('Specify Equations', 'tecplot').length).toBeGreaterThan(0)
    expect(searchGlobalIndex('STAR-CCM+', 'starccm').length).toBeGreaterThan(0)
    expect(searchGlobalIndex('物性拟合', 'toolkit').length).toBeGreaterThan(0)
    expect(searchGlobalIndex('多孔介质', 'calculator').length).toBeGreaterThan(0)
    const counts = countByCategory('CFD-Post')
    expect(counts['cfd-post']).toBeGreaterThan(0)
  })

  it('syncs y+ boundary layer parameters from CalculatorDetailPage into Ansys Meshing', () => {
    const first = renderAt('/calculators/near-wall-mesh/y-plus-first-layer-height')
    fireEvent.click(screen.getByRole('button', { name: '开始计算' }))
    fireEvent.click(screen.getByRole('button', { name: '同步边界层参数至工作台' }))
    const synced = readCfdWorkbenchSync().boundaryLayer
    expect(synced).toBeDefined()
    expect(synced!.firstLayerMm).toBeGreaterThan(0)
    expect(synced!.layers).toBeGreaterThan(0)
    first.unmount()

    renderAt('/ansys-meshing')
    const applyBtn = screen.getByRole('button', { name: /应用计算器边界层/ })
    fireEvent.click(applyBtn)
    expect(screen.queryByRole('button', { name: /应用计算器边界层/ })).toBeNull()
  })

  it('exports a simulation checklist from CfdPracticePage', () => {
    const createObjectURL = vi.fn(() => 'blob:mock')
    const revokeObjectURL = vi.fn()
    vi.stubGlobal('URL', { ...URL, createObjectURL, revokeObjectURL })
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    try {
      renderAt('/cfd-practice')
      fireEvent.click(screen.getByRole('button', { name: '导出核查单 (.md)' }))
      expect(createObjectURL).toHaveBeenCalledTimes(1)
      expect(screen.getByRole('status')).toHaveTextContent('已导出 Markdown 仿真核查单')
    } finally {
      clickSpy.mockRestore()
      vi.unstubAllGlobals()
    }
  })
})
