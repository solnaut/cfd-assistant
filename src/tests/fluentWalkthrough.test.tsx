import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import FluentSolverMock from '../fluentMock/FluentSolverMock'

function visit(path = '/fluent-guide') {
  window.sessionStorage.clear()
  render(<MemoryRouter initialEntries={[path]}><FluentSolverMock /></MemoryRouter>)
}

function openGuide() {
  visit()
  fireEvent.click(screen.getByRole('button', { name: '10-Step Guide' }))
  return within(screen.getByRole('region', { name: '弯管传热演练' }))
}

function command(value: string) {
  const input = screen.getByRole('textbox', { name: 'TUI 命令输入' })
  fireEvent.change(input, { target: { value } })
  fireEvent.submit(input.closest('form')!)
}

describe('Fluent teaching walkthrough', () => {
  it('lets a learner browse without checking off untouched steps or running a check on locate', () => {
    const guide = openGuide()
    const browse = guide.getByRole('combobox', { name: '浏览演练步骤' })
    expect(guide.getByText('已确认 0 / 10')).toBeInTheDocument()
    expect(guide.getByRole('button', { name: '确认并下一步' })).toBeDisabled()
    fireEvent.click(guide.getByRole('button', { name: '定位该控件' }))
    expect(guide.getByRole('button', { name: '确认并下一步' })).toBeDisabled()
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    fireEvent.change(browse, { target: { value: '9' } })
    expect(guide.getByText('已确认 0 / 10')).toBeInTheDocument()
    expect(guide.queryByText('已完成演练')).not.toBeInTheDocument()
    expect(guide.getByRole('button', { name: '完成演练' })).toBeDisabled()
    command('/solve/iterate 5')
    expect(guide.getByRole('button', { name: '完成演练' })).toBeDisabled()
    expect(guide.getByText(/先回到初始化/)).toBeInTheDocument()
  })

  it('distinguishes manual checks, Energy, initialization, calculation and a fresh result display', () => {
    const guide = openGuide()
    const next = () => fireEvent.click(guide.getByRole('button', { name: '确认并下一步' }))
    const manual = () => fireEvent.click(guide.getByRole('button', { name: '已核对，下一步' }))
    command('/mesh/check')
    next()
    next()
    expect(guide.getByRole('button', { name: '确认并下一步' })).toBeDisabled()
    fireEvent.click(guide.getByRole('button', { name: '定位该控件' }))
    const energy = screen.getByRole('dialog')
    fireEvent.click(within(energy).getByRole('checkbox', { name: 'Enable Energy' }))
    fireEvent.keyDown(energy, { key: 'Escape' })
    next()
    expect(guide.getByText('手动核对')).toBeInTheDocument()
    manual()
    manual()
    next()
    manual()
    manual()
    expect(guide.getByRole('button', { name: '确认并下一步' })).toBeDisabled()
    command('/solve/initialize/hyb-initialization')
    next()
    const finish = () => guide.getByRole('button', { name: '完成演练' })
    expect(finish()).toBeDisabled()
    command('/display/contour')
    command('/solve/iterate 5')
    expect(finish()).toBeDisabled()
    command('/display/contour')
    expect(finish()).toBeEnabled()
    fireEvent.click(finish())
    expect(guide.getByText('已完成演练')).toBeInTheDocument()
    expect(guide.getByText(/非真实 CFD/)).toBeInTheDocument()
    command('/solve/initialize/initialize-flow')
    expect(guide.queryByText('已完成演练')).not.toBeInTheDocument()
    expect(finish()).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Reset Case' }))
    expect(guide.getByText('已确认 0 / 10')).toBeInTheDocument()
  }, 15000)

  it('does not credit a skipped step or reuse a demonstration after changing the Energy setting', () => {
    const guide = openGuide()
    const browse = guide.getByRole('combobox', { name: '浏览演练步骤' })
    fireEvent.change(browse, { target: { value: '9' } })
    command('/define/models/energy yes')
    command('/solve/initialize/hyb-initialization')
    command('/solve/iterate 4')
    command('/display/contour')
    expect(guide.getByText('已满足练习条件')).toBeInTheDocument()
    expect(guide.getByRole('button', { name: '完成演练' })).toBeDisabled()
    command('/define/models/energy no')
    expect(guide.getByText('待操作')).toBeInTheDocument()
    command('/display/contour')
    expect(guide.getByText('待操作')).toBeInTheDocument()
    fireEvent.click(guide.getByRole('button', { name: '补核第 1 步' }))
    expect(browse).toHaveValue('0')
    expect(guide.getByText('已确认 0 / 10')).toBeInTheDocument()
  })

  it('runs Mesh Check only from Run Check, not when opening its dialog', () => {
    visit()
    const ribbon = within(screen.getByRole('navigation', { name: 'Command tabs' }).parentElement!)
    const log = within(screen.getByRole('log'))
    fireEvent.click(ribbon.getByRole('button', { name: 'Check' }))
    const dialog = within(screen.getByRole('dialog'))
    expect(log.queryByText(/Mesh check complete/)).not.toBeInTheDocument()
    fireEvent.click(dialog.getByRole('button', { name: 'Run Check' }))
    expect(log.getAllByText(/Mesh check complete/)).toHaveLength(1)
  })

  it.each(['ribbon', 'task'])('opens Case Check from %s without running it, then logs one summary', (source) => {
    visit(source === 'task' ? '/fluent-guide?locate=run-calculate' : '/fluent-guide')
    const log = within(screen.getByRole('log'))
    const ribbon = within(screen.getByRole('navigation', { name: 'Command tabs' }).parentElement!)
    if (source === 'ribbon') fireEvent.click(ribbon.getByRole('button', { name: 'Solution' }))
    const pane = source === 'ribbon' ? ribbon : within(screen.getByRole('region', { name: 'Task Page' }))
    fireEvent.click(pane.getByRole('button', { name: 'Check Case' }))
    const dialog = within(screen.getByRole('dialog', { name: 'Case Check' }))
    expect(log.queryByText(/Check Case completed|\[Case Check\]/)).not.toBeInTheDocument()
    fireEvent.click(dialog.getByRole('tab', { name: 'Solver' }))
    fireEvent.click(dialog.getByRole('button', { name: 'Run Case Check' }))
    expect(log.getAllByText(/Check Case completed|\[Case Check\]/)).toHaveLength(1)
    expect(log.getByText(/\[Case Check\]/)).toHaveTextContent('Check Case completed')
  })
})
