import {render,fireEvent,screen,within} from '@testing-library/react'
import {MemoryRouter} from 'react-router-dom'
import {describe,expect,it} from 'vitest'
import MatlabGuidePage from '../pages/MatlabGuidePage'
import {initialDraft,topicById} from '../knowledge/matlabLesson'
import {applicationFields,groupsByMenu,explorerMenus} from '../knowledge/studioMenus'
import {commands} from '../knowledge/r26Commands'
import {simulateHeating} from '../calculators/matlabResponse'
import {initialStudio,firstMatch,loggedSamples,pauseAt,sample} from '../calculators/studio'

function start(){
  return render(<MemoryRouter initialEntries={['/matlab-guide?topic=library']}><MatlabGuidePage/></MemoryRouter>)
}
const tab=(name:string)=>fireEvent.click(screen.getByRole('tab',{name}))
const dialog=()=>within(screen.getByRole('dialog'))
function press(name:string,inside=false){
  fireEvent.click((inside?dialog():screen).getByRole('button',{name}))
}
describe('Simulink child controls',()=>{
  it('maps all gallery, explorer and app items to concrete actions',()=>{
    for(const [key,groups] of Object.entries(groupsByMenu)){
      const linked=groups.flatMap(g=>g[2].split(' ').map(v=>'@'+v))
      expect(linked.sort()).toEqual([...commands[key].fields].sort())
    }
    for(const key of explorerMenus.flatMap(m=>m[2]))expect(commands[key]??topicById[key]).toBeDefined()
    for(const a of Object.values(commands).filter(a=>a.target==='app'))expect(applicationFields[a.id]).toHaveLength(a.fields.length)
  })
  it('separates a power step, target rise and actual rise and limits only logged samples',()=>{
    const run=simulateHeating(initialDraft,'Simulink')
    const state=initialStudio()
    expect([0,1,2].map(i=>sample(run,i,9))).toEqual([0,0,0])
    expect([0,1,2].map(i=>sample(run,i,10))).toEqual([50,40,0])
    state.breaks=[{signal:2,op:'>=',value:20,enabled:true},{signal:0,op:'==',value:50,enabled:false}]
    expect(firstMatch(run,state.breaks[0])).toBe(38)
    expect(pauseAt(run,state)).toBe(38)
    state.pause='6.1'
    expect(pauseAt(run,state)).toBe(13)
    state.breaks[1].enabled=true
    expect(pauseAt(run,state)).toBe(10)
    state.signals[0].limit=2
    state.signals[0].decimation=3
    expect(loggedSamples(run,state,0)).toEqual([[97.5,50],[99,50]])
    expect(run.t).toHaveLength(201)
  })
  it('applies logging to one signal, follows sources and hits a saved conditional breakpoint',()=>{
    const {container}=start()
    press('查看信号 K·P')
    press('Signal Properties')
    press('Logging and Accessibility',true)
    fireEvent.click(dialog().getByLabelText('Log signal data'))
    press('OK',true)
    expect(container.querySelectorAll('.ml-wire')[1]).toHaveTextContent('◉')
    expect(container.querySelectorAll('.ml-wire')[0]).not.toHaveTextContent('◉')
    press('Trace to Source')
    expect(container.querySelectorAll('[data-traced=true]')).toHaveLength(2)
    press('Add Breakpoint')
    press('OK',true)
    tab('Simulation')
    press('Run')
    expect(screen.getByText(/命中暂停条件/)).toHaveTextContent('5 s')
    expect(screen.getByRole('dialog')).toHaveTextContent('40 K')
    tab('Debug')
    press('Breakpoints')
    expect(screen.getByRole('dialog')).toHaveTextContent('K·P')
    press('Clear All',true)
    expect(screen.getByRole('dialog')).toHaveTextContent('No breakpoints')
  })
  it('keeps menu descendants within the workbench and edits a step through Prepare',()=>{
    const {container}=start()
    const canvas=container.querySelector('.ml-canvas')
    press('Prepare')
    press('Signal Editor',true)
    press('Signal',true)
    fireEvent.change(dialog().getByLabelText('P'),{target:{value:'75'}})
    press('Apply',true)
    expect(screen.getByLabelText('Final value')).toHaveValue('75')
    tab('Debug')
    press('Performance')
    press('Solver Profiler',true)
    press('Zero Crossings',true)
    expect(screen.getByRole('complementary')).toHaveTextContent('过零事件')
    tab('Modeling')
    press('Model Explorer')
    press('Edit',true)
    press('Model Properties',true)
    press('Callbacks',true)
    expect(dialog().getByLabelText('回调内容')).toBeInTheDocument()
    tab('Apps')
    press('All Apps')
    press('Parameter Estimator',true)
    press('定位 待估参数',true)
    expect(dialog().getByRole('combobox')).toHaveValue('K')
    expect(container.querySelector('.ml-canvas')).toBe(canvas)
    expect(container.querySelector('.mt-panel')).toBeNull()
  })
  it('copies the selected block format and blocks calculation until a comment is undone',()=>{
    const {container}=start()
    tab('Format')
    press('Bold')
    const labels=container.querySelectorAll('.ml-node>span')
    expect(labels[0]).toHaveStyle({fontWeight:'bold'})
    expect(labels[1]).not.toHaveStyle({fontWeight:'bold'})
    press('Format Painter')
    press('选择 Gain')
    expect(labels[1]).toHaveStyle({fontWeight:'bold'})
    tab('Debug')
    press('Comment')
    press('Comment Through',true)
    press('Run')
    expect(screen.getByRole('status')).toHaveTextContent('取消注释')
    tab('Debug')
    press('Comment')
    press('Uncomment',true)
    press('Run')
    expect(screen.getByRole('img')).toBeInTheDocument()
  })
  it('edits a block through double click, restores applied values and opens the correct wire menu',()=>{
    const {container}=start()
    const gain=screen.getByRole('button',{name:'选择 Gain'})
    fireEvent.doubleClick(gain)
    const field=dialog().getByRole('textbox')
    fireEvent.change(field,{target:{value:'0.65'}})
    press('Apply',true)
    fireEvent.change(field,{target:{value:'0.9'}})
    press('Cancel',true)
    expect(screen.getByLabelText('Gain')).toHaveValue('0.65')
    fireEvent.contextMenu(container.querySelectorAll('.ml-wire')[0])
    press('Signal Properties',true)
    expect(dialog().getByLabelText('Signal name')).toHaveValue('P')
    press('Cancel',true)
    fireEvent.contextMenu(gain)
    press('Block Parameters',true)
    press('Parameter Attributes',true)
    expect(dialog().getByLabelText('Parameter minimum')).toHaveValue('[]')
    press('Cancel',true)
    fireEvent.contextMenu(container.querySelector('.ml-canvas')!)
    press('Model Settings Menu',true)
    press('Model Settings',true)
    expect(screen.getByRole('dialog')).toHaveAccessibleName('Configuration Parameters')
  })
})
