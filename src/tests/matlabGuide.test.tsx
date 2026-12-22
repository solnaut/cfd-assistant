import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { initialDraft, scriptText, topics } from '../knowledge/matlabLesson'
import { queryResponse, responseCsv, simulateHeating } from '../calculators/matlabResponse'
import { getGlobalSearchIndex } from '../search/globalSearchIndex'
import MatlabGuidePage from '../pages/MatlabGuidePage'

function mount(topic = 'script') {
  return render(<MemoryRouter initialEntries={['/matlab-guide?topic=' + topic]}><MatlabGuidePage/></MemoryRouter>)
}
function click(name: string) {
  fireEvent.click(screen.getByRole('button',{ name }))
}
function setValue(name: string, value: string) {
  fireEvent.change(screen.getByLabelText(name), { target: { value } })
}

describe('MATLAB / Simulink shared exercise', () => {
  it('matches the independent time constant, onset and Euler first step checks', () => {
    const exact = simulateHeating(initialDraft, 'MATLAB')
    expect(exact.t).toHaveLength(201)
    expect(exact.dT.slice(0,11)).toEqual(Array(11).fill(0))
    expect(exact.dT[50]).toBeCloseTo(40 * (1 - Math.exp(-1)),10)
    const euler = simulateHeating(initialDraft, 'Simulink','ode1')
    expect(euler.dT[11]).toBe(1)
    expect(euler.dT[12]).toBeCloseTo(1.975)
    expect(queryResponse('dT(0)',exact)).toContain('超出')
    expect(queryResponse('size(t)',exact)).toBe('1   201')
    expect(queryResponse('dT(end)',exact)).toBe('39.6539')
    expect(responseCsv(exact).split('\r\n')).toHaveLength(202)
    expect(scriptText(initialDraft)).toContain('tau = 20;')
  })

  it.each([{ tau: '0' }, { K: 'Infinity' }, { stop: '5' }, { t0: '-1' }, { dt: '0.00001' },
    { dt: '0.7' }, { dt: '' }, { P: '1;clear' }, { tau: '0.01' }])('rejects invalid inputs %j', patch => {
    expect(() => simulateHeating({ ...initialDraft, ...patch },'Simulink','ode1')).toThrow()
  })

  it('indexes every control and opens every ribbon tab', () => {
    const index = getGlobalSearchIndex().filter(t => t.category === 'matlab')
    expect(new Set(topics.map(t => t.id)).size).toBe(topics.length)
    for (const topic of topics) expect(index.some(t => t.to.endsWith('?topic=' + topic.id))).toBe(true)
    const { container } = mount('transfer')
    expect(screen.getByText(/Denominator/)).toHaveTextContent('[20 1]')
    for (const app of ['Simulink','MATLAB']) {
      click(app)
      const controls = topics.filter(t => t.app === app)
      const common = app === 'Simulink' ? ['Simulation','Debug','Modeling','Format','Apps'] : ['Home','Plots','Apps','Editor','Publish','View']
      expect(screen.getAllByRole('tab').map(t => t.textContent)).toEqual(common)
      for (const tab of common) {
        fireEvent.click(screen.getByRole('tab',{ name: tab }))
        for (const control of controls.filter(t => t.tab === tab)) {
          if (control.id==='new') click('New')
          if (control.id==='diagnose') click('Diagnostics')
          expect(within(container).getByTitle(control.zh)).toBeInTheDocument()
        }
      }
    }
  })

  it('pauses at the section boundary, queries output and shares edited inputs', () => {
    mount()
    setValue('P','100')
    click('Breakpoints')
    click('Run')
    expect(screen.getByRole('status')).toHaveTextContent('暂停')
    click('Continue')
    expect(screen.getByRole('img')).toBeInTheDocument()
    setValue('MATLAB 命令','max(dT)')
    click('执行')
    expect(screen.getByText(/max\(dT\)/)).toHaveTextContent('79.3079')
    click('Simulink')
    expect(screen.getByLabelText('Final value')).toHaveValue('100')
    click('Stop Time')
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'ode1' } })
    click('Run')
    fireEvent.click(screen.getByTitle('仿真数据检查器'))
    expect(screen.getByText(/上次 · MATLAB/)).toBeInTheDocument()
    expect(screen.getByText(/本次 · Simulink/)).toBeInTheDocument()
  })

  it('locates a statement and checks vector values across pages and statistics', () => {
    mount()
    click('Find')
    setValue('定位代码','tau')
    click('第 11 行')
    expect(screen.getByText(/指数项从/)).toBeInTheDocument()
    click('Run')
    click('Variables')
    click('末页')
    expect(screen.getByRole('table')).toHaveTextContent('2011009539.6539')
    click('Statistics')
    expect(screen.getByRole('table')).toHaveTextContent('max1009539.6539')
  })

  it('changes the solver pane and inspects block attributes without losing selection', () => {
    mount('gain')
    click('Signal Attributes')
    expect(screen.getByText(/输入功率 .*稳态温升/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: 'Modeling' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    click('Model Settings')
    click('Data Import/Export')
    expect(screen.getByRole('button',{name:/导出上次仿真/})).toBeInTheDocument()
    click('Diagnostics')
    click('检查端口与参数')
    expect(screen.getByRole('status')).toHaveTextContent('模型检查通过')
    expect(screen.getByText('Property Inspector · Gain')).toBeInTheDocument()
  })

  it('requires valid wiring and solves after rebuilding the model', () => {
    mount('library')
    click('New')
    click('Blank Model')
    click('Run')
    expect(screen.getByRole('status')).toHaveTextContent('添加 Step')
    for (const name of ['Step','Gain','Transfer Fcn','Scope']) click('添加 ' + name)
    click('Run')
    expect(screen.getByRole('status')).toHaveTextContent('尚未连接')
    for (const name of ['Step','Gain','Transfer Fcn']) click(name + ' 输出连线')
    click('Run')
    expect(screen.getByRole('img')).toBeInTheDocument()
  })

  it('runs the second section with the stored variables and flags stale figures', () => {
    mount()
    click('Run Section')
    setValue('P','20')
    click('%% 计算与绘图')
    click('Run Section')
    expect(screen.getByText(/图中仍为上次/)).toBeInTheDocument()
    expect(screen.getByText(/稳态 40 K/)).toBeInTheDocument()
    click('Run')
    expect(screen.getByText(/稳态 16 K/)).toBeInTheDocument()
  })
})
