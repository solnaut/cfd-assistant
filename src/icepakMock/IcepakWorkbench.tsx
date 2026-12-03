import { useEffect, useReducer, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MobileFullscreenButton } from '../components/MobileFullscreenButton'
import { MobileWorkbenchPanes, type MobileWorkbenchPane } from '../fluentMock/components/MobileWorkbenchPanes'
import { icepakSteps } from '../knowledge/icepakLesson'
import { getIcepakTopic } from '../knowledge/icepakReference'
import { OPEN_GLOBAL_SEARCH_EVENT } from '../search/globalSearchIndex'
import { IcepakIcon } from './IcepakIcons'
import { getPanel, isRegisteredPanelPath } from './icepakDialogs'
import { downloadFile } from './icepakDownload'
import { objectPath, objectTypes, shortcutCommands, type Command } from './icepakMenuData'
import {
  getDemoObject, initialState, makeProject, overlayPaths, readProject, simReducer, stepIndexForPath,
  type Coordinates, type Dialog, type DisplayKey, type SceneObject, type Settings,
} from './icepakSimState'
import { IcepakDialog, type Guide, type PreviewKey } from './components/IcepakDialogStack'
import { IcepakBottomPane } from './components/IcepakBottomPane'
import { IcepakExplanationPane } from './components/IcepakExplanationPane'
import { IcepakMenuBar } from './components/IcepakMenuBar'
import { IcepakModelManager } from './components/IcepakModelManager'
import { IcepakToolbars } from './components/IcepakToolbars'
import { IcepakViewport } from './components/IcepakViewport'
import './styles/icepakWorkbench.css'

const lessonPanels = [
  'file/new','model/create/cabinet/geometry','model/create/pcb/properties/board/power',
  'model/create/fan/properties','model/mesh/settings','solve/run/general','post',
]
const displayKeys: Record<string,DisplayKey> = {
  'view/display/names':'names','view/display/axes':'axes','view/display/grid':'grid','view/display/rulers':'rulers',
  'view/display/brand':'brand','view/display/notes':'brand','view/display/mesh':'mesh','view/manager':'manager',
  'view/display/console':'console',
}
const browserProjectKey = 'cfd-assistant.icepak.project'
const createPaths = new Set(objectTypes.map(([type]) => objectPath(type)))
const axisOrAction = new Set(['+X','-X','+Y','-Y','+Z','-Z','home','isometric','zoom','fit','rotate','reverse'])
const existingObject = { geometry:'Cabinet', thermal:'pcb.1', airflow:'fan.1' }

export default function IcepakWorkbench() {
  const [params,setParams] = useSearchParams()
  const stepParam = params.get('step')
  const queryTopic = params.get('topic')
  const stepIndex = icepakSteps.findIndex(({ id }) => id === stepParam)
  const linkedTopic = queryTopic ? getIcepakTopic(queryTopic) : undefined
  const linkedPanel = queryTopic && isRegisteredPanelPath(queryTopic) ? queryTopic : undefined
  const initialTopic = linkedTopic?.path ?? linkedPanel ?? (queryTopic ? 'model' : stepIndex >= 0 ? lessonPanels[stepIndex] : 'model')
  const [state,dispatch] = useReducer(simReducer,undefined,() => ({ ...initialState(), welcome:stepIndex < 0 && !queryTopic }))
  const [guideDraft,setGuideDraft] = useState<Record<string,string>>({})
  const [closedRoute,setClosedRoute] = useState('')
  const [showGuide,setShowGuide] = useState(stepIndex >= 0)
  const [help,setHelp] = useState(true)
  const [wide,setWide] = useState(false)
  const [declaration,setDeclaration] = useState(false)
  const [mobileSelection,setMobileSelection] = useState<{ route:string; pane:MobileWorkbenchPane }>({ route:'',pane:'graphics' })
  const [language,setLanguage] = useState('English')
  const [inspected,setInspected] = useState({ route:'',path:'' })
  const [result,setResult] = useState<Guide['result']>('objectFace')
  const route = params.toString()
  const mobile = mobileSelection.route === route ? mobileSelection.pane : queryTopic || stepIndex >= 0 ? 'task' : 'graphics'
  const setMobile = (pane: MobileWorkbenchPane) => setMobileSelection({ route,pane })
  const topic = inspected.route === route && inspected.path ? inspected.path : initialTopic
  const routeVisible = route !== '' && closedRoute !== route
  const activeStep = stepIndex >= 0 ? icepakSteps[stepIndex] : undefined
  const guideOpen = showGuide || Boolean(activeStep && !queryTopic)
  const scopedObject = activeStep ? existingObject[activeStep.id as keyof typeof existingObject] : undefined
  const routeDialog: Dialog | undefined = routeVisible && (queryTopic || activeStep)
    ? { path:initialTopic, object:!queryTopic && state.project.objects.some(({ name }) => name === scopedObject) ? scopedObject : undefined }
    : undefined
  const dialogs = routeDialog ? [routeDialog,...state.dialogs] : state.dialogs
  const shownState = state.welcome && (queryTopic || stepIndex >= 0) ? { ...state,welcome:false } : state
  const selected = state.project.objects.find(({ name }) => name === state.selected)
  const guideValues = { ...state.project.lesson,...guideDraft }
  const groupSettings: Record<string,string> = { 'File commands':'file', 'Viewing options':'view', 'Object creation':'model' }
  const visibleGroup = (group: string) => state.project.settings['view/toolbars:' + groupSettings[group]] !== ''
  const inspect = (path: string) => setInspected({ route,path })
  const message = (value: string,detail = false) => dispatch({ type:'message',value,detail })

  useEffect(() => {
    if (!state.run.running) return
    const timer = window.setInterval(() => dispatch({ type:'tick' }),260)
    return () => window.clearInterval(timer)
  },[state.run.running])

  function goStep(index: number) {
    setClosedRoute('')
    setShowGuide(true)
    setMobile('task')
    dispatch({ type:'clearDialogs' })
    dispatch({ type:'dismiss' })
    setParams({ step:icepakSteps[index].id })
  }

  function open(dialog: Dialog) {
    inspect(dialog.path)
    setMobile('task')
    dispatch({ type:'open',dialog })
  }
  function openTopic(path: string) {
    setClosedRoute('')
    setHelp(true)
    setMobile('task')
    dispatch({ type:'clearDialogs' })
    setParams(stepParam ? { topic:path,step:stepParam } : { topic:path })
  }
  function close() {
    if (state.dialogs.length) {
      dispatch({ type:'close' })
      inspect(dialogs.at(-2)?.path ?? 'model')
      if (dialogs.length <= 1) setMobile('graphics')
    } else {
      setClosedRoute(route)
      setMobile('graphics')
    }
  }
  function beginSolution() {
    dispatch({ type:'start' })
    open({ path:'solve/monitor' })
  }
  function toggleOverlay(path: string) {
    const key = overlayPaths[path]
    if (key) dispatch({ type:'overlay',key })
  }
  function changeObject(name: string,status: SceneObject['status']) {
    const object = state.project.objects.find((item) => item.name === name)
    if (!object || object.type === 'cabinet') return
    const objects = state.project.objects.map((item) => item.name === name ? { ...item,status } : item)
    dispatch({ type:'commit',project:{ ...state.project,objects },stage:1 })
    message(name + ' → ' + status)
  }

  function saveProject() {
    try {
      localStorage.setItem(browserProjectKey,JSON.stringify(state.project))
      message('Saved browser project: ' + state.project.name)
    } catch {
      message('Unable to save the browser project.')
    }
  }

  function execute(command: Command,fromToolbar = false) {
    const { path,label } = command
    inspect(path)
    if (path === 'file/quit') {
      dispatch({ type:'dismiss' })
      dispatch({ type:'clearDialogs' })
      setClosedRoute(route)
      setMobile('graphics')
      message('Welcome closed. Teaching workspace remains available.')
      return
    }
    if (path === 'file/save') { saveProject(); return }
    if (path === 'edit/undo' || path === 'edit/redo') { dispatch({ type:path === 'edit/undo' ? 'undo' : 'redo' }); return }
    if (path.startsWith('orient/') && axisOrAction.has(path.slice(7))) { dispatch({ type:'orient',value:path.slice(7) }); return }
    if (path === 'windows/one' || path === 'windows/four') { dispatch({ type:'orient',value:path.slice(8) }); return }
    if (path.startsWith('view/shading/')) { dispatch({ type:'shade',value:path.slice(13) }); return }
    if (path.startsWith('view/visible/')) { dispatch({ type:'visibility',value:path.slice(13) }); return }
    if (displayKeys[path]) { dispatch({ type:'display',key:displayKeys[path] }); return }
    if (path === 'edit/snap') { dispatch({ type:'snap' }); return }
    if (path === 'model/delete') {
      if (selected?.type !== 'cabinet' && selected?.status === 'active') changeObject(selected.name,'trash')
      else message('Select a removable model object.')
      return
    }
    if (path === 'model/edit') {
      if (selected?.status === 'active') open({ path:objectPath(selected.type),object:selected.name })
      else message('Select an active model object.')
      return
    }
    if (path === 'help/shortcuts') message(shortcutCommands.map((item) => item.shortcut + ' ' + item.label).join(' · '))
    if (path === 'model/check') message('Model check opened. Review the teaching checklist.')
    open({ path,label,create:createPaths.has(path) && (fromToolbar || path.startsWith('model/create/')),
      object:(path === 'model/move' || path === 'model/copy' || path.startsWith('model/align') || path.startsWith('model/morph')) ? selected?.name : undefined })
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.altKey || declaration || dialogs.length) return
      const target = event.target
      if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable], [role="dialog"]')) return
      const key = (event.ctrlKey || event.metaKey ? 'Ctrl+' : '') + (event.key.length === 1 ? event.key.toUpperCase() : event.key)
      const found = shortcutCommands.find((item) => item.shortcut === key)
      if (found) { event.preventDefault(); execute(found) }
    }
    window.addEventListener('keydown',shortcut)
    return () => window.removeEventListener('keydown',shortcut)
  })

  function checked(path: string) {
    if (path in displayKeys) return state.display[displayKeys[path]]
    if (path === 'windows/one') return !state.camera.four
    if (path === 'windows/four') return state.camera.four
    if (path === 'edit/snap') return state.snap
    if (path.startsWith('view/shading/')) return state.shading === path.slice(13)
    if (path.startsWith('view/visible/')) return !state.hidden.includes(path.slice(13))
    if (path in overlayPaths) return state.overlays.includes(overlayPaths[path])
  }
  function caption(command: Command) {
    if (language === 'English') return command.label
    const exact = getIcepakTopic(command.path)
    if (!exact) return command.label
    return language === '双语' ? command.label + ' · ' + exact.topic.title : exact.topic.title
  }

  function preview(key: PreviewKey,value: string) {
    if (key === 'meshVisible') {
      if (Boolean(value) !== state.display.mesh) dispatch({ type:'display',key:'mesh' })
    } else dispatch({ type:'preview',key,value:key === 'meshPreset' ? value.toLowerCase() : value })
  }

  function apply(dialog: Dialog,fields: Settings) {
    const path = getIcepakTopic(dialog.path)?.path ?? dialog.path
    const { definition } = getPanel(path)
    const text = (key: string,fallback = '') => String(fields[key] ?? fallback)
    const confirmProject = (project: ReturnType<typeof makeProject>) => {
      dispatch({ type:'project',project })
      setGuideDraft({})
      setClosedRoute(route)
    }
    if (path === 'file/new' || path === 'file/save-as') {
      const name = text(path + ':projectName',state.project.name).trim()
      if (!name) return '请填写项目名称。'
      if (path === 'file/new') confirmProject(makeProject(name))
      else { dispatch({ type:'commit',project:{ ...state.project,name },stage:7 }); message('Renamed teaching project: ' + name) }
      return ''
    }
    if (path === 'file/open' || path === 'file/reload') {
      const useSaved = path === 'file/reload' || text(path + ':source') === 'Saved browser project'
      let project = makeProject('pcb-cabinet',true)
      if (useSaved) {
        try {
          const saved = readProject(localStorage.getItem(browserProjectKey))
          if (!saved) return '浏览器中没有可读取的教学项目。'
          project = saved
        } catch { return '无法读取浏览器中的教学项目。' }
      }
      confirmProject(project)
      return ''
    }
    if (path === 'file/unpack') {
      const project = readProject(text('archiveContents'))
      if (!project) return '请选择由本工作台导出的有效 JSON 教学归档。'
      confirmProject(project)
      return ''
    }
    if (path === 'file/pack' || path.startsWith('file/export')) {
      downloadFile(state.project.name + '.icepak.json',JSON.stringify(state.project,null,2),'application/json')
      message('Exported teaching project JSON.')
      return ''
    }
    if (path === 'file/image') {
      const original = document.querySelector('.ip-graphic-cell svg')
      if (!original) return '当前视口无可导出的图形。'
      const svg = original.cloneNode(true) as SVGSVGElement
      svg.setAttribute('xmlns','http://www.w3.org/2000/svg')
      downloadFile((text(path + ':filename').trim() || 'icepak-view') + '.svg',new XMLSerializer().serializeToString(svg),'image/svg+xml')
      return ''
    }
    if (path === 'file/print') { window.print(); return '' }
    if (path === 'edit/find' || path.startsWith('edit/find/')) {
      const name = text(path + ':name').trim().toLowerCase()
      const found = state.project.objects.find((item) => item.name.toLowerCase().includes(name) && item.status === 'active')
      if (!name || !found) return '未找到匹配的活动对象。'
      dispatch({ type:'select',value:found.name })
      message('Located ' + found.name)
      return ''
    }
    if (definition.path === 'file/cleanup') {
      if (path.endsWith('/mesh-results')) {
        const mesh = Boolean(text(path + ':mesh'))
        const results = Boolean(text(path + ':results'))
        if (!mesh && !results) return '请选择要清理的教学网格或结果。'
        dispatch({ type:'invalidate',stage:mesh ? 3 : 5 })
        message(mesh ? 'Cleared teaching mesh and dependent results.' : 'Cleared teaching results.')
      } else if (path.endsWith('/archive')) {
        const project = {
          ...state.project,
          settings:text(path + ':settings') ? state.project.settings : {},
          objects:text(path + ':objects') ? state.project.objects : state.project.objects.filter(({ type }) => type === 'cabinet'),
        }
        downloadFile(project.name + '.icepak.json',JSON.stringify(project,null,2),'application/json')
        message('Exported teaching project JSON.')
      } else {
        if (text(path + ':trash','yes')) {
          dispatch({ type:'commit',project:{ ...state.project,objects:state.project.objects.filter(({ status }) => status !== 'trash') },stage:7 })
          message('Removed objects from Trash.')
        }
        if (text(path + ':logs')) dispatch({ type:'clearLog' })
      }
      return ''
    }

    const object = state.project.objects.find(({ name }) => name === dialog.object)
    const objects = [...state.project.objects]
    const geometry = definition.path + '/geometry:'
    const vector = (base: string, key: string, fallback: Coordinates) =>
      ['X','Y','Z'].map((axis,index) => {
        const value = text(base + key + axis,String(fallback[index]))
        return value.trim() ? Number(value) : Number.NaN
      }) as Coordinates
    const invalidVector = (vector: Coordinates, positive = false) => vector.some((item) => !Number.isFinite(item) || (positive && item <= 0))
    if (dialog.create && definition.type || object && definition.type) {
      const next = dialog.create ? getDemoObject(definition.type!,objects.map(({ name }) => name)) : object!
      const name = text(definition.path + '/info:name',next.name).trim()
      if (!name || objects.some((item) => item.name === name && item !== object)) return '对象名称不能为空或与已有对象重复。'
      const origin = vector(geometry,'origin',next.origin)
      const size = vector(geometry,'size',next.size)
      if (invalidVector(origin) || invalidVector(size,true)) return '坐标须为有限值，尺寸须大于零。'
      if (dialog.create || name !== next.name || origin.some((item,index) => item !== next.origin[index]) || size.some((item,index) => item !== next.size[index])) {
        const entry = { ...next,name,origin,size }
        if (dialog.create) objects.push(entry)
        else objects[objects.indexOf(next)] = entry
        dispatch({ type:'select',value:name })
      }
    }
    if (path === 'model/move' || path === 'model/copy') {
      if (!object || object.type === 'cabinet' || object.status !== 'active') return '请选择一个活动模型对象。'
      const delta = vector(path + ':','offset',path === 'model/copy' ? [.01,.01,.01] : [0,0,0])
      if (invalidVector(delta)) return '请输入有效偏移量。'
      const origin = object.origin.map((value,index) => {
        const result = value + delta[index]
        return state.snap ? Math.round(result*1000)/1000 : result
      }) as Coordinates
      if (invalidVector(origin)) return '偏移超出可表示坐标范围。'
      if (path === 'model/move') objects[objects.indexOf(object)] = { ...object,origin }
      else objects.push({ ...object,origin,name:getDemoObject(object.type,objects.map(({ name }) => name)).name })
    }
    if (path.startsWith('model/align') || path.startsWith('model/morph')) {
      if (!object || object.type === 'cabinet' || object.status !== 'active') return '请选择一个活动模型对象。'
      const target = objects.find((item) => item.name === text(path + ':target') && item.status === 'active' && item !== object)
      if (!target) return '请填写项目树内的另一个活动对象名称。'
      const axis = ['X','Y','Z'].indexOf(text(path + ':axis','X'))
      const origin = [...object.origin] as Coordinates
      const size = [...object.size] as Coordinates
      origin[axis] = target.origin[axis]
      if (path.includes('centers')) origin[axis] += (target.size[axis]-object.size[axis])/2
      if (path.includes('morph') && !path.endsWith('-move')) size[axis] = target.size[axis]
      objects[objects.indexOf(object)] = { ...object,origin,size }
    }
    if (path.startsWith('solve/run') || path.startsWith('solve/settings')) {
      const iterationField = Object.entries(fields).find(([key]) => key.endsWith(':iterations'))?.[1]
      if (iterationField !== undefined && (!Number.isSafeInteger(Number(iterationField)) || Number(iterationField) < 1)) return '迭代上限须为正整数。'
    }
    const settings = { ...state.project.settings }
    const appliedObject = objects.find((item) => item !== object && item.type === definition.type && !state.project.objects.includes(item))
    const oldPrefix = object ? object.name + ':' : ''
    const prefix = appliedObject ? appliedObject.name + ':' : oldPrefix
    if (oldPrefix && oldPrefix !== prefix) {
      for (const key of Object.keys(settings)) if (key.startsWith(oldPrefix)) {
        settings[prefix + key.slice(oldPrefix.length)] = settings[key]
        delete settings[key]
      }
    }
    for (const [key,value] of Object.entries(fields)) settings[prefix + key] = value
    if (Object.keys(fields).length || objects.some((item,index) => item !== state.project.objects[index])) {
      dispatch({ type:'commit',project:{ ...state.project,objects,settings },stage:stepIndexForPath(path) })
    }
    if (definition.path === 'edit/preferences') {
      for (const key of ['names','axes','grid'] as const) {
        const selected = fields['edit/preferences/options/display:' + key]
        if (selected !== undefined && state.display[key] !== Boolean(selected)) dispatch({ type:'display',key })
      }
      const snap = fields['edit/preferences/options/interaction:snap']
      if (snap !== undefined && state.snap !== Boolean(snap)) dispatch({ type:'snap' })
    }
    const overlayPath = overlayPaths[definition.path] ? definition.path : path
    const overlay = overlayPaths[overlayPath]
    if (overlay && state.overlays.includes(overlay) !== Boolean(settings[overlayPath + ':show-overlay'] ?? 'yes')) toggleOverlay(overlayPath)
    if (path.startsWith('report/')) message('Teaching report: ' + state.project.name + ' · ' + objects.filter(({status}) => status === 'active').length + ' active objects.')
    else message('Updated ' + definition.label + '.',true)
    return ''
  }

  function runCommand(input: string) {
    message('> ' + input)
    const name = input.toLowerCase()
    if (name === 'help') message('help · check · mesh · solve · shortcuts · list')
    else if (name === 'check') execute({ path:'model/check',label:'Check model' })
    else if (name === 'mesh') { dispatch({ type:'dismiss' }); dispatch({ type:'mesh' }) }
    else if (name === 'solve') beginSolution()
    else if (name === 'shortcuts') execute({ path:'help/shortcuts',label:'List shortcuts' })
    else if (name === 'list') message(state.project.objects.filter(({status}) => status === 'active').map(({name}) => name).join(', '))
    else message('Unknown teaching command. Enter help.')
  }

  function reset() {
    dispatch({ type:'reset' })
    setGuideDraft({})
    setResult('objectFace')
    if (guideOpen) goStep(0)
    else { setClosedRoute(''); setParams({}); setMobile('graphics') }
  }

  const guide: Guide | undefined = !queryTopic && stepIndex >= 0 && routeDialog ? {
    index:stepIndex, values:guideValues, result, go:goStep,
    change(key,value) {
      setGuideDraft((previous) => ({ ...previous,[key]:value,...(key === 'meshPreset' ? { meshChecked:'' } : {}) }))
      dispatch({ type:'invalidate',stage:stepIndex })
      if (key === 'meshPreset') {
        if (!state.display.mesh) dispatch({ type:'display',key:'mesh' })
        preview('meshPreset',value)
      }
      if (key === 'meshChecked' && value && !state.display.mesh) dispatch({ type:'display',key:'mesh' })
    },
    next() {
      dispatch({ type:'lesson',index:stepIndex,values:guideValues })
      if (stepIndex < icepakSteps.length-1) {
        if (stepIndex === 5) {
          if (!state.overlays.includes('objectFace')) toggleOverlay('post/object-face')
          setResult('objectFace')
        }
        goStep(stepIndex+1)
      }
    },
    view(value) {
      const other = value === 'objectFace' ? 'planeCut' : 'objectFace'
      if (state.overlays.includes(other)) dispatch({ type:'overlay',key:other })
      if (!state.overlays.includes(value)) dispatch({ type:'overlay',key:value })
      setResult(value)
      inspect(value === 'objectFace' ? 'post/object-face' : 'post/plane-cut')
    },
  } : undefined

  return <div className="ip-workbench" data-mobile={mobile} data-inspector={help ? wide ? 'wide' : 'open' : 'closed'} data-manager={state.display.manager}>
    <header className="ip-header">
      <nav aria-label="学习工作台切换"><Link to="/">CFD Assistant</Link><Link to="/fluent-meshing">Fluent Meshing</Link><Link to="/fluent-guide">Fluent Solution</Link><Link to="/icepak-guide" aria-current="page">Icepak 电子散热</Link><Link to="/comsol-guide">COMSOL 多物理场</Link></nav>
      <div className="ip-header-controls">
        <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_GLOBAL_SEARCH_EVENT))}>搜索</button>
        <button type="button" onClick={() => setDeclaration(true)}>教学复刻声明</button>
        <button type="button" aria-pressed={guideOpen} onClick={() => {
          if (guideOpen) { setShowGuide(false); setClosedRoute(route); setParams({}); setMobile('graphics') }
          else goStep(Math.min(state.project.completed,icepakSteps.length-1))
        }}>7-Step Guide</button>
        <button type="button" onClick={reset}>Reset Case</button>
        <button type="button" aria-pressed={help} onClick={() => { setHelp(!help); if (!help) setMobile('guide') }}>教学说明</button>
        <select aria-label="Menu language" value={language} onChange={(event) => setLanguage(event.target.value)}>
          {['English','双语','简体中文'].map((item) => <option key={item}>{item}</option>)}
        </select>
        <MobileFullscreenButton />
      </div>
    </header>
    <div className="ip-workbench-heading">
      <IcepakIcon name="app-badge" /><h1>Icepak 电子散热工作台</h1>
      <span className="ip-title-project">{shownState.welcome ? '未打开项目' : state.project.name}</span>
    </div>
    <div className="ip-commandbar">
      <IcepakMenuBar execute={execute} inspect={inspect} checked={checked} caption={caption} />
    </div>
    <IcepakToolbars position="top" execute={execute} inspect={inspect} checked={checked} visible={visibleGroup} />
    {guideOpen && <nav className="ip-guide" aria-label="Icepak 练习步骤">
      <progress aria-label="Icepak 练习进度" max={icepakSteps.length} value={state.project.completed} />
      {icepakSteps.map((item,index) => <Link key={item.id} to={'?step=' + item.id} aria-current={stepIndex === index ? 'step' : undefined}
        onClick={(event) => { event.preventDefault(); goStep(index) }}>{index < state.project.completed ? '✓ ' : ''}{item.title}</Link>)}
    </nav>}
    {queryTopic && !linkedTopic && !linkedPanel && <p className="ip-notice ip-top-notice" role="status">这个选项地址未收录，已打开建模目录。</p>}
    <MobileWorkbenchPanes active={mobile} onSelect={(pane) => { if (pane === 'guide') setHelp(true); setMobile(pane) }} />
    <div className="ip-workspace">
      {state.display.manager && <IcepakModelManager state={state} open={open} select={(value) => dispatch({ type:'select',value })} changeObject={changeObject} />}
      <IcepakToolbars position="side" execute={execute} inspect={inspect} checked={checked} visible={visibleGroup} />
      <div className="ip-central">
        <IcepakViewport state={shownState} dispatch={dispatch} welcome={(kind) => {
          if (kind === 'quit') execute({ path:'file/quit',label:'Quit' })
          else if (kind === 'new') {
            if (showGuide) goStep(0)
            else execute({ path:'file/new',label:'New project' })
          } else execute({ path:'file/' + kind,label:kind === 'open' ? 'Open project' : 'Unpack project' })
        }} />
        <div className={'ip-dialog-layer ' + (dialogs.length ? 'ip-has-dialogs' : '')}>
          {dialogs.map((dialog,index) => <IcepakDialog key={(index === 0 && routeDialog ? route + ':' : '') + index + ':' + dialog.path + ':' + dialog.object}
            dialog={dialog} state={state} depth={index} top={index === dialogs.length-1}
            guide={index === 0 && routeDialog ? guide : undefined} inspect={inspect} close={close}
            portal={open} apply={apply} start={beginSolution} stop={() => dispatch({ type:'stop' })}
            generate={() => dispatch({ type:'mesh' })} preview={preview} />)}
        </div>
        <IcepakBottomPane state={state} dispatch={dispatch} command={runCommand} />
      </div>
      {help && <IcepakExplanationPane path={topic} step={stepParam ?? undefined} close={() => { setHelp(false); setMobile('graphics') }}
        wide={wide} resize={() => setWide(!wide)} open={openTopic} />}
    </div>
    {declaration && <div className="ip-declaration-scrim" onKeyDown={(event) => { if (event.key === 'Escape') setDeclaration(false) }}>
      <section role="dialog" aria-modal="true" aria-label="教学复刻声明">
        <h2>教学复刻声明</h2>
        <p>这是 CFD Assistant 的独立教学工作台，使用原创界面和图标，参照 Icepak Classic 2024 R2 的操作术语。所有网格、曲线和结果图层均用于教学演示。</p>
        <p>工程设置和结果请在实机上核验。</p>
        <button type="button" autoFocus onClick={() => setDeclaration(false)}>关闭</button>
      </section>
    </div>}
  </div>
}
