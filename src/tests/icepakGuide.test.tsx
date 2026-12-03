import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import App from '../App'
import { searchGlobalIndex } from '../search/globalSearchIndex'
import { getIcepakTopic, icepakLessonTopics, icepakReferenceEntries, icepakReferenceLink, icepakTopicSource } from '../knowledge/icepakReference'
import { icepakMenus } from '../knowledge/icepakReference/menus'
import { icepakSteps } from '../knowledge/icepakLesson'
import { menus, sideTools, topTools } from '../icepakMock/icepakMenuData'
import { getPanel, panels } from '../icepakMock/icepakDialogs'

function renderApp(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
}

function button(name: string | RegExp, owner: Pick<typeof screen,'getByRole'> = screen) {
  fireEvent.click(owner.getByRole('button', { name }))
}

function tools(name: string) {
  return within(screen.getByRole('toolbar', { name }))
}

function change(element: HTMLElement, value: string) {
  fireEvent.change(element, { target: { value } })
}

function dialog(name: string) {
  return within(screen.getByRole('dialog', { name }))
}

function coloredIcon(element: HTMLElement) {
  const icon = element.querySelector('svg')
  expect(icon).toHaveAttribute('aria-hidden','true')
  const shapes = [...icon!.querySelectorAll('path, rect, circle, ellipse, text')]
  const colors = new Set(shapes.flatMap((shape) => [shape.getAttribute('fill'),shape.getAttribute('stroke')])
    .filter((color) => color && color !== 'none'))
  expect(shapes.length, element.getAttribute('aria-label') ?? element.textContent).toBeGreaterThan(1)
  expect(colors.size, element.getAttribute('aria-label') ?? element.textContent).toBeGreaterThan(1)
  return icon!.innerHTML
}

describe('Icepak teaching workbench', () => {
  it.each(panels)('opens and audits all tabs in $path', ({ path, label, tabs }) => {
    renderApp(icepakReferenceLink(path))
    const modal = screen.getByRole('dialog', { name: label })
    const view = within(modal)
    const tabList = within(view.getByRole('tablist', { name: label + ' tabs' }))
    expect(tabList.getAllByRole('tab').map((item) => item.textContent)).toEqual(tabs.map((tab) => tab.label))
    const selectTab = (list: ReturnType<typeof within>, name: string) => {
      const tab = list.getByRole('tab', { name })
      fireEvent.click(tab)
      expect(tab).toHaveAttribute('aria-selected', 'true')
      const panel = document.getElementById(tab.getAttribute('aria-controls')!)
      expect(panel, name).toHaveAttribute('role', 'tabpanel')
      expect(panel).toHaveAttribute('aria-labelledby', tab.id)
      return panel!
    }
    const expectControls = (panel: HTMLElement) => {
      expect(panel.querySelector('input, select, textarea, button'), panel.getAttribute('aria-labelledby') ?? label).toBeVisible()
    }
    for (const tab of tabs) {
      const panel = selectTab(tabList, tab.label)
      expectControls(panel)
      if (tab.subTabs) {
        const subTabs = within(within(panel).getByRole('tablist', { name: tab.label + ' sub-tabs' }))
        expect(subTabs.getAllByRole('tab').map((item) => item.textContent)).toEqual(tab.subTabs.map((item) => item.label))
        for (const subTab of tab.subTabs) expectControls(selectTab(subTabs, subTab.label))
      }
    }
    button('Close dialog', view)
    expect(modal).not.toBeInTheDocument()
  })

  it.each([
    ['post/object-face/contours', 'Object face', 'Contours', 'Color levels'],
    ['post/plane-cut/vectors', 'Plane cut', 'Vectors', 'Vector scale'],
    ['post/plane-cut/contours', 'Plane cut', 'Contours', 'Color levels'],
    ['edit/preferences/options/libraries', 'Preferences', 'Libraries', 'Library path'],
  ])('keeps direct access to %s', (path, title, tab, field) => {
    renderApp(icepakReferenceLink(path))
    const view = dialog(title)
    expect(view.getByRole('tab', { name: tab })).toHaveAttribute('aria-selected', 'true')
    expect(within(view.getByRole('tabpanel', { name: tab })).getByLabelText(field)).toBeVisible()
  })

  it('previews Plane cut position live and restores it on cancel', () => {
    renderApp(icepakReferenceLink('post/plane-cut/position'))
    const plane = dialog('Plane cut')
    const position = plane.getByRole('slider', { name: 'Position' })
    expect(position).toHaveFocus()
    change(position, '73')
    const viewport = screen.getByRole('img', { name: /3D teaching viewport/ })
    expect(viewport).toHaveAttribute('data-cut-position', '73')
    button('Cancel', plane)
    expect(viewport).toHaveAttribute('data-cut-position', '50')
  })

  it.each([
    ['Existing','Open project'], ['New','New project'], ['Unpack','Unpack project'],
  ])('opens the correct project dialog from Welcome → %s', (action, title) => {
    renderApp('/icepak-guide')
    const welcome = dialog('Welcome to Icepak')
    expect(welcome.getByText('Open an existing project, create a new one, or unpack a teaching archive.')).toBeVisible()
    expect(welcome.getByText('教学归档使用 JSON 格式。')).toBeVisible()
    const actions = welcome.getAllByRole('button').filter((element) => !element.hasAttribute('aria-label'))
    expect(actions.map((element) => element.textContent)).toEqual(['Existing','New','Unpack','Quit'])
    expect(new Set(actions.map(coloredIcon)).size).toBe(4)
    fireEvent.click(welcome.getByRole('button',{ name:action }))
    expect(screen.getByRole('dialog',{ name:title })).toBeVisible()
    expect(screen.queryByRole('dialog',{ name:'Welcome to Icepak' })).not.toBeInTheDocument()
  })

  it('closes Welcome from its title bar and with Escape', () => {
    const { unmount } = renderApp('/icepak-guide')
    button('Close welcome',dialog('Welcome to Icepak'))
    expect(screen.queryByRole('dialog',{ name:'Welcome to Icepak' })).not.toBeInTheDocument()
    unmount()
    renderApp('/icepak-guide')
    const existing = dialog('Welcome to Icepak').getByRole('button',{ name:'Existing' })
    expect(existing).toHaveFocus()
    fireEvent.keyDown(existing,{ key:'Escape' })
    expect(screen.queryByRole('dialog',{ name:'Welcome to Icepak' })).not.toBeInTheDocument()
  })

  it('dismisses Welcome, exposes the menus and tool inventory, and opens all three alignment alternatives', () => {
    renderApp('/icepak-guide')
    button('Quit')
    expect(screen.queryByRole('dialog',{ name:'Welcome to Icepak' })).not.toBeInTheDocument()
    const bar = within(screen.getByRole('navigation',{ name:'Icepak menus' }))
    expect(bar.getAllByRole('button').map((item) => item.textContent)).toEqual(menus.map(({ label }) => label))
    const top = tools('Workbench commands')
    const side = tools('Object tools')
    expect(top.getAllByRole('group').map((group) => within(group).getAllByRole('button').length)).toEqual([5,2,7,5,6,12])
    expect(side.getAllByRole('group').map((group) => within(group).getAllByRole('button').length)).toEqual([18,4,10])
    expect(topTools.flat()).toHaveLength(37)
    expect(sideTools.flat()).toHaveLength(29)
    expect(screen.getByRole('toolbar',{ name:'Object tools' })).toHaveAttribute('aria-orientation','vertical')
    const icons = ([[top,topTools],[side,sideTools]] as const).flatMap(([toolbar,groups]) =>
      groups.flat().map(({ label }) => coloredIcon(toolbar.getByRole('button',{ name:label }))))
    expect(new Set(icons).size).toBe(66)
    const manager = within(screen.getByRole('complementary',{ name:'Model Manager' }))
    const treeIcons = ['Problem setup','Solution settings','Groups','Post-processing','Points','Surfaces','Trash','Inactive','Model']
      .map((name) => coloredIcon(manager.getByRole('button',{ name })))
    expect(new Set(treeIcons).size).toBe(6)
    expect(coloredIcon(side.getByRole('button',{ name:'Delete object' }))).not.toBe(coloredIcon(manager.getByRole('button',{ name:'Trash' })))
    for (const item of sideTools[2].slice(0,3)) {
      fireEvent.click(side.getByRole('button',{ name:item.label + ' options' }))
      fireEvent.click(side.getByRole('menuitem',{ name:item.alternate!.label }))
      expect(screen.getByRole('dialog',{ name:item.alternate!.label })).toBeVisible()
      fireEvent.click(dialog(item.alternate!.label).getByRole('button',{ name:'Cancel' }))
    }
    fireEvent.click(bar.getByRole('button',{ name:'View' }))
    fireEvent.mouseEnter(bar.getByRole('menuitem',{ name:'Default shading' }))
    expect(bar.getByRole('menuitemcheckbox',{ name:'Solid/wire' })).toHaveAttribute('aria-checked','true')
    fireEvent.keyDown(document,{ key:'Escape' })
    expect(bar.queryByRole('menu')).not.toBeInTheDocument()
  })

  it.each([
    ['model/create/grille/properties','Grille','Loss curve','spinbutton',/第 3 行 压降/],
    ['model/create/opening/properties','Openings','Turbulence','spinbutton','Turbulence intensity (%)'],
    ['model/create/source/properties','Sources','Temperature dependent','spinbutton',/第 1 行 Power/],
    ['model/create/source/properties','Sources','Joule heating','spinbutton','Current (A)'],
    ['model/create/source/properties','Sources','Transient','spinbutton',/第 1 行 Time/],
    ['model/mesh/settings','Mesh control','Object params → Edit','textbox','Object name'],
    ['model/mesh/settings','Mesh control','Edit size regions','spinbutton','Mesh level'],
    ['model/mesh/settings/multi-level','Mesh control','Edit size regions','spinbutton','Mesh level'],
  ] as const)('opens %s → %s → %s directly', (path,parent,child,role,field) => {
    renderApp(icepakReferenceLink(path))
    fireEvent.click(dialog(parent).getByRole('button',{ name: child + ' ›' }))
    const subpanel = dialog(child)
    expect(subpanel.getByRole(role,{ name:field })).toBeVisible()
    fireEvent.click(subpanel.getByRole('button',{ name:'Cancel' }))
    expect(dialog(parent).getByRole('button',{ name:child + ' ›' })).toBeVisible()
  })

  it('opens the sample, edits geometry, moves objects through Trash/Inactive, and instantiates from Library', () => {
    renderApp('/icepak-guide')
    button('Existing')
    fireEvent.click(dialog('Open project').getByRole('button',{ name:'Open' }))
    const model = within(screen.getByRole('complementary',{ name:'Model Manager' }))
    expect([...model.getByRole('tabpanel',{ name:'Project' }).children].map((item) => item.firstElementChild?.textContent?.slice(1)))
      .toEqual(['Problem setup','Solution settings','Groups','Post-processing','Points','Surfaces','Trash','Inactive','Model'])
    for (const name of ['Basic parameters','Title/notes','Parameters and trials','Local coords','Basic settings','Advanced settings','Parallel settings']) {
      expect(model.getByRole('button',{ name })).toBeVisible()
    }
    fireEvent.click(model.getByRole('button',{ name:'pcb.1' }))
    fireEvent.click(dialog('Printed circuit boards').getByRole('tab',{ name:'Geometry' }))
    change(dialog('Printed circuit boards').getByRole('spinbutton',{ name:'Origin X (m)' }),'0.09')
    fireEvent.click(dialog('Printed circuit boards').getByRole('button',{ name:'Done' }))
    expect(screen.getByText('0.09 / 0.015 / 0.125')).toBeVisible()
    fireEvent.click(model.getByRole('button',{ name:'Deactivate' }))
    fireEvent.click(model.getByRole('button',{ name:'Inactive' }))
    fireEvent.click(model.getByRole('button',{ name:'Reactivate' }))
    fireEvent.click(tools('Object tools').getByRole('button',{ name:'Delete object' }))
    fireEvent.click(model.getByRole('button',{ name:'Trash' }))
    fireEvent.click(model.getByRole('button',{ name:'Restore' }))
    fireEvent.click(model.getByRole('tab',{ name:'Library' }))
    expect(model.getByRole('button',{ name:'Main library' })).toBeVisible()
    fireEvent.click(model.getByRole('button',{ name:'Instantiate Fans' }))
    fireEvent.click(dialog('Fans').getByRole('button',{ name:'Done' }))
    fireEvent.click(model.getByRole('tab',{ name:'Project' }))
    expect(model.getByRole('button',{ name:'fan.2' })).toBeVisible()
    fireEvent.click(tools('Workbench commands').getByRole('button',{ name:'Undo' }))
    expect(model.queryByRole('button',{ name:'fan.2' })).not.toBeInTheDocument()
    fireEvent.click(tools('Workbench commands').getByRole('button',{ name:'Redo' }))
    expect(model.getByRole('button',{ name:'fan.2' })).toBeVisible()
  })

  it.each([
    ['model/create/fan','Fans',['Info','Geometry','Properties','Swirl','Options','Notes']],
    ['model/create/pcb','Printed circuit boards',['Info','Geometry','Properties','Notes']],
    ['model/mesh','Mesh control',['Settings','Options','Multi-level','Misc','Display','Quality']],
    ['solve/run','Run solution',['General setup','Advanced','Results']],
    ['model/create/package','Packages',['Info','Dimensions','Substrate','Solder','Die/Mold','Notes']],
    ['model/assembly','Assemblies',['Info','Definition','Meshing','Notes']],
    ['edit/preferences','Preferences',['Options','Defaults','Postprocessing','Apply']],
    ['problem/basic','Basic parameters',['General setup','Defaults','Transient setup','Advanced']],
    ['solve/settings','Solution settings',['Basic settings','Advanced settings','Parallel settings']],
  ] as const)('opens %s with each declared tab', (path,name,tabs) => {
    renderApp(icepakReferenceLink(path))
    const panel = dialog(name)
    const tabList = within(panel.getByRole('tablist', { name: name + ' tabs' }))
    expect(tabList.getAllByRole('tab').map((item) => item.textContent)).toEqual(tabs)
    for (const tab of tabs) {
      fireEvent.click(tabList.getByRole('tab',{ name:tab }))
      expect(panel.getByRole('tabpanel',{ name:tab })).toBeVisible()
    }
  })

  it('edits a live fan curve with nested validation and leaves the parent properties open', () => {
    renderApp(icepakReferenceLink('model/create/fan/properties'))
    const fan = dialog('Fans')
    change(fan.getByRole('combobox',{ name:'Fan flow' }),'Non-linear')
    fireEvent.click(fan.getByRole('button',{ name:/Curve specification/ }))
    const curve = dialog('Curve specification')
    fireEvent.click(curve.getByRole('button',{ name:'检查输入' }))
    expect(curve.getByRole('status')).toHaveTextContent('第 1 行有误')
    change(curve.getByRole('spinbutton',{ name:/第 1 行 体积流量/ }),'0.03')
    change(curve.getByRole('spinbutton',{ name:/第 1 行 静压升/ }),'15')
    change(curve.getByRole('spinbutton',{ name:/第 2 行 体积流量/ }),'0.02')
    change(curve.getByRole('spinbutton',{ name:/第 2 行 静压升/ }),'5')
    fireEvent.click(curve.getByRole('button',{ name:'Done' }))
    expect(curve.getByRole('alert')).toHaveTextContent('第一列须大于上一行')
    change(curve.getByRole('spinbutton',{ name:/第 2 行 体积流量/ }),'0.05')
    expect(curve.getByRole('img',{ name:/Curve specification/ })).toBeVisible()
    fireEvent.click(curve.getByRole('button',{ name:'Done' }))
    expect(fan.getByRole('combobox',{ name:'Fan flow' })).toHaveValue('Non-linear')
  })

  it('selects the linked PCB field, opens Configure Vias, and reveals the searchable index', () => {
    const path = 'model/create/pcb/properties/type/compact/vias/diameter'
    expect(searchGlobalIndex('Icepak PCB Via Diameter','icepak').map(({ item }) => item.to)).toContain(icepakReferenceLink(path))
    renderApp(icepakReferenceLink(path))
    const pcb = dialog('Printed circuit boards')
    expect(pcb.getByRole('tab',{ name:'Properties' })).toHaveAttribute('aria-selected','true')
    expect(pcb.getByRole('spinbutton',{ name:/Via Diameter/ })).toHaveFocus()
    fireEvent.click(pcb.getByRole('button',{ name:/Configure Vias/ }))
    expect(dialog('Configure Vias').getByRole('button',{ name:/Via Diameter/ })).toBeVisible()
    const inspector = within(screen.getByRole('complementary',{ name:'教学说明' }))
    fireEvent.click(inspector.getByRole('tab',{ name:'全部选项 (523)' }))
    change(inspector.getByRole('searchbox'),'Fan flow Non-linear')
    fireEvent.click(inspector.getByRole('link',{ name:/Curve specification/ }))
    expect(dialog('Fans').getByRole('tab',{ name:'Properties' })).toHaveAttribute('aria-selected','true')
  })

  it('updates camera, mesh, shading and postprocessing through workbench controls', () => {
    renderApp('/icepak-guide')
    button('Quit')
    const top = tools('Workbench commands')
    fireEvent.click(top.getByRole('button',{ name:'Orient negative X' }))
    expect(screen.getByRole('img',{ name:'3D teaching viewport · -X' })).toBeVisible()
    fireEvent.click(top.getByRole('button',{ name:'Four viewing windows' }))
    expect(screen.getAllByRole('img',{ name:/3D teaching viewport/ })).toHaveLength(4)
    fireEvent.click(top.getByRole('button',{ name:'One viewing window' }))
    fireEvent.click(top.getByRole('button',{ name:'Generate mesh' }))
    const mesh = dialog('Mesh control')
    change(mesh.getByRole('combobox',{ name:'Mesh parameters' }),'Fine')
    fireEvent.click(mesh.getByRole('button',{ name:'Generate mesh' }))
    fireEvent.click(mesh.getByRole('tab',{ name:'Display' }))
    change(mesh.getByRole('combobox',{ name:'Cut plane axis' }),'Y')
    change(mesh.getByRole('slider',{ name:'Cut plane position' }),'60')
    const graphic = screen.getByRole('img',{ name:/3D teaching viewport/ })
    expect(graphic).toHaveAttribute('data-mesh','fine')
    expect(graphic).toHaveAttribute('data-cut-axis','Y')
    expect(graphic).toHaveAttribute('data-cut-position','60')
    fireEvent.click(mesh.getByRole('button',{ name:'Done' }))
    const menu = within(screen.getByRole('navigation',{ name:'Icepak menus' }))
    fireEvent.click(menu.getByRole('button',{ name:'View' }))
    fireEvent.mouseEnter(menu.getByRole('menuitem',{ name:'Default shading' }))
    fireEvent.click(menu.getByRole('menuitemcheckbox',{ name:'Wire' }))
    expect(graphic).toHaveAttribute('data-shading','wire')
    fireEvent.click(top.getByRole('button',{ name:'Object face' }))
    fireEvent.click(dialog('Object face').getByRole('button',{ name:'Done' }))
    expect(screen.getByText('温度色标 · 示意')).toBeVisible()
  })

  it('runs the teaching console and solution monitor, applies logging controls, and exports a transcript', () => {
    vi.useFakeTimers()
    try {
      renderApp('/icepak-guide')
      button('Quit')
      const consoleInput = screen.getByRole('textbox',{ name:'Tcl / Icepak' })
      change(consoleInput,'help')
      button('Run')
      const log = within(screen.getByRole('log'))
      expect(log.getByText('help · check · mesh · solve · shortcuts · list')).toBeVisible()
      change(consoleInput,'solve')
      button('Run')
      act(() => vi.advanceTimersByTime(520))
      expect(dialog('Solution monitor').getByRole('img',{ name:/Residuals/ })).toBeVisible()
      expect(log.queryByText('Teaching monitor sample 1')).not.toBeInTheDocument()
      fireEvent.click(screen.getByRole('checkbox',{ name:'Verbose' }))
      expect(log.getByText('Teaching monitor sample 1')).toBeVisible()
      fireEvent.click(screen.getByRole('checkbox',{ name:'Log' }))
      change(consoleInput,'list')
      button('Run')
      expect(log.queryByText('> list')).not.toBeInTheDocument()
      const create = vi.fn(() => 'blob:icepak-transcript')
      const revoke = vi.fn()
      const click = vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(() => {})
      vi.stubGlobal('URL',Object.assign(class extends URL {},{ createObjectURL:create,revokeObjectURL:revoke }))
      button('Save')
      expect(create).toHaveBeenCalledWith(expect.any(Blob))
      expect((click.mock.instances[0] as HTMLAnchorElement).download).toBe('icepak-transcript.txt')
      act(() => vi.advanceTimersByTime(1000))
      expect(revoke).toHaveBeenCalledWith('blob:icepak-transcript')
      click.mockRestore()
      vi.unstubAllGlobals()
    } finally {
      vi.useRealTimers()
    }
  })

  it('starts the monitor from a Run solution tab link and cancels temporary cut-plane edits', () => {
    const rendered = render(<MemoryRouter initialEntries={[icepakReferenceLink('solve/run/general')]}><App /></MemoryRouter>)
    fireEvent.click(dialog('Run solution').getByRole('button',{ name:'Start solution' }))
    expect(dialog('Solution monitor').getByRole('progressbar',{ name:'Solution monitor progress' })).toBeVisible()
    fireEvent.click(dialog('Solution monitor').getByRole('button',{ name:'Stop monitor' }))
    expect(dialog('Solution monitor').queryByRole('progressbar')).not.toBeInTheDocument()
    rendered.unmount()
    renderApp(icepakReferenceLink('model/mesh/display/cut-plane/position'))
    const mesh = dialog('Mesh control')
    expect(mesh.getByRole('slider',{ name:'Cut plane position' })).toHaveFocus()
    change(mesh.getByRole('slider',{ name:'Cut plane position' }),'71')
    expect(screen.getByRole('img',{ name:/3D teaching viewport/ })).toHaveAttribute('data-cut-position','71')
    fireEvent.click(mesh.getByRole('button',{ name:'Cancel' }))
    expect(screen.getByRole('img',{ name:/3D teaching viewport/ })).toHaveAttribute('data-cut-position','50')
  })

  it('completes all seven steps from the home page, validates inputs, invalidates upstream changes, and resets', () => {
    renderApp('/')
    fireEvent.click(screen.getByRole('link',{ name:/Icepak 电子散热工作台/ }))
    button('7-Step Guide')
    button('创建教学项目')
    button('确认模型对象')
    expect(screen.getByRole('checkbox',{ name:/应用案例机箱尺寸/ })).toHaveFocus()
    expect(screen.getAllByText('请完成这一项。')).toHaveLength(3)
    for (const name of [/应用案例机箱尺寸/,/添加空心绝热块/,/放置四块电路板/]) fireEvent.click(screen.getByRole('checkbox',{ name }))
    button('确认模型对象')
    const power = screen.getByRole('spinbutton',{ name:/每块板发热功率/ })
    change(power,'-1')
    button('应用发热设置')
    expect(screen.getByText('请输入大于 0 的有限数值。')).toBeVisible()
    change(power,'2.5')
    button('应用发热设置')
    expect(screen.getByRole('spinbutton',{ name:/进风质量流量/ })).toHaveValue(.001)
    fireEvent.click(screen.getByRole('checkbox',{ name:/应用出口格栅/ }))
    button('应用通风边界')
    const checked = screen.getByRole('checkbox',{ name:/已检查板间截面/ })
    fireEvent.click(checked)
    change(screen.getByRole('combobox',{ name:/全局网格预设/ }),'normal')
    expect(checked).not.toBeChecked()
    expect(screen.getByRole('img',{ name:/3D teaching viewport/ })).toHaveAttribute('data-mesh','normal')
    fireEvent.click(checked)
    button('确认网格检查')
    const iterations = screen.getByRole('spinbutton',{ name:/迭代上限/ })
    change(iterations,'10.5')
    fireEvent.click(screen.getByRole('checkbox',{ name:/添加 PCB 温度监控/ }))
    button('演练启动求解')
    expect(screen.getByText('请输入正整数。')).toBeVisible()
    change(iterations,'100')
    button('演练启动求解')
    button('截面速度矢量')
    expect(screen.getByText(/2.5 W · 0.001 kg\/s · Normal/)).toBeVisible()
    button('完成练习')
    expect(screen.getByText('已完成机箱散热练习')).toBeVisible()
    expect(screen.getByRole('progressbar',{ name:'Icepak 练习进度' })).toHaveAttribute('value','7')
    const steps = within(screen.getByRole('navigation',{ name:'Icepak 练习步骤' }))
    fireEvent.click(steps.getByRole('link',{ name:/设置 PCB 发热/ }))
    change(screen.getByRole('spinbutton',{ name:/每块板发热功率/ }),'3')
    fireEvent.click(steps.getByRole('link',{ name:/查看散热结果/ }))
    expect(screen.queryByRole('button',{ name:'截面速度矢量' })).not.toBeInTheDocument()
    button('前往「设置 PCB 发热」')
    expect(screen.getByRole('spinbutton',{ name:/每块板发热功率/ })).toHaveValue(3)
    button('Reset Case')
    expect(dialog('New project').getByRole('heading',{ name:'新建项目' })).toBeVisible()
    expect(screen.getByRole('progressbar',{ name:'Icepak 练习进度' })).toHaveAttribute('value','0')
  }, 15_000)

  it('routes global search to locked guided steps, resolves historical paths, and recovers missing topics', () => {
    const airflow = '/icepak-guide?step=airflow'
    expect(searchGlobalIndex('Icepak Mass flow','icepak').map(({ item }) => item.to)).toContain(airflow)
    const rendered = render(<MemoryRouter initialEntries={[airflow]}><App /></MemoryRouter>)
    expect(screen.getByRole('heading',{ name:'设置风扇与格栅' })).toBeVisible()
    expect(screen.getByRole('spinbutton',{ name:/进风质量流量/ })).toBeDisabled()
    rendered.unmount()
    renderApp('/icepak-guide?topic=missing')
    expect(screen.getByText('这个选项地址未收录，已打开建模目录。')).toBeVisible()
    expect(screen.getByRole('heading',{ name:'建模、材料与网格' })).toBeVisible()
    expect(getIcepakTopic('model/create/source/thermal/flux')?.path).toBe('model/create/source/properties/thermal/flux')
    expect(getIcepakTopic('model/create/wall/thermal/temperature')?.path).toBe('model/create/wall/properties/thermal/temperature')
    expect(getIcepakTopic('model/mesh/settings/local/multi-level')?.path).toBe('model/mesh/settings/multi-level')
  })

  it('preserves all 523 distinct topics, their source URLs, lesson links, and valid panel routing', () => {
    expect(icepakMenus.map(({ term }) => term)).toEqual(['File','Edit','View','Orient','Macros','Model','Solve','Post','Report','Windows','Help'])
    expect(icepakReferenceEntries).toHaveLength(523)
    const paths = new Set(icepakReferenceEntries.map(({ path }) => path))
    expect(paths.size).toBe(523)
    for (const { path,topic,trail } of icepakReferenceEntries) {
      expect(getIcepakTopic(path)?.topic).toBe(topic)
      expect(topic.meaning).not.toBe('')
      expect(icepakTopicSource(trail)).toMatch(/^https:\/\/ansyshelp\.ansys\.com\/public\/Views\/Secured\/corp\/v242\/en\/ice_ug\/.+\.html$/)
      expect(getPanel(path).path).toBe(path)
      if (topic.step) expect(icepakSteps.some(({ id }) => id === topic.step)).toBe(true)
    }
    for (const { id } of icepakSteps) expect(paths.has(icepakLessonTopics[id])).toBe(true)
    expect(panels).toHaveLength(36)
    expect(panels.reduce((count,panel) => count + panel.tabs.length,0)).toBe(142)
    expect(panels.flatMap(({ tabs }) => tabs.flatMap(({ subTabs }) => subTabs ?? []))).toHaveLength(8)
  })
})

