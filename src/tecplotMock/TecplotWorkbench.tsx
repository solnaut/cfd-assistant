import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { formatValue } from '../calculators/tecplotEstimate'
import { MobileFullscreenButton } from '../components/MobileFullscreenButton'
import { WorkbenchSwitcher } from '../components/WorkbenchSwitcher'
import { dialogTitles, initialTecplotCase, tecplotSteps } from '../knowledge/tecplotLesson'
import { resolveTecplotTarget, tecplotReference } from '../knowledge/tecplotReference'
import { layerNames, plotTypes, zoneNames } from '../models/tecplotLesson'
import type { DialogId, Language, Layer, TecplotState } from '../models/tecplotLesson'
import { OPEN_GLOBAL_SEARCH_EVENT } from '../search/globalSearchIndex'
import { exportTecplotFigure } from './tecplotFigureExport'
import { TecplotModalDialogs } from './TecplotModalDialogs'
import { TecplotIcon } from './tecplotIcons'
import type { TecplotIconName } from './tecplotIcons'
import { downloadTecplotFile, readTecplotWorkspace, saveTecplotWorkspace, teachingCsv, teachingSummary } from './tecplotPersistence'
import { TecplotViewport } from './TecplotViewport'
import type { PlotTool, ProbeReading } from './TecplotViewport'
import './tecplotWorkbench.css'

const layerLabels: Record<Layer, [string, string]> = {
  mesh: ['Mesh', '网格'], contour: ['Contour', '等值图'], shade: ['Shade', '着色'], vector: ['Vector', '矢量'],
  edge: ['Edge', '边缘'], scatter: ['Scatter', '散点'], boundary: ['Boundary', '边界'],
}
const toolbar: [PlotTool, TecplotIconName, string][] = [
  ['Zoom', 'zoom', '缩放'], ['Translate', 'translate', '平移'], ['Rotate', 'rotate', '旋转'],
  ['Probe', 'probe', '探针'], ['Slice Tool', 'slice', '放置截面'], ['Streamtrace Placement', 'trace', '放置流线'],
]
const details: DialogId[] = ['zones', 'contour', 'slice', 'iso', 'stream', 'vector', 'axes']
const menuGroups = {
  File: ['load', 'export', 'json', 'csv'],
  Edit: ['undo', 'redo', 'reset'],
  View: ['fit', 'probe', 'axes'],
  Plot: ['zones', 'contour', 'slice', 'iso', 'stream', 'vector', 'frame'],
  Insert: ['caption'],
  Animate: ['animate', 'play'],
  Data: ['equations', 'extract'],
  Analyze: ['integration'],
  Scripting: ['macro'],
} as const
type Menu = keyof typeof menuGroups
type Command = typeof menuGroups[Menu][number]
const commandLabels: Partial<Record<Command, [string, string]>> = {
  json: ['Export teaching JSON', '导出教学 JSON'], csv: ['Export profile CSV', '导出曲线 CSV'],
  undo: ['Undo', '撤销'], redo: ['Redo', '重做'], reset: ['Reset workspace', '重置工作区'],
  fit: ['Fit View', '适合视图'], probe: ['Probe', '探针'], macro: ['Macro / Layout Templates', '宏与布局模板'],
  play: ['Play / Pause', '播放 / 暂停'],
}
const tabLabels = [['Current topic', '当前节点'], ['Reference', '全部功能'], ['Troubleshooting', '常见报错排查']] as const
const zoneInfo: Record<typeof zoneNames[number], [string, string]> = {
  Fluid_Domain: ['Core field', '核心流场'],
  Near_Wall_Zone: ['Heated wall strip', '受热近壁带'],
  Wake_Slice: ['X = 2.4 m', 'X = 2.4 m'],
  Wall_Surface: ['Solid surfaces', '固体表面'],
}
type History = { past: TecplotState[]; state: TecplotState; future: TecplotState[] }

function probeText({ point, variable, value }: ProbeReading) {
  return `X = ${formatValue(point.x)} m · Y = ${formatValue(point.y)} m · Z = ${formatValue(point.z)} m · ${variable} = ${formatValue(value)}`
}

export function TecplotWorkbench() {
  const [query, setQuery] = useSearchParams()
  const queryStep = query.get('step')
  const queryTopic = query.get('topic')
  const queryKey = queryStep + '|' + queryTopic
  const [history, setHistory] = useState<History>(() => ({ past: [], state: readTecplotWorkspace(), future: [] }))
  const { state, past, future } = history
  const [menu, setMenu] = useState<Menu | null>(null)
  const [modal, setModal] = useState<{ key: string; id: DialogId | null }>({ key: '', id: null })
  const [context, setContext] = useState<{ key: string; topicId: string } | null>(null)
  const [tab, setTab] = useState(0)
  const [tool, setTool] = useState<PlotTool>('Probe')
  const [probe, setProbe] = useState<ProbeReading | null>(null)
  const [playing, setPlaying] = useState(false)
  const [message, setMessage] = useState('')
  const figureArea = useRef<HTMLDivElement>(null)
  const dialogTrigger = useRef<HTMLElement | null>(null)
  const menuArea = useRef<HTMLElement>(null)
  const target = resolveTecplotTarget(queryTopic ?? queryStep)
  const step = target?.step ?? tecplotSteps[0]
  const commandTopic = context?.key === queryKey ? resolveTecplotTarget(context.topicId)?.entry : undefined
  const topic = commandTopic ?? target?.entry ?? resolveTecplotTarget(step.id)?.entry ?? tecplotReference[0]
  const dialog = modal.key === queryKey ? modal.id : target?.dialog ?? null
  const stepIndex = tecplotSteps.indexOf(step)
  const t = (en: string, zh: string) => state.language === 'en' || en === zh ? en : state.language === 'zh' ? zh : en + ' / ' + zh

  useEffect(() => { saveTecplotWorkspace(state) }, [state])
  useEffect(() => {
    if (!playing) return
    const timer = window.setInterval(() => setHistory((old) => ({
      ...old, state: { ...old.state, time: Math.round(((old.state.time + 0.1) % 6) * 10) / 10 },
    })), 180)
    return () => window.clearInterval(timer)
  }, [playing])
  useEffect(() => {
    if (!menu) return
    function dismiss(event: MouseEvent) {
      if (event.target instanceof Node && !menuArea.current?.contains(event.target)) setMenu(null)
    }
    document.addEventListener('mousedown', dismiss)
    return () => document.removeEventListener('mousedown', dismiss)
  }, [menu])

  function change(patch: Partial<TecplotState>) {
    setHistory((old) => ({
      past: [...old.past.slice(-29), old.state], state: { ...old.state, ...patch }, future: [],
    }))
    if (patch.dataset || patch.contour || patch.profile || patch.equations || patch.plotType != null || patch.frameMode || patch.time != null) setProbe(null)
    if (patch.dataset) setPlaying(false)
  }

  function open(id: DialogId) {
    dialogTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const entry = tecplotReference.find((item) => item.dialog === id && item.category !== 'Troubleshooting')
    if (entry) setContext({ key: queryKey, topicId: entry.id })
    setModal({ key: queryKey, id })
    setMenu(null)
  }

  function close() {
    setModal({ key: queryKey, id: null })
    if (dialogTrigger.current?.isConnected) dialogTrigger.current.focus()
  }

  function navigate(kind: 'step' | 'topic', id: string) {
    const next = new URLSearchParams(query)
    next.delete('step')
    next.delete('topic')
    next.set(kind, id)
    setModal({ key: next.get('step') + '|' + next.get('topic'), id: null })
    setQuery(next, { replace: true })
    setContext(null)
    setTab(0)
  }

  function historyAction(redo: boolean) {
    setHistory((old) => {
      const entry = redo ? old.future[0] : old.past.at(-1)
      if (!entry) return old
      return redo ? { past: [...old.past, old.state], state: entry, future: old.future.slice(1) }
        : { past: old.past.slice(0, -1), state: entry, future: [old.state, ...old.future] }
    })
    setProbe(null)
  }

  function reset() {
    setPlaying(false)
    change(initialTecplotCase())
    setTool('Probe')
    setMessage(t('Teaching workspace restored', '已恢复教学工作区'))
    const next = new URLSearchParams(query)
    next.delete('step')
    next.delete('topic')
    setQuery(next, { replace: true })
    setModal({ key: 'null|null', id: null })
    setContext(null)
    setTab(0)
  }

  function selectTool(next: PlotTool) {
    setTool(next)
    setContext({ key: queryKey, topicId: next === 'Slice Tool' ? 'slice-streamtrace' : next === 'Streamtrace Placement' ? 'streamtraces' : 'view' })
    if (next === 'Rotate' && state.plotType !== '3D Cartesian') change({ plotType: '3D Cartesian' })
  }

  function command(id: Command) {
    setMenu(null)
    if (id === 'undo' || id === 'redo') return historyAction(id === 'redo')
    if (id === 'reset') return reset()
    if (id === 'fit') return change({ view: initialTecplotCase().view })
    if (id === 'probe') return selectTool('Probe')
    if (id === 'play') return setPlaying(!playing)
    if (id === 'macro') return open('export')
    if (id === 'json' || id === 'csv') {
      try {
        const json = id === 'json'
        downloadTecplotFile(json ? 'tecplot_teaching_summary.json' : 'tecplot_profile.csv',
          json ? JSON.stringify(teachingSummary(state), null, 2) : teachingCsv(state), json ? 'application/json' : 'text/csv;charset=utf-8')
        setMessage(t('Teaching summary prepared', '教学摘要已生成'))
      } catch (error) { setMessage((error as Error).message) }
      return
    }
    open(id)
  }

  function handleExport(next: TecplotState) {
    return exportTecplotFigure(next, Array.from(figureArea.current?.querySelectorAll<SVGSVGElement>('[data-tp-export]') ?? []))
  }

  return <main className="tp-workbench" data-language={state.language}>
    <header className="tp-appbar">
      <div className="tp-brand"><span className="tp-brand-mark"><TecplotIcon name="brand" size={26} /></span>
        <div><strong>Flow Atlas</strong><span>Tecplot 360 {t('lesson', '教学')}</span></div>
      </div>
      <WorkbenchSwitcher />
      <div className="tp-app-controls">
        <label><span className="tp-sr-only">Language</span><select aria-label="Language" value={state.language}
          onChange={(event) => change({ language: event.target.value as Language })}>
          <option value="en">EN</option><option value="zh">中文</option><option value="both">EN / 中文</option>
        </select></label>
        <button aria-label="Guided Mode" aria-pressed={state.guide} onClick={() => change({ guide: !state.guide })}>{t('Guide', '向导')}</button>
        <button aria-label="Notes" aria-pressed={state.notes} onClick={() => change({ notes: !state.notes })}>{t('Notes', '笔记')}</button>
        <button aria-label="Global Search" title={t('Global Search', '全局搜索')} onClick={() => window.dispatchEvent(new Event(OPEN_GLOBAL_SEARCH_EVENT))}>
          <TecplotIcon name="search" /></button>
        <button aria-label="教学复刻声明" onClick={() => open('disclaimer')}>{t('About this lesson', '教学复刻声明')}</button>
        <MobileFullscreenButton />
      </div>
    </header>

    <div className="tp-command-area">
      <nav ref={menuArea} className="tp-menubar" aria-label="Tecplot menus" onKeyDown={(event) => {
        if (event.key === 'Escape') { setMenu(null); menuArea.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus() }
      }}>
        {(Object.keys(menuGroups) as Menu[]).map((item) => <div className="tp-menu-slot" key={item}>
          <button type="button" aria-expanded={menu === item} onClick={() => setMenu(menu === item ? null : item)}>{item}</button>
          {menu === item && <div className="tp-dropdown">
            {menuGroups[item].map((id) => {
              const label = commandLabels[id] ?? dialogTitles[id as DialogId]
              return <button type="button" key={id} disabled={id === 'undo' && !past.length || id === 'redo' && !future.length}
                onClick={() => command(id)}>{t(...label)}</button>
            })}
          </div>}
        </div>)}
      </nav>
      <div className="tp-toolbar" aria-label="Quick Plot Toolbar">
        {toolbar.map(([name, icon, zh]) => <button key={name} aria-label={name} title={t(name, zh)} aria-pressed={tool === name}
          onClick={() => selectTool(name)}><TecplotIcon name={icon} /><span>{t(name, zh)}</span></button>)}
        <span className="tp-toolbar-divider" />
        <button aria-label="Fit View" onClick={() => command('fit')}><TecplotIcon name="fit" /><span>{t('Fit View', '适合视图')}</span></button>
        <button aria-label="Frame Tile" aria-pressed={state.frameMode !== 'Single Frame'} onClick={() =>
          change({ frameMode: state.frameMode === 'Single Frame' ? 'Tile Contour + XY Line' : 'Single Frame' })}>
          <TecplotIcon name="tile" /><span>{t('Frame Tile', '平铺')}</span></button>
        <button aria-label="Export" onClick={() => open('export')}><TecplotIcon name="export" /><span>{t('Export', '导出')}</span></button>
      </div>
    </div>

    <div className="tp-workspace" data-notes={state.notes}>
      <aside className="tp-sidebar" aria-label="Plot Sidebar">
        <div className="tp-panel-heading"><h2>{t('Plot Sidebar', '绘图侧栏')}</h2></div>
        <div className="tp-sidebar-block">
          <label className="tp-field">{t('Plot Type', '绘图类型')}
            <select aria-label="Plot Type" value={state.plotType} onChange={(event) => change({ plotType: event.target.value as TecplotState['plotType'] })}>
              {plotTypes.map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
        </div>
        <div className="tp-sidebar-block">
          <h3>{t('Zone Layers', '区域图层')}</h3>
          <div className="tp-layer-grid">{layerNames.map((layer) => <label className="tp-check" key={layer}>
            <input type="checkbox" aria-label={layerLabels[layer][0]} checked={state.layers[layer]}
              onChange={(event) => change({ layers: { ...state.layers, [layer]: event.target.checked } })} />
            {t(...layerLabels[layer])}
          </label>)}</div>
        </div>
        <div className="tp-sidebar-block">
          <h3>{t('Quick Details', '绘图设置')}</h3>
          <div className="tp-detail-grid">{details.map((id) => {
            const [en, zh] = dialogTitles[id]
            const title = id === 'contour' ? 'Contour' : en
            return <button key={id} onClick={() => open(id)} aria-label={title + '...'}>{t(title, zh)}<span aria-hidden="true">…</span></button>
          })}</div>
        </div>
        <div className="tp-sidebar-block">
          <h3>{t('Active Zones', '激活区域')}</h3>
          <div className="tp-zone-list">{zoneNames.map((zone, index) => <label className="tp-zone-row" key={zone}>
            <input type="checkbox" aria-label={zone} checked={state.zones[zone].visible} onChange={(event) =>
              change({ zones: { ...state.zones, [zone]: { ...state.zones[zone], visible: event.target.checked } } })} />
            <span className={'tp-zone-mark tp-zone-' + index} /><span><strong>{zone}</strong><small>{t(...zoneInfo[zone])}</small></span>
          </label>)}
            {state.extracted && <div className="tp-extracted">{t('Extracted XY zone', '已提取 XY 区')} · {state.profile.samples}</div>}
          </div>
        </div>
        <div className="tp-sidebar-block tp-probe">
          <h3>{t('Probe readout', '探针读数')}</h3>
          <output aria-label="Probe readout" aria-live="polite">{probe ? probeText(probe) : t('Select a point in a frame.', '点击绘图帧内的测点。')}</output>
        </div>
      </aside>

      <section className="tp-canvas" aria-label="Plot workspace">
        <header className="tp-canvas-head">
          <div><h1>{t('Flow & heat transfer', '流动与换热')}</h1>
            <p title={state.dataset.filename}>{state.dataset.filename} · {state.dataset.loader}
              {state.dataset.loader === 'Fluent' && ' · ' + state.dataset.variableLocation}</p>
            {state.dataset.sourceFiles.length > 0 && <p title={state.dataset.sourceFiles.join(' + ')}>
              {t('Reference files', '参考文件')} · {state.dataset.sourceFiles.join(' + ')}
            </p>}</div>
          <button aria-label="Frame Layout" onClick={() => open('frame')}><TecplotIcon name="tile" />{state.frameMode}</button>
        </header>
        {state.guide && <section className="tp-coach" aria-label="Guided step">
          <div className="tp-coach-icon"><TecplotIcon name="book" size={21} /></div>
          <div className="tp-coach-text"><div className="tp-coach-label">{t('Guided workflow', '操作向导')} · {stepIndex + 1}/{tecplotSteps.length}</div>
            <h2>{t(step.en, step.title)}</h2><p>{state.language === 'en' ? step.objectiveEn : step.objective}</p></div>
          <button className="tp-primary" onClick={() => open(step.dialog)}>{t('Open step', '打开步骤')}</button>
          <div className="tp-coach-navigation">
            <button aria-label="Previous step" disabled={stepIndex === 0} onClick={() => navigate('step', tecplotSteps[stepIndex - 1].id)}>‹</button>
            <button aria-label="Next step" disabled={stepIndex === tecplotSteps.length - 1} onClick={() => navigate('step', tecplotSteps[stepIndex + 1].id)}>›</button>
          </div>
        </section>}
        <div className="tp-artboard" ref={figureArea}>
          <TecplotViewport state={state} probe={probe} onProbe={setProbe} onChange={change} tool={tool} />
        </div>
        <footer className="tp-canvas-footer">
          <span>{t('Analytic teaching field', '解析教学场')} · {zoneNames.filter((zone) => state.zones[zone].visible).length}/4 {t('zones', '区')}</span>
          <span aria-live={playing ? 'off' : 'polite'}>{tool} · t = {state.time.toFixed(1)} s
            {playing && <button onClick={() => setPlaying(false)}>{t('Pause', '暂停')}</button>}
            {message && <span role="status"> · {message}</span>}
          </span>
        </footer>
      </section>

      {state.notes && <aside className="tp-notes" aria-label="Teaching explanation">
        <div className="tp-panel-heading"><h2>{t('Field notes', '教学说明')}</h2></div>
        <div className="tp-note-tabs" role="tablist" aria-label="Teaching explanation tabs">
          {tabLabels.map(([en, zh], index) => <button key={en} id={'tp-tab-' + index} type="button" role="tab" tabIndex={tab === index ? 0 : -1}
            aria-controls="tp-note-panel" aria-selected={tab === index} onClick={() => setTab(index)}
            onKeyDown={(event) => {
              if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
              const next = (index + (event.key === 'ArrowRight' ? 1 : 2)) % 3
              setTab(next)
              document.getElementById('tp-tab-' + next)?.focus()
            }}>{state.language === 'en' ? en : zh}</button>)}
        </div>
        <div className="tp-note-body" id="tp-note-panel" role="tabpanel" aria-labelledby={'tp-tab-' + tab}>
          {tab === 0 ? <>
            <div className="tp-topic"><p className="tp-path">{topic.path}</p><h3>{t(topic.en, topic.title)}</h3>
              <p>{state.language === 'en' ? topic.descriptionEn : topic.description}</p>
              <div className="tp-note-check"><strong>{t('Check', '核对')}</strong><p>{state.language === 'en' ? topic.checkEn : topic.check}</p></div>
              {topic.dialog && <button onClick={() => open(topic.dialog!)}>{t('Open settings', '打开设置')}</button>}
              {topic.source && <a href={topic.source} target="_blank" rel="noreferrer">{t('Official reference', '官方参考')} ↗</a>}
            </div>
            <div className="tp-step-list"><h3>{t('Lesson steps', '教学步骤')}</h3>
              {tecplotSteps.map((item, index) => <button key={item.id} aria-current={step.id === item.id ? 'step' : undefined}
                onClick={() => navigate('step', item.id)}><span>{String(index + 1).padStart(2, '0')}</span>{t(item.en, item.title)}</button>)}</div>
            <label className="tp-field tp-notebook">{t('My notes', '我的笔记')}<textarea rows={3} maxLength={1600}
              value={state.annotation} onChange={(event) => change({ annotation: event.target.value })} /></label>
          </> : <div className="tp-reference-list">
            {tecplotReference.filter((entry) => tab === 2 ? entry.category === 'Troubleshooting' : entry.category !== 'Troubleshooting')
              .map((entry) => <button key={entry.id} onClick={() => navigate('topic', entry.id)}>
                <span>{t(entry.en, entry.title)}</span><small>{entry.path}</small></button>)}
          </div>}
        </div>
      </aside>}
    </div>
    {dialog && <TecplotModalDialogs key={dialog} id={dialog} state={state} change={change} close={close} t={t}
      exportFigure={handleExport} playing={playing} setPlaying={setPlaying} />}
  </main>
}
