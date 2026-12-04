import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { Link, MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { consumeMeshingHandoff } from '../fluentMock/state/fluentWorkbenchBridge'
import { initialLesson, spaceclaimJson } from '../spaceclaimMock/spaceclaimState'
import { estimateAnsysMeshing } from '../calculators/ansysMeshingEstimate'
import { ansysMeshingSteps, initialMeshingCase, outline } from '../knowledge/ansysMeshingLesson'
import { ansysMeshingReference, resolveAnsysMeshingTarget, slug } from '../knowledge/ansysMeshingReference'
import { bottomTabs, detailsZh, dialogs, ribbon, type DialogName } from '../knowledge/ansysMeshingReference/catalog'
import { metricNames } from '../models/ansysMeshingLesson'
import AnsysMeshingPage from '../pages/AnsysMeshingPage'
import { caseKey, downloadMeshingFile, optionsKey, parseCase, serializeCase } from '../ansysMeshingMock/meshingPersistence'

vi.mock('../ansysMeshingMock/meshingPersistence', async (importOriginal) => ({
  ...await importOriginal<typeof import('../ansysMeshingMock/meshingPersistence')>(),
  downloadMeshingFile:vi.fn(),
}))

const tab = (group:string,name:string)=>within(screen.getByRole('tablist',{name:group})).getByRole('tab',{name})
const clickTab = (group:string,name:string)=>fireEvent.click(tab(group,name))
const panel = (name:string)=>screen.getByRole('tabpanel',{name})
const button = (name:string)=>screen.getByRole('button',{name})
const outlineRegion = ()=>within(screen.getByRole('region',{name:'Outline'}))
const node = (name:string)=>outlineRegion().getByRole('button',{name})
const modal = (name?:string)=>screen.getByRole('dialog',{name})
const close = ()=>fireEvent.click(within(modal()).getByRole('button',{name:'Close dialog'}))
const qat = (name:string)=>within(document.querySelector('.am-qat') as HTMLElement).getByRole('button',{name})
const visit = (url='/ansys-meshing')=>render(<MemoryRouter initialEntries={[url]}><AnsysMeshingPage/>
  <Link to="/ansys-meshing?topic=troubleshooting%2Finflation">Target inflation</Link><Link to="/ansys-meshing?step=sizing">Target sizing</Link></MemoryRouter>)

function auditTabs(name:string,items:readonly string[],parent:HTMLElement=document.body) {
  const group=within(parent).getByRole('tablist',{name})
  expect(within(group).getAllByRole('tab')).toHaveLength(items.length)
  for(const item of items) {
    const target=within(group).getByRole('tab',{name:item})
    fireEvent.click(target)
    expect(target).toHaveAttribute('aria-selected','true')
    expect(within(parent).getByRole('tabpanel',{name:item})).not.toBeEmptyDOMElement()
  }
}

function glyph(button:HTMLElement,seen:Set<string>) {
  const svg=button.querySelector('svg[data-icon]')
  expect(svg).not.toBeNull()
  const paths=[...svg!.querySelectorAll('path')]
  expect(new Set(paths.map((path)=>path.getAttribute('fill'))).size).toBeGreaterThanOrEqual(2)
  const signature=paths.map((path)=>path.getAttribute('d')).join('|')
  expect(seen.has(signature),button.getAttribute('aria-label')??'icon').toBe(false)
  seen.add(signature)
}

beforeEach(()=>localStorage.clear())
describe('Ansys Meshing teaching workbench',{timeout:15000},()=>{
  it('renders ten ribbon tabs and original filled SVGs for every command and initial outline node',()=>{
    visit()
    const seen=new Set<string>()
    expect(within(screen.getByRole('tablist',{name:'Ribbon tabs'})).getAllByRole('tab')).toHaveLength(10)
    clickTab('Ribbon tabs','File')
    expect(modal('File Backstage')).toBeInTheDocument()
    close()
    for(const [name,[,groups]] of Object.entries(ribbon)) {
      if(name==='File')continue
      clickTab('Ribbon tabs',name)
      const commands=groups.flatMap(([, ,items])=>[...items])
      const buttons=within(panel(name)).getAllByRole('button')
      expect(buttons).toHaveLength(commands.length)
      buttons.forEach((item,index)=>{
        expect(item).toHaveAttribute('data-command',commands[index][2])
        glyph(item,seen)
      })
    }
    for(const {label} of outline) glyph(node(label),seen)
    for(const {kind} of initialMeshingCase().controls) glyph(node(kind),seen)
    expect(within(screen.getByRole('navigation',{name:'Workbench switcher'})).getAllByRole('link')).toHaveLength(10)
  }, 15000)

  it('invokes each ribbon command through its rendered button',()=>{
    vi.useFakeTimers()
    try {
      const {container}=visit()
      for(const [tabName,[,groups]] of Object.entries(ribbon)) {
        if(tabName==='File')continue
        clickTab('Ribbon tabs',tabName)
        for(const [,,commands] of groups) for(const [,,id] of commands) {
          const command=container.querySelector<HTMLButtonElement>('[data-command="'+id+'"]')!
          expect(command).toBeEnabled()
          fireEvent.click(command)
          expect(command).toHaveAttribute('aria-pressed','true')
          if(screen.queryByRole('dialog'))close()
          act(()=>vi.advanceTimersByTime(800))
        }
      }
      expect(downloadMeshingFile).toHaveBeenCalledWith('valve_manifold.quality.csv',expect.stringContaining('metric,from,to,elements,state'),'text/csv;charset=utf-8')
    } finally {vi.useRealTimers()}
  }, 40000)

  it('opens all File and dock tabs and every requested secondary dialog tab',()=>{
    visit()
    clickTab('Ribbon tabs','File')
    auditTabs('File Backstage tabs',Object.keys(dialogs['File Backstage']),modal())
    clickTab('File Backstage tabs','Shortcuts')
    fireEvent.click(button('Open Shortcuts'))
    expect(modal('Shortcuts')).toHaveTextContent('Ctrl / ⌘ + K')
    close()
    auditTabs('Mesh Details tabs',Object.keys(detailsZh),screen.getByRole('region',{name:'Details of "Mesh"'}))
    auditTabs('Bottom pane tabs',Object.keys(bottomTabs),screen.getByRole('region',{name:'Bottom dock'}))
    auditTabs('Explanation tabs',['当前节点','全部功能','常见报错排查'],screen.getByRole('complementary',{name:'Teaching explanation'}))
    const expectations: [string,string,DialogName][]=[
      ['Home','Options','Meshing Options'],['Quality','Mesh Statistics','Mesh Quality Diagnostics'],
      ['Quality','y+ Inflation Planner','Inflation & y+ Planner'],['Home','Worksheet','Mesh Worksheet'],
      ['Home','Update to Fluent','Export & Solver Transfer'],
    ]
    for(const [ribbonName,command,dialogName] of expectations) {
      clickTab('Ribbon tabs',ribbonName)
      fireEvent.click(within(panel(ribbonName)).getByRole('button',{name:command}))
      auditTabs(dialogName+' tabs',Object.keys(dialogs[dialogName]),modal(dialogName))
      close()
    }
    fireEvent.click(button('教学复刻声明'))
    expect(modal('教学复刻声明')).toHaveTextContent('教学')
    close()
    expect(screen.queryByRole('dialog')).toBeNull()
  }, 20000)

  it('keeps the English accessibility names across display language changes',()=>{
    visit()
    const language=screen.getByLabelText('Language')
    for(const [value,expected] of [['en','Mesh'],['both','Mesh · 网格'],['zh','网格']]) {
      fireEvent.change(language,{target:{value}})
      expect(tab('Ribbon tabs','Mesh')).toHaveTextContent(expected)
      expect(tab('Bottom pane tabs','Mesh Metrics')).toBeInTheDocument()
      expect(tab('Mesh Details tabs','Statistics')).toBeInTheDocument()
    }
    const home=tab('Ribbon tabs','Home')
    home.focus()
    fireEvent.keyDown(home,{key:'ArrowRight'})
    expect(tab('Ribbon tabs','Display')).toHaveFocus()
  })

  it('edits mesh settings, generates statistics, and preserves the last generation after an upstream edit',()=>{
    vi.useFakeTimers()
    try {
      const {container}=visit()
      const read=(key:string)=>container.querySelector('.am-center>[aria-label] [data-stat="'+key+'"]')?.textContent
      const before=read('elements')
      const metricsBefore=['nodes','orthogonal','skewness'].map(read)
      fireEvent.click(node('Method'))
      fireEvent.change(screen.getByLabelText('Method',{selector:'select'}),{target:{value:'Sweep'}})
      expect(screen.getByRole('img',{name:'Valve manifold mesh illustration'})).toHaveAttribute('data-method','Sweep')
      fireEvent.click(node('Inflation'))
      fireEvent.change(screen.getByLabelText('Maximum Layers'),{target:{value:'7'}})
      fireEvent.change(screen.getByLabelText('First Layer Height (mm)'),{target:{value:'0.24'}})
      fireEvent.click(node('Mesh'))
      clickTab('Mesh Details tabs','Sizing')
      fireEvent.change(screen.getByLabelText('Element Size (mm)'),{target:{value:'2.8'}})
      fireEvent.click(qat('Generate Mesh'))
      expect(screen.getByLabelText('Mesh generation progress')).toHaveValue(0)
      act(()=>vi.advanceTimersByTime(800))
      expect(container.querySelector('.am-status')).toHaveTextContent('Up to date')
      expect(read('elements')).not.toBe(before)
      for(const [index,key] of ['nodes','orthogonal','skewness'].entries())expect(read(key)).not.toBe(metricsBefore[index])
      expect(screen.getByRole('button',{name:'放大查看：Mesh quality histogram'})).toBeInTheDocument()
      const generated=read('elements')
      fireEvent.change(screen.getByLabelText('Element Size (mm)'),{target:{value:'1.8'}})
      expect(node('Mesh').querySelector('[data-status]')).toHaveAttribute('data-status','Needs update')
      expect(read('elements')).toBe(generated)
      fireEvent.click(qat('Undo'))
      expect(container.querySelector('.am-status')).toHaveTextContent('Up to date')
      fireEvent.click(qat('Redo'))
      expect(container.querySelector('.am-status')).toHaveTextContent('Needs update')
      fireEvent.click(qat('Generate Mesh'))
      fireEvent.click(button('Stop'))
      act(()=>vi.advanceTimersByTime(800))
      expect(screen.getByRole('list',{name:'Generation log'})).toHaveTextContent('Stopped by user')
    } finally {vi.useRealTimers()}
  })

  it('updates cut geometry, quality display, worksheet rows, and named selections',()=>{
    const {container}=visit()
    clickTab('Bottom pane tabs','Section Planes')
    fireEvent.click(screen.getByRole('checkbox',{name:'Enable Section Plane'}))
    fireEvent.change(screen.getByRole('slider',{name:/Section Position/}),{target:{value:'72'}})
    expect(panel('Section Planes')).toHaveTextContent('72%')
    const svg=screen.getByRole('img',{name:'Valve manifold mesh illustration'})
    expect(svg).toHaveAttribute('data-section','X')
    expect(svg.querySelector('[data-zone="interior"]')).not.toBeNull()
    fireEvent.click(screen.getByRole('checkbox',{name:'Flip'}))
    fireEvent.click(screen.getByRole('checkbox',{name:'Show Whole Elements'}))
    fireEvent.click(button('Quality Colors'))
    expect(container.querySelector('.am-colorbar')).toHaveTextContent('Orthogonal Quality')
    clickTab('Bottom pane tabs','Worksheet')
    fireEvent.click(button('Add Row'))
    expect(screen.getByLabelText('Worksheet target 3')).toBeInTheDocument()
    fireEvent.click(button('Move row 3 up'))
    fireEvent.click(button('Remove row 3'))
    expect(screen.queryByLabelText('Worksheet target 3')).toBeNull()
    clickTab('Ribbon tabs','Named Selection')
    fireEvent.click(within(panel('Named Selection')).getByRole('button',{name:'Create Named Selection'}))
    fireEvent.change(screen.getByLabelText('Selection Name'),{target:{value:'valve-test'}})
    fireEvent.click(button('Create'))
    expect(node('valve-test')).toBeInTheDocument()
    fireEvent.click(outlineRegion().getByRole('button',{name:'Collapse All'}))
    expect(outlineRegion().queryByRole('button',{name:'valve-test'})).toBeNull()
    fireEvent.change(screen.getByLabelText('Search Outline'),{target:{value:'valve-test'}})
    expect(node('valve-test')).toBeInTheDocument()
  })

  it('runs the full walkthrough and updates targets after a same-route query change',()=>{
    visit()
    fireEvent.click(screen.getByRole('link',{name:'Target inflation'}))
    expect(screen.getByRole('region',{name:'Details of "Inflation"'})).toBeInTheDocument()
    fireEvent.click(screen.getByRole('link',{name:'Target sizing'}))
    expect(tab('Mesh Details tabs','Sizing')).toHaveAttribute('aria-selected','true')
    const guide=screen.getByRole('region',{name:'8-Step Guide'})
    for(const item of ansysMeshingSteps) {
      const step=within(guide).getByRole('button',{name:item.en})
      fireEvent.click(step)
      expect(step).toHaveAttribute('aria-current','step')
      if(item.id==='quality')close()
    }
    fireEvent.click(button('Complete Walkthrough'))
    expect(within(guide).getByRole('button',{name:ansysMeshingSteps[7].en})).toHaveTextContent('✓')
    fireEvent.click(button('Reset Mesh'))
    expect(screen.queryByRole('region',{name:'8-Step Guide'})).toBeNull()
    expect(tab('Mesh Details tabs','Defaults')).toHaveAttribute('aria-selected','true')
  })

  it('round trips valid browser and imported JSON, validates invalid input, and persists options',()=>{
    visit()
    clickTab('Mesh Details tabs','Sizing')
    fireEvent.change(screen.getByLabelText('Element Size (mm)'),{target:{value:'3.2'}})
    fireEvent.click(qat('Save'))
    expect(parseCase(localStorage.getItem(caseKey)!).settings.elementSize).toBe(3.2)
    fireEvent.click(button('Reset Mesh'))
    fireEvent.click(qat('Open'))
    fireEvent.change(screen.getByLabelText('Teaching JSON'),{target:{value:'{broke'}})
    fireEvent.click(button('Restore JSON'))
    expect(screen.getByRole('alert')).toHaveTextContent('JSON')
    fireEvent.click(button('Restore Browser Save'))
    clickTab('Mesh Details tabs','Sizing')
    expect(screen.getByLabelText('Element Size (mm)')).toHaveValue(3.2)
    fireEvent.click(within(panel('Home')).getByRole('button',{name:'Options'}))
    fireEvent.change(screen.getByLabelText('Viewport Contrast'),{target:{value:'Light'}})
    expect(JSON.parse(localStorage.getItem(optionsKey)!).contrast).toBe('Light')
    close()
    const invalid=initialMeshingCase()
    invalid.settings.elementSize=-2
    expect(()=>parseCase(serializeCase(invalid))).toThrow()
    expect(parseCase(serializeCase(initialMeshingCase()))).toEqual(initialMeshingCase())
  })

  it('imports SpaceClaim geometry and transfers only current, ready teaching mesh data to Fluent', () => {
    vi.useFakeTimers()
    try {
      const stage1=initialLesson()
      stage1.fluidExtracted=true
      stage1.parameters.D_inlet=63
      stage1.namedSelections.push({name:'review_port',face:'inlet_side',custom:true})
      const imported=parseCase(spaceclaimJson(stage1))
      expect(imported.properties.geometry.mainDiameter).toBe(63)
      expect(Object.values(imported.properties).some((item)=>item.label==='review_port')).toBe(true)
      render(<MemoryRouter initialEntries={[{pathname:'/ansys-meshing',state:{spaceclaimTeachingJson:spaceclaimJson(stage1)}}]}><AnsysMeshingPage /></MemoryRouter>)
      expect(node('review_port')).toBeInTheDocument()
      fireEvent.click(within(panel('Home')).getByRole('button',{name:'Update to Fluent'}))
      expect(button('Transfer Teaching Mesh')).toBeDisabled()
      close()
      fireEvent.click(qat('Generate Mesh'))
      act(()=>vi.advanceTimersByTime(800))
      fireEvent.click(within(panel('Home')).getByRole('button',{name:'Update to Fluent'}))
      expect(button('Transfer Teaching Mesh')).toBeEnabled()
      fireEvent.click(button('Transfer Teaching Mesh'))
      const handoff=consumeMeshingHandoff()
      expect(handoff?.source).toBe('ansys-meshing')
      expect(handoff?.cellCount).toBe(estimateAnsysMeshing(imported).elements)
      expect(handoff?.boundarySummary).toContainEqual({name:'inlet_side',type:'velocity-inlet'})
    } finally {vi.useRealTimers()}
  })

  it('resolves all bilingual reference targets and preserves one complete histogram per metric',()=>{
    expect(ansysMeshingReference.length).toBeGreaterThanOrEqual(200)
    const ids=ansysMeshingReference.map(({id})=>id)
    expect(ids.filter((id,index)=>ids.indexOf(id)!==index)).toEqual([])
    for(const entry of ansysMeshingReference) {
      expect(resolveAnsysMeshingTarget(entry.target),entry.id).toBeDefined()
      expect(entry.en).toBeTruthy()
      expect(entry.detail).toBeTruthy()
    }
    for(const metric of metricNames) {
      const estimate=estimateAnsysMeshing(initialMeshingCase(),metric)
      expect(estimate.histogram).toHaveLength(10)
      expect(estimate.histogram.reduce((total,bin)=>total+bin.count,0)).toBe(estimate.elements)
      expect(estimate.metrics[metric].stdDev).toBeGreaterThan(0)
      expect(estimate.layerHeightsMm).toHaveLength(5)
      expect(estimate.estimatedYPlus).toBeGreaterThan(0)
    }
    const model=initialMeshingCase()
    model.settings.inflationEnabled=false
    expect(estimateAnsysMeshing(model).readiness).toBe('Needs Improvement')
    expect(ansysMeshingReference.some(({id})=>id==='dialog-'+slug('Mesh Quality Diagnostics')+'-worst-elements')).toBe(true)
  })

  it('exposes expanded 1:1 Mesh Details categories, vertical Meshing Options, and enriched Named Selection & Sizing dialogs',()=>{
    visit()
    clickTab('Mesh Details tabs','Quality')
    expect(screen.getByLabelText('Smoothing')).toBeInTheDocument()
    expect(screen.getByLabelText('Transition')).toBeInTheDocument()
    clickTab('Mesh Details tabs','Inflation')
    expect(screen.getByLabelText('Use Automatic Inflation')).toBeInTheDocument()
    clickTab('Mesh Details tabs','Assembly Meshing')
    expect(screen.getByLabelText('Assembly Method')).toBeInTheDocument()
    fireEvent.click(within(panel('Home')).getByRole('button',{name:'Options'}))
    expect(within(modal('Meshing Options')).getByRole('tablist',{name:'Meshing Options tabs'})).toHaveAttribute('aria-orientation','vertical')
    expect(within(modal('Meshing Options')).getByLabelText('Interface Density')).toBeInTheDocument()
    close()
    clickTab('Ribbon tabs','Mesh')
    fireEvent.click(within(panel('Mesh')).getByRole('button',{name:'Sizing'}))
    expect(within(modal('Sizing Scope')).getByRole('button',{name:'Face Sizing'})).toBeInTheDocument()
    close()
  })
})
