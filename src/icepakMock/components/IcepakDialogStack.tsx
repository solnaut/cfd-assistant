import { useEffect, useId, useRef, useState, type PointerEvent } from 'react'
import { EngineeringChart } from '../../components/EngineeringChart'
import { icepakCase, icepakResultViews, icepakSteps } from '../../knowledge/icepakLesson'
import { getIcepakTopic } from '../../knowledge/icepakReference'
import type { IcepakField } from '../../models/icepakLesson'
import { IcepakIcon } from '../IcepakIcons'
import { extraEditors, extraLinks, getPanel, subPanelFields, topicSelection, type Field } from '../icepakDialogs'
import { shortcutCommands } from '../icepakMenuData'
import { overlayPaths, validateLesson, type Dialog, type Draft, type Settings, type SimState } from '../icepakSimState'
import { defaultDraft, topicError } from '../icepakInput'
import { IcepakTopicEditor } from './IcepakTopicEditor'

export type Guide = {
  index: number; values: Record<string,string>; next: () => void; change: (key: string,value: string) => void;
  result: 'objectFace' | 'planeCut'; view: (value: Guide['result']) => void; go: (index: number) => void
}

const facility = '这是 CFD Assistant 的独立电子散热教学工作台。网格、求解曲线与结果图层均为示意。'
const monitorPaths = new Set(['solve/monitor','post/convergence','post/history','post/variation','post/trials'])
const lectureFields = new Set(['projectName','power','flow','meshPreset','iterations'])
const fieldTopicPaths: Record<string, string> = {
  projectName:'file/new', cabinet:'model/create/cabinet/geometry/location', block:'model/create/block/properties/type/hollow',
  boards:'model/create/pcb/properties/rack', power:'model/create/pcb/properties/board/power',
  flow:'model/create/fan/properties/fan-flow/fixed/mass-flow', grille:'model/create/grille/properties/flow-direction',
  meshPreset:'model/mesh/settings/global/presets', meshChecked:'model/mesh/display/cut-plane',
  iterations:'solve/settings/basic/iterations', monitor:'solve/monitor/point',
}
const previewKeys = ['meshPreset','meshStyle','meshVisible','cutAxis','cutPosition'] as const
export type PreviewKey = typeof previewKeys[number]

function Input({ field, value, change, onFocus, direct }: {
  field: Field; value: string; change: (value: string) => void; onFocus: () => void; direct?: boolean
}) {
  return <label className={'ip-input ' + (field.kind === 'check' ? 'ip-checkbox' : '')} data-direct-control={direct || undefined}>
    {field.kind === 'check' ? <>
      <input type="checkbox" checked={Boolean(value)} onFocus={onFocus} onChange={(event) => change(event.target.checked ? 'yes' : '')} /><span>{field.label}</span>
    </> : <><span>{field.label}</span>
      {field.kind === 'select' ? (
        <select value={value} onFocus={onFocus} onChange={(event) => change(event.target.value)}>
          {field.options?.map((option) => <option key={option}>{option}</option>)}
        </select>
      ) : field.kind === 'notes' ? (
        <textarea value={value} onFocus={onFocus} onChange={(event) => change(event.target.value)} />
      ) : <input type={field.kind} step={field.kind === 'number' ? 'any' : undefined} value={value} placeholder={field.placeholder}
        onFocus={onFocus} onChange={(event) => change(event.target.value)} />}</>}
  </label>
}

function LessonInput({ field, value, error, change, onFocus }: {
  field: IcepakField; value: string; error?: string; change: (value: string) => void; onFocus: () => void
}) {
  const { input } = field
  const id = 'ip-guide-' + field.id
  const attributes = { id, onFocus, 'aria-invalid':Boolean(error), 'aria-describedby':error ? id + '-error' : undefined }
  return <div>
    <label className={'ip-input ' + (input.kind === 'check' ? 'ip-checkbox' : '')}>
      {input.kind === 'check' && <input {...attributes} type="checkbox" checked={Boolean(value)} onChange={(event) => change(event.target.checked ? 'yes' : '')} />}
      <span>{field.label}{input.kind === 'number' && input.unit ? ' (' + input.unit + ')' : ''}<small>{field.term}</small></span>
      {input.kind === 'select' && <select {...attributes} value={value} onChange={(event) => change(event.target.value)}>
        {input.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>}
      {input.kind === 'number' && <input {...attributes} type="number" step={input.step} value={value} onChange={(event) => change(event.target.value)} />}
      {input.kind === 'text' && <input {...attributes} maxLength={input.maxLength} value={value} onChange={(event) => change(event.target.value)} />}
    </label>
    {error && <p className="ip-error" id={id + '-error'}>{error}</p>}
  </div>
}

function Monitor({ state }: { state: SimState }) {
  if (!state.run.tick && !state.run.running) return <p>先启动教学求解，生成监控曲线。</p>
  const configured = Number(state.project.settings['solve/run/general:iterations'] ?? state.project.settings['solve/settings/basic:iterations']
    ?? state.project.lesson.iterations)
  const iterations = Number.isSafeInteger(configured) && configured > 0 ? configured : 100
  const points = Array.from({ length:state.run.tick+1 },(_,index) => index)
  const iteration = (sample: number) => Math.round(iterations * (sample / 12))
  return <div className="ip-monitors">
    <EngineeringChart title="Residuals · 示意" xLabel="Iteration" yLabel="log₁₀ residual"
      series={[{ color:'#227b9d',name:'Continuity',points:points.map((x) => ({ x:iteration(x),y:-Math.log10(1+x*4)*2 })) },
        { color:'#9755a4',name:'Energy',points:points.map((x) => ({ x:iteration(x),y:-Math.log10(1+x*10)*2.2 })) }]} />
    <EngineeringChart title="PCB temperature · 示意" xLabel="Iteration" yLabel="°C"
      series={[{ color:'#af542a',points:points.map((x) => ({ x:iteration(x),y:22+9*(1-Math.exp(-x/3)) })) }]} />
  </div>
}

export function IcepakDialog({ dialog, state, depth, top, guide, inspect, close, portal, apply, start, stop, generate, preview }: {
  dialog: Dialog; state: SimState; depth: number; top: boolean; guide?: Guide
  inspect: (path: string) => void; close: () => void; portal: (dialog: Dialog) => void
  apply: (dialog: Dialog, fields: Settings) => string; start: () => void; stop: () => void; generate: () => void
  preview: (key: PreviewKey,value: string) => void
}) {
  const { definition,tab:initialTab,path } = getPanel(dialog.path,dialog.label)
  const tabsId = useId()
  const panelId = tabsId + '-panel'
  const syntheticSubpanel = dialog.subdialog
  const [tabPath,setTabPath] = useState(initialTab.path)
  const [target,setTarget] = useState(path === definition.path && definition.tabs.length > 1 ? initialTab.path : path)
  const [draft,setDraft] = useState<Settings>({})
  const [errors,setErrors] = useState<Record<string,string>>({})
  const [offset,setOffset] = useState({ x:0,y:0 })
  const drag = useRef<{ startX:number;startY:number } | null>(null)
  const beforePreview = useRef<Partial<Record<PreviewKey,string>>>({})
  const heading = useRef<HTMLHeadingElement>(null)
  const focusArea = useRef<HTMLDivElement>(null)
  const tab = definition.tabs.find((item) => item.path === tabPath) ?? initialTab
  const subTab = tab.subTabs?.find((item) => target === item.path || target.startsWith(item.path + '/')) ?? tab.subTabs?.[0]
  const activeTab = subTab ?? tab
  const object = state.project.objects.find(({ name }) => name === dialog.object)
  const tabTopic = getIcepakTopic(activeTab.path)?.topic
  const selectedEntry = getIcepakTopic(target)
  const currentTopic = syntheticSubpanel ? getIcepakTopic(path)?.topic : selectedEntry?.topic ?? tabTopic
  const stage = guide ? icepakSteps[guide.index] : undefined
  const locked = guide ? guide.index > state.project.completed : false
  const scope = dialog.object ? dialog.object + ':' : ''
  const nestedPath = syntheticSubpanel ? path : target
  const childFields = subPanelFields(nestedPath)
  const editor = currentTopic?.editor ?? extraEditors[nestedPath]
  const children = currentTopic?.children ?? []
  const exposed = extraLinks[syntheticSubpanel ? path : activeTab.path] ?? []
  const isMonitor = monitorPaths.has(path)
  const isMesh = definition.path === 'model/mesh' && !syntheticSubpanel
  const isSolution = definition.path === 'solve/run' && !syntheticSubpanel
  const overlay = overlayPaths[path]
  const isTrialRun = (definition.path === 'solve/optimization' || definition.path === 'problem/trials') && tab.label === 'Run'
  const hasOverlayField = definition.tabs.some((item) => item.fields?.some((field) => field.id === 'show-overlay'))
  const canEdit = !locked

  useEffect(() => {
    if (!top) return
    const focus = focusArea.current?.querySelector<HTMLElement>('[data-direct-focus] :is(input,button,select)')
      ?? focusArea.current?.querySelector<HTMLElement>('[data-direct-control] :is(input,textarea,select)')
      ?? heading.current
    focus?.focus()
  },[path,top])

  function read(key: string,fallback: Draft) {
    return draft[key] ?? dialog.draft?.[key] ?? state.project.settings[scope + key] ?? fallback
  }
  function change(key: string,value: Draft) {
    setDraft((previous) => ({ ...previous,[key]:value }))
    setErrors({})
  }

  function dragStart(event: PointerEvent<HTMLElement>) {
    if (event.button !== 0 || (event.target as HTMLElement).closest('button')) return
    event.currentTarget.setPointerCapture?.(event.pointerId)
    drag.current = { startX:event.clientX-offset.x,startY:event.clientY-offset.y }
  }
  function navigate(next: string) {
    setTarget(next)
    inspect(next)
  }
  function openChild(path: string,label: string) {
    portal({
      path,label,object:dialog.object,subdialog:true,draft:{ ...dialog.draft,...draft },
      onUpdate: (fields) => setDraft((previous) => ({ ...previous,...fields })),
    })
  }
  function focusPath(key: string,base: string) {
    if (key === 'meshPreset') return 'model/mesh/settings/global/presets'
    if (['cutAxis','cutPosition','meshVisible','meshStyle'].includes(key)) {
      if (base.startsWith('post/')) return key === 'cutPosition' ? 'post/plane-cut/position' : base
      if (key === 'cutPosition') return 'model/mesh/display/cut-plane/position'
      if (key === 'meshVisible') return 'model/mesh/display/cut-plane/show'
      return key === 'meshStyle' ? 'model/mesh/display/surface' : 'model/mesh/display/cut-plane'
    }
    const exact = base + '/' + key
    if (getIcepakTopic(exact)) return exact
    return fieldTopicPaths[key] && base.startsWith(fieldTopicPaths[key].split('/').slice(0,3).join('/')) ? fieldTopicPaths[key] : base
  }
  function renderField(item: Field, base: string) {
    const key = item.settingsKey ?? (item.id === 'show-overlay' ? definition.path + ':show-overlay' : base + ':' + item.id)
    const name = item.id
    const axis = ['X','Y','Z'].indexOf(name.at(-1) ?? '')
    let initial = item.initial ?? ''
    if (name === 'name') initial = object?.name ?? dialog.object ?? ''
    if (axis >= 0 && name.startsWith('origin') && object) initial = String(object.origin[axis])
    if (axis >= 0 && name.startsWith('size') && object) initial = String(object.size[axis])
    if (name === 'visible') initial = 'yes'
    if (base === 'view/toolbars') initial = 'yes'
    if (base === 'edit/preferences/options/display') {
      if (name === 'names' || name === 'axes' || name === 'grid') initial = state.display[name] ? 'yes' : ''
    }
    if (base === 'edit/preferences/options/interaction' && name === 'snap') initial = state.snap ? 'yes' : ''
    if (name === 'meshPreset') initial = state.meshPreset[0].toUpperCase() + state.meshPreset.slice(1)
    if (name === 'meshVisible') initial = state.display.mesh ? 'yes' : ''
    if (name === 'meshStyle' || name === 'cutAxis' || name === 'cutPosition') initial = String(state[name])
    if (base === 'edit/preferences/options/libraries' && name === 'location') initial = String(read('edit/preferences/options:libraries',initial))
    if (base === 'edit/preferences/defaults/meshing' && name === 'preset') initial = String(read('edit/preferences/defaults:mesh',initial))
    if (base === 'post/object-face/contours' && name === 'variable') initial = String(read('post/object-face:variable',initial))
    if (name === 'projectName') initial = state.project.name
    if (name === 'iterations') initial = String(state.project.settings['solve/settings/basic:iterations'] ?? state.project.lesson.iterations)
    const fieldPath = focusPath(name,base)
    const direct = path !== activeTab.path && (fieldPath === path
      || (name === 'cutPosition' && path === 'model/mesh/display/cut-plane'))
    return <Input key={key} field={item} value={String(read(key,initial))} direct={direct}
      onFocus={() => inspect(direct ? path : fieldPath)} change={(value) => {
        change(key,value)
        if (previewKeys.some((item) => item === name)) {
          const previewKey = name as PreviewKey
          beforePreview.current[previewKey] ??= initial
          preview(previewKey,value)
        }
      }} />
  }
  function fieldVisible(item: Field): boolean {
    const rule = item.visibleWhen
    if (!rule) return true
    const source = activeTab.fields?.find(({ id }) => id === rule.key)
    return Boolean(source && fieldVisible(source) && rule.values.includes(String(read(source.settingsKey ?? activeTab.path + ':' + rule.key,source.initial ?? ''))))
  }
  function rollbackPreview() {
    for (const key of previewKeys) {
      const prior = beforePreview.current[key]
      if (prior !== undefined) preview(key,prior)
    }
    beforePreview.current = {}
  }
  function cancel() {
    rollbackPreview()
    close()
  }
  function save(done: boolean,after?: () => void) {
    if (guide && stage) {
      if (locked) return
      const invalid = Object.fromEntries(stage.fields.map((field) => [field.id,validateLesson(field,guide.values[field.id] ?? '')]).filter(([,message]) => message))
      if (Object.keys(invalid).length) {
        setErrors(invalid)
        document.getElementById('ip-guide-' + Object.keys(invalid)[0])?.focus()
        return
      }
      if (guide.index > 0 && Object.keys(draft).length) {
        const error = apply(dialog,draft)
        if (error) { setErrors({ panel:error }); return }
      }
      guide.next()
      return
    }
    if (editor && (draft[nestedPath] !== undefined || currentTopic?.editor?.kind === 'curve' || syntheticSubpanel)) {
      const error = topicError(editor,read(nestedPath,defaultDraft(editor)))
      if (error) { setErrors({ panel:error }); return }
    }
    if (dialog.onUpdate) {
      dialog.onUpdate(draft)
      if (done) close()
      else setErrors({ ok:'Settings updated.' })
      return
    }
    const targetDialog = definition.path === 'file/cleanup' ? { ...dialog, path:activeTab.path } : dialog
    const error = apply(targetDialog,draft)
    if (error) { setErrors({ panel:error }); return }
    beforePreview.current = {}
    after?.()
    if (done) close()
    else if (!after) setErrors({ ok:'Settings updated.' })
  }

  return <section className="ip-dialog" role="dialog" aria-label={syntheticSubpanel ? dialog.label : definition.label}
    aria-modal={top || undefined} inert={!top} style={{ '--ip-depth':depth, '--ip-drag-x':offset.x + 'px', '--ip-drag-y':offset.y + 'px' } as React.CSSProperties}
    onKeyDown={(event) => { if (top && !event.defaultPrevented && event.key === 'Escape') { event.stopPropagation(); cancel() } }}>
    <header className="ip-dialog-header" onPointerDown={dragStart}
      onPointerMove={(event) => { if (drag.current) setOffset({ x:event.clientX-drag.current.startX,y:event.clientY-drag.current.startY }) }}
      onPointerUp={() => { drag.current = null }} onLostPointerCapture={() => { drag.current = null }}>
      <IcepakIcon name={definition.type ?? (isMonitor ? 'history' : 'report')} />
      <h2 ref={heading} tabIndex={-1}>{syntheticSubpanel ? dialog.label : definition.label}{dialog.object ? ' · ' + dialog.object : ''}</h2>
      <button type="button" aria-label="Close dialog" onClick={cancel}>×</button>
    </header>
    {definition.tabs.length > 1 && !syntheticSubpanel && <div className="ip-tabs ip-dialog-tabs" role="tablist" aria-label={definition.label + ' tabs'}>
      {definition.tabs.map((item) => <button type="button" role="tab" id={tabsId + item.path} aria-controls={subTab && item.path === tab.path ? tabsId + '-nested' : panelId}
        aria-selected={tab.path === item.path} key={item.path} onClick={() => {
          setTabPath(item.path); navigate(item.subTabs?.[0]?.path ?? item.path); setErrors({})
        }}>{item.label}</button>)}
    </div>}
    <div className="ip-dialog-section" id={tabsId + '-nested'} role={subTab && !syntheticSubpanel ? 'tabpanel' : undefined}
      aria-labelledby={subTab && !syntheticSubpanel ? tabsId + tab.path : undefined}>
    {subTab && !syntheticSubpanel && <div className="ip-tabs ip-dialog-tabs ip-dialog-subtabs" role="tablist" aria-label={tab.label + ' sub-tabs'}>
      {tab.subTabs?.map((item) => <button type="button" role="tab" id={tabsId + item.path} aria-controls={panelId}
        aria-selected={subTab.path === item.path} key={item.path} onClick={() => { navigate(item.path); setErrors({}) }}>{item.label}</button>)}
    </div>}
    <div className="ip-dialog-body" role="tabpanel" id={panelId}
      aria-labelledby={!syntheticSubpanel && definition.tabs.length > 1 ? tabsId + activeTab.path : undefined}
      aria-label={syntheticSubpanel ? dialog.label : activeTab.label} ref={focusArea}>
      {stage && guide && <section className="ip-lesson-fields">
        <h3>{stage.title}</h3><p>{stage.instruction}</p>
        {locked && <p className="ip-notice">完成前面的设置后即可操作。 <button type="button" onClick={() => guide.go(state.project.completed)}>前往「{icepakSteps[state.project.completed].title}」</button></p>}
        {stage.fields.length > 0 && <fieldset disabled={locked}>
          <legend>本步设置</legend>
          {stage.fields.map((item) => <LessonInput key={item.id} field={item} value={guide.values[item.id] ?? ''} error={errors[item.id]}
            change={(value) => { guide.change(item.id,value); setErrors({}) }} onFocus={() => inspect(fieldTopicPaths[item.id])} />)}
        </fieldset>}
        {stage.id === 'results' && !locked && <>
          <div className="ip-row-actions">{icepakResultViews.map((result,index) => {
            const key = index === 0 ? 'objectFace' : 'planeCut'
            return <button type="button" key={result.id} aria-pressed={guide.result === key} onClick={() => guide.view(key)}>{result.title}</button>
          })}</div>
          <p>{guide.values.power} W · {guide.values.flow} kg/s · {guide.values.meshPreset === 'normal' ? 'Normal' : 'Coarse'}</p>
          <p>结果为示意。{icepakResultViews[guide.result === 'objectFace' ? 0 : 1].help}</p>
          <button type="button" onClick={() => portal({ path:'solve/monitor' })}>Solution monitor</button>
        </>}
        <details><summary>实机检查要点</summary><ul>{stage.checks.map((check) => <li key={check}>{check}</li>)}</ul>
          <a href={stage.source} target="_blank" rel="noreferrer">手册对应步骤 ↗</a> · <a href={icepakCase.guide} target="_blank" rel="noreferrer">完整案例 ↗</a>
        </details>
      </section>}
      {!syntheticSubpanel && !isMonitor && Boolean(activeTab.fields?.length) && <fieldset disabled={!canEdit} className="ip-dialog-fields">
        <legend>{activeTab.label}</legend>
        {activeTab.fields?.filter((item) => fieldVisible(item) && (!guide || !lectureFields.has(item.id) || !stage?.fields.some(({ id }) => id === item.id)))
          .map((item) => renderField(item,activeTab.path))}
      </fieldset>}
      {overlay && !hasOverlayField && <Input field={{ id:'show-overlay',label:'Show overlay',kind:'check' }}
        value={String(read(path + ':show-overlay','yes'))} change={(value) => change(path + ':show-overlay',value)} onFocus={() => inspect(path)} />}
      {target !== activeTab.path && target !== tab.path && !syntheticSubpanel && <button className="ip-topic-back" type="button" onClick={() => navigate(activeTab.path)}>‹ {activeTab.label}</button>}
      {currentTopic && !isMonitor && <section className="ip-dialog-topic">
        {target !== activeTab.path && target !== tab.path && <h3>{currentTopic.term}</h3>}
        {children.length > 0 && <div className="ip-topic-options">
          {topicSelection(currentTopic,nestedPath) && <label className="ip-input">
            <span>{currentTopic.term}</span>
            <select value={String(read(nestedPath,children.find((child) => path.startsWith(nestedPath + '/' + child.id))?.id ?? children[0].id))}
              disabled={!canEdit} onFocus={() => inspect(nestedPath)} onChange={(event) => { change(nestedPath,event.target.value); navigate(nestedPath + '/' + event.target.value) }}>
              {children.map((child) => <option key={child.id} value={child.id}>{child.term}</option>)}
            </select>
          </label>}
          {children.map((child) => {
            const childPath = (selectedEntry?.path ?? activeTab.path) + '/' + child.id
            const nested = Boolean(child.editor?.kind === 'curve' || extraEditors[childPath] || subPanelFields(childPath).length
              || /(?:→ Edit|Configure Vias|Parameters)/.test(child.term))
            if (tab.subTabs?.some((item) => item.path === childPath) || exposed.some(([,item]) => item === childPath)) return null
            return <button type="button" key={childPath} onClick={() => {
              if (getPanel(childPath).definition.path !== definition.path) portal({ path:childPath,label:child.term })
              else if (nested) openChild(childPath,child.term)
              else navigate(childPath)
            }}>
              {child.term}{child.children || nested ? ' ›' : ''}</button>
          })}
        </div>}
      </section>}
      <fieldset className="ip-nested-fields" disabled={!canEdit} data-direct-focus={path === target && (editor || childFields.length) ? '' : undefined}>
        {childFields.map((item) => renderField(item,nestedPath))}
        {editor && <IcepakTopicEditor key={nestedPath} editor={editor} caption={currentTopic?.term ?? dialog.label ?? tab.label}
          live value={read(nestedPath,defaultDraft(editor))} onChange={(value) => change(nestedPath,value)} />}
      </fieldset>
      {exposed.filter(([,target]) => target !== nestedPath).length > 0 && <div className="ip-topic-options">
        {exposed.filter(([,target]) => target !== nestedPath).map(([label,path]) => <button type="button" key={path}
          disabled={!canEdit || (path.includes('/non-linear/curve') && !target.includes('/non-linear') && read(tab.path + ':fan-flow','Fixed') !== 'Non-linear')}
          onClick={() => openChild(path,label)}>{label} ›</button>)}
      </div>}
      {path === 'file/unpack' && <label className="ip-input">Teaching archive (.json)
        <input type="file" accept=".json,application/json" onChange={(event) => {
          const file = event.target.files?.[0]
          if (file && file.size <= 1_000_000) void file.text().then((value) => change('archiveContents',value),
            () => setErrors({ panel:'无法读取教学归档。' }))
          else if (file) setErrors({ panel:'教学归档须小于 1 MB。' })
        }} /></label>}
      {path === 'help/shortcuts' && <dl className="ip-shortcuts">
        {shortcutCommands.map(({ path,label,shortcut }) => <div key={path}><dt>{label}</dt><dd><kbd>{shortcut}</kbd></dd></div>)}
      </dl>}
      {path === 'help/about' && <p>{facility}</p>}
      {isMesh && tab.label === 'Quality' && <p>{state.meshReady ? '当前显示教学截面。实际面偏斜、单元体积及歪斜率需要导入求解器网格后核查。' : '请先生成教学网格，查看检查项。'}</p>}
      {path === 'model/check' && <p>{state.project.objects.filter(({status}) => status === 'active').length} active objects · cabinet present. 请在实机确认重叠与连通性。</p>}
      {path.startsWith('report/') && <p>{state.project.name} · {state.project.objects.filter(({status}) => status === 'active').length} active objects · 教学摘要</p>}
      {isMonitor && <>
        <Monitor state={state} />
        {state.run.running && <progress aria-label="Solution monitor progress" max={12} value={state.run.tick} />}
        {state.run.tick === 12 && <p role="status">教学监控已完成。</p>}
      </>}
      {errors.panel && <p role="alert" className="ip-error">{errors.panel}</p>}
      {errors.ok && <p role="status" className="ip-ok">{errors.ok}</p>}
    </div>
    </div>
    <footer className="ip-dialog-actions">
      {stage && guide ? <>
        {guide.index > 0 && <button type="button" onClick={() => guide.go(guide.index-1)}>上一步</button>}
        {guide.index === icepakSteps.length-1 && state.project.completed === icepakSteps.length
          ? <strong className="ip-ok" role="status">已完成机箱散热练习</strong>
          : <button type="button" className="ip-primary" disabled={locked} onClick={() => save(true)}>{stage.action}</button>}
      </> : <>
        {isTrialRun && <button className="ip-primary" type="button" onClick={() => {
          const count = Number(read(definition.path + '/trials:count','1'))
          const parallel = Number(read(tab.path + ':parallel','1'))
          if (![count,parallel].every((value) => Number.isSafeInteger(value) && value >= 1) || parallel > count) {
            setErrors({ panel:'试验数和并行数须为正整数，并行数不能超过试验数。' })
            return
          }
          const mode = read(tab.path + ':mode','Start')
          save(false,() => setErrors({ ok:mode + ' teaching run · ' + count + ' trials · ' + parallel + ' in parallel (preview).' }))
        }}>{read(tab.path + ':mode','Start')} teaching run</button>}
        {isSolution && <button className="ip-primary" type="button" onClick={() => save(false,start)}>Start solution</button>}
        {isMesh && <button type="button" className="ip-primary" onClick={() => save(false,generate)}>Generate mesh</button>}
        {isMonitor && state.run.running && <button type="button" onClick={stop}>Stop monitor</button>}
        {!isSolution && !isMonitor && !dialog.create && !['file/new','file/open','file/unpack','file/cleanup','file/image','file/pack','file/print','help/about','help/shortcuts'].includes(path)
          && <button type="button" onClick={() => save(false)}>Update</button>}
        <button type="button" onClick={() => { rollbackPreview(); setDraft({}); setErrors({}); setTarget(path) }}>Reset</button>
        <button type="button" onClick={cancel}>Cancel</button>
        <button type="button" className="ip-primary" onClick={() => {
          if (isMonitor || path === 'help/about' || path === 'help/shortcuts') close()
          else save(true)
        }}>{path === 'file/new' ? 'Create' : path === 'file/open' ? 'Open' : path === 'file/unpack' ? 'Unpack project' : 'Done'}</button>
      </>}
    </footer>
  </section>
}
