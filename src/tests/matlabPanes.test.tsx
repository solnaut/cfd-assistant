import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { compareSamples, queryResponse, simulateHeating } from '../calculators/matlabResponse'
import { blocks, initialDraft, topicById, topics } from '../knowledge/matlabLesson'
import { panes } from '../knowledge/matlabPanes'
import { getGlobalSearchIndex } from '../search/globalSearchIndex'
import MatlabGuidePage from '../pages/MatlabGuidePage'

function mount(query: string) {
  return render(<MemoryRouter initialEntries={['/matlab-guide?topic=' + query]}><MatlabGuidePage/></MemoryRouter>)
}
function press(name: string) {
  fireEvent.click(screen.getByRole('button',{ name }))
}
function change(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

describe('MATLAB and Simulink nested teaching paths', () => {
  it('covers the independently specified follow-on paths', () => {
    const required: Record<string,string[]> = {
      designer: ['Design View','Code View'], analyzer: ['Analyzer','Measurements'],
      settings: ['Solver','Data Import/Export','Diagnostics','Math and Data Types','Hardware Implementation','Model Referencing','Simulation Target','Code Generation'],
      scopeView: ['Scope','Measurements'], inspector: ['Inspect','Compare'],
      gain: ['Main','Signal Attributes','Parameter Attributes'], transfer: ['Main','State Attributes'],
      layout: ['Layout'], report: ['Publish'], tuner: ['PID Tuner','Results'], manager: ['Simulations'],
    }
    for (const [parent, groups] of Object.entries(required)) {
      expect(panes.filter(p => p.parent === parent).map(p => p.group)).toEqual(expect.arrayContaining(groups))
    }
    expect(new Set(panes.map(p => p.id)).size).toBe(panes.length)
  })

  it('reaches every group and leaf by clicking, with context-specific guidance and search links', () => {
    const index = getGlobalSearchIndex().filter(t => t.id.startsWith('matlab:pane:'))
    expect(index).toHaveLength(panes.length)
    for (const parent of new Set(panes.map(p => p.parent))) {
      const { container, unmount } = mount(parent)
      for (const p of panes.filter(p => p.parent === parent)) {
        expect(topicById[parent]).toBeDefined()
        expect(index.find(t => t.id === 'matlab:pane:' + p.id)?.to).toBe('/matlab-guide?topic=' + parent + '&pane=' + p.id)
        const prefix = blocks.some(b => b === parent) ? '模块' : ''
        const tabs = screen.getByRole('group',{ name: prefix + '选项页' })
        fireEvent.click(within(tabs).getByRole('button',{ name: p.group }))
        const sub = screen.queryByRole('group',{ name: prefix + '子选项' })
        if (sub) fireEvent.click(within(sub).getByRole('button',{ name: p.name }))
        expect(container.querySelector('.ml-subtabs')).toHaveAttribute('data-pane',p.id)
        expect(container).toHaveTextContent(p.help)
        expect(container).toHaveTextContent(p.tip)
      }
      unmount()
    }
  })

  it('opens each toolbar command from its ribbon and checks its teaching target', () => {
    const downloads: string[] = []
    const click = vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(function (this: HTMLAnchorElement) {
      downloads.push(this.download)
    })
    const url = vi.spyOn(URL,'createObjectURL').mockReturnValue('blob:exercise')
    try {
      for (const t of topics) {
        const { container, unmount } = mount(t.app === 'MATLAB' ? 'script' : 'library')
        const tab = (name: string) => fireEvent.click(screen.getByRole('tab',{ name }))
        if (t.tab === '热管理讲解') {
          press('热管理讲解')
          expect(screen.queryByRole('tablist')).toBeNull()
        } else if (t.tab !== 'Block') {
          if (['Insert','Live Editor'].includes(t.tab)) {
            tab('Home')
            press('New Live Script')
          }
          if (t.tab === 'Figure' || t.tab === 'Variables') press('Run')
          if (t.tab === 'Variables') press('Variables')
          tab(t.tab)
        }
        if(t.id==='new') press('New')
        if(t.id==='diagnose') press('Diagnostics')
        fireEvent.click(within(container).getByTitle(t.zh))
        expect(container.querySelector('.ml-guide h2')).toHaveTextContent(t.id === 'sim' ? '模块库' : t.zh)
        if (panes.some(p => p.parent === t.id)) expect(container.querySelector('.ml-subtabs')).toBeInTheDocument()
        unmount()
      }
      expect(downloads).toEqual(['heating.m','heating.csv'])
    } finally {
      click.mockRestore()
      url.mockRestore()
    }
  })

  it('uses a search target directly and resets an incompatible child on block change', () => {
    mount('settings&pane=validity')
    expect(screen.getByRole('button',{ name:'Data Validity' })).toHaveAttribute('aria-pressed','true')
    press('选择 Gain')
    expect(screen.getByRole('button',{ name:'Main' })).toHaveAttribute('aria-pressed','true')
    press('查控件')
    change('查找控件','启动初始化')
    fireEvent.click(screen.getByRole('button',{ name:/startupFcn/ }))
    expect(screen.getByText(/function startupFcn/)).toBeInTheDocument()
  })

  it('shows measured temperature differences and statistics from an actual run', () => {
    mount('library')
    press('Run')
    press('Measurements')
    change('游标 A','10')
    change('游标 B','50')
    expect(screen.getByText(/B − A/)).toHaveTextContent('20 s · 25.2848 K')
    press('Signal Statistics')
    expect(screen.getByText(/峰峰值 39/)).toHaveTextContent('最小 0 K')
  })

  it('compares matched samples, applies tolerance and refuses to subtract mismatched time grids', () => {
    mount('script')
    press('Run')
    press('Simulink')
    press('Stop Time')
    fireEvent.change(screen.getByRole('combobox'),{ target: { value:'ode1' } })
    press('Run')
    fireEvent.click(screen.getByTitle('仿真数据检查器'))
    press('Tolerance')
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '0.1' } })
    expect(screen.getByText(/超出容差/)).toBeInTheDocument()
    fireEvent.change(screen.getByRole('spinbutton'), { target: { value: '0.2' } })
    expect(screen.getByText(/在容差内/)).toBeInTheDocument()
    press('Stop Time')
    change('Time step','0.25')
    press('Run')
    fireEvent.click(screen.getByTitle('仿真数据检查器'))
    expect(screen.getByText(/采样网格不同/)).toBeInTheDocument()
  })

  it('distinguishes time since onset from elapsed time and locates the Euler error peak', () => {
    const r = simulateHeating(initialDraft,'MATLAB')
    expect(queryResponse('u(11)',r)).toBe('0')
    expect(queryResponse('u(end)',r)).toBe('95')
    const e = simulateHeating(initialDraft,'Simulink','ode1')
    const diff = compareSamples(e,r)!
    expect(diff.time).toBe(25)
    expect(diff.max).toBeCloseTo(40 * (Math.exp(-1) - 0.975 ** 40),10)
    expect(compareSamples(r,e)?.delta).toBe(-diff.delta)
    expect(compareSamples(r,simulateHeating({ ...initialDraft, dt:'1' },'MATLAB'))).toBeNull()
  })

  it('distinguishes a breakpoint threshold from a normal pause and returns to the script', () => {
    mount('debugger')
    press('Conditional')
    fireEvent.click(screen.getByRole('checkbox',{ name: '启用条件断点' }))
    press('Run')
    expect(screen.queryByRole('status')).toBeNull()
    press('Debugger')
    press('Conditional')
    change('功率阈值','49')
    press('Run')
    expect(screen.getByRole('status')).toHaveTextContent('暂停')
    press('Debugger')
    press('Call Stack')
    expect(screen.getByText(/heating.m · 9 · t/)).toBeInTheDocument()
    press('Stop Debugging')
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('uses different output samples for the two visible scope cursors', () => {
    mount('library')
    press('Run')
    press('Measurements')
    const chart = within(screen.getByRole('img'))
    expect(chart.getByText('A')).toHaveAttribute('x','84')
    expect(chart.getByText('B')).toHaveAttribute('x','634')
    change('游标 B','100')
    expect(chart.getByText('B')).toHaveAttribute('x','359')
  })

  it('restores the layout without losing workspace data', () => {
    mount('script')
    press('Run')
    fireEvent.click(screen.getByRole('tab',{ name: 'Home' }))
    press('Layout')
    fireEvent.click(screen.getByRole('checkbox',{ name: 'Workspace' }))
    expect(screen.queryByText('1×201 double')).toBeNull()
    press('Two Column')
    press('恢复双栏布局')
    expect(screen.getAllByText('1×201 double')).toHaveLength(3)
  })
})
