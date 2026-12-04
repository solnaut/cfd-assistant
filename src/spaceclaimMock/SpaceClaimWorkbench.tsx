import { useEffect, useRef, useState } from 'react'
import { WorkbenchSwitcher } from '../components/WorkbenchSwitcher'
import { Link, useSearchParams } from 'react-router-dom'
import { MobileFullscreenButton } from '../components/MobileFullscreenButton'
import { estimateSpaceClaimGeometry } from '../calculators/spaceclaimGeometryEstimate'
import { defects, documentName, spaceclaimSteps } from '../knowledge/spaceclaimLesson'
import { resolveSpaceClaimTarget, ribbonTopic, spaceclaimReference } from '../knowledge/spaceclaimReference'
import { dialogTabs, ribbonGroups, ribbonTabs, type DialogKind, type RibbonTab, type SelectionFilter } from '../knowledge/spaceclaimReference/catalog'
import { defaultPreferences, optionsKey, readPreferences } from '../knowledge/spaceclaimReference/dialogLessons'
import { defectKeys, nodeKeys, type CadMode, type Defect, type Face, type Language, type NodeId, type Parameter, type SpaceClaimLesson, type Topology, type View } from '../models/spaceclaimLesson'
import { type SpaceClaimReference } from '../models/spaceclaimReference'
import { OPEN_GLOBAL_SEARCH_EVENT } from '../search/globalSearchIndex'
import { copyToClipboard } from '../utils/clipboard'
import { SpaceClaimExplanationPane } from './SpaceClaimExplanationPane'
import { SpaceClaimIcon } from './SpaceClaimIcons'
import { SpaceClaimModalDialogs, type EnclosureDraft, type OpenDialog } from './SpaceClaimModalDialogs'
import { ParameterInput, SpaceClaimBottom, SpaceClaimManager, SpaceClaimProperties, TopologyField, type ChangeLesson } from './SpaceClaimPanels'
import { SpaceClaimTabs } from './SpaceClaimTabs'
import { localize } from './spaceclaimLanguage'
import { SpaceClaimViewport, type CommandPreview, type SketchMark, type ViewDisplay } from './SpaceClaimViewport'
import { cameraViews, displayStyles, type DisplayStyle } from './spaceclaimScene'
import { caps, initialLesson, lessonStorageKey, parseSpaceClaimLesson, playTeachingScript, repairTools, scriptHeader, scriptLine, spaceclaimJson } from './spaceclaimState'
import { getToolSpec, type ToolGuideItem } from './spaceclaimToolOptions'
import './spaceclaimWorkbench.css'

const qat = ['New', 'Open', 'Save', 'Undo', 'Redo', 'Check Geometry', 'Share Topology', 'Find']
const defaultDisplay: ViewDisplay = { style: 'Shaded', perspective: true, grid: true, edges: false, axes: true, origin: false, palette: 'Steel', clip: false }
const demoSketchTools = ['Line', 'Rectangle', 'Circle', 'Spline']
const initialMessage = 'valve_manifold.scdoc · 已打开三通阀组教学装配'

type Timeline = { past: SpaceClaimLesson[]; present: SpaceClaimLesson; future: SpaceClaimLesson[] }
const cleanTimeline = (): Timeline => ({ past: [], present: initialLesson(), future: [] })

function download(name: string, content: string, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function initialNavigation(params: URLSearchParams) {
  const stepIndex = spaceclaimSteps.findIndex(({ id }) => id === params.get('step'))
  const entry = spaceclaimReference.find(({ id }) => id === params.get('topic'))
    ?? (stepIndex >= 0 ? spaceclaimReference.find(({ id }) => id === 'step-' + spaceclaimSteps[stepIndex].id) : undefined)
    ?? spaceclaimReference.find(({ id }) => id === 'node-housing') as SpaceClaimReference
  return { entry, stepIndex, target: params.has('topic') || stepIndex >= 0 ? resolveSpaceClaimTarget(entry.target) : undefined }
}

function initialTool(navigation: ReturnType<typeof initialNavigation>) {
  return navigation.target?.kind === 'ribbon' ? navigation.target.sub ?? 'Select' : 'Select'
}

export function SpaceClaimWorkbench() {
  const [params, setParams] = useSearchParams()
  const [navigation] = useState(() => initialNavigation(params))
  const [appliedQuery, setAppliedQuery] = useState(params.toString())
  const [preferences, setPreferences] = useState(readPreferences)
  const [timeline, setTimeline] = useState(cleanTimeline)
  const model = timeline.present
  const metrics = estimateSpaceClaimGeometry(model)
  const [language, setLanguage] = useState<Language>('both')
  const [ribbon, setRibbon] = useState<RibbonTab>(navigation.target?.kind === 'ribbon' ? navigation.target.value : 'Design')
  const [manager, setManager] = useState(navigation.target?.kind === 'manager' ? navigation.target.value : 'Structure')
  const [propertyTab, setPropertyTab] = useState(navigation.target?.kind === 'node' ? 'Properties' : 'Options')
  const [bottom, setBottom] = useState(navigation.target?.kind === 'bottom' ? navigation.target.value : 'Messages')
  const [node, setNode] = useState<NodeId>(navigation.target?.kind === 'node' ? navigation.target.value as NodeId : 'document')
  const [topic, setTopic] = useState(navigation.entry)
  const [dialog, setDialog] = useState<OpenDialog | null>(() => navigation.target?.kind === 'dialog'
    ? { kind: navigation.target.value, tab: navigation.target.sub ?? dialogTabs[navigation.target.value][0] }
    : navigation.target?.kind === 'ribbon' && navigation.target.value === 'File' ? { kind: 'File Backstage', tab: 'New' } : null)
  const [guide, setGuide] = useState(navigation.stepIndex >= 0)
  const [step, setStep] = useState(Math.max(0, navigation.stepIndex))
  const [notes, setNotes] = useState(true)
  const [messages, setMessages] = useState([initialMessage])
  const [tool, setTool] = useState(initialTool(navigation))
  const [mode, setMode] = useState<CadMode>(navigation.target?.kind === 'manager' && navigation.target.sub === 'Section X-Z' ? 'Section Mode' : '3D Mode')
  const [view, setView] = useState<View>(() => navigation.target?.kind === 'manager' && navigation.target.value === 'Views'
    && navigation.target.sub && Object.hasOwn(cameraViews, navigation.target.sub) ? navigation.target.sub as View : preferences.Popular as View)
  const [camera, setCamera] = useState(() => cameraViews[view])
  const [display, setDisplay] = useState(defaultDisplay)
  const [filter, setFilter] = useState<SelectionFilter | ''>(() => navigation.target?.kind === 'manager' && navigation.target.value === 'Selection'
    ? navigation.target.sub as SelectionFilter || preferences.Selection as SelectionFilter : '')
  const [pick, setPick] = useState<Face | ''>('')
  const [targetFocus, setTargetFocus] = useState(navigation.target?.kind === 'manager' ? navigation.target.sub ?? '' : '')
  const [recording, setRecording] = useState(false)
  const [extractFaces, setExtractFaces] = useState<Face[]>(caps)
  const [sketch, setSketch] = useState<SketchMark[]>([])
  const [preview, setPreview] = useState<CommandPreview | null>(null)
  const [previewValue, setPreviewValue] = useState(15)
  const [previewScope, setPreviewScope] = useState('Faces')
  const [previewNote, setPreviewNote] = useState('')
  const [toolOptionsState, setToolOptionsState] = useState<Record<string, boolean | string | number>>({})
  const [targetNodePreview, setTargetNodePreview] = useState<NodeId | null>(navigation.target?.kind === 'node' ? navigation.target.value as NodeId : null)
  const svg = useRef<SVGSVGElement>(null)
  const root = useRef<HTMLDivElement>(null)

  function log(message: string) {
    setMessages((old) => [...old.slice(-99), message])
  }

  const change: ChangeLesson = (apply, message, line) => {
    setTimeline((old) => {
      const updated = apply(old.present)
      if (updated === old.present) return old
      const script = Array.isArray(line) ? line.join('\n') : line
      const next = recording && script
        ? { ...updated, script: updated.script.trimEnd() + '\n' + script + '\n' } : updated
      return { past: [...old.past.slice(-99), old.present], present: next, future: [] }
    })
    if (message) log(message)
  }

  function updateParameter(key: Parameter, value: number) {
    change((old) => old.parameters[key] === value ? old : { ...old, parameters: { ...old.parameters, [key]: value } },
      undefined, scriptLine('set_parameter', key, value))
  }

  function undo() {
    if (!timeline.past.length) return
    setTimeline((old) => {
      const previous = old.past.at(-1)
      return previous ? { past: old.past.slice(0, -1), present: previous, future: [old.present, ...old.future] } : old
    })
    log('Undo · 已撤销')
  }

  function redo() {
    if (!timeline.future.length) return
    setTimeline((old) => {
      const next = old.future[0]
      return next ? { past: [...old.past, old.present], present: next, future: old.future.slice(1) } : old
    })
    log('Redo · 已重做')
  }

  function reset() {
    setTimeline(cleanTimeline())
    setDialog(null)
    setRibbon('Design')
    setManager('Structure')
    setPropertyTab('Options')
    setBottom('Messages')
    setNode('document')
    setTopic(spaceclaimReference.find(({ id }) => id === 'node-housing') as SpaceClaimReference)
    setGuide(false)
    setStep(0)
    setTool('Select')
    setFilter(preferences.Selection as SelectionFilter)
    setPick('')
    setTargetFocus('')
    setTargetNodePreview(null)
    setMode('3D Mode')
    setDisplay(defaultDisplay)
    setView(preferences.Popular as View)
    setCamera(cameraViews[preferences.Popular as View])
    setRecording(false)
    setPreview(null)
    setPreviewValue(15)
    setPreviewScope('Faces')
    setPreviewNote('')
    setSketch([])
    setExtractFaces(caps)
    setMessages([initialMessage, 'Reset CAD · 已恢复教学初始状态'])
    setParams(new URLSearchParams(), { replace: true })
  }

  function openDialog(kind: DialogKind, tab = dialogTabs[kind][0] as string) {
    setDialog({ kind, tab })
  }

  function closeDialog() {
    setDialog(null)
    if (ribbon === 'File') setRibbon('Design')
  }

  function selectNode(id: NodeId) {
    setNode(id)
    setPropertyTab('Properties')
    setPick(id === 'housing' ? 'solid_housing' : id === 'fluid' ? 'fluid_zone' : '')
    setTargetNodePreview(id)
    const entry = spaceclaimReference.find(({ id: entryId }) => entryId === 'node-' + id)
    if (entry) setTopic(entry)
  }

  function selectView(next: View) {
    setView(next)
    setCamera(cameraViews[next])
    setMode(next === 'Section X-Z' ? 'Section Mode' : '3D Mode')
  }

  function chooseFace(face: Face) {
    setPick(face)
    setFilter('')
  }

  function selectFilter(next: SelectionFilter) {
    setFilter(next)
    setPick('')
  }

  function repair(keys: Defect[]) {
    change((old) => keys.every((key) => old.defects[key] === 0) ? old : {
      ...old, defects: { ...old.defects, ...Object.fromEntries(keys.map((key) => [key, 0])) },
    }, 'Repair · ' + keys.map((key) => defects[key].label).join(' / '), keys.map((key) => scriptLine('repair', key)))
  }

  function topology(value: Topology) {
    change((old) => old.shareTopology === value ? old : { ...old, shareTopology: value }, 'Share Topology · ' + value, scriptLine('share_topology', value))
  }

  function check() {
    setBottom('Check Geometry')
    log('Check Geometry · ' + metrics.warnings.length + ' 类缺陷')
  }

  function extract() {
    if (!metrics.watertight) return
    change((old) => ({ ...old, fluidExtracted: true, visibility: { ...old.visibility, fluid: true }, layers: { ...old.layers, Fluid_Domain: true } }),
      'Volume Extract · 教学内部流体域已生成', scriptLine('extract_volume'))
    setManager('Structure')
    setNode('fluid')
    chooseFace('fluid_zone')
  }

  function createEnclosure(draft: EnclosureDraft) {
    change((old) => ({ ...old, enclosureCreated: true, enclosureShape: draft.shape, enclosureAlignment: draft.alignment,
      enclosureScope: draft.scope, parameters: { ...old.parameters, Cushion: draft.cushion },
      visibility: { ...old.visibility, enclosure: true }, layers: { ...old.layers, Construction: true } }),
    'Enclosure · 教学包围体已生成', scriptLine('enclosure', draft.shape, draft.alignment, draft.scope, draft.cushion))
    setManager('Structure')
    setNode('enclosure')
    setPick('')
  }

  function preference(key: string, value: string | boolean | number) {
    const next = { ...preferences, [key]: value }
    setPreferences(next)
    try { localStorage.setItem(optionsKey, JSON.stringify(next)) } catch { log('无法保存浏览器首选项。') }
  }

  function resetPreferences() {
    const defaults = defaultPreferences()
    setPreferences(defaults)
    try { localStorage.setItem(optionsKey, JSON.stringify(defaults)) } catch { /* ignore */ }
    log('SpaceClaim Options · 已恢复默认首选项')
  }

  function loadModel(loaded: SpaceClaimLesson, origin: string) {
    change(() => loaded, 'Open · ' + origin)
    setNode('document')
    setPick('')
    setManager('Structure')
  }

  function restore() {
    try {
      const raw = localStorage.getItem(lessonStorageKey)
      if (!raw) throw new Error('浏览器中没有保存记录。')
      loadModel(parseSpaceClaimLesson(raw), '已恢复浏览器保存')
    } catch (error) { log(error instanceof Error ? error.message : String(error)) }
  }

  async function openFile(file: File) {
    try { loadModel(parseSpaceClaimLesson(await file.text()), file.name) }
    catch (error) { log('Open · ' + (error instanceof Error ? error.message : String(error))) }
  }

  function save() {
    try { localStorage.setItem(lessonStorageKey, spaceclaimJson(model)); log('Save · 教学模型已保存到此浏览器') }
    catch { log('Save · 浏览器存储不可用，请导出 JSON。') }
  }

  function exportJson() {
    const raw = spaceclaimJson(model)
    download('valve_manifold.teaching.json', preferences['File Options'] === 'Compact' ? JSON.stringify(JSON.parse(raw)) : raw, 'application/json')
    log('Export · valve_manifold.teaching.json')
  }

  function snapshot() {
    if (!svg.current) return
    const clone = svg.current.cloneNode(true) as SVGSVGElement
    clone.setAttribute('color', preferences.Appearance === 'Light' ? '#243b50' : '#b8d2e1')
    if (preferences['Support Files'] === 'Transparent') clone.querySelector('.sc-svg-background')?.remove()
    download('valve_manifold.svg', clone.outerHTML, 'image/svg+xml')
    log('Image Snapshot · valve_manifold.svg')
  }

  function exportScript() {
    download('spaceclaim_prep.py', model.script, 'text/x-python')
    log('Export · spaceclaim_prep.py')
  }

  function runScript() {
    try {
      const result = playTeachingScript(model)
      change(() => result, 'Run Script · 回放完成')
    } catch (error) { log('Run Script · ' + (error instanceof Error ? error.message : String(error))) }
    setBottom('Messages')
  }

  async function copyLink() {
    const address = new URL(location.href)
    address.searchParams.set('topic', topic.id)
    const copied = await copyToClipboard(address.toString())
    log(copied ? '已复制当前教学条目链接。' : '复制失败，请复制地址栏链接。')
  }

  function applyTarget(target: string) {
    const resolved = resolveSpaceClaimTarget(target)
    if (!resolved) return
    setTargetFocus('')
    if (resolved.kind === 'dialog') openDialog(resolved.value, resolved.sub)
    else if (resolved.kind === 'ribbon') {
      setRibbon(resolved.value)
      if (resolved.value === 'File') openDialog('File Backstage')
      else if (resolved.sub) {
        setTool(resolved.sub)
        setPropertyTab('Options')
        setPreview(null)
      }
    } else if (resolved.kind === 'node') {
      setManager('Structure')
      selectNode(resolved.value as NodeId)
    } else if (resolved.kind === 'bottom') setBottom(resolved.value)
    else if (resolved.kind === 'manager') {
      setManager(resolved.value)
      if (resolved.sub) {
        setTargetFocus(resolved.sub)
        if (resolved.value === 'Selection') selectFilter(resolved.sub as SelectionFilter)
        if (resolved.value === 'Views') selectView(resolved.sub as View)
      }
    }
  }

  const query = params.toString()
  if (query !== appliedQuery) {
    setAppliedQuery(query)
    const next = initialNavigation(params)
    setDialog(null)
    setGuide(next.stepIndex >= 0)
    if (next.stepIndex >= 0) setStep(next.stepIndex)
    if (next.target) {
      setNotes(true)
      if (next.target.kind !== 'ribbon' || next.target.value !== 'File') {
        if (ribbon === 'File') setRibbon('Design')
      }
      applyTarget(next.entry.target)
    }
    setTopic(next.entry)
  }

  function locate(entry: SpaceClaimReference) {
    applyTarget(entry.target)
    setTopic(entry)
    const next = new URLSearchParams(params)
    next.delete('step')
    next.set('topic', entry.id)
    setParams(next, { replace: true })
  }

  function navigateStep(index: number) {
    const item = spaceclaimSteps[index]
    if (!item) return
    setStep(index)
    setGuide(true)
    applyTarget(item.target)
    const entry = spaceclaimReference.find(({ id }) => id === 'step-' + item.id)
    if (entry) setTopic(entry)
    const next = new URLSearchParams(params)
    next.delete('topic')
    next.set('step', item.id)
    setParams(next, { replace: true })
  }

  function completeStep() {
    const item = spaceclaimSteps[step]
    change((old) => old.completed.includes(item.id) ? old : { ...old, completed: [...old.completed, item.id] }, 'Guide · ' + item.title)
    if (step + 1 < spaceclaimSteps.length) navigateStep(step + 1)
  }

  function command(name: string, source?: RibbonTab) {
    setTool(name)
    setPropertyTab('Options')
    setPreview(null)
    const reference = source && spaceclaimReference.find((entry) => entry.id === ribbonTopic(source, name))
    if (reference) setTopic(reference)
    if (source && (source === 'Repair' || source === 'Prepare') && Object.hasOwn(repairTools, name)) {
      repair([repairTools[name]])
      setBottom('Check Geometry')
      return
    }
    if (displayStyles.includes(name as DisplayStyle)) { setDisplay((old) => ({ ...old, style: name as DisplayStyle })); return }
    if (name === 'Section Mode') { selectView('Section X-Z'); return }
    if (name === '3D Mode') { selectView(preferences.Popular as View); return }
    if (name === 'Sketch Mode' || demoSketchTools.includes(name)) { setMode('Sketch Mode'); return }
    switch (name) {
      case 'New': openDialog('File Backstage', 'New'); break
      case 'Open': openDialog('File Backstage', 'Open'); break
      case 'Save': save(); break
      case 'Undo': undo(); break
      case 'Redo': redo(); break
      case 'Find':
        setNotes(true)
        setManager('Structure')
        requestAnimationFrame(() => root.current?.querySelector<HTMLInputElement>('[aria-label="Filter structure"]')?.focus())
        break
      case 'Home': selectView(preferences.Popular as View); break
      case 'Plan View': selectView('Top (+Z)'); break
      case 'Spin': case 'Pan': break
      case 'Zoom': case 'Zoom In': setCamera((old) => ({ ...old, scale: Math.min(3.5, old.scale * 1.18) })); break
      case 'Zoom Out': setCamera((old) => ({ ...old, scale: Math.max(0.35, old.scale / 1.18) })); break
      case 'Image Snapshot': snapshot(); break
      case 'Perspective': case 'Orthographic': setDisplay((old) => ({ ...old, perspective: name === 'Perspective' })); break
      case 'Edges': setDisplay((old) => ({ ...old, edges: !old.edges })); break
      case 'Grid': setDisplay((old) => ({ ...old, grid: !old.grid })); break
      case 'Axes': setDisplay((old) => ({ ...old, axes: !old.axes })); break
      case 'World Origin': setDisplay((old) => ({ ...old, origin: !old.origin })); break
      case 'Clip with Volume': setDisplay((old) => ({ ...old, clip: !old.clip })); break
      case 'Randomize Colors': setDisplay((old) => ({ ...old, palette: old.palette === 'Component' ? 'Steel' : 'Component' })); break
      case 'Volume Extract': setExtractFaces(caps); openDialog('Volume Extract'); break
      case 'Enclosure': openDialog('Enclosure'); break
      case 'Share': case 'Share Topology': openDialog('Share Topology'); break
      case 'Review Shared Topology': openDialog('Share Topology', 'Shared Pairs'); break
      case 'Auto Fix': case 'Check Facets': openDialog('Repair Diagnostics'); break
      case 'Check Geometry': check(); openDialog('Check Geometry & Mass Properties'); break
      case 'Mass Properties': openDialog('Check Geometry & Mass Properties', 'Mass & Volume'); break
      case 'Measure': openDialog('Check Geometry & Mass Properties', 'Hydraulic Metrics'); break
      case 'Driving Dimensions': case 'Create Parameter': setManager('Groups'); break
      case 'New Script': change((old) => ({ ...old, script: scriptHeader }), 'New Script · 已开始新脚本'); setBottom('Script Editor'); break
      case 'Record': setRecording(true); setBottom('Script Editor'); log('Record · 开始记录受支持的 CAD 操作'); break
      case 'Stop': setRecording(false); setBottom('Script Editor'); log('Stop · 已结束记录'); break
      case 'Play': runScript(); break
      case 'Export Python Script': exportScript(); break
      case 'Select': setManager('Selection'); break
      case 'Section View': selectView('Section X-Z'); break
      case 'Plane': change((old) => ({ ...old, visibility: { ...old.visibility, planes: true } })); selectNode('planes'); break
      case 'Lightweight': setDisplay((old) => ({ ...old, style: 'Wireframe' })); break
      case 'Update to Ansys Meshing': case 'Send to Fluent Meshing':
        setBottom('Check Geometry')
        log(metrics.warnings.length || !model.fluidExtracted && !model.enclosureCreated
          ? 'Transfer · 请先完成几何修复并生成分析域。'
          : 'Transfer · 已准备教学 JSON 导出。')
        break
    }
  }

  useEffect(() => {
    function shortcuts(event: KeyboardEvent) {
      if (event.defaultPrevented || !(event.ctrlKey || event.metaKey) || dialog) return
      const key = event.key.toLowerCase()
      const editing = event.target instanceof HTMLElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(event.target.tagName)
      if (key === 's' || !editing && (key === 'z' || key === 'y')) {
        event.preventDefault()
        root.current?.querySelector<HTMLButtonElement>('[data-qat="' + (key === 's' ? 'Save' : key === 'y' || event.shiftKey ? 'Redo' : 'Undo') + '"]')?.click()
      }
    }
    window.addEventListener('keydown', shortcuts)
    return () => window.removeEventListener('keydown', shortcuts)
  }, [dialog])

  function addSketchPoint(point: [number, number]) {
    const name = demoSketchTools.includes(tool) ? tool : 'Line'
    setSketch((old) => {
      const last = old.at(-1)
      if (last?.tool === name && last.points.length === 1) return [...old.slice(0, -1), { tool: name, points: [...last.points, point] }]
      return [...old, { tool: name, points: [point] }]
    })
  }

  const activeRepairKey = Object.hasOwn(repairTools, tool) ? repairTools[tool] : undefined
  const activeToolSpec = getToolSpec(tool, Boolean(activeRepairKey), demoSketchTools.includes(tool) || tool === 'Sketch Mode')

  function handleGuideActivate(item: ToolGuideItem) {
    log(`Tool Guide (${tool}) · ${item.label} (${item.zh})`)
    if (tool === 'Volume Extract') openDialog('Volume Extract', item.id === 'seed' ? 'Seed & Cap Options' : item.id === 'complete' ? 'Volume Preview' : 'Select Faces')
    else if (tool === 'Enclosure') openDialog('Enclosure', item.id === 'align' ? 'Alignment & Scope' : item.id === 'complete' ? 'Interference & Output' : 'Shape & Cushion')
    else if (tool === 'Share' || tool === 'Share Topology') openDialog('Share Topology', item.id === 'review' ? 'Shared Pairs' : 'Topology Options')
    else if (activeRepairKey && item.id === 'complete') repair([activeRepairKey])
    else if (item.id === 'end') selectView(preferences.Popular as View)
  }

  function renderToolOptions() {
    const reference = spaceclaimReference.find((entry) => entry.id === ribbonTopic(ribbon, tool))
    const linkedDialog: Record<string, DialogKind> = { 'Volume Extract': 'Volume Extract', Enclosure: 'Enclosure', Share: 'Share Topology',
      'Review Shared Topology': 'Share Topology', 'Share Topology': 'Share Topology', 'Check Geometry': 'Check Geometry & Mass Properties',
      'Mass Properties': 'Check Geometry & Mass Properties', Measure: 'Check Geometry & Mass Properties', 'Auto Fix': 'Repair Diagnostics',
      'Check Facets': 'Repair Diagnostics' }
    const repairKey = activeRepairKey
    const activeDialog = Object.hasOwn(linkedDialog, tool) ? linkedDialog[tool] : undefined
    const transfer = tool === 'Update to Ansys Meshing' || tool === 'Send to Fluent Meshing'
    const transferReady = !metrics.warnings.length && (model.fluidExtracted || model.enclosureCreated)
    const basic = ['Select', 'Spin', 'Pan', 'Zoom', 'Zoom In', 'Zoom Out', 'Home', 'Plan View', '3D Mode', 'Section Mode', 'Sketch Mode',
      'Record', 'Stop', 'Play', 'Export Python Script', 'New Script', 'Save', 'New', 'Open', 'Redo', 'Undo', 'Find', 'Image Snapshot',
      'Perspective', 'Orthographic', 'Edges', 'Axes', 'World Origin', 'Grid', 'Clip with Volume', 'Randomize Colors',
      'Driving Dimensions', 'Create Parameter', 'Plane', 'Lightweight', 'Section View']
    const hasPreview = !activeDialog && !repairKey && !transfer && !basic.includes(tool) && !demoSketchTools.includes(tool) && !displayStyles.includes(tool as DisplayStyle)

    return <div className="sc-tool-options">
      <div className="sc-prop-group-bar">▾ {localize(language, 'Options - ' + tool, reference?.zh ? '选项 - ' + reference.zh : '工具选项')}</div>
      {reference && <p className="sc-tool-desc">{reference.detail}</p>}
      {activeToolSpec.options.length > 0 && <div className="sc-tool-opt-list">
        {activeToolSpec.options.map((opt) => {
          const val = toolOptionsState[opt.key] ?? opt.initial
          if (opt.kind === 'checkbox') {
            return <label key={opt.key} className="sc-check">
              <input type="checkbox" checked={Boolean(val)} onChange={(event) => {
                const checked = event.target.checked
                setToolOptionsState((old) => ({ ...old, [opt.key]: checked }))
                log(`${tool} · ${opt.label} = ${checked ? 'On' : 'Off'}`)
              }} />
              <span>{localize(language, opt.label, opt.zh)}</span>
            </label>
          }
          if (opt.kind === 'number') {
            return <label key={opt.key} className="sc-field">
              <span>{localize(language, opt.label, opt.zh)}</span>
              <input type="number" min={opt.min} max={opt.max} step={opt.step ?? 'any'} value={Number(val)}
                onChange={(event) => {
                  const v = event.target.valueAsNumber
                  if (Number.isFinite(v)) setToolOptionsState((old) => ({ ...old, [opt.key]: v }))
                }} />
            </label>
          }
          return <label key={opt.key} className="sc-field">
            <span>{localize(language, opt.label, opt.zh)}</span>
            <select value={String(val)} onChange={(event) => {
              const v = event.target.value
              setToolOptionsState((old) => ({ ...old, [opt.key]: v }))
              log(`${tool} · ${opt.label} = ${v}`)
            }}>{opt.choices?.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
        })}
      </div>}
      {tool === 'Select' && <div className="sc-actions">
        <button type="button" onClick={() => setManager('Selection')}>Selection Filters</button>
        <button type="button" onClick={() => { setPick(''); setFilter('') }}>Clear Selection</button>
      </div>}
      {(tool === 'Pull' || tool === 'Shell') && <ParameterInput name={tool === 'Pull' ? 'D_inlet' : 't_wall'} model={model} onChange={updateParameter} language={language} />}
      {tool === 'Enclosure' && <ParameterInput name="Cushion" model={model} onChange={updateParameter} language={language} />}
      {activeDialog === 'Share Topology' && <TopologyField model={model} onChange={topology} />}
      {activeDialog && <button type="button" className="sc-primary" onClick={() => openDialog(activeDialog)}>Open {activeDialog}</button>}
      {repairKey && <div className="sc-actions">
        <button type="button" className="sc-primary" onClick={() => repair([repairKey])}>Repair {defects[repairKey].label}</button>
        <button type="button" onClick={() => openDialog('Repair Diagnostics')}>Repair Diagnostics</button></div>}
      {tool === 'Color' && <label className="sc-field"><span>Palette</span><select value={display.palette} onChange={(event) => {
        const palette = event.target.value; setDisplay((old) => ({ ...old, palette }))
      }}><option>Steel</option><option>Copper</option><option>Component</option></select></label>}
      {tool === 'BOM Table' && <ul className="sc-list">{nodeKeys.filter((id) => id !== 'document' && id !== 'planes'
        && (id !== 'fluid' || model.fluidExtracted) && (id !== 'enclosure' || model.enclosureCreated)).map((id) => <li key={id}>{model.names[id]}</li>)}</ul>}
      {tool === 'Note' && <label className="sc-field"><span>Annotation</span><input value={previewNote} onChange={(event) => setPreviewNote(event.target.value)} /></label>}
      {transfer && <><p>{transferReady ? '几何与分析域就绪，可导出教学项目。' : '需要完成预置缺陷修复并生成分析域。'}</p>
        <div className="sc-actions">
          <button type="button" className="sc-primary" disabled={!transferReady} onClick={exportJson}>Export Transfer JSON</button>
          {transferReady && tool === 'Send to Fluent Meshing' && <Link className="sc-link-btn" to="/fluent-meshing">Open Fluent Meshing</Link>}
          {transferReady && <Link className="sc-link-btn" to="/ansys-meshing" state={{spaceclaimTeachingJson:spaceclaimJson(model)}}>Open Ansys Meshing</Link>}
        </div></>}
      {demoSketchTools.includes(tool) && <><p>在视口中选取两个位置。</p><button type="button" onClick={() => setSketch((old) => old.slice(0, -1))}>Remove last sketch</button></>}
      {hasPreview && tool !== 'Color' && tool !== 'BOM Table' && <>
        <label className="sc-field"><span>Target</span><select value={previewScope} onChange={(event) => setPreviewScope(event.target.value)}>
          <option>Faces</option><option>Bodies</option><option>Edges</option></select></label>
        <label className="sc-field"><span>Preview setting</span><input type="number" value={previewValue} min="0" max="180" onChange={(event) => {
          const value = event.target.valueAsNumber
          if (Number.isFinite(value) && value >= 0 && value <= 180) setPreviewValue(value)
        }} /></label>
        <button type="button" onClick={() => setPreview({ name: tool, value: previewValue, scope: previewScope, note: tool === 'Note' ? previewNote : '' })}>Preview {tool}</button>
      </>}
    </div>
  }

  const stepInfo = spaceclaimSteps[step]
  const exportedValues = [
    [localize(language, 'Fluid volume', '内流体积'), metrics.fluidVolume, 'cm³', 'fluid-volume'],
    [localize(language, 'Wetted area', '湿壁面积'), metrics.wettedArea, 'cm²', 'wetted-area'],
    ['Dₕ · ' + localize(language, 'Main inlet', '主管入口'), metrics.hydraulicDiameter, 'mm', 'hydraulic-diameter'],
    [localize(language, 'Housing volume', '壳体体积'), metrics.housingVolume, 'cm³', 'housing-volume'],
    [localize(language, 'Enclosure', '包围体'), metrics.enclosureVolume, 'cm³', 'enclosure-volume'],
  ] as const

  return <div className="sc-workbench" ref={root}>
    <div className="sc-workbench-shell" inert={Boolean(dialog)}>
      <header className="sc-appbar">
        <WorkbenchSwitcher />
        <div className="sc-app-actions">
          <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_GLOBAL_SEARCH_EVENT))}>全站搜索</button>
          <button type="button" onClick={() => openDialog('Teaching Declaration')}>教学复刻声明</button>
          <button type="button" aria-expanded={guide} onClick={() => setGuide(!guide)}>8-Step Guide</button>
          <button type="button" onClick={reset}>Reset CAD</button>
          <button type="button" aria-expanded={notes} onClick={() => setNotes(!notes)}>教学说明</button>
          <select aria-label="Language" value={language} onChange={(event) => setLanguage(event.target.value as Language)}>
            <option value="en">English</option><option value="both">双语</option><option value="zh">简体中文</option>
          </select>
          <MobileFullscreenButton />
        </div>
      </header>

      <div className="sc-titlebar"><div><span className="sc-brand-icon"><SpaceClaimIcon name="housing" /></span><div>
        <h1>SpaceClaim 2024 R2</h1><p>{model.names.document || documentName} · Teaching Workbench</p></div></div>
        <div className="sc-qat" aria-label="Quick Access Toolbar">{qat.map((name) => <button type="button" key={name}
          aria-label={name} title={name} data-qat={name} disabled={name === 'Undo' && !timeline.past.length || name === 'Redo' && !timeline.future.length}
          onClick={() => command(name)}><SpaceClaimIcon name={name} /></button>)}</div>
      </div>

      <section className="sc-ribbon" aria-label="Ribbon">
        <SpaceClaimTabs label="Ribbon tabs" tabs={ribbonTabs} current={ribbon} onChange={(next) => {
          setRibbon(next as RibbonTab)
          if (next === 'File') openDialog('File Backstage')
        }} renderTab={(name) => localize(language, name)}>
          <div className="sc-ribbon-groups">{ribbonGroups[ribbon].map((group) => <div className="sc-ribbon-group" key={group.name} aria-label={group.name}>
            <div>{group.commands.map(({ name, zh }) => {
              const special = ribbon === 'Detail' && name === 'Dimension' || ribbon === 'Sheet Metal' && name === 'Split'
                || ribbon === 'Workbench' && (name === 'Share' || name === 'Review Shared Topology')
              return <button type="button" key={name} aria-label={name} aria-pressed={tool === name} title={localize(language, name, zh)} onClick={() => command(name, ribbon)}>
                <SpaceClaimIcon name={special ? ribbon + ':' + name : name} />
                <span className="sc-command-name">{language === 'zh' ? zh : name}</span>
                {language === 'both' && <span className="sc-command-translation">{zh}</span>}</button>
            })}</div><small>{group.name}</small>
          </div>)}</div>
        </SpaceClaimTabs>
      </section>

      <div className={'sc-grid' + (notes || guide ? '' : ' sc-no-notes')}>
        <aside className="sc-left">
          <SpaceClaimManager current={manager} setTab={setManager} language={language} model={model} node={node} selectNode={selectNode} filter={filter}
            selectFilter={selectFilter} chooseFace={chooseFace} view={view} selectView={selectView} change={change} onParameter={updateParameter} pick={pick} targetFocus={targetFocus} />
          <SpaceClaimProperties tab={propertyTab} setTab={setPropertyTab} language={language} model={model} metrics={metrics}
            node={node} change={change} options={renderToolOptions()} topology={topology} precision={Number(preferences.Detailing)} />
          {targetNodePreview && (targetNodePreview === 'fluid' && !model.fluidExtracted || targetNodePreview === 'enclosure' && !model.enclosureCreated)
            && <div className="sc-pending-node"><span>{model.names[targetNodePreview]} · 尚未创建</span>
              <button type="button" onClick={() => openDialog(targetNodePreview === 'fluid' ? 'Volume Extract' : 'Enclosure')}>Open tool</button></div>}
        </aside>

        <div className="sc-center">
          <SpaceClaimViewport svgRef={svg} model={model} mode={mode} camera={camera} setCamera={setCamera} display={display}
            filter={filter} pick={pick} chooseFace={chooseFace} node={node} preferences={preferences} activeTool={tool}
            onTool={command} sketch={sketch} addPoint={addSketchPoint} preview={preview} guides={activeToolSpec.guides} onGuide={handleGuideActivate} />
          <div className="sc-metrics" aria-label="Live teaching estimates">
            {exportedValues.map(([label, value, unit, id]) => <div key={id}><span>{label}</span>
              <strong data-testid={id}>{value.toFixed(Number(preferences.Detailing))} <small>{unit}</small></strong></div>)}
          </div>
          <SpaceClaimBottom tab={bottom} setTab={setBottom} model={model} metrics={metrics} messages={messages} language={language}
            onRepair={() => repair([...defectKeys])} onCheck={check} topology={topology} scriptChange={(script) => change((old) => ({ ...old, script }))}
            play={runScript} exportScript={exportScript} />
        </div>

        {(guide || notes) && <aside className="sc-right">
          {guide && <section className="sc-panel sc-guide" aria-label="8-Step Guide">
            <h2>8-Step Guide <small>{model.completed.length} / 8</small></h2>
            <select aria-label="Guide step" value={step} onChange={(event) => navigateStep(Number(event.target.value))}>
              {spaceclaimSteps.map((item, index) => <option key={item.id} value={index}>{index + 1}. {localize(language, item.title, item.zh)}</option>)}
            </select>
            <h3>{localize(language, stepInfo.title, stepInfo.zh)}</h3><p>{stepInfo.instruction}</p>
            <div className="sc-actions"><button type="button" onClick={() => navigateStep(step)}>Locate Step</button>
              <button type="button" className="sc-primary" onClick={completeStep} disabled={model.completed.includes(stepInfo.id) && step === 7}>Complete Step</button></div>
            {model.completed.length === 8 && <p className="sc-pass" role="status">8 / 8 steps completed · 教学流程完成</p>}
          </section>}
          {notes && <SpaceClaimExplanationPane current={topic} onChoose={setTopic} onLocate={locate} language={language} />}
        </aside>}
      </div>

      <footer className="sc-status"><span>{recording ? '● Recording · ' : ''}{model.names.document}</span><span>CFD Readiness · <strong>{metrics.readiness}%</strong></span>
        <span role="status">{messages.at(-1)}</span></footer>
    </div>
    {dialog && <SpaceClaimModalDialogs key={dialog.kind} dialog={dialog} openDialog={openDialog} close={closeDialog} language={language} preferences={preferences}
      model={model} metrics={metrics} message={messages.at(-1) ?? ''} chooseFace={chooseFace} extractFaces={extractFaces}
      toggleExtractFace={(face) => setExtractFaces((old) => old.includes(face) ? old.filter((item) => item !== face) : [...old, face])}
      actions={{ reset, restore, save, exportJson, exportScript, openFile: (file) => void openFile(file), copyLink: () => void copyLink(), snapshot,
        repair, check, topology, extract, createEnclosure, preference, resetPreferences }} />}
  </div>
}

