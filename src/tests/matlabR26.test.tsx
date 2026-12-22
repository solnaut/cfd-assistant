import { fireEvent,render,screen,within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe,it,expect } from 'vitest'
import MatlabGuidePage from '../pages/MatlabGuidePage'
import { commands,layouts,ribbonGroups } from '../knowledge/r26Commands'
import { topicById } from '../knowledge/matlabLesson'
import { thermalPorts } from '../knowledge/thermalPorts'
import { libraryEntries } from '../knowledge/thermalLibrary'

function mount() {
  return render(<MemoryRouter initialEntries={['/matlab-guide?topic=library']}><MatlabGuidePage/></MemoryRouter>)
}
function press(name:string){
  fireEvent.click(screen.getByRole('button',{name}))
}
function pick(name:string){
  fireEvent.click(screen.getByRole('tab',{name}))
}

describe('R2026a desktop controls',()=>{
  it('resolves every ribbon and menu item and provides both purpose and operating advice',()=>{
    for (const name of Object.keys(layouts)) {
      const groups=ribbonGroups(name==='Home'?'MATLAB':'Simulink',name.replace('Simulink ',''))
      for (const t of groups.flatMap(g=>g.items)) {
        expect(t.help.trim().length,t.id).toBeGreaterThan(5)
        expect(t.tip.trim().length,t.id).toBeGreaterThan(5)
      }
    }
    for(const t of Object.values(commands)) {
      for(const key of [t.target,...t.fields].filter(s=>s.startsWith('@')).map(s=>s.slice(1).split(':')[0])){
        expect(commands[key]??topicById[key],key).toBeDefined()
      }
    }
  })
  it('preserves the exact canvas when changing tabs or browsing every library block',()=>{
    const {container}=mount()
    const canvas=container.querySelector('.ml-canvas')!
    expect(canvas).toBeInTheDocument()
    for(const tab of ['Debug','Modeling','Format','Apps','Simulation']){
      pick(tab)
      expect(screen.queryByRole('dialog')).toBeNull()
      expect(container.querySelector('.ml-canvas')).toBe(canvas)
      expect(container.querySelectorAll('[data-tool]')).toHaveLength(ribbonGroups('Simulink',tab).flatMap(g=>g.items).length)
    }
    for(const {page} of libraryEntries){
      expect(thermalPorts[page.name].length).toBeGreaterThan(0)
      fireEvent.change(screen.getByLabelText('搜索模块'),{target:{value:page.name}})
      fireEvent.click(screen.getByTitle(page.name+' · '+page.zh))
      expect(screen.getByRole('dialog',{name:page.name})).toBeInTheDocument()
      const aside=screen.getByRole('complementary')
      expect(aside).toHaveTextContent(page.help)
      expect(aside).toHaveTextContent(page.setup)
      expect(aside).toHaveTextContent(page.tip)
      expect(container.querySelector('.ml-canvas')).toBe(canvas)
      expect(container.querySelector('.mt-panel')).toBeNull()
      fireEvent.click(screen.getByLabelText('关闭模块窗口'))
    }
  })
  it('opens the native-style child views, returns to the model and retains only applied edits',()=>{
    mount()
    pick('Modeling')
    press('Model Explorer')
    const explorer=within(screen.getByRole('dialog'))
    fireEvent.click(explorer.getByRole('button',{name:'Gain'}))
    expect(explorer.getByText('Math Operations')).toBeInTheDocument()
    press('关闭窗口')
    press('Model Settings Menu')
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button',{name:'Model Settings'}))
    expect(screen.getByRole('dialog',{name:'Configuration Parameters'})).toBeInTheDocument()
    press('关闭配置参数')
    const block=screen.getByTitle('Thermal Mass · 热质量与初温')
    fireEvent.click(block)
    fireEvent.change(screen.getByLabelText('Mass'),{target:{value:'8 kg'}})
    press('Apply')
    fireEvent.change(screen.getByLabelText('Mass'),{target:{value:'22 kg'}})
    press('Cancel')
    fireEvent.click(block)
    expect(screen.getByLabelText('Mass')).toHaveValue('8 kg')
    press('OK')
    press('查看信号 P')
    expect(screen.getByRole('tab',{name:'Signal'})).toHaveAttribute('aria-selected','true')
    press('Signal Properties')
    expect(screen.getByRole('dialog')).toHaveTextContent('ΔT')
  })
  it('keeps knowledge search results on the right',()=>{
    const {container}=mount()
    press('查控件')
    fireEvent.change(screen.getByLabelText('查找控件'),{target:{value:'热阻预算'}})
    fireEvent.click(screen.getByRole('button',{name:/Thermal Budget/}))
    expect(screen.getByRole('complementary')).toHaveTextContent('热阻预算')
    expect(container.querySelector('.ml-canvas')).toBeInTheDocument()
    expect(container.querySelector('.mt-panel')).toBeNull()
  })
})
