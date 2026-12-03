import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { MobileFullscreenButton } from '../components/MobileFullscreenButton'
import { estimateBusbar, validBusbarParameters } from '../calculators/comsolBusbarEstimate'
import { comsolSteps, newComsolModel, parameterInfo } from '../knowledge/comsolLesson'
import { comsolReferenceByPath, comsolReferenceLink } from '../knowledge/comsolReference'
import { parameterKeys, type ComsolLanguage, type ComsolModel, type Parameter, type Study } from '../models/comsolLesson'
import { comsolSlug } from '../models/comsolReference'
import { OPEN_GLOBAL_SEARCH_EVENT } from '../search/globalSearchIndex'
import { ComsolIcon } from './ComsolIcons'
import { couplingOptions, preferences } from './comsolDialogData'
import { comsolJson, downloadComsol, parseComsolModel, restoreComsolModel, saveComsolModel } from './comsolFiles'
import { modelNodes, type PlotMode } from './comsolModelTree'
import { physicsTabs } from './comsolRibbonData'
import { ComsolBottomPane } from './components/ComsolBottomPane'
import { estimateRows, idleRun, type TeachingRun } from './comsolRunData'
import { ComsolExplanationPane } from './components/ComsolExplanationPane'
import type { FieldBinding } from './components/ComsolFields'
import { ComsolModalDialogs, type ModalState } from './components/ComsolModalDialogs'
import { ComsolModelBuilder } from './components/ComsolModelBuilder'
import { ComsolRibbon } from './components/ComsolRibbon'
import { ComsolSettingsPane } from './components/ComsolSettingsPane'
import { ComsolViewport } from './components/ComsolViewport'
import { colorTables, defaultCamera, type Camera, type ColorTable } from './comsolViewData'
import './comsolWorkbench.css'

const dialogs = new Set(['wizard', 'preferences', 'material', 'statistics', 'builder', 'declaration', 'shortcuts', 'component', 'functions',
  'couplings', 'selections', 'windows', 'measure', 'study-dialog', 'color', 'addons', 'import-json', 'import-cad', 'import-mesh', 'import-data'])
const workTabs = ['graphics', 'tree', 'settings', 'explanation'] as const
type WorkTab = typeof workTabs[number]
const mainLinks = [['/', 'CFD Assistant'], ['/fluent-meshing', 'Fluent Meshing'], ['/fluent-guide', 'Fluent Solution'],
  ['/icepak-guide', 'Icepak 电子散热'], ['/comsol-guide', 'COMSOL 多物理场']]

function readPreferences(): ComsolModel['settings'] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem('cfd-comsol-preferences') ?? '{}')
    if (!stored || typeof stored !== 'object') return {}
    return Object.fromEntries(Object.entries(preferences).flatMap(([tab, specs]) => specs.flatMap(({ id, value, options }) => {
      const key = 'pref.' + tab + '.' + id
      const saved = (stored as ComsolModel['settings'])[key]
      return typeof saved === typeof value && (!options || options.includes(String(saved))) ? [[key, saved]] : []
    })))
  } catch { return {} }
}

export function ComsolWorkbench() {
  const location = useLocation()
  const navigate = useNavigate()
  const query = new URLSearchParams(location.search)
  const topic = query.get('topic') ?? undefined
  const routeTopic = topic ? comsolReferenceByPath.get(topic) : undefined
  const [targetKind, targetId, ...targetRest] = (routeTopic?.target ?? '').split(':')
  const stepIndex = comsolSteps.findIndex(({ id }) => id === query.get('step'))
  const step = comsolSteps[stepIndex]
  const [prefValues, setPrefValues] = useState(readPreferences)
  const [model, setModel] = useState(() => newComsolModel('busbar'))
  const [past, setPast] = useState<ComsolModel[]>([])
  const [future, setFuture] = useState<ComsolModel[]>([])
  const [run, setRun] = useState<TeachingRun>(idleRun)
  const [stale, setStale] = useState(false)
  const [evaluated, setEvaluated] = useState('')
  const [completed, setCompleted] = useState(0)
  const [messages, setMessages] = useState(['Busbar teaching model loaded.'])
  const [message, setMessage] = useState('')
  const [recording, setRecording] = useState(false)
  const [method, setMethod] = useState<string[]>([])
  const [picked, setPicked] = useState<{ key: string; id: string }>({ key: '', id: 'model' })
  const [ribbonChoice, setRibbonChoice] = useState({ key: '', tab: 'Home' })
  const [outputChoice, setOutputChoice] = useState({ key: '', tab: 'Messages' })
  const [modalChoice, setModalChoice] = useState<{ key: string; modal: ModalState | null }>(() => (
    !location.search && prefValues['pref.General.startup'] === true ? { key: location.key, modal: { kind: 'wizard' } } : { key: '', modal: null }
  ))
  const [language, setLanguage] = useState<ComsolLanguage>('both')
  const [guide, setGuide] = useState(true)
  const [explanation, setExplanation] = useState(true)
  const [wide, setWide] = useState(false)
  const [more, setMore] = useState(false)
  const [mobile, setMobile] = useState<WorkTab>(() => step || targetKind === 'settings-tab' ? 'settings' : topic && targetKind !== 'bottom' ? 'explanation' : 'graphics')
  const [camera, setCamera] = useState<Camera>(defaultCamera)
  const [selection, setSelection] = useState('')
  const [plotChoice, setPlotChoice] = useState<{ key: string; mode: PlotMode; node: string }>()
  const root = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const featureSerial = useRef(0)
  const nodes = modelNodes(model)
  const routeModal = targetKind === 'dialog'
    ? targetId === 'multiphysics' ? { kind: 'physics', tab: physicsTabs[1] } : { kind: targetId, tab: targetRest.join(':') || undefined }
    : targetKind === 'file' ? { kind: 'file', tab: targetId } : null
  const modal = modalChoice.key === location.key ? modalChoice.modal : routeModal
  const selected = picked.key === location.key ? picked.id : targetKind === 'node' ? targetId :
    targetKind === 'settings-tab' ? 'temperature' : step?.node ?? 'model'
  const node = nodes.find(({ id }) => id === selected) ?? nodes[0]
  const context = node.kind === 'plot' ? 'Plot' : node.id === 'wp1' || node.id === 'wp2' || node.parent === 'wp1' || node.parent === 'wp2' ? 'Work Plane / Sketch' : ''
  const ribbonTab = ribbonChoice.key === location.key ? ribbonChoice.tab : targetKind === 'ribbon' ? targetId : targetKind === 'file' ? 'File' : context || 'Home'
  const output = outputChoice.key === location.key ? outputChoice.tab : targetKind === 'bottom' ? targetId : 'Messages'
  const currentPlot = plotChoice?.key === location.key && plotChoice.node === node.id ? plotChoice.mode : node.plot ?? 'geometry'
  const current = run.phase === 'complete' && !stale && Boolean(run.estimate)
  const estimate = estimateBusbar(model)
  const digits = Number(prefValues['pref.Results.digits'] ?? 4)
  const selectedPalette = model.settings[node.id + '.colors'] ?? prefValues['pref.Graphics and Plot Windows.palette']
  const colors = typeof selectedPalette === 'string' && Object.hasOwn(colorTables, selectedPalette) ? selectedPalette as ColorTable : 'RainbowLight'
  const compact = prefValues['pref.User Interface.density'] === 'Compact'

  useEffect(() => () => window.clearInterval(timer.current), [])

  const notify = (text: string) => { setMessage(text); setMessages((list) => [...list.slice(-39), text]) }
  const showModal = (kind: string, tab?: string) => { setMessage(''); setModalChoice({ key: location.key, modal: { kind, tab } }) }
  const closeModal = () => { setModalChoice({ key: location.key, modal: null }); setMessage('') }
  const outputTab = (tab: string) => setOutputChoice({ key: location.key, tab })
  const selectNode = (id: string, switchView = false) => {
    const target = nodes.find((item) => item.id === id)
    setPicked({ key: location.key, id })
    setPlotChoice(undefined)
    if (target?.kind === 'plot') setRibbonChoice({ key: location.key, tab: 'Plot' })
    else if (id === 'wp1' || id === 'wp2') setRibbonChoice({ key: location.key, tab: 'Work Plane / Sketch' })
    else if (['Plot', 'Work Plane / Sketch', 'File'].includes(ribbonTab)) setRibbonChoice({ key: location.key, tab: 'Home' })
    if (switchView) setMobile(target?.plot ? 'graphics' : 'settings')
  }
  const stop = () => {
    window.clearInterval(timer.current)
    timer.current = undefined
    setRun((previous) => previous.phase !== 'running' ? previous : { ...previous, phase: 'stopped', log: [...previous.log, 'Teaching compute stopped.'] })
  }
  const invalidate = (stage: number) => {
    stop()
    setStale(true)
    setEvaluated('')
    setCompleted((previous) => Math.min(previous, stage))
  }
  const commit = (patch: Partial<ComsolModel>, stage = 6, affectsResult = true) => {
    setPast((history) => [...history.slice(-39), model])
    setFuture([])
    setModel({ ...model, ...patch })
    if (affectsResult) invalidate(stage)
  }
  const shiftHistory = (undo: boolean) => {
    const source = undo ? past : future
    const previous = source.at(-1)
    if (!previous) return
    setModel(previous)
    if (undo) { setPast(source.slice(0, -1)); setFuture([...future, model]) }
    else { setFuture(source.slice(0, -1)); setPast([...past, model]) }
    invalidate(1)
    notify(undo ? 'Undo · previous model settings restored.' : 'Redo · model settings reapplied.')
  }
  const binding: FieldBinding = {
    get: (key, fallback) => model.settings[key] ?? fallback,
    set: (key, value) => {
      const presentation = /^(share|app|addon)\./.test(key) || node.kind === 'plot' || key.endsWith('.label')
      commit({ settings: { ...model.settings, [key]: value }, ...(!presentation && node.kind === 'geometry' ? { geometryBuilt: false, meshBuilt: false } : {}) },
        node.kind === 'geometry' ? 2 : node.kind === 'material' ? 3 : node.kind === 'physics' ? 4 : 6, !presentation)
    },
  }
  const defaults: FieldBinding = {
    get: (key, fallback) => prefValues[key] ?? fallback,
    set: (key, value) => {
      const next = { ...prefValues, [key]: value }
      setPrefValues(next)
      if (key === 'pref.Graphics and Plot Windows.light') setCamera((previous) => ({ ...previous, light: Boolean(value) }))
      try { localStorage.setItem('cfd-comsol-preferences', JSON.stringify(next)) } catch { notify('Browser preference storage is unavailable.') }
    },
  }
  function load(next: ComsolModel) {
    stop()
    setModel(next)
    setPast([]); setFuture([]); setRun(idleRun); setStale(false); setCompleted(0); setEvaluated(''); setSelection('')
    setCamera({ ...defaultCamera, light: defaults.get('pref.Graphics and Plot Windows.light', true) === true })
    setPicked({ key: location.key, id: 'model' })
    setRibbonChoice({ key: location.key, tab: 'Home' })
    setPlotChoice(undefined)
    setMobile('graphics')
    outputTab('Messages')
    closeModal()
    setMessages(['Loaded ' + next.name])
  }
  function create(sample: ComsolModel['sample']) {
    const next = newComsolModel(sample)
    const size = defaults.get('pref.Mesh.size', 'Normal') as ComsolModel['size']
    load({ ...next, size, settings: {
      'geometry.lengthUnit': defaults.get('pref.General.units', 'SI') === 'CGS' ? 'cm' : 'mm',
      'union.interior': defaults.get('pref.Geometry.internal', true),
      'geometry.repairTolerance': defaults.get('pref.Geometry.tolerance', 0.000001),
    } })
  }
  function addFeature(parent: string, label: string, mode?: PlotMode) {
    let id: string
    do { id = 'feature-' + ++featureSerial.current } while (model.features.some((feature) => feature.id === id))
    const number = model.features.filter((feature) => feature.parent === parent && feature.label.startsWith(label + ' ')).length + 1
    const geometry = parent === 'geometry' || parent === 'wp1' || parent === 'wp2'
    const mesh = parent === 'mesh'
    commit({ features: [...model.features, { id, parent, label: label + ' ' + number }],
      ...(mode ? { settings: { ...model.settings, [id + '.plot-mode']: mode } } : {}),
      ...(geometry ? { geometryBuilt: false, meshBuilt: false } : mesh ? { meshBuilt: false } : {}) }, geometry ? 2 : mesh ? 5 : 4, !mode)
    setPicked({ key: location.key, id })
    if (mode) setPlotChoice({ key: location.key, mode, node: id })
    notify(label + ' added.')
  }
  function setPhysics(name: string, coupled: boolean) {
    const required = coupled ? couplingOptions.find(([item]) => item === name)?.[2] ?? [] : [name]
    const physics = [...new Set([...model.physics, ...required])]
    const fluid = physics.includes('Laminar Flow')
    const materials = fluid ? [...new Set([...model.materials, 'Air'])] : model.materials
    const couplings = coupled ? [...new Set([...model.couplings, name])] : model.couplings
    commit({ physics, materials, couplings, meshBuilt: false, deleted: model.deleted.filter((id) => !['ec', 'ht', 'spf', 'multiphysics', 'emh', 'nitf'].includes(id)) }, 4)
    notify(name + ' added to Component 1.')
  }
  function compute() {
    if (timer.current !== undefined) return
    if (!validBusbarParameters(model.parameters)) { notify('参数超出教学输入范围。请检查 Parameters 1。'); outputTab('Messages'); return }
    if (!model.geometryBuilt || !model.meshBuilt) { notify('先构建几何和网格，再运行 Compute。'); outputTab('Messages'); return }
    if (!model.physics.includes('Electric Currents') || !model.physics.includes('Heat Transfer in Solids') || !model.couplings.includes('Joule Heating')) {
      notify('此估算需要 Electric Currents、Heat Transfer in Solids 和 Joule Heating。'); outputTab('Messages'); return
    }
    setEvaluated('')
    setStale(false)
    outputTab('Progress')
    const solver = model.linear === 'Direct' ? model.settings['solver.pardiso'] ?? 'PARDISO' : model.settings['solver.gmres'] ?? 'GMRES'
    const trace = ['Teaching solve · illustrative sequence', 'Assembly · ' + model.study + ' · ' + estimate.elements + ' estimated elements',
      'Degrees of freedom: ' + estimate.dof + ' (estimated)',
      'Execution preview: ' + defaults.get('pref.Multicore and Cluster.host', 'Local (demo)') + ' · threads ' + defaults.get('pref.Multicore and Cluster.threads', 4),
      'Linear solver: ' + solver + ' · ' + model.coupling, 'Newton iterations · sample relative error', 'Back-substitution and derived values', 'Teaching estimate complete.']
    const brief = model.settings['solver.level'] === 'Brief'
    const log = (progress: number) => (brief ? [trace[0], trace[4], trace[7]] : trace).slice(0, progress === 100 ? trace.length : 1 + Math.floor(progress / 15))
    setRun({ phase: 'running', progress: 0, estimate, log: log(0) })
    let progress = 0
    timer.current = window.setInterval(() => {
      progress += 10
      setRun({ phase: progress === 100 ? 'complete' : 'running', progress, estimate, log: log(progress) })
      if (progress !== 100) return
      window.clearInterval(timer.current)
      timer.current = undefined
      notify('Compute complete · teaching estimate available.')
      if (defaults.get('pref.Results.plots', true) === true) selectNode('temperature')
    }, 120)
  }
  const dataForExport = (tableOnly: boolean) => {
    const source = tableOnly ? 'Derived values' : binding.get('share.quantity', 'Derived values')
    const snapshot = run.estimate ?? estimate
    const rows = source === 'Parametric sweep' ? [[snapshot.sweepKey, 'Maximum temperature (K)'], ...snapshot.sweep.map(({ x, y }) => [x, y])]
      : source === 'Convergence' ? [['Iteration', 'log10 relative error'], ...snapshot.convergence.map(({ x, y }) => [x, y])]
        : [['Teaching estimate', 'Value', 'Unit'], ...estimateRows(snapshot, digits)]
    const sep = tableOnly ? ',' : { Comma: ',', Semicolon: ';', Tab: '\t' }[String(binding.get('share.delimiter', 'Comma'))] ?? ','
    return rows.map((row) => row.join(sep)).join('\r\n')
  }
  const exportName = () => String(defaults.get('pref.Files.filename', 'busbar')).trim() || 'busbar'
  const exportCsv = (tableOnly: boolean) => downloadComsol(exportName() + (stale ? '-stale' : current ? '' : '-preview') + '.csv',
    dataForExport(tableOnly), 'text/csv;charset=utf-8')
  function snapshot(withOptions: boolean) {
    const visible = root.current?.querySelector('.cs-sweep-chart svg') ?? root.current?.querySelector('[data-comsol-scene]')
    if (!visible) return
    const copy = visible.cloneNode(true) as SVGElement
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    if (withOptions && !binding.get('share.background', true)) copy.querySelector('[data-scene-background]')?.remove()
    const name = withOptions ? String(binding.get('share.name', exportName())) : exportName()
    downloadComsol((name || 'busbar') + '.svg', copy.outerHTML, 'image/svg+xml')
    notify('Graphics snapshot exported.')
  }
  function exportResult(tab: string) {
    if (tab === 'Image') { snapshot(true); return }
    if (tab === 'Data') { exportCsv(false); notify('Teaching data exported.'); return }
    if (tab === 'Animation') {
      const frames = Number(binding.get('share.frames', '12'))
      downloadComsol(exportName() + '-animation.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><path fill="#bf7b56" d="M32 109h96V49h19v80H32z"><animateTransform attributeName="transform" type="rotate" from="0 90 90" to="360 90 90" dur="' + (frames * 0.17) + 's" repeatCount="indefinite"/></path><text x="8" y="166" font-size="9">Busbar teaching animation</text></svg>', 'image/svg+xml')
    } else {
      const withUnits = binding.get('share.units', true)
      const inputs = parameterKeys.map((key) => key + ' = ' + model.parameters[key] + (withUnits ? ' ' + parameterInfo[key].unit : ''))
      const values = binding.get('share.include', true) ? estimateRows(run.estimate ?? estimate, digits).map((row) => row.join(' ')) : []
      downloadComsol(exportName() + '-report.txt', [binding.get('share.title', 'Busbar teaching report'), model.name,
        current ? 'Teaching estimate · current' : 'Teaching estimate · preview or stale', ...inputs, ...values].join('\n'), 'text/plain')
    }
    notify(tab + ' exported.')
  }
  function chooseRibbon(tab: string) {
    setRibbonChoice({ key: location.key, tab })
    if (tab === 'File') showModal('file')
  }
  function editParameter(key: Parameter, value: number) {
    const geometry = key === 'L' || key === 'tbb' || key === 'wbb'
    commit({ parameters: { ...model.parameters, [key]: value }, ...(geometry ? { geometryBuilt: false, meshBuilt: false } : {}) }, 1)
  }
  const deleteSelected = () => {
    if (['model', 'component', 'global', 'parameters', 'geometry', 'study', 'results', 'mesh', 'materials', 'definitions', 'multiphysics'].includes(node.id)) {
      notify('Core model nodes remain available in the teaching model.'); return
    }
    const material = model.materials.find((item) => node.id === 'mat-' + comsolSlug(item))
    const physicsName = { ec: 'Electric Currents', ht: 'Heat Transfer in Solids', spf: 'Laminar Flow' }[node.id]
    const couplingName = { emh: 'Joule Heating', nitf: 'Nonisothermal Flow' }[node.id]
    commit({ deleted: [...model.deleted, node.id],
      ...(material ? { materials: model.materials.filter((name) => name !== material) } : {}),
      ...(physicsName ? { physics: model.physics.filter((name) => name !== physicsName) } : {}),
      ...(couplingName ? { couplings: model.couplings.filter((name) => name !== couplingName) } : {}),
      ...(node.id === 'ambient-radiation' ? { radiation: false } : {}),
      ...(node.kind === 'geometry' ? { geometryBuilt: false, meshBuilt: false } : node.kind === 'mesh' ? { meshBuilt: false } : {}) }, 2)
    selectNode(node.parent)
    notify(node.label + ' removed.')
  }
  function execute(action: string, label: string) {
    if (recording && action !== 'record') setMethod((lines) => [...lines.slice(-99), label + ' · ' + action])
    const i = action.indexOf(':')
    const key = i < 0 ? action : action.slice(0, i)
    const value = i < 0 ? '' : action.slice(i + 1)
    switch (key) {
      case 'file': case 'share': case 'builder': showModal(key, value || undefined); return
      case 'dialog': execute(value, label); return
      case 'node': closeModal(); selectNode(value, true); return
      case 'ribbon': chooseRibbon(value); return
      case 'settings-tab': navigate(comsolReferenceLink('plot/' + comsolSlug(value))); setMobile('settings'); return
      case 'bottom': outputTab(value); closeModal(); setMobile('graphics'); return
      case 'window': setMobile(value as WorkTab); if (value === 'explanation') setExplanation(true); closeModal(); return
      case 'reset-desktop': setCamera(defaultCamera); setExplanation(true); setWide(false); setMobile('graphics'); outputTab('Messages'); return
      case 'compute': compute(); return
      case 'blank': case 'sample': case 'sample-channel': create(key === 'blank' ? 'blank' : key === 'sample' ? 'busbar' : 'channel'); return
      case 'restore': try {
        const saved = restoreComsolModel()
        if (saved) load(saved); else notify('No valid teaching model is saved in this browser.')
        return
      } catch { notify('Browser model storage is unavailable.'); return }
      case 'save': try {
        if (!validBusbarParameters(model.parameters)) { notify('Correct the parameter inputs before saving.'); return }
        saveComsolModel(model); notify('Teaching model saved in this browser.')
        return
      } catch { notify('Browser model storage is unavailable.'); return }
      case 'json':
        if (!validBusbarParameters(model.parameters)) { notify('Correct the parameter inputs before exporting.'); return }
        downloadComsol(exportName() + '.json', comsolJson(model, Boolean(defaults.get('pref.Files.json', true))), 'application/json'); return
      case 'undo': shiftHistory(true); return
      case 'redo': shiftHistory(false); return
      case 'delete': deleteSelected(); return
      case 'snapshot': snapshot(false); return
      case 'export': exportResult(value); return
      case 'physics': showModal('physics', value || physicsTabs[0]); return
      case 'multiphysics': showModal('physics', physicsTabs[1]); return
      case 'enable': case 'couple': setPhysics(value, key === 'couple'); return
      case 'feature': {
        const [physics, id] = value.split(':')
        const name = { ec: 'Electric Currents', ht: 'Heat Transfer in Solids', spf: 'Laminar Flow' }[physics]
        if (name && !model.physics.includes(name)) setPhysics(name, false)
        selectNode(id, true)
        return
      }
      case 'mat': case 'blank-material': {
        const name = value || 'User Material ' + (model.materials.length + 1)
        const id = 'mat-' + comsolSlug(name)
        const custom = String(binding.get('material.custom-name', 'User Material')) === name
        const settings = custom ? { ...model.settings, ...Object.fromEntries(Array.from({ length: 4 }, (_, n) => [id + '.property' + n, binding.get('custom.property' + n, 0)])) } : model.settings
        commit({ materials: [...new Set([...model.materials, name])], settings }, 3)
        selectNode(id, true); notify(name + ' assigned.'); return
      }
      case 'add-component': commit({ components: [...model.components, value as ComsolModel['dimension']] }, 0); closeModal(); selectNode('component-' + (model.components.length + 2), true); return
      case 'add':
        if (value === 'ht' && !model.physics.includes('Heat Transfer in Solids')) { showModal('physics'); return }
        closeModal(); addFeature(value, label); return
      case 'sketch': addFeature(node.id === 'wp2' || node.parent === 'wp2' ? 'wp2' : 'wp1', label); return
      case 'radiation': commit({ radiation: !model.radiation, deleted: model.deleted.filter((id) => id !== 'ambient-radiation') }, 4); selectNode(model.radiation ? 'ht' : 'ambient-radiation', true); return
      case 'geometry': case 'geometry-selected':
        if (!validBusbarParameters(model.parameters)) { notify('Check geometry and parameter inputs before building.'); return }
        commit({ geometryBuilt: true, meshBuilt: false }, 2); setPlotChoice({ key: location.key, mode: 'geometry', node: node.id });
        notify(key === 'geometry-selected' ? 'Geometry built through ' + node.label + '.' : 'Geometry sequence built.'); return
      case 'mesh':
        if (!model.geometryBuilt) { notify('Build the geometry before creating a mesh.'); return }
        commit({ meshBuilt: true }, 5); selectNode('mesh')
        if (defaults.get('pref.Mesh.showmesh', true) === true) setMobile('graphics')
        else setPlotChoice({ key: location.key, mode: 'geometry', node: 'mesh' })
        notify('Teaching mesh built · ' + estimate.elements + ' estimated elements.'); return
      case 'clear-mesh': commit({ meshBuilt: false }, 5); notify('Mesh cleared.'); return
      case 'mesh-mode': case 'mesh-layers':
        commit({ meshMode: value === 'Physics-controlled' ? 'Physics-controlled' : 'User-controlled', meshBuilt: false,
          deleted: model.deleted.filter((id) => id !== 'layers') }, 5)
        selectNode(key === 'mesh-layers' ? 'layers' : 'mesh', true); return
      case 'view': setPlotChoice({ key: location.key, mode: value as PlotMode, node: node.id }); setMobile('graphics'); return
      case 'study': {
        const isSweep = value === 'Parametric Sweep'
        commit({ study: isSweep ? model.study : value as Study, sweep: isSweep || model.sweep }, 6)
        closeModal(); selectNode(isSweep ? 'sweep' : 'study-step', true); return
      }
      case 'solver':
        if (value === 'Fully Coupled' || value === 'Segregated') commit({ coupling: value }, 6)
        showModal('solver', value === 'Fully Coupled' || value === 'Segregated' ? 'Fully Coupled / Segregated' : value || undefined); return
      case 'initial':
        setRun((old) => ({ ...old, log: [...old.log, 'Initial teaching values: V = 0 V, T = ' + model.parameters.Tamb + ' K.'] })); outputTab('Log'); return
      case 'plot': case 'plot-selected': setPlotChoice({ key: location.key, node: node.id, mode: node.plot ?? currentPlot }); setMobile('graphics'); return
      case 'plot-add': case 'plot-feature':
        addFeature(key === 'plot-feature' && node.kind === 'plot' ? node.id : 'results', label, value as PlotMode)
        setMobile('graphics'); return
      case 'evaluate':
        outputTab('Table 1'); setMobile('graphics')
        if (!current || !run.estimate) { notify('Run Compute before evaluating the current model.'); return }
        setEvaluated((node.id === 'integration' ? 'Estimated heat removal = ' + run.estimate.power.toPrecision(4) + ' W'
          : node.id === 'evaluation' ? 'Estimated terminal current = ' + run.estimate.current.toPrecision(4) + ' A'
            : 'Estimated volume maximum = ' + run.estimate.max.toPrecision(4) + ' K')); return
      case 'record': setRecording(!recording); showModal('builder', 'Method Editor'); return
      case 'compact': setPast([]); setFuture([]); setMethod((lines) => lines.filter((line, index) => index === 0 || line !== lines[index - 1])); notify('Operation history compacted.'); return
      case 'java':
        downloadComsol('BusbarTeachingParameters.java', 'final class BusbarTeachingParameters {\n' +
          parameterKeys.map((parameter) => '    static final double ' + parameter + ' = ' + model.parameters[parameter] + ';').join('\n') + '\n}\n', 'text/plain'); return
      default: if (dialogs.has(key)) showModal(key, value || undefined)
    }
  }
  function graphicsTool(action: string) {
    if (action === 'snapshot') { snapshot(false); return }
    if (action === 'default') { setCamera(defaultCamera); return }
    if (action === 'extents') { setCamera({ ...camera, zoom: 1, centerX: 0, centerY: 0, box: false }); return }
    if (action === 'zoom-in' || action === 'zoom-out') { setCamera({ ...camera, zoom: Math.max(0.45, Math.min(3, camera.zoom * (action === 'zoom-in' ? 1.2 : 1 / 1.2))) }); return }
    if (action === 'xy' || action === 'yz' || action === 'zx') {
      setCamera({ ...camera, yaw: action === 'yz' ? Math.PI / 2 : 0, pitch: action === 'xy' ? Math.PI / 2 : 0 }); return
    }
    if (action === 'Domains' || action === 'Boundaries') setCamera({ ...camera, mode: action })
    if (action === 'box' || action === 'wire' || action === 'transparent' || action === 'clip' || action === 'light') setCamera({ ...camera, [action]: !camera[action] })
  }
  async function importFile(file: File, kind: string) {
    if (!defaults.get('pref.Security.import', true)) return 'Teaching imports disabled in Preferences.'
    if (file.size > 2 * 1024 * 1024) return 'Choose a teaching file under 2 MiB.'
    try {
      const text = await file.text()
      if (kind === 'import-json') {
        const imported = parseComsolModel(text)
        if (!imported) return 'Invalid CFD Assistant teaching model.'
        if (past.length && defaults.get('pref.Security.confirm', true) && !window.confirm('Replace the edited teaching model?')) return 'Current model kept.'
        load(imported); return 'Teaching model imported.'
      }
      const lines = text.split(/\r?\n/).filter((line) => line.trim()).length
      notify(file.name + ' · ' + lines + ' nonempty preview lines.')
      return file.name + ' · ' + file.size + ' bytes · ' + lines + ' nonempty lines. 教学文件预览。'
    } catch { return 'Could not read selected file.' }
  }
  function finishWizard(dimension: ComsolModel['dimension'], selectedPhysics: string[], study: Study) {
    const busbar = dimension === '3D' && selectedPhysics.includes('Joule Heating')
    const sample = busbar ? 'busbar' : 'blank'
    const fluid = selectedPhysics.includes('Laminar Flow')
    const fresh = newComsolModel(sample)
    load({ ...fresh, dimension, study, sweep: study === 'Parametric Sweep',
      physics: selectedPhysics.filter((name) => name !== 'Joule Heating'),
      materials: [...fresh.materials, ...(fluid ? ['Air'] : [])], couplings: busbar || selectedPhysics.includes('Joule Heating') ? ['Joule Heating'] : [] })
  }
  function continueGuide() {
    const valid = [model.dimension === '3D', validBusbarParameters(model.parameters), model.geometryBuilt,
      model.materials.includes('Copper') && model.materials.includes('Titanium beta-21S'),
      model.physics.includes('Electric Currents') && model.physics.includes('Heat Transfer in Solids') && model.couplings.includes('Joule Heating'),
      model.meshBuilt, current, current && !!evaluated]
    const i = Math.max(0, stepIndex)
    if (!valid[i]) { notify(comsolSteps[i].check); return }
    setCompleted((previous) => i <= previous ? Math.max(previous, i + 1) : previous)
    if (i < comsolSteps.length - 1) navigate('?step=' + comsolSteps[i + 1].id)
    else notify('母排教学流程完成。')
  }

  return <div className={'cs-workbench' + (compact ? ' cs-compact' : '')} ref={root} onKeyDown={(event) => {
    if (event.key === 'F8') { event.preventDefault(); compute() }
  }}>
    <div className="cs-app-bar">
      <nav aria-label="学习工作台切换">{mainLinks.map(([href, label]) => <Link key={href} to={href} aria-current={href === '/comsol-guide' ? 'page' : undefined}>{label}</Link>)}</nav>
      <div className="cs-app-actions">
        <button onClick={() => window.dispatchEvent(new Event(OPEN_GLOBAL_SEARCH_EVENT))}>全站搜索</button>
        <button onClick={() => showModal('declaration')}>教学复刻声明</button>
        <button onClick={() => showModal('wizard')}>Model Wizard</button>
        <button aria-pressed={guide} onClick={() => setGuide(!guide)}>8-Step Guide</button>
        <button onClick={() => { create('busbar'); navigate('/comsol-guide') }}>Reset Model</button>
        <button aria-pressed={explanation} onClick={() => { setExplanation(!explanation); if (mobile === 'explanation') setMobile('graphics') }}>教学说明</button>
        <label><span className="cs-sr">Language</span><select value={language} onChange={(event) => setLanguage(event.target.value as ComsolLanguage)}><option value="en">English</option><option value="both">双语</option><option value="zh">简体中文</option></select></label>
        <MobileFullscreenButton />
      </div>
    </div>
    <header className="cs-title">
      <div className="cs-brand"><ComsolIcon name="model" size={35} /><div><h1>COMSOL Multiphysics 6.3</h1><span>{model.name} · Teaching Workbench</span></div></div>
      <div className="cs-qat" aria-label="Quick Access Toolbar">
        {([['New','file','wizard'],['Open','open','file:Open'],['Save','save','save'],['Undo','undo','undo'],['Redo','redo','redo'],
          ['Delete','delete','delete'],['Find','find','find'],['Compute','compute','compute']] as const).map(([label, icon, action]) =>
          <button key={label} aria-label={label + ' (QAT)'} title={label} onClick={() => {
            if (action === 'find') { setMobile('tree'); window.requestAnimationFrame(() => root.current?.querySelector<HTMLInputElement>('[aria-label="Filter tree"]')?.focus()) }
            else execute(action, label)
          }} disabled={action === 'undo' ? !past.length : action === 'redo' ? !future.length : undefined}><ComsolIcon name={icon} size={19} /></button>)}
        {run.phase === 'running' && <strong className="cs-run-pill">{run.progress}%</strong>}
      </div>
    </header>
    <ComsolRibbon active={ribbonTab} context={context || (targetKind === 'ribbon' && ['Plot', 'Work Plane / Sketch'].includes(targetId) ? targetId : '')}
      language={language} choose={chooseRibbon} execute={execute} />
    {guide && <section className="cs-guide" aria-label="8-Step Guide">
      <nav aria-label="Busbar walkthrough">{comsolSteps.map((item, i) => <Link key={item.id} to={'?step=' + item.id}
        aria-current={i === stepIndex ? 'step' : undefined} onClick={() => { setMobile('settings'); setExplanation(true) }}><span>{i < completed ? '✓' : i + 1}</span>{language === 'en' ? item.en : item.title}</Link>)}</nav>
      {step && <div className="cs-guide-action"><p>{step.instruction}</p><button className="cs-primary" onClick={continueGuide}>{stepIndex === 7 ? 'Finish Guide' : 'Validate & Continue'}</button></div>}
    </section>}
    <nav className="cs-mobile-nav" aria-label="Workbench panes">{workTabs.filter((tab) => tab !== 'explanation' || explanation).map((tab, n) =>
      <button key={tab} aria-pressed={mobile === tab} onClick={() => setMobile(tab)}>{['Graphics', 'Model Builder', 'Settings', '教学说明'][n]}</button>)}</nav>
    <div className={'cs-desktop' + (explanation ? wide ? ' cs-wide' : '' : ' cs-no-explanation')} data-mobile-view={mobile}>
      <ComsolModelBuilder nodes={nodes.map((item) => ({ ...item, label: String(model.settings[item.id + '.label'] ?? item.label) }))} selected={node.id}
        more={more} language={language} onSelect={(id) => selectNode(id, true)} toggleMore={() => setMore(!more)} onDelete={deleteSelected} />
      <ComsolSettingsPane key={location.key + '/' + node.id} node={{ ...node, label: String(model.settings[node.id + '.label'] ?? node.label) }} model={model}
        more={more} binding={binding} update={commit} editParameter={editParameter} execute={execute}
        tabOverride={targetKind === 'settings-tab' ? targetId : ''} selection={selection} choose={setSelection} />
      <div className="cs-graphics-column">
        <ComsolViewport model={model} estimate={run.estimate && current ? run.estimate : estimate} current={current} plot={currentPlot} colors={colors}
          camera={camera} selection={selection} changeCamera={setCamera} choose={setSelection} tool={graphicsTool} plotId={node.id} />
        <ComsolBottomPane tab={output} setTab={outputTab} run={run} messages={messages} selection={selection} language={language}
          fluid={model.physics.includes('Laminar Flow')} stale={stale} onStop={stop} choose={setSelection} exportCsv={() => exportCsv(true)} evaluated={evaluated} digits={digits} />
      </div>
      {explanation && <ComsolExplanationPane key={topic ?? 'node'} node={node} topic={routeTopic?.path} missing={!!topic && !routeTopic} step={step}
        language={language} wide={wide} widen={() => setWide(!wide)} close={() => { setExplanation(false); setMobile('graphics') }}
        openTopic={(path) => { setMobile('explanation'); navigate(comsolReferenceLink(path)) }} locate={(target) => execute(target, 'Locate topic')} />}
    </div>
    <footer className="cs-status"><span role="status">{message || 'Teaching model · ' + (model.geometryBuilt ? 'Geometry built' : 'Geometry preview')}</span>
      <strong>{current ? 'Result current' : stale && run.estimate ? 'Result stale' : '教学估算'}</strong></footer>
    {modal && <ComsolModalDialogs key={modal.kind + '/' + modal.tab} modal={modal} model={model} estimate={estimate} language={language}
      close={closeModal} execute={execute} binding={binding} defaults={defaults} update={commit} done={finishWizard}
      importFile={importFile} method={method} commandMessage={message} />}
  </div>
}
