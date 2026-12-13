import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'
import { saveMeshingHandoff } from '../fluentMock/state/fluentWorkbenchBridge'

beforeEach(() => {
  sessionStorage.clear()
  localStorage.clear()
})

function visit(path: string) {
  render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
}

const task = () => within(screen.getByRole('region', { name: 'Task Page' }))
const outline = () => within(screen.getByRole('complementary', { name: 'Outline' }))
const dialog = (name: string) => within(screen.getByRole('dialog', { name }))
const close = (name: string) => fireEvent.click(dialog(name).getByRole('button', { name: 'Close ' + name }))

function transferManifold() {
  vi.useFakeTimers()
  try {
    visit('/ansys-meshing')
    fireEvent.click(within(document.querySelector('.am-qat') as HTMLElement).getByRole('button', { name: 'Generate Mesh' }))
    act(() => vi.advanceTimersByTime(800))
    fireEvent.click(within(screen.getByRole('tabpanel', { name: 'Home' })).getByRole('button', { name: 'Update to Fluent' }))
    fireEvent.click(screen.getByRole('button', { name: 'Transfer Teaching Mesh' }))
  } finally {
    vi.useRealTimers()
  }
}

describe('Meshing to Fluent Solution zone handoff', { timeout: 25000 }, () => {
  it('preserves the assigned type, not the type suggested by a Fluent Meshing zone name', () => {
    visit('/fluent-meshing')
    const workflow = within(screen.getByRole('complementary', { name: 'Workflow' }))
    const run = (name: string) => fireEvent.click(task().getByRole('button', { name }))
    run('Import Geometry')
    fireEvent.click(workflow.getByRole('button', { name: /Generate the Surface Mesh/ }))
    run('Generate the Surface Mesh')
    run('Describe Geometry')
    run('Apply Share Topology')
    fireEvent.change(task().getByLabelText('velocity-inlet'), { target: { value: 'pressure-inlet' } })
    run('Update Boundaries')
    run('Update Regions')
    fireEvent.click(workflow.getByRole('button', { name: /Add Boundary Layers/ }))
    run('Add Boundary Layers')
    fireEvent.click(workflow.getByRole('button', { name: /Generate the Volume Mesh/ }))
    run('Generate the Volume Mesh')
    fireEvent.click(screen.getAllByRole('button', { name: /Switch to Solution/ })[0])

    const row = outline().getByRole('button', { name: 'velocity-inlet pressure-inlet' })
    fireEvent.doubleClick(row)
    expect(dialog('Pressure Inlet').getByText(/velocity-inlet/)).toHaveTextContent('pressure-inlet')
    close('Pressure Inlet')
    fireEvent.click(outline().getByRole('button', { name: 'Boundary Conditions' }))
    expect(task().getByRole('group', { name: /Fluent Meshing.*交接边界/ })).toHaveTextContent('wall-heated')
    fireEvent.click(outline().getByRole('button', { name: 'Cell Zone Conditions' }))
    expect(task().getByRole('group', { name: /Fluent Meshing.*交接体区/ })).toHaveTextContent('fluid-domain')
  })

  it('separates Ansys cell and face zones, supports filtering and F2, and honors Mesh Info filters', () => {
    transferManifold()
    fireEvent.click(outline().getByRole('button', { name: 'Boundary Conditions' }))
    const boundary = within(task().getByRole('group', { name: /Ansys Meshing.*交接边界/ }))
    expect(boundary.getByText('inlet_main')).toBeInTheDocument()
    expect(boundary.queryByText('fluid_zone')).not.toBeInTheDocument()
    expect(task().getByText(/独立课程示例/)).toBeInTheDocument()
    const filter = task().getByRole('searchbox', { name: 'Filter Zones…' })
    fireEvent.change(filter, { target: { value: 'SIDE' } })
    expect(boundary.queryByText('inlet_main')).not.toBeInTheDocument()
    expect(boundary.getByText('inlet_side')).toBeInTheDocument()
    fireEvent.change(filter, { target: { value: '' } })
    fireEvent.change(outline().getByRole('searchbox'), { target: { value: 'fluid_zone' } })
    const cell = outline().getByRole('button', { name: 'fluid_zone fluid' })
    fireEvent.keyDown(cell, { key: 'F2' })
    expect(dialog('Fluid Zone').getByText(/fluid_zone/)).toBeInTheDocument()
    close('Fluid Zone')
    expect(task().getByRole('group', { name: /Ansys Meshing.*交接体区/ })).toHaveTextContent('solid_housing')
    const ribbon = within(screen.getByRole('navigation', { name: 'Command tabs' }).parentElement!)
    fireEvent.click(ribbon.getByRole('button', { name: 'Domain' }))
    fireEvent.click(ribbon.getByRole('button', { name: 'Info' }))
    const info = dialog('Mesh Info')
    fireEvent.click(info.getByRole('tab', { name: 'Zones' }))
    for (const role of ['Cell Zones', 'Boundary Zones']) {
      fireEvent.change(info.getByRole('combobox', { name: 'Zone Filter' }), { target: { value: role } })
      fireEvent.click(info.getByRole('button', { name: 'List Zones' }))
      const line = within(screen.getByRole('log')).getByText((text) => text.startsWith('[Mesh Info: ' + role + ']'))
      expect(line).toHaveTextContent(role === 'Cell Zones' ? 'fluid_zone' : 'inlet_side')
      expect(line).not.toHaveTextContent(role === 'Cell Zones' ? 'inlet_side' : 'solid_housing')
    }
  })

  it('keeps two inlets independent across Apply, OK, Close and the standalone teaching template', () => {
    transferManifold()
    fireEvent.click(outline().getByRole('button', { name: 'Boundary Conditions' }))
    const open = (name: string) => {
      const group = within(task().getByRole('group', { name: /Ansys Meshing.*交接边界/ }))
      fireEvent.click(group.getByText(name))
      return dialog('Velocity Inlet')
    }
    const field = () => dialog('Velocity Inlet').getByRole('textbox', { name: 'Velocity Magnitude' })
    const change = (value: string) => fireEvent.change(field(), { target: { value } })
    const first = open('inlet_main')
    const example = (field() as HTMLInputElement).value
    change('6.25 m/s')
    fireEvent.click(first.getByRole('button', { name: 'Apply' }))
    change('99 m/s')
    close('Velocity Inlet')
    const second = open('inlet_side')
    expect(field()).toHaveValue(example)
    change('8.75 m/s')
    fireEvent.click(second.getByRole('button', { name: 'OK' }))
    open('inlet_main')
    expect(field()).toHaveValue('6.25 m/s')
    close('Velocity Inlet')
    open('inlet_side')
    expect(field()).toHaveValue('8.75 m/s')
    close('Velocity Inlet')
    fireEvent.click(task().getByRole('button', { name: 'Velocity Inlet' }))
    expect(field()).toHaveValue(example)
    close('Velocity Inlet')
    fireEvent.click(screen.getByRole('button', { name: 'Reset Case' }))
    expect(outline().queryByText('inlet_main')).not.toBeInTheDocument()
    expect(task().queryByText(/交接边界/)).not.toBeInTheDocument()
  })

  it('reports applied cell materials by transferred name, not the separate elbow example', () => {
    transferManifold()
    fireEvent.click(outline().getByRole('button', { name: 'Cell Zone Conditions' }))
    fireEvent.click(task().getByText('fluid_zone'))
    const fluid = dialog('Fluid Zone')
    fireEvent.change(fluid.getByRole('combobox', { name: 'Material Name' }), { target: { value: 'water-liquid' } })
    fireEvent.click(fluid.getByRole('button', { name: 'OK' }))

    const input = screen.getByRole('textbox', { name: 'TUI 命令输入' })
    fireEvent.change(input, { target: { value: '/solve/check-case' } })
    fireEvent.submit(input.closest('form')!)
    const log = within(screen.getByRole('log'))
    const line = log.getByText(/^Materials:/)
    expect(line).toHaveTextContent('fluid_zone → water-liquid')
    expect(line).toHaveTextContent('solid_housing → 未应用')
    expect(line).not.toHaveTextContent('fluid-domain')
    expect(log.getByText(/^Zones:/)).toHaveTextContent('solid_housing (solid)')
  })

  it('shows an unsupported type without mapping it to a similarly named inlet or inventing cell zones', () => {
    saveMeshingHandoff({
      fromMeshing: true, meshType: 'polyhedra', cellCount: 3000, surfaceFaceCount: 350,
      minOrthogonalQuality: 0.3, maxSkewness: 0.6, dimension: '3d', doublePrecision: true, processes: 2,
      boundaryLayers: 0, boundarySummary: [{ name: 'inlet_odd', type: 'custom-port' }],
    })
    visit('/fluent-guide')
    fireEvent.click(outline().getByRole('button', { name: 'Boundary Conditions' }))
    const row = task().getByRole('button', { name: /inlet_odd.*custom-port/ })
    expect(row).toBeDisabled()
    expect(task().getByText(/仅查看/)).toBeInTheDocument()
    fireEvent.click(outline().getByRole('button', { name: 'Cell Zone Conditions' }))
    expect(task().getByText(/未提供体区/)).toBeInTheDocument()
  })
})
