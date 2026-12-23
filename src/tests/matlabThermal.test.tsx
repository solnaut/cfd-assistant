import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { evaluateLab, labDefaults } from '../calculators/thermalManagement'
import { thermalPanes, thermalTopics } from '../knowledge/thermalManagement'
import { fundamentals } from '../knowledge/thermalBasics'
import { thermalPorts } from '../knowledge/thermalPorts'
import { libraryEntries } from '../knowledge/thermalLibrary'
import { labs } from '../knowledge/thermalLabsMatlab'
import type { LabId } from '../models/thermalManagement'
import MatlabGuidePage from '../pages/MatlabGuidePage'
import { searchGlobalIndex } from '../search/globalSearchIndex'

function run(id: LabId, edit: Record<string,string> = {}) {
  return evaluateLab(id,{ ...labDefaults(id), ...edit })
}
function metrics(id: LabId, edit?: Record<string,string>) {
  return run(id,edit).metrics.map(([,value]) => value)
}

describe('thermal management coverage', () => {
  it('connects each lesson to a worked exercise and searchable teaching path', () => {
    for (const title of ['热设计','辨识与数据','温度场','验证与优化','物理网络','热网络','风冷','液冷','热泵与空调','电池热管理','电驱与电子','温度控制','冷板案例']) {
      const section = thermalTopics.find(t => t.name === title)!
      const children = thermalPanes.filter(p => p.parent === section.id)
      expect(children.length).toBeGreaterThanOrEqual(4)
      for (const child of children) {
        expect(child.setup.length).toBeGreaterThan(20)
        expect(child.tip.length).toBeGreaterThan(15)
        expect(labs[child.lab]).toBeDefined()
      }
    }
    expect(new Set(thermalPanes.map(p => p.lab))).toEqual(new Set(Object.keys(labs)))
    for (const [query,id] of [['冷板热阻','heatLiquid'],['电池热管理','heatBattery'],['PI 控温','heatControl'],['热泵','heatHVAC']]) {
      expect(searchGlobalIndex(query,'matlab').some(h => h.item.to.includes(id))).toBe(true)
    }
  })

  it('keeps case edits across steps but separate from the original MATLAB draft', () => {
    render(<MemoryRouter><MatlabGuidePage/></MemoryRouter>)
    const change = (name: string,value: string) => fireEvent.change(screen.getByLabelText(name),{ target:{ value } })
    fireEvent.click(screen.getByRole('button',{name:/heating\.m$/}))
    change('P','29')
    fireEvent.click(screen.getByRole('button',{ name:'冷板算例' }))
    const exercise = screen.getByRole('region',{ name:'热管理教学' })
    expect(exercise.querySelector('dl')).toHaveTextContent('整包欧姆热480 W')
    change('质量流量','0.2')
    fireEvent.click(within(exercise).getByRole('button',{ name:'第四步 · 泵耗' }))
    expect(screen.getByLabelText('质量流量')).toHaveValue('0.2')
    change('回路压降','200')
    expect(exercise.querySelector('dl')).toHaveTextContent('泵输入功率80 W')
    change('泵总效率','0')
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(exercise.querySelector('dl')).toBeNull()
    fireEvent.click(screen.getByRole('button',{ name:'恢复示例' }))
    expect(exercise.querySelector('dl')).toHaveTextContent('泵输入功率10 W')
    fireEvent.click(screen.getByRole('button',{ name:'MATLAB' }))
    expect(screen.getByLabelText('P')).toHaveValue('29')
  })

  it('checks heat transfer and unit conversions', () => {
    expect(metrics('rc')[1]).toBeCloseTo(65-40/Math.E,10)
    expect(metrics('rc',{ q:'0',start:'65' })[1]).toBeCloseTo(25+40/Math.E,10)
    expect(metrics('wall')).toEqual([0.5,2,20,47.5])
    expect(metrics('radiation',{ ts:'25' })).toEqual([0,0])
    expect(metrics('radiation',{ ts:'26.85',sur:'-273.15',eps:'1' })[0]).toBeCloseTo(459.30033,4)
    expect(metrics('air')[0]).toBeCloseTo(0.02)
    expect(metrics('pump')).toEqual([10,20])
    expect(metrics('liquid')).toEqual([6,0.25,25.25])
    expect(metrics('exchanger')).toEqual([4800,53,49])
    expect(metrics('cycle')).toEqual([4000,3,4,2.5])
  })

  it('checks the electrical heat, energy and identification examples', () => {
    expect(metrics('cell')[2]).toBeCloseTo(307.2,10)
    expect(metrics('plate')).toEqual([480,26.2,40,10])
    expect(metrics('plate',{current:'50'})[0]).toBe(120)
    expect(metrics('junction')).toEqual([55,75,5])
    expect(metrics('balance')).toEqual([1200,1200,0])
    expect(metrics('fit')).toEqual([0.8,20,25])
    expect(metrics('spread')[2]).toBe(5)
  })

  it('distinguishes insufficient cooling, an unreachable heating demand and a controllable setpoint', () => {
    expect(run('pi',{max:'20'}).message).toContain('不足')
    expect(run('pi',{target:'70'}).message).toContain('加热')
    // At 139 s cooling starts. Independent sampled state transition gives the finite-time values.
    expect(metrics('pi')[2]).toBeCloseTo(45.078210208135,9)
    expect(metrics('pi')[1]).toBeCloseTo(47.575102761152,9)
    const extended = metrics('pi',{ horizon:'1000' })
    expect(extended[2]).toBeCloseTo(45,1)
    expect(extended[4]).toBeCloseTo(0.000856505877,9)
    expect(() => run('pi',{horizon:'600.5'})).toThrow('整数')
    const off = run('pi',{max:'0'})
    expect(off.temperatures).toHaveLength(601)
    expect(off.metrics[2][1]).toBeCloseTo(65-40*Math.exp(-3),10)
  })

  it('rejects singular and invalid conditions before rendering results', () => {
    expect(() => run('cell',{ ns:'1.5' })).toThrow('整数')
    expect(() => run('pump',{ eta:'1.1' })).toThrow()
    expect(() => run('liquid',{ m:'0' })).toThrow()
    expect(() => run('exchanger',{ hot:'0' })).toThrow()
    expect(() => run('fit',{ cross:'5' })).toThrow()
    expect(() => run('rc',{ start:'-274' })).toThrow()
    for (const id of Object.keys(labs) as LabId[]) {
      for (const [k] of labs[id].fields) expect(() => run(id,{ [k]:'' })).toThrow()
    }
  })
})

describe('desktop language and lesson boundaries', () => {
  it('links each concept to its own exercise and distinguishes source and sensor polarity', () => {
    for (const [id,item] of Object.entries(fundamentals)) {
      expect(thermalPanes.find(p => p.name === item.topic)?.lab).toBe(id)
    }
    expect(Object.keys(fundamentals).sort()).toEqual(Object.keys(labs).sort())
    expect(new Set(libraryEntries.map(e => e.page.id)).size).toBe(26)
    for (const p of thermalPanes.filter(p => p.parent === 'heatNetwork')) {
      expect(thermalPorts[p.name].length).toBeGreaterThan(0)
      expect(libraryEntries.find(e => e.page === p)?.path).toContain('Foundation Library / Thermal /')
    }
    const page = (name:string) => thermalPanes.find(p => p.name === name)!
    expect(page('Controlled Temperature Source').help).toContain('TB − TA')
    expect(page('Controlled Temperature Source').setup).toContain('A 接 Thermal Reference')
    expect(page('Temperature Sensor').help).toContain('TA − TB')
  })

  it('keeps the desktop and teaching navigation separate and retains the draft in Chinese', () => {
    render(<MemoryRouter><MatlabGuidePage/></MemoryRouter>)
    const press = (name: string) => fireEvent.click(screen.getByRole('button',{ name }))
    try {
      expect(screen.queryByRole('tab',{name:/热管理/})).toBeNull()
      expect(screen.getAllByRole('tab').map(t => t.textContent)).toEqual(['Home','Plots','Apps'])
      for (const tab of ['Plots','Apps','Home']) {
        fireEvent.click(screen.getByRole('tab',{name:tab}))
        expect(screen.getAllByRole('tab').map(t => t.textContent)).toEqual(['Home','Plots','Apps'])
      }
      expect(screen.queryByLabelText('P')).toBeNull()
      fireEvent.click(screen.getByRole('button',{name:/heating\.m$/}))
      fireEvent.change(screen.getByLabelText('P'),{ target:{value:'75'} })
      press('中文界面')
      expect(screen.getByRole('tab',{name:'编辑器'})).toHaveAttribute('aria-selected','true')
      press('运行')
      expect(screen.getByText(/稳态 60 K/)).toBeInTheDocument()
      press('Simulink')
      expect(screen.getAllByRole('tab').map(t => t.textContent)).toEqual(['仿真','调试','建模','格式','APP'])
      expect(screen.getByLabelText('终值')).toHaveValue('75')
      fireEvent.change(screen.getByLabelText('搜索模块'),{target:{value:'Thermal Mass'}})
      fireEvent.click(screen.getByTitle('Thermal Mass · 热质量与初温'))
      expect(within(screen.getByRole('complementary')).getByText(/Foundation Library → Thermal → Thermal Elements/)).toHaveTextContent('Thermal Elements')
      const ribbon=screen.getByRole('tablist',{name:'Toolstrip'})
      expect(within(ribbon).getAllByRole('tab').map(t=>t.textContent)).toEqual(['仿真','调试','建模','格式','APP'])
      const dialog=screen.getByRole('dialog',{name:'Thermal Mass'})
      expect(within(dialog).getAllByRole('tab').map(t=>t.textContent)).toEqual(['设置','描述'])
      expect(screen.queryByRole('region',{name:'热管理教学'})).toBeNull()
      expect(screen.getByRole('dialog',{name:'Thermal Mass'})).toBeInTheDocument()
      expect(screen.getByLabelText('终值')).toHaveValue('75')
      press('专业知识')
      expect(screen.getByLabelText('选择知识点')).toHaveValue('rc')
      press('下一讲 ›')
      expect(screen.getByLabelText('选择知识点')).toHaveValue('wall')
      press('English')
      press('MATLAB')
      expect(screen.getByLabelText('P')).toHaveValue('75')
      press('收起讲解')
      expect(screen.queryByRole('complementary')).toBeNull()
      press('显示讲解')
      expect(screen.getByRole('complementary')).toBeInTheDocument()
    } finally { localStorage.removeItem('cfd.matlab.chinese') }
  })
})
