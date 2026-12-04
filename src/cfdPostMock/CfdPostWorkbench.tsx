import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { MobileFullscreenButton } from '../components/MobileFullscreenButton'
import { WorkbenchSwitcher } from '../components/WorkbenchSwitcher'
import { cfdPostChartSeries, cfdPostVariableUnits, evaluateCfdPostCel, formatCfdPostValue } from '../calculators/cfdPostEstimate'
import { cfdPostDefaultTransform, cfdPostObjectNames, cfdPostSteps, cfdPostVariableLabels, createCfdPostObject, createCfdPostWorkspace, loadCfdPostResults } from '../knowledge/cfdPostLesson'
import { cfdPostReference, resolveCfdPostTarget } from '../knowledge/cfdPostReference'
import { cfdPostLocations, cfdPostObjectKinds, cfdPostPalettes, cfdPostTabs, cfdPostText, cfdPostVariables } from '../models/cfdPostLesson'
import type { Bilingual, CfdPostCamera, CfdPostDetailsTab, CfdPostDialog, CfdPostExpression, CfdPostObject, CfdPostObjectKind, CfdPostStepId, CfdPostWorkspace } from '../models/cfdPostLesson'
import { OPEN_GLOBAL_SEARCH_EVENT } from '../search/globalSearchIndex'
import { CfdPostModalDialogs } from './CfdPostModalDialogs'
import type { CfdPostAnimation } from './CfdPostModalDialogs'
import { CfdPostIcon } from './cfdPostIcons'
import { CfdPostNumber, CfdPostSelect } from './cfdPostControls'
import { CfdPostChartPlot, CfdPostEmptyView, CfdPostFieldView } from './CfdPostViewport'
import { cfdPostChartCsv, downloadCfdPostFile, readCfdPostWorkspace, saveCfdPostWorkspace } from './cfdPostPersistence'
import './cfdPostWorkbench.css'

const views = ['3D Viewer', 'Chart Viewer', 'Table Viewer', 'Case Comparison Split'] as const
const details: Record<CfdPostDetailsTab, Bilingual> = {
  Geometry: ['Geometry', '几何'], Color: ['Color', '着色'], Render: ['Render', '渲染'], View: ['View', '视图'], Definition: ['Definition', '定义'],
}
const sidebarLabels: Record<CfdPostWorkspace['tab'], Bilingual> = {
  Outline: ['Outline', '对象'], Variables: ['Variables', '变量'], Expressions: ['Expressions', '表达式'], Calculators: ['Calculators', '计算器'],
}

const objectTopics: Record<CfdPostObjectKind, string> = {
  Plane: 'plane', Contour: 'contour', Streamline: 'streamline', Vector: 'vector', IsoSurface: 'iso-surface', VolumeRendering: 'volume-rendering', Line: 'line',
}

function TableViewer({ workspace }: { workspace: CfdPostWorkspace }) {
  const profiles = cfdPostChartSeries(workspace)
  const { language, chart } = workspace
  return <div className="cp-table-shell"><div className="cp-table-title"><strong>{chart.variable} [{cfdPostVariableUnits[chart.variable]}]</strong>
    <button type="button" disabled={!workspace.comparison.loaded} onClick={() => downloadCfdPostFile(new Blob([cfdPostChartCsv(workspace)], { type: 'text/csv;charset=utf-8' }), 'valve-line-profile.csv')}>{cfdPostText(language, ['Export CSV', '导出 CSV'])}</button></div>
    {workspace.comparison.loaded ? <table><thead><tr><th scope="col">{cfdPostText(language, ['Distance [m]', '沿线距离 [m]'])}</th>{profiles.map(({ active }) => <th key={active} scope="col">{active === 'Difference' ? 'B − A' : `Case ${active}`}</th>)}</tr></thead>
      <tbody>{profiles[0].samples.map(({ distance }, i) => <tr key={i}><th scope="row">{formatCfdPostValue(distance)}</th>{profiles.map(({ active, samples }) => <td key={active}>{samples[i].value === null ? '—' : formatCfdPostValue(samples[i].value)}</td>)}</tr>)}</tbody></table>
      : <p>{cfdPostText(language, ['Load results to sample.', '载入结果后可采样。'])}</p>}</div>
}

function ObjectDetails({ workspace, selected, onPatch, onWorkspace, onDelete, onOpenChart }:
  { workspace: CfdPostWorkspace; selected?: CfdPostObject; onPatch: (patch: Partial<CfdPostObject>) => void;
    onWorkspace: (patch: Partial<CfdPostWorkspace>) => void; onDelete: () => void; onOpenChart: () => void }) {
  const { language, detailsTab } = workspace
  const tr = (english: string, chinese: string) => cfdPostText(language, [english, chinese])
  const sourcePlanes = workspace.objects.filter(object => object.kind === 'Plane')
  if (!selected) return <section className="cp-inspector"><h2>{tr('Details', '属性')}</h2><p>{tr('Select an object to edit its properties.', '选择对象以调整属性。')}</p></section>
  const max = selected.axis === 'X' ? 3.4 : selected.axis === 'Y' ? 2.8 : 1
  const min = selected.axis === 'X' ? -3.4 : -1
  const planeControls = selected.kind === 'Plane' || selected.kind === 'Vector' || selected.kind === 'Contour'
  const wallContour = selected.kind === 'Contour' && (selected.variable === 'Wall Yplus' || selected.variable === 'Wall Heat Flux')
  return <section className="cp-inspector" aria-label="Object details">
    <h2>{tr('Details', '属性')} <span>{selected.name || cfdPostObjectNames[selected.kind][0]}</span></h2>
    <div className="cp-detail-tabs" role="group" aria-label="Object property groups">{(Object.keys(details) as CfdPostDetailsTab[]).map(tab => <button key={tab} type="button" aria-label={tab} aria-pressed={detailsTab === tab} onClick={() => onWorkspace({ detailsTab: tab })}>{cfdPostText(language, details[tab])}</button>)}</div>
    <div className="cp-form cp-details-fields">
      {detailsTab === 'Geometry' && (wallContour ? <p className="cp-notice">{tr('Boundary: wall_hot', '边界为 wall_hot')}</p> : <>
        {((planeControls && !selected.sourceId) || selected.kind === 'VolumeRendering') && <CfdPostSelect label={tr('Normal axis', '法向轴')} choices={['X', 'Y', 'Z']} value={selected.axis} onChange={axis => onPatch({ axis, position: 0 })} />}
        {(selected.kind === 'Vector' || selected.kind === 'Contour') && <CfdPostSelect label={tr('Source plane', '采样切片')} choices={['', ...sourcePlanes.map(item => item.id)]} value={selected.sourceId}
          names={value => sourcePlanes.find(item => item.id === value)?.name ?? tr('Object position', '对象坐标')} onChange={sourceId => onPatch({ sourceId })} />}
        {planeControls && !selected.sourceId && <CfdPostNumber label={tr('Plane position', '切片位置')} value={selected.position} min={min} max={max} step={0.01} onChange={position => onPatch({ position })} />}
        {selected.kind === 'IsoSurface' && <CfdPostNumber label={tr('Iso-value', '等值阈值')} value={selected.isoValue} min={-1e9} max={1e9} step="any" onChange={isoValue => onPatch({ isoValue })} />}
        {selected.kind === 'Streamline' && <CfdPostSelect label={tr('Seed location', '种子位置')} choices={cfdPostLocations.filter(value => value !== 'wall_hot')} value={selected.location} onChange={location => onPatch({ location })} />}
        {selected.kind === 'Line' && <button type="button" onClick={onOpenChart}>{tr('Edit Line Endpoints', '编辑采样线端点')}</button>}
      </>)}
      {detailsTab === 'Color' && <>
        <CfdPostSelect label={tr('Color variable', '着色变量')} choices={cfdPostVariables} value={selected.variable} names={value => cfdPostText(language, cfdPostVariableLabels[value])} onChange={variable => onPatch({ variable })} />
        <CfdPostSelect label={tr('Palette', '色带')} choices={cfdPostPalettes} value={selected.palette} onChange={palette => onPatch({ palette })} disabled={workspace.comparison.active === 'Difference'} />
        <CfdPostSelect label={tr('Range', '色标范围')} choices={['Local', 'Global']} value={selected.range} onChange={range => onPatch({ range })} />
      </>}
      {detailsTab === 'Render' && <>
        <CfdPostNumber label={tr('Opacity', '不透明度')} value={selected.opacity} min={0} max={1} step={0.05} range onChange={opacity => onPatch({ opacity })} />
        {(['Streamline', 'Vector', 'VolumeRendering'] as const).some(kind => kind === selected.kind) && <CfdPostNumber label={tr('Sample density', '采样密度')} value={selected.density} min={2} max={selected.kind === 'VolumeRendering' ? 10 : 24} range onChange={density => onPatch({ density })} />}
        <label className="cp-check"><input type="checkbox" checked={selected.lighting} onChange={event => onPatch({ lighting: event.target.checked })} />{tr('Lighting', '光照')}</label>
      </>}
      {detailsTab === 'View' && <>
        <label className="cp-check"><input type="checkbox" checked={selected.visible} onChange={event => onPatch({ visible: event.target.checked })} />{tr('Visible', '显示此对象')}</label>
        <label className="cp-check"><input type="checkbox" checked={workspace.mesh} onChange={event => onWorkspace({ mesh: event.target.checked })} />{tr('Mesh overlay', '叠加网格')}</label>
      </>}
      {detailsTab === 'Definition' && <>
        <label className="cp-field-control"><span>{tr('Object name', '对象名')}</span><input value={selected.name} maxLength={64} onChange={event => onPatch({ name: event.target.value })} /></label>
        <p className="cp-microcopy">{cfdPostText(language, cfdPostObjectNames[selected.kind])}</p>
        <button type="button" className="cp-delete" onClick={onDelete}>{tr('Delete Object', '删除对象')}</button>
      </>}
    </div>
  </section>
}

export function CfdPostWorkbench() {
  const [params, setParams] = useSearchParams()
  const { key: locationKey } = useLocation()
  const [workspace, setWorkspace] = useState(readCfdPostWorkspace)
  const [dialog, setDialog] = useState<CfdPostDialog | null>(null)
  const [editing, setEditing] = useState<CfdPostExpression>()
  const [localTopic, setLocalTopic] = useState({ id: '', locationKey })
  const [explain, setExplain] = useState<'current' | 'all' | 'troubleshoot'>('current')
  const [createKind, setCreateKind] = useState<CfdPostObjectKind>('Plane')
  const [status, setStatus] = useState<Bilingual | null>(null)
  const [animation, setAnimation] = useState<CfdPostAnimation>({ planeId: '', speed: 2, playing: false })
  const { comparison, language } = workspace
  const selected = workspace.objects.find(item => item.id === workspace.selected)
  const linked = resolveCfdPostTarget(params.get('topic'))
  const step = resolveCfdPostTarget(params.get('step')).step ?? linked.step ?? cfdPostSteps.find(item => item.id === workspace.step) ?? cfdPostSteps[0]
  const reference = resolveCfdPostTarget(localTopic.locationKey === locationKey ? localTopic.id : '').reference ?? linked.reference ?? resolveCfdPostTarget(step.id).reference
  const stepIndex = cfdPostSteps.indexOf(step)
  const tr = (english: string, chinese: string) => cfdPostText(language, [english, chinese])
  const consoleStatus = status ?? (comparison.loaded ? ['Teaching results active', '教学结果已载入'] : ['Ready to load results', '等待载入结果'])

  useEffect(() => { saveCfdPostWorkspace(workspace) }, [workspace])
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      const target = event.target
      if (dialog || event.altKey || event.ctrlKey || event.metaKey || (target instanceof HTMLElement && (target.isContentEditable || /INPUT|SELECT|TEXTAREA/.test(target.tagName)))) return
      if (event.key.toLowerCase() === 'f') {
        setWorkspace(current => ({ ...current, camera: 'Fit', transform: cfdPostDefaultTransform }))
      }
      if (event.key.toLowerCase() === 'm') setWorkspace(current => ({ ...current, mesh: !current.mesh }))
      if (event.key === '?') setDialog('shortcuts')
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [dialog])
  useEffect(() => {
    if (!animation.playing || !comparison.loaded) return
    const timer = window.setInterval(() => setWorkspace(current => ({ ...current, objects: current.objects.map(object => {
      if (object.id !== animation.planeId) return object
      const min = object.axis === 'X' ? -3.3 : -0.95
      const max = object.axis === 'X' ? 3.3 : object.axis === 'Y' ? 2.7 : 0.95
      const next = Math.round((object.position + animation.speed * 0.035) * 100) / 100
      return { ...object, position: next > max ? min : next }
    }) })), 120)
    return () => window.clearInterval(timer)
  }, [animation, comparison.loaded])

  function updateWorkspace(patch: Partial<CfdPostWorkspace>) { setWorkspace(current => ({ ...current, ...patch })) }
  function editObject(id: string, patch: Partial<CfdPostObject>) {
    setWorkspace(current => ({ ...current, objects: current.objects.map(object => object.id === id ? { ...object, ...patch } : object),
      chart: patch.variable && current.objects.some(object => object.id === id && object.kind === 'Line') ? { ...current.chart, variable: patch.variable } : current.chart }))
  }
  function changeCamera(camera: CfdPostCamera) { updateWorkspace({ camera, transform: cfdPostDefaultTransform }) }
  function setTopic(id: string) { setLocalTopic({ id, locationKey }) }
  function chooseStep(id: CfdPostStepId) {
    const next = new URLSearchParams(params)
    next.set('step', id)
    next.delete('topic')
    setParams(next, { replace: true })
    updateWorkspace({ step: id })
    setTopic('')
    setExplain('current')
  }
  function open(mode: CfdPostDialog, initial?: CfdPostExpression) {
    setEditing(initial)
    setDialog(mode)
    if (mode === 'animation') setAnimation(current => ({ ...current,
      planeId: workspace.objects.some(object => object.id === current.planeId && object.kind === 'Plane') ? current.planeId
        : selected?.kind === 'Plane' ? selected.id : workspace.objects.find(object => object.kind === 'Plane')?.id ?? '' }))
  }
  function selectObject(object: CfdPostObject) {
    updateWorkspace({ selected: object.id, detailsTab: 'Geometry', view: workspace.view === 'Case Comparison Split' ? workspace.view : '3D Viewer' })
    setTopic(objectTopics[object.kind])
    setExplain('current')
  }
  function addObject(kind: CfdPostObjectKind, view: CfdPostWorkspace['view'] = '3D Viewer') {
    const existingLine = kind === 'Line' ? workspace.objects.find(item => item.kind === 'Line') : undefined
    if (existingLine) {
      updateWorkspace({ selected: existingLine.id, tab: 'Outline', view })
      return
    }
    if (workspace.objects.length >= 64) { setStatus(['Object limit reached (64)', '对象数量已达上限（64）']); return }
    const variable = kind === 'Line' ? workspace.chart.variable : kind === 'Streamline' || kind === 'Vector' ? 'Velocity' : workspace.variable
    let serial = 1
    while (workspace.objects.some(item => item.id === `plot-${serial}`)) serial += 1
    const object = createCfdPostObject(kind, `plot-${serial}`, variable)
    const sourceId = kind === 'Contour' || kind === 'Vector' ? (selected?.kind === 'Plane' ? selected.id : workspace.objects.find(item => item.kind === 'Plane')?.id ?? '') : ''
    const variableRangeDefaults: Partial<Record<typeof variable, number>> = { Velocity: 2.5, Pressure: 7800, 'Total Pressure': 11000, 'Turbulence Eddy Viscosity': 0.006, 'Wall Yplus': 40, 'Wall Heat Flux': 1300 }
    let suffix = workspace.objects.some(item => item.kind === kind) ? 2 : 1
    let name = suffix === 1 ? object.name : `${object.name} ${suffix}`
    while (workspace.objects.some(item => item.name === name)) { suffix += 1; name = `${object.name} ${suffix}` }
    setWorkspace(current => ({ ...current, objects: [...current.objects, { ...object, name, sourceId, isoValue: variableRangeDefaults[variable] ?? 318 }],
      selected: object.id, tab: 'Outline', detailsTab: 'Geometry', view }))
    setTopic(objectTopics[kind])
    setExplain('current')
    setStatus([`${name} added`, `已添加 ${cfdPostObjectNames[kind][1]}`])
  }
  function deleteObject() {
    if (!selected) return
    const objects = workspace.objects.filter(object => object.id !== selected.id).map(object => object.sourceId === selected.id ? { ...object, sourceId: '', axis: selected.axis, position: selected.position } : object)
    updateWorkspace({ objects, selected: objects[0]?.id ?? '' })
    if (animation.planeId === selected.id) setAnimation(current => ({ ...current, planeId: '', playing: false }))
    setStatus([`${selected.name} deleted`, `已删除 ${selected.name}`])
  }
  function resetWorkspace() {
    setWorkspace({ ...createCfdPostWorkspace(), language })
    setParams(new URLSearchParams(), { replace: true })
    setAnimation({ planeId: '', speed: 2, playing: false })
    setTopic('')
    setExplain('current')
    setStatus(['Workspace reset', '工作区已重置'])
  }
  function command(icon: string, label: Bilingual, onClick: () => void) {
    return <button type="button" key={icon} className="cp-command" aria-label={label[0]} onClick={onClick}>
      <CfdPostIcon name={icon} /><span>{cfdPostText(language, label)}</span></button>
  }
  function guideAction() {
    const action = step.action
    const kind = cfdPostObjectKinds.find(item => item === action)
    if (kind) addObject(kind)
    else open(action as CfdPostDialog)
  }

  return <div className="cp-workbench" lang={language === 'en' ? 'en' : 'zh-CN'}>
    <header className="cp-appbar">
      <div className="cp-appbar-main"><div className="cp-brand"><CfdPostIcon name="Contour" size={24} /><div><strong>CFD-Post</strong><span>{tr('Results lab', '后处理实验台')}</span></div></div>
        <WorkbenchSwitcher />
      </div>
      <div className="cp-appbar-actions">
        <CfdPostSelect label="Language" choices={['en', 'zh', 'both']} value={language} names={value => ({ en: 'English', zh: '中文', both: 'EN / 中文' })[value]} onChange={next => updateWorkspace({ language: next })} />
        <button type="button" aria-label="Guided Mode" aria-pressed={workspace.guide} onClick={() => updateWorkspace({ guide: !workspace.guide })}>{tr('Guide', '向导')}</button>
        <button type="button" aria-label="Notes" aria-pressed={workspace.notes} onClick={() => updateWorkspace({ notes: !workspace.notes })}>{tr('Notes', '笔记')}</button>
        <button type="button" aria-label="Global Search" onClick={() => window.dispatchEvent(new Event(OPEN_GLOBAL_SEARCH_EVENT))}><CfdPostIcon name="search" size={16} />{tr('Search', '全站搜索')}</button>
        <button type="button" onClick={() => open('disclaimer')}>{tr('Teaching Statement', '教学复刻声明')}</button>
        <MobileFullscreenButton />
      </div>
    </header>

    <nav className="cp-toolbar" aria-label="CFD-Post commands">
      <div>{command('load', ['Load Results', '载入结果'], () => open('load-results'))}</div>
      <div>{cfdPostObjectKinds.filter(kind => kind !== 'Line').map(kind => command(kind, cfdPostObjectNames[kind], () => addObject(kind)))}</div>
      <div>{command('Line', ['Line / Chart', '沿线与曲线'], () => open('chart-compare'))}
        {command('table', ['Table', '表格'], () => updateWorkspace({ view: 'Table Viewer' }))}
        {command('compare', ['Case Comparison', '工况对比'], () => open('case-comparison'))}
        {command('calculator', ['Function Calculator', '函数计算器'], () => open('function-calculator'))}
        {command('expression', ['CEL Expression Editor', 'CEL 编辑器'], () => open('cel-expressions'))}</div>
      <div>{command('picture', ['Save Picture', '出图'], () => open('save-picture'))}
        {command('animation', ['Animation', '动画'], () => open('animation'))}
        {command('reset', ['Reset View', '重置视角'], () => changeCamera('Fit'))}</div>
    </nav>

    {workspace.guide && <section className="cp-coach" aria-label="Guided workflow">
      <div className="cp-coach-copy"><small>{tr('Guided workflow', '教学流程')} <span>{stepIndex + 1} / {cfdPostSteps.length}</span></small>
        <h1>{cfdPostText(language, step.title)}</h1><p>{cfdPostText(language, step.instruction)}</p></div>
      <div className="cp-coach-actions"><CfdPostSelect label={tr('Lesson step', '教学步骤')} value={step.id} choices={cfdPostSteps.map(item => item.id)}
        names={id => cfdPostText(language, cfdPostSteps.find(item => item.id === id)!.title)} onChange={chooseStep} />
        <button type="button" className="cp-primary" onClick={guideAction}>{tr('Try This Step', '操作此步骤')}</button>
        <button type="button" aria-label="Next step" disabled={stepIndex === cfdPostSteps.length - 1} onClick={() => chooseStep(cfdPostSteps[stepIndex + 1].id)}>→</button></div>
    </section>}

    <div className="cp-workspace">
      <aside className="cp-library" aria-label="Data and objects">
        <h2>{tr('Data & Objects', '数据与对象')}</h2>
        <div className="cp-library-tabs" role="tablist" aria-label="Post-processing data">{cfdPostTabs.map(tab => <button key={tab} type="button" role="tab" aria-label={tab} id={`cp-tab-${tab}`} aria-controls="cp-library-panel" aria-selected={workspace.tab === tab} onClick={() => updateWorkspace({ tab })}>{cfdPostText(language, sidebarLabels[tab])}</button>)}</div>
        <div id="cp-library-panel" className="cp-library-panel" role="tabpanel" aria-labelledby={`cp-tab-${workspace.tab}`}>
          {workspace.tab === 'Outline' && <>
            <div className="cp-case-block"><h3>{tr('Cases', '工况')}</h3><button type="button" className="cp-case-row" onClick={() => {
              if (!comparison.loaded) open('load-results')
              else { updateWorkspace({ comparison: { ...comparison, active: 'A' }, view: workspace.view === 'Case Comparison Split' ? '3D Viewer' : workspace.view }); setTopic('load-results') }
            }}><span className="cp-indicator" data-loaded={comparison.loaded} />{comparison.loaded ? `A · ${comparison.datasetNames.A}` : tr('Load results…', '载入结果…')}</button>
              {comparison.compare && <button type="button" className="cp-case-row" onClick={() => { updateWorkspace({ comparison: { ...comparison, active: 'B' } }); setTopic('case-comparison') }}><span className="cp-indicator" data-loaded />B · {comparison.datasetNames.B}</button>}</div>
            <div className="cp-object-block"><h3>{tr('Locations & Plots', '位置与图形')}</h3>
              {workspace.objects.map(object => <div className="cp-object-row" key={object.id} data-selected={workspace.selected === object.id}>
                <input type="checkbox" aria-label={`Show ${object.name || object.kind}`} checked={object.visible} onChange={event => editObject(object.id, { visible: event.target.checked })} />
                <button type="button" aria-pressed={workspace.selected === object.id} onClick={() => selectObject(object)}><CfdPostIcon name={object.kind} size={15} /><span>{object.name || object.kind}</span></button>
              </div>)}
            </div>
            <div className="cp-library-actions"><CfdPostSelect label={tr('Object type', '对象类型')} value={createKind} choices={cfdPostObjectKinds}
              names={value => cfdPostText(language, cfdPostObjectNames[value])} onChange={setCreateKind} />
              <button type="button" aria-label="Add object" onClick={() => addObject(createKind)}>＋</button><button type="button" aria-label="Delete selected object" disabled={!selected} onClick={deleteObject}>−</button></div>
          </>}
          {workspace.tab === 'Variables' && <div className="cp-variable-list">{cfdPostVariables.map(variable => <button type="button" key={variable} aria-pressed={(selected?.variable ?? workspace.variable) === variable} onClick={() => {
            if (selected) editObject(selected.id, { variable })
            updateWorkspace({ variable, detailsTab: 'Color' })
            setTopic('color-range')
          }}><span>{cfdPostText(language, cfdPostVariableLabels[variable])}</span><code>{cfdPostVariableUnits[variable]}</code></button>)}</div>}
          {workspace.tab === 'Expressions' && <div className="cp-expression-list">
            {workspace.expressions.map(expression => {
              const result = evaluateCfdPostCel(expression.formula, comparison.active, workspace.expressions, comparison.compare)
              return <div key={expression.name}><button type="button" onClick={() => open('cel-expressions', expression)}><strong>{expression.name}</strong><small>{result.ok === true ? `${formatCfdPostValue(result.value)} ${result.unit}` : result.error}</small></button>
                <button type="button" aria-label={`Delete expression ${expression.name}`} onClick={() => updateWorkspace({ expressions: workspace.expressions.filter(item => item.name !== expression.name) })}>×</button></div>
            })}<button type="button" className="cp-primary" onClick={() => open('cel-expressions')}>{tr('New Expression', '新建表达式')}</button>
          </div>}
          {workspace.tab === 'Calculators' && <div className="cp-form cp-tool-list">
            <button type="button" onClick={() => open('function-calculator')}>{tr('Function Calculator', '函数计算器')}</button>
            <button type="button" onClick={() => open('chart-compare')}>{tr('Chart & Line Extraction', '绘图与沿线提取')}</button>
            <button type="button" onClick={() => open('case-comparison')}>{tr('Case Comparison', '工况对比')}</button>
          </div>}
        </div>
        <div className="cp-library-footer"><button type="button" onClick={() => open('shortcuts')}>{tr('Shortcuts', '快捷键')}</button>
          <button type="button" onClick={resetWorkspace}>{tr('Reset Workspace', '重置工作区')}</button></div>
      </aside>

      <main className="cp-stage" aria-label="Post-processing viewer">
        <div className="cp-stage-top"><div className="cp-view-tabs" role="group" aria-label="Viewer mode">{views.map(view => <button key={view} type="button" aria-pressed={workspace.view === view}
          onClick={() => view === 'Case Comparison Split' && !comparison.compare ? open('case-comparison') : updateWorkspace({ view })}>{view}</button>)}</div>
          {comparison.compare && <div className="cp-cases" role="group" aria-label="Active case">{(['A', 'B', 'Difference'] as const).map(active => <button key={active} type="button" aria-pressed={comparison.active === active}
            onClick={() => updateWorkspace({ comparison: { ...comparison, active }, view: workspace.view === 'Case Comparison Split' ? '3D Viewer' : workspace.view })}>{active === 'Difference' ? 'B − A' : `Case ${active}`}</button>)}</div>}
        </div>
        <div className="cp-view-surface" data-mode={workspace.view}>
          {workspace.view === 'Chart Viewer' ? <CfdPostChartPlot workspace={workspace} /> : workspace.view === 'Table Viewer' ? <TableViewer workspace={workspace} />
            : workspace.view === 'Case Comparison Split' ? <div className="cp-split">{(['A', 'B', 'Difference'] as const).map(active => <CfdPostFieldView key={active} workspace={workspace} active={active} onTransform={transform => updateWorkspace({ transform })} />)}</div>
              : comparison.loaded ? <CfdPostFieldView workspace={workspace} onTransform={transform => updateWorkspace({ transform })} />
                : <CfdPostEmptyView language={language} onLoad={() => {
                  setWorkspace(current => loadCfdPostResults(current, current.comparison.datasetNames, false))
                  setStatus(null)
                }} />}
        </div>
        <div className="cp-stage-tools"><div role="group" aria-label="Camera presets">{(['Iso', '+X', '+Y', '+Z', 'Fit'] as const).map(camera => <button type="button" key={camera} aria-pressed={camera === workspace.camera} onClick={() => changeCamera(camera)}>{camera}</button>)}</div>
          <button type="button" aria-label="Mesh overlay" aria-pressed={workspace.mesh} onClick={() => updateWorkspace({ mesh: !workspace.mesh })}>{tr('Mesh', '网格')}</button>
          {animation.playing && <button type="button" onClick={() => setAnimation(current => ({ ...current, playing: false }))}>{tr('Pause Animation', '暂停动画')}</button>}
        </div>
        <div className="cp-console"><small>{tr('Console', '控制台')}</small><output aria-live="polite">{cfdPostText(language, consoleStatus)}</output><span>{workspace.objects.filter(object => object.visible).length} / {workspace.objects.length} {tr('visible', '可见')}</span></div>
      </main>

      <aside className="cp-right" aria-label="Properties and teaching reference">
        <ObjectDetails workspace={workspace} selected={selected} onWorkspace={updateWorkspace} onPatch={patch => { if (selected) editObject(selected.id, patch) }}
          onDelete={deleteObject} onOpenChart={() => open('chart-compare')} />
        <section className="cp-teaching" aria-label="Teaching explanation">
          <h2>{tr('Workflow reference', '操作参考')}</h2>
          <div className="cp-reference-tabs" role="group" aria-label="Reference panels">{([['current', 'Current', '当前节点'], ['all', 'All functions', '全部功能'], ['troubleshoot', 'Troubleshooting', '常见报错排查']] as const).map(([value, en, zh]) => <button key={value} type="button" aria-pressed={explain === value} onClick={() => setExplain(value)}>{language === 'en' ? en : zh}</button>)}</div>
          {explain === 'current' ? <div className="cp-reference-content"><h3>{cfdPostText(language, reference?.title ?? step.title)}</h3><p>{cfdPostText(language, reference?.body ?? step.instruction)}</p>
            {reference?.source && <a href={reference.source} target="_blank" rel="noreferrer">{tr('2024 R2 documentation', '2024 R2 参考文档')} ↗</a>}
            <p className="cp-checkpoint">{cfdPostText(language, (reference ? resolveCfdPostTarget(reference.step).step : step)?.check ?? step.check)}</p></div>
            : <div className="cp-reference-list">{cfdPostReference.filter(entry => explain === 'all' ? entry.kind !== 'troubleshooting' : entry.kind === 'troubleshooting').map(entry => <button type="button" key={entry.id}
              onClick={() => { setTopic(entry.id); setExplain('current') }}>{cfdPostText(language, entry.title)}</button>)}</div>}
        </section>
        {workspace.notes && <label className="cp-notes"><span>{tr('Teaching notes', '学习笔记')}</span><textarea rows={5} maxLength={4000} value={workspace.note} onChange={event => updateWorkspace({ note: event.target.value })} /></label>}
      </aside>
    </div>
    {dialog && <CfdPostModalDialogs key={dialog} mode={dialog} workspace={workspace} setWorkspace={setWorkspace} initial={editing}
      onClose={() => { setDialog(null); if (dialog === 'load-results' || dialog === 'case-comparison') setStatus(null) }} onAddLine={() => addObject('Line', 'Chart Viewer')}
      animation={animation} onAnimation={setAnimation} onMove={(plane, position) => editObject(plane.id, { position })} />}
  </div>
}
