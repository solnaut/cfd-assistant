import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import type { ComponentProps, KeyboardEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { convergenceHistory, estimateStarCcm } from '../calculators/starccmEstimate'
import { MobileFullscreenButton } from '../components/MobileFullscreenButton'
import { WorkbenchSwitcher } from '../components/WorkbenchSwitcher'
import { sceneNodes, simulationTree, starCcmSteps, viewNames } from '../knowledge/starccmLesson'
import { resolveStarCcmTarget, starccmReference, treePath } from '../knowledge/starccmReference'
import { residualIds } from '../models/starccmLesson'
import type { Language, SceneId, StarCcmCase, StepId, TextPair, TreeNode, ViewportId } from '../models/starccmLesson'
import { OPEN_GLOBAL_SEARCH_EVENT } from '../search/globalSearchIndex'
import { ScalarField } from './StarCcmControls'
import { StarCcmModalDialogs, type DialogId } from './StarCcmModalDialogs'
import { StarCcmProperties } from './StarCcmProperties'
import { StarCcmViewport } from './StarCcmViewport'
import { StarCcmIcon } from './starccmIcons'
import { label } from './starccmLanguage'
import { defaultWorkspace, downloadTeachingFile, readWorkspace, saveWorkspace } from './starccmPersistence'
import type { NoteTab, Workspace } from './starccmPersistence'
import { initialRuntime, simulationReducer } from './starccmRuntime'
import type { CaseEdit, ConsoleLine } from './starccmRuntime'
import './starccmWorkbench.css'

type Ui = Omit<Workspace, 'model'>
type Command = { icon: ComponentProps<typeof StarCcmIcon>['name']; name: TextPair; run: () => void; pressed?: boolean }

const sceneIds: SceneId[] = ['geometry', 'mesh', 'scalar', 'vector']
const viewportIds: ViewportId[] = [...sceneIds, 'residuals', 'monitors']
const noteTabs: Record<NoteTab, TextPair> = {
  current: ['Current node', '当前节点'], catalog: ['All functions', '全部功能'], troubleshooting: ['Troubleshooting', '常见报错排查'],
}
const clock = () => new Date().toLocaleTimeString('en-GB', { hour12: false })

function badgeFor(node: string, model: StarCcmCase): TextPair | undefined {
  if (node === 'parts') return model.imported ? ['2 loaded', '已载入 2 项'] : ['Pending', '待载入']
  if (node === 'automated-mesh') return ({ none: ['Preview', '预览'], surface: ['Surface', '表面'], volume: ['Volume', '体网格'] } as const)[model.meshStage]
  if (node === 'regions') return model.assigned ? ['2 assigned', '已分配 2 项'] : ['Pending', '待分配']
  if (node === 'interfaces') return model.interfaceEnabled ? ['CHT', '已耦合'] : ['Off', '未启用']
  if (node === 'solvers') return model.initialized ? ['Initialized', '已初始化'] : undefined
}

function TreeList({ nodes, ui, model, onToggle, onSelect, nested = false }: {
  nodes: readonly TreeNode[]; ui: Ui; model: StarCcmCase; onToggle: (id: string) => void; onSelect: (id: string) => void; nested?: boolean
}) {
  return <ul className="scc-tree-list" role={nested ? 'group' : 'tree'} aria-label={nested ? undefined : 'Simulation Tree'}>
    {nodes.map((node) => {
      const expanded = ui.expanded.includes(node.id)
      const badge = badgeFor(node.id, model)
      const active = ui.selected === node.id
      const name = label(ui.language, node.name)
      return <li key={node.id} role="treeitem" aria-expanded={node.children ? expanded : undefined} aria-selected={active}>
        <div className="scc-tree-row" data-active={active}>
          {node.children ? <button className="scc-tree-arrow" type="button"
            aria-label={(expanded ? 'Collapse ' : 'Expand ') + node.name[0]} onClick={() => onToggle(node.id)}>{expanded ? '▾' : '▸'}</button> : <span className="scc-tree-spacer"/>}
          <button className="scc-tree-select" type="button" title={name} data-node={node.id} onClick={() => onSelect(node.id)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowRight' && node.children && !expanded || event.key === 'ArrowLeft' && node.children && expanded) {
                event.preventDefault()
                onToggle(node.id)
              }
            }}>
            <StarCcmIcon name={node.icon}/><span>{name}</span>{badge && <small aria-hidden="true" title={label(ui.language, badge)}>{badge[ui.language === 'zh' ? 1 : 0]}</small>}
          </button>
        </div>
        {node.children && expanded && <TreeList nodes={node.children} ui={ui} model={model} onToggle={onToggle} onSelect={onSelect} nested/>}
      </li>
    })}
  </ul>
}

function treeKeyboard(event: KeyboardEvent<HTMLElement>) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  const nodes = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('.scc-tree-select')]
  const current = nodes.indexOf(document.activeElement as HTMLButtonElement)
  if (current < 0) return
  event.preventDefault()
  nodes[current + (event.key === 'ArrowDown' ? 1 : -1)]?.focus()
}

function OutputConsole({ lines, language }: { lines: ConsoleLine[]; language: Language }) {
  const output = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (output.current) output.current.scrollTop = output.current.scrollHeight
  }, [lines])
  return <section className="scc-console" aria-label="Output Console">
    <header><h2>{label(language, ['Output Console', '输出控制台'])}</h2><span>{lines.length} {label(language, ['messages', '条消息'])}</span></header>
    <div role="log" aria-label="Simulation output" ref={output} tabIndex={0}>
      {lines.map((line, index) => <p key={index} data-level={line.level}><time>{line.time}</time><span>{line.message}</span></p>)}
    </div>
  </section>
}

function NotesPane({ ui, changeTab, openTopic, compare }: {
  ui: Ui; changeTab: (tab: NoteTab) => void; openTopic: (id: string) => void; compare: () => void
}) {
  const [filter, setFilter] = useState('')
  const t = (pair: TextPair) => label(ui.language, pair)
  const current = resolveStarCcmTarget(ui.topic ?? ui.selected)?.entry
  const list = starccmReference.filter((entry) => (ui.notesTab === 'troubleshooting') === (entry.kind === 'troubleshooting')
    && [...entry.name, ...entry.summary, entry.id].some((value) => value.toLowerCase().includes(filter.trim().toLowerCase())))
  return <aside className="scc-notes" aria-label="Teaching Explanation">
    <header><span className="scc-panel-mark"/><h2>{t(['Teaching notes', '教学解读'])}</h2></header>
    <div className="scc-notes-tabs" role="group" aria-label="Teaching note categories">{(Object.keys(noteTabs) as NoteTab[]).map((key) =>
      <button type="button" key={key} aria-pressed={ui.notesTab === key} onClick={() => { setFilter(''); changeTab(key) }}>{t(noteTabs[key])}</button>)}</div>
    <div className="scc-notes-body">
      {ui.notesTab === 'current' && current ? <>
        <h3>{t(current.name)}</h3><p className="scc-note-summary">{t(current.summary)}</p><p>{t(current.detail)}</p>
        {current.source && <a href={current.source} target="_blank" rel="noreferrer">{t(['Siemens learning reference', 'Siemens 教学资料'])} ↗</a>}
        <button type="button" className="scc-crosswalk" onClick={compare}><StarCcmIcon name="compare"/>{t(['Compare with Fluent', '对照 Fluent 概念'])}</button>
        {starccmReference.some((entry) => entry.kind === 'troubleshooting' && entry.node === current.node && current.id !== entry.id) && <div className="scc-related">
          <h4>{t(['Related troubleshooting', '相关排查'])}</h4>
          {starccmReference.filter((entry) => entry.kind === 'troubleshooting' && entry.node === current.node).map((entry) =>
            <button type="button" key={entry.id} onClick={() => openTopic(entry.id)}>{t(entry.name)}</button>)}
        </div>}
      </> : <>
        <input type="search" aria-label="Filter teaching notes" value={filter} onChange={(event) => setFilter(event.currentTarget.value)}
          placeholder={t(['Filter topics…', '筛选条目…'])}/>
        {list.length ? <ul>{list.map((entry) => <li key={entry.id}><button type="button" onClick={() => openTopic(entry.id)}>
          <strong>{t(entry.name)}</strong><small>{t(entry.summary)}</small></button></li>)}</ul> : <p>{t(['No matching topics.', '没有匹配条目。'])}</p>}
      </>}
    </div>
  </aside>
}

function goTo(ui: Ui, node: string, view?: ViewportId, topic?: string): Ui {
  return { ...ui, selected: node, view: view ?? ui.view, topic, notesTab: 'current',
    expanded: [...new Set([...ui.expanded, ...treePath(node).slice(0, -1)])] }
}

function savedUi(saved: Workspace): Ui {
  return {
    language: saved.language, notes: saved.notes, guided: saved.guided, step: saved.step,
    selected: saved.selected, expanded: saved.expanded, view: saved.view, notesTab: saved.notesTab, topic: saved.topic,
  }
}

export function StarCcmWorkbench() {
  const [saved] = useState(readWorkspace)
  const [ui, setUi] = useState(() => savedUi(saved))
  const [runtime, dispatch] = useReducer(simulationReducer, saved.model, initialRuntime)
  const [dialog, setDialog] = useState<DialogId | null>(null)
  const [params, setParams] = useSearchParams()
  const [lastUrl, setLastUrl] = useState<string | null>(null)
  const { model, running, console: lines } = runtime
  const history = useMemo(() => convergenceHistory(model), [model])
  const latest = history.at(-1)
  const estimate = estimateStarCcm(model)
  const t = (pair: TextPair) => label(ui.language, pair)
  const stepIndex = starCcmSteps.findIndex((item) => item.id === ui.step)
  const guide = starCcmSteps[stepIndex]
  const routeStep = params.get('step')
  const routeTopic = params.get('topic')
  const route = JSON.stringify([routeStep, routeTopic])

  if (route !== lastUrl) {
    setLastUrl(route)
    const step = starCcmSteps.find((item) => item.id === routeStep)
    const target = routeTopic ? resolveStarCcmTarget(routeTopic) : undefined
    if (target || step) {
      setUi((current) => {
        const guided = step ? { ...current, guided: true, step: step.id } : current
        if (target) return goTo({ ...guided, notes: true }, target.node, target.viewport, target.entry.id)
        return step ? goTo({ ...guided, notes: true }, step.node, step.view) : current
      })
      setDialog(null)
    }
  }

  useEffect(() => { saveWorkspace({ ...ui, model }) }, [ui, model])
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => dispatch({ kind: 'tick', time: clock() }), 75)
    return () => window.clearInterval(timer)
  }, [running])

  function select(node: string, view?: ViewportId) {
    setUi((current) => goTo(current, node, view ?? resolveStarCcmTarget(node)?.viewport))
  }

  function openTopic(id: string) {
    const target = resolveStarCcmTarget(id)
    if (target) setUi((current) => goTo({ ...current, notes: true }, target.node, target.viewport, target.entry.id))
  }

  function pickStep(id: StepId) {
    const next = new URLSearchParams(params)
    next.set('step', id)
    next.delete('topic')
    if (next.toString() !== params.toString()) setParams(next, { replace: true })
    else {
      const step = starCcmSteps.find((item) => item.id === id)
      if (step) setUi((current) => goTo({ ...current, step: id }, step.node, step.view))
    }
  }

  function edit(action: CaseEdit) {
    dispatch({ ...action, time: clock() })
    if (action.kind === 'reset') {
      setUi(savedUi(defaultWorkspace()))
      if (routeStep || routeTopic) {
        const next = new URLSearchParams(params)
        next.delete('step')
        next.delete('topic')
        setParams(next, { replace: true })
      }
    }
    if (action.kind === 'surface' || action.kind === 'volume') select('automated-mesh', 'mesh')
    if (action.kind === 'field') select('scalar-scene', 'scalar')
  }

  function solve(kind: 'initialize' | 'step' | 'run' | 'stop') {
    dispatch({ kind, time: clock() })
    if (kind !== 'stop') select('solvers', 'residuals')
  }

  function makeScene(scene: SceneId) {
    edit({ kind: 'scene', value: scene })
    select(sceneNodes[scene], scene)
  }

  function notice(message: string, warning = false) {
    dispatch({ kind: 'notice', message, warning, time: clock() })
  }

  function exportCase(format: 'json' | 'csv') {
    const prefix = 'battery_coldplate_cht'
    try {
      if (format === 'json') {
        downloadTeachingFile(prefix + '.teaching.json', JSON.stringify({
          format: 'starccm-coldplate-lesson-v1', units: { pressureDrop: 'Pa', maxTemperature: 'degC', heatRemoved: 'W', heatBalance: '%' },
          case: model, estimate, history,
        }, null, 2), 'application/json')
      } else {
        const header = ['kind', 'iteration', ...residualIds, 'pressure_drop_pa', 'max_battery_contact_temperature_degc', 'coolant_heat_gain_w', 'heat_imbalance_pct']
        const estimateRow = ['estimate', '', ...residualIds.map(() => ''), estimate.pressureDrop, estimate.thermalActive ? estimate.maxTemperature : '', '', '']
        const values = history.map((point) => ['sample', point.iteration, ...residualIds.map((name) => point.residuals[name] ?? ''),
          point.pressureDrop, point.maxTemperature, point.heatRemoved, point.heatBalance])
        downloadTeachingFile(prefix + '.teaching.csv', [header, estimateRow, ...values].map((row) => row.join(',')).join('\r\n'), 'text/csv;charset=utf-8')
      }
      notice('Exported teaching ' + format.toUpperCase() + '.')
    } catch {
      notice('Download unavailable in this browser.', true)
    }
  }

  const commands: readonly { name: TextPair; items: Command[] }[] = [
    { name: ['Case', '算例'], items: [
      { icon: 'file', name: ['New / Reset', '新建 / 重置'], run: () => setDialog('reset') },
      { icon: 'save', name: ['Save Sim JSON', '保存教学 JSON'], run: () => exportCase('json') },
      { icon: 'csv', name: ['Export CSV', '导出 CSV'], run: () => exportCase('csv') },
    ] },
    { name: ['Mesh', '网格'], items: [
      { icon: 'mesh', name: ['Execute Surface Mesh', '执行表面网格'], run: () => edit({ kind: 'surface' }) },
      { icon: 'part', name: ['Execute Volume Mesh', '执行体网格'], run: () => edit({ kind: 'volume' }) },
    ] },
    { name: ['Solution', '求解'], items: [
      { icon: 'init', name: ['Initialize Solution', '初始化解'], run: () => solve('initialize') },
      { icon: 'step', name: ['Step', '单步'], run: () => solve('step') },
      { icon: 'run', name: ['Run', '运行'], run: () => solve('run'), pressed: running },
      { icon: 'stop', name: ['Stop', '停止'], run: () => solve('stop') },
    ] },
    { name: ['New scene', '新建场景'], items: [
      { icon: 'scene', name: ['Create Geometry Scene', '新建几何场景'], run: () => makeScene('geometry') },
      { icon: 'mesh', name: ['Create Mesh Scene', '新建网格场景'], run: () => makeScene('mesh') },
      { icon: 'scene', name: ['Create Scalar Scene', '新建标量场景'], run: () => makeScene('scalar') },
      { icon: 'vector', name: ['Create Vector Scene', '新建矢量场景'], run: () => makeScene('vector') },
    ] },
    { name: ['Tools', '工具'], items: [
      { icon: 'settings', name: ['Field Functions', '场函数'], run: () => setDialog('field') },
      { icon: 'plot', name: ['Stopping Criteria', '停止判据'], run: () => setDialog('stopping') },
      { icon: 'compare', name: ['Fluent Concept Comparison', 'Fluent 概念对照'], run: () => setDialog('comparison') },
    ] },
  ]
  const visibleViews = viewportIds.filter((id) => !sceneIds.includes(id as SceneId) || model.scenes.includes(id as SceneId) || id === ui.view)
  const status = running ? t(['Running', '运行中']) : {
    maximum: t(['Maximum steps reached', '达到最大迭代步']),
    asymptotic: t(['Asymptotic criterion reached', '满足渐近判据']),
    manual: t(['Stopped', '已停止']),
  }[model.stopReason ?? 'manual']
  const currentStatus = running || model.stopReason ? status : model.initialized ? t(['Initialized', '已初始化']) : t(['Setup', '设置中'])


  return <div className="scc-workbench" lang={ui.language === 'en' ? 'en' : 'zh-CN'}>
    <header className="scc-appbar">
      <a className="scc-brand" href="#scc-workspace"><span className="scc-brand-mark"><StarCcmIcon name="vector"/></span><span><strong>STAR-CCM+</strong><small>CFD Assistant</small></span></a>
      <WorkbenchSwitcher />
      <div className="scc-app-controls">
        <label className="scc-language"><span>{t(['Language', '语言'])}</span><select aria-label="Language" value={ui.language}
          onChange={(event) => setUi({ ...ui, language: event.currentTarget.value as Language })}><option value="en">English</option><option value="zh">中文</option><option value="both">EN / 中文</option></select></label>
        <button type="button" aria-pressed={ui.guided} onClick={() => setUi({ ...ui, guided: !ui.guided })}>{t(['Guided Mode', '引导模式'])}</button>
        <button type="button" aria-pressed={ui.notes} onClick={() => setUi({ ...ui, notes: !ui.notes })}>{t(['Notes', '笔记'])}</button>
        <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_GLOBAL_SEARCH_EVENT))}><StarCcmIcon name="search"/>{t(['Global Search', '全站搜索'])}</button>
        <button type="button" onClick={() => setDialog('disclaimer')}>{t(['Teaching Disclaimer', '教学复刻声明'])}</button>
        <MobileFullscreenButton />
      </div>
    </header>

    <div className="scc-casebar">
      <div><span className="scc-casefile"><StarCcmIcon name="file"/>{model.name}</span>
        <span className="scc-case-title">{t(['Battery cold plate · conjugate heat transfer', '动力电池液冷板 · 共轭传热与压降'])}</span></div>
      <span className="scc-run-badge" data-running={running} role="status"><i />{currentStatus} <b>{model.iteration}/{model.stopping.maxSteps}</b></span>
    </div>

    <div className="scc-toolbar" role="group" aria-label="Simulation commands">
      {commands.map((group) => <div className="scc-command-group" key={group.name[0]}>
        <span>{t(group.name)}</span>
        <div>{group.items.map((command) => <button key={command.name[0]} type="button" aria-pressed={command.pressed}
          aria-label={t(command.name)} title={t(command.name)} onClick={command.run}><StarCcmIcon name={command.icon}/></button>)}</div>
      </div>)}
    </div>

    <main id="scc-workspace" className="scc-workspace" data-notes={ui.notes}>
      <div className="scc-left">
        <nav className="scc-tree-panel" aria-label="Simulation navigation" onKeyDown={treeKeyboard}>
          <header><span className="scc-panel-mark"/><h2>{t(['Simulation Tree', '仿真树'])}</h2></header>
          <div className="scc-tree-scroll">
            <TreeList nodes={simulationTree} ui={ui} model={model} onSelect={(id) => select(id)}
              onToggle={(id) => setUi((current) => ({ ...current, expanded: current.expanded.includes(id)
                ? current.expanded.filter((item) => item !== id) : [...current.expanded, id] }))}/>
          </div>
        </nav>
        <StarCcmProperties node={ui.selected} model={model} language={ui.language} running={running} latest={latest}
          onEdit={edit} open={setDialog} select={select} solve={solve}/>
      </div>

      <div className="scc-center" data-guided={ui.guided}>
        {ui.guided && <section className="scc-guide" aria-label="Guided lesson">
          <div className="scc-guide-top">
            <label><span>{t(['Lesson step', '教学步骤'])}</span>
              <select aria-label="Lesson step" value={ui.step} onChange={(event) => pickStep(event.currentTarget.value as StepId)}>
                {starCcmSteps.map((item, index) => <option key={item.id} value={item.id}>{index + 1}. {t(item.title)}</option>)}
              </select></label>
            <div className="scc-guide-nav">
              <button type="button" aria-label="Previous lesson step" disabled={stepIndex === 0} onClick={() => pickStep(starCcmSteps[stepIndex - 1].id)}>‹</button>
              <span>{stepIndex + 1} / {starCcmSteps.length}</span>
              <button type="button" aria-label="Next lesson step" disabled={stepIndex === starCcmSteps.length - 1} onClick={() => pickStep(starCcmSteps[stepIndex + 1].id)}>›</button>
            </div>
          </div>
          <p>{t(guide.instruction)}</p>
          <details><summary>{t(['What to check', '观察要点'])}</summary>
            <p className="scc-short-guide-instruction">{t(guide.instruction)}</p>
            <p>{t(guide.observation)}</p>
          </details>
        </section>}

        <section className="scc-graphics" aria-label="Graphics and Plots">
          <div className="scc-view-tabs" role="tablist" aria-label="Graphics view">
            {visibleViews.map((view, index) => <button type="button" role="tab" key={view} id={'scc-tab-' + view}
              aria-selected={view === ui.view} aria-controls="scc-active-viewport" tabIndex={view === ui.view ? 0 : -1}
              onClick={() => select(view === 'residuals' ? 'residuals-plot' : view === 'monitors' ? 'monitor-plot' : sceneNodes[view], view)}
              onKeyDown={(event) => {
                if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
                event.preventDefault()
                const next = visibleViews[(index + (event.key === 'ArrowLeft' ? visibleViews.length - 1 : 1)) % visibleViews.length]
                document.getElementById('scc-tab-' + next)?.click()
                document.getElementById('scc-tab-' + next)?.focus()
              }}>{t(viewNames[view])}</button>)}
          </div>
          <div className="scc-view-body" role="tabpanel" id="scc-active-viewport" aria-labelledby={'scc-tab-' + ui.view}>
            {ui.view === 'scalar' && <div className="scc-scalar-controls"><ScalarField model={model} language={ui.language} change={(value) => edit({ kind: 'scalar', value })}/></div>}
            <StarCcmViewport model={model} view={ui.view} language={ui.language} selected={ui.selected} select={select} history={history}
              onImport={() => { edit({ kind: 'import' }); select('parts', 'geometry') }}/>
          </div>
        </section>
        <OutputConsole lines={lines} language={ui.language}/>
      </div>

      {ui.notes && <NotesPane ui={ui} changeTab={(notesTab) => setUi({ ...ui, notesTab })} openTopic={openTopic} compare={() => setDialog('comparison')}/>}
    </main>

    <footer className="scc-status">
      <span><i />{t(['Schematic teaching case', '教学示意算例'])}</span>
      <span>{model.assigned ? 'Fluid_Coolant + Solid_AlPlate' : t(['Two sample parts', '两个示例部件'])}</span>
      <span>{t(['Volume cells', '体单元'])} <strong>{model.meshStage === 'volume' ? estimate.volumeCells.toLocaleString() : '—'}</strong></span>
      <span>Re <strong>{estimate.reynolds.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong></span>
    </footer>

    {dialog && <StarCcmModalDialogs key={dialog} id={dialog} model={model} language={ui.language} initialSolid={ui.selected === 'solid-physics'}
      onClose={() => setDialog(null)} onEdit={edit}/>}
  </div>
}
