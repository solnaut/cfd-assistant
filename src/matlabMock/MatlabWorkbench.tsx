import { browserEntries } from '../knowledge/installedThermal'
import { initialStudio, pauseAt } from '../calculators/studio'
import type { Studio } from '../models/studio'
import { analysisWindows,signalDescriptions,signalTips,stripTips } from '../knowledge/studioMenus'
import { commands, ribbonGroups,compactTool,studioIndex } from '../knowledge/r26Commands'
import { ActionWindow } from './ActionWindow'
import './nativeDesktop.css'
import { BlockProperties } from './BlockProperties'
import { BlockGuide, BlockWindow, type ModuleSelection, type Values } from './LibraryBlock'
import { libraryEntries } from '../knowledge/thermalLibrary'
import { ToolIcon } from './ToolIcon'
import { Fragment, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { WorkbenchSwitcher } from '../components/WorkbenchSwitcher'
import { MobileFullscreenButton } from '../components/MobileFullscreenButton'
import { OPEN_GLOBAL_SEARCH_EVENT } from '../search/globalSearchIndex'
import { blocks, fields, initialDraft, lesson, lines, parameters, scriptText, topicById, topics } from '../knowledge/matlabLesson'
import { displayNumber as fmt, parseParameters, queryResponse, responseCsv, simulateHeating } from '../calculators/matlabResponse'
import type { Desktop, Draft, Parameter, ResponseRun, Solver } from '../models/matlabLesson'
import { panes, resolvePane } from '../knowledge/matlabPanes'
import { ToolPanel } from './ToolPanel'
import { ResultsViewer } from './ResultsViewer'
import { PaneTabs } from './PaneTabs'
import { ThermalGuide, ThermalPanel } from './ThermalPanel'
import { thermalPanes, thermalTopics } from '../knowledge/thermalManagement'
import { ChineseInterface, useLabel } from './language'
import { desktopTabs } from '../knowledge/matlabInterface'
import { KnowledgePanel } from './KnowledgePanel'
import { Diagram } from './Diagram'
import { diagramState, wiringError } from './diagramState'
import { VariableTable } from './VariableTable'
import { ResponsePlot } from './ResponsePlot'
import './matlab.css'

function measure(run:()=>void) {
  const start = performance.now()
  run()
  return performance.now()-start
}

function download(name: string, content: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

const preference = 'cfd.matlab.chinese'
export function MatlabWorkbench() {
  const [chinese,setChinese] = useState(() => localStorage.getItem(preference) === 'true')
  return <ChineseInterface.Provider value={chinese}>
    <DesktopView chinese={chinese} toggle={() => {
      setChinese(!chinese)
      localStorage.setItem(preference,String(!chinese))
    }}/>
  </ChineseInterface.Provider>
}

function DesktopView({ chinese,toggle:toggleLanguage }: { chinese: boolean, toggle: () => void }) {
  const label = useLabel()
  const [reading,setReading] = useState('')
  const [module,setModule] = useState<ModuleSelection>()
  const [blockValues,setBlockValues] = useState<Record<string,Values>>({})
  const [hidden,setHidden] = useState(false)
  const [params, setParams] = useSearchParams()
  const topic = topics.find(t => t.id === params.get('topic')) ?? topicById.command
  const { app, id, tab } = topic
  const matlab = app === 'MATLAB'
  const [picked,setPicked] = useState('')
  const [actionId,setAction] = useState('')
  const action = commands[actionId]
  const [detail,info] = useState('')
  const [notice,notify] = useState('')
  const [extraVars,setExtraVars] = useState<Record<string,string>>({})
  const [mode,setMode] = useState('Normal')
  const [objects,setObjects] = useState<string[]>([])
  const [position,move] = useState(0)
  const [elapsed,setElapsed] = useState(0)
  const [studio,setStudio]=useState(initialStudio)
  const patch=(changes:Partial<Studio>)=>setStudio(old=>({...old,...changes}))
  const [anchor,setAnchor]=useState(0)
  const [popupTop,setPopupTop]=useState(0)
  const [signal,setSignal] = useState(false)

  const [draft, setDraft] = useState(initialDraft)
  const [model, setModel] = useState(diagramState(true))
  const [snapshot,saveSnapshot] = useState<{model:typeof model,draft:Draft,objects:string[],studio:Studio}>()
  const [solver, setSolver] = useState<Solver>('exact')
  const [variables, setVariables] = useState<Draft>()
  const [output, setOutput] = useState<ResponseRun>()
  const [runs, setRuns] = useState<ResponseRun[]>([])
  const [figures, setFigures] = useState<Partial<Record<Desktop,ResponseRun>>>({})
  const [kind, setKind] = useState('plot')
  const [line, setLine] = useState<number>()
  const [command, setCommand] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [log, setLog] = useState<string[]>([])
  const [error, setError] = useState('')
  const [paused, setPaused] = useState(false)
  const [threshold, setThreshold] = useState('50')
  const [title, setTitle] = useState('')
  const [flags, setFlags] = useState<Record<string, boolean>>({ grid: true, numbers: true, names: true, signals: true })
  const location = useLocation()
  const [guideState, updateGuide] = useState({ key: location.key, name: '操作讲解' })
  const guide = guideState.key === location.key ? guideState.name : '操作讲解'
  const setGuide = (name: string) => updateGuide({ key: location.key, name })
  const [find, setFind] = useState('')
  const [query, setQuery] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const consoleLog = useRef<HTMLPreElement>(null)
  const block = blocks.find(b => b === id) ?? blocks.find(b => b === params.get('block')) ?? 'step'
  const styleKey=picked==='Signal'?'wire'+studio.selected:block
  const style=model.styles?.[styleKey]??{}
  function applyStyle(key:string,value:string){
    setModel(old=>({...old,styles:{...old.styles,[styleKey]:{...old.styles?.[styleKey],[key]:value}}}))
  }
  function pickBlock(key:string){
    if(flags.formatBrush){
      setModel(old=>({...old,styles:{...old.styles,[key]:style}}))
      toggle('formatBrush')
    }
    locate(key)
  }
  useLayoutEffect(() => {
    if (consoleLog.current) consoleLog.current.scrollTop = consoleLog.current.scrollHeight
  }, [log])
  const table = tab === 'Variables'
  const editor = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const selected = editor.current?.querySelector<HTMLElement>('.ml-selected')
    if (!selected && editor.current) editor.current.scrollTop = 0
    if (selected && editor.current) {
      const bounds = editor.current.getBoundingClientRect()
      const rect = selected.getBoundingClientRect()
      if (rect.bottom > bounds.bottom || rect.top < bounds.top) editor.current.scrollTop += rect.top - bounds.top
    }
  }, [id, line, params])
  const thermal = thermalTopics.find(t => t.id === id)
  const viewer = id === 'inspector' || id === 'scopeView' || (!matlab && params.get('view') === 'plot')
  const tool = ['designer','analyzer','tuner','manager','report','layout','open','live','liveCode','text','controls','tasks'].includes(id)
  const extra = ['debugger','annotate','overlays'].includes(id)
  const parent = thermal || extra ? id : viewer ? id === 'inspector' ? id : 'scopeView'
    : tool || matlab ? id : ['settings','stopTime'].includes(id) ? 'settings' : block
  const pane = resolvePane(parent,params.get('pane'))
  const settingsOpen=parent==='settings'
  const applied=useRef({solver,stop:draft.stop,dt:draft.dt,config:model.config})
  useLayoutEffect(()=>{
    if(!settingsOpen)applied.current={solver,stop:draft.stop,dt:draft.dt,config:model.config}
  },[settingsOpen,solver,draft.stop,draft.dt,model.config])
  function cancelSettings(){
    const saved=applied.current
    setSolver(saved.solver)
    setDraft(old=>({...old,dt:saved.dt,stop:saved.stop}))
    setModel(old=>({...old,config:saved.config}))
    locate('library')
  }
  function applySettings(close:boolean){
    try {parseParameters(draft,solver)}
    catch(e){setError((e as Error).message);return}
    applied.current={solver,stop:draft.stop,dt:draft.dt,config:model.config}
    setError('')
    if(close)locate('library')
  }
  const thermalPage = thermal && thermalPanes.find(p => p.id === pane.id)
  const heatProps = thermal && thermalPage && { section:thermal, page:thermalPage, go:(key: string,child?: string) => locate(key,false,child) }
  const figure = figures[app]
  const showFigure = matlab && (tab === 'Figure' || params.get('view') === 'plot')

  const [scriptOpen,setScriptOpen] = useState(() => tab === 'Editor' || tab === 'Publish' || tab === 'View')
  const plainDesktop = matlab && !scriptOpen && ['Home','Plots','Apps'].includes(tab) && id !== 'live' && !showFigure
  const startup = plainDesktop && !tool
  const tabs = plainDesktop ? ['Home','Plots','Apps'] : desktopTabs(app,tab,id,showFigure)
  if(!matlab && signal) tabs.push('Signal')
  const activeTab = tabs.includes(picked) ? picked : tab === 'Block' ? 'Simulation' : tab
  const groups = thermal ? [] : ribbonGroups(app,activeTab)
  const lineInfo = id === 'script' && line !== undefined ? lines[line] : undefined
  const layout = flags.Files && flags.Workspace && id !== 'history'
  const ribbon = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const selected = ribbon.current?.querySelector<HTMLElement>('[aria-selected=true]')
    if (selected && ribbon.current) {
      const bar = ribbon.current
      const offset = selected.getBoundingClientRect().left - bar.getBoundingClientRect().left
      if (offset < 0 || offset + selected.offsetWidth > bar.clientWidth) {
        bar.scrollLeft += offset - (bar.clientWidth - selected.offsetWidth) / 2
      }
    }
  }, [app,activeTab,thermal])
  const navigation = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    if (thermal) navigation.current?.scrollIntoView?.({ block:'nearest' })
  },[thermal,pane?.id])
  const guidePanel = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    if (guidePanel.current) {
      guidePanel.current.scrollTop = 0
      if (guide === '查控件') guidePanel.current.querySelector('input')?.focus()
    }
  }, [id,pane?.id,guide,line,module,actionId,picked,reading])
  function openBlock(selected:string,properties=false) {
    dismiss()
    setModule({selected,properties,field:properties?'#prop:General':undefined})
    setHidden(false)
    setGuide('操作讲解')
  }
  function readLesson(key:string,child?:string) {
    if(thermal || topicById[key].tab!=='热管理讲解')return locate(key,false,child)
    dismiss()
    setReading(child??thermalPanes.find(p=>p.parent===key)!.id)
    setGuide('操作讲解')
    setHidden(false)
  }
  const readPage = thermalPanes.find(p=>p.id===reading)
  function showKnowledge() {
    setHidden(false)
    setGuide('专业知识')
    requestAnimationFrame(() => guidePanel.current?.scrollIntoView?.({ block:'nearest' }))
  }
  function choose(child: string) {
    dismiss()
    setPicked('')
    if (blocks.some(b => b === parent) && id !== parent) return locate(parent,false,child)
    const next = new URLSearchParams(params)
    next.set('pane', child)
    setParams(next, { replace: true })
    setError('')
  }
  const append = (s: string) => setLog(old => [...old.slice(-30), s])
  function locate(key: string, plot = false, child?: string) {
    dismiss()
    setPicked('')
    if(topicById[key].app!==app || blocks.some(k=>key===k))setSignal(false)
    const next = new URLSearchParams({ topic: key })
    if (child) next.set('pane', child)
    if (topicById[key].tab === 'Editor') setScriptOpen(true)
    if (plot) next.set('view','plot')
    if (topicById[key].app === 'Simulink') next.set('block',blocks.find(b => b === key) ?? block)
    setParams(next, { replace: true })
    setError('')
    setLine(undefined)
    setFind('')
  }
  function change(k: Parameter, v: string) {
    setDraft(old => ({ ...old, [k]: v }))
    setError('')
  }
  function modelError(){
    if(model.comments?.some(Boolean))return '本例需要完整的四个模块，请先取消注释。'
    return wiringError(model)
  }
  function checkModel() {
    const msg = modelError()
    if (msg) throw new Error(msg)
    parseParameters(draft, solver)
  }
  function calculate(source: Desktop, values: Draft, key: string) {
    if (source === 'Simulink') {
      const problem = modelError()
      if (problem) throw new Error(problem)
    }
    const run = simulateHeating(values, source, source === 'MATLAB' ? 'exact' : solver)
    if (source === 'MATLAB') {
      setVariables(values)
      setOutput(run)
      setPaused(false)
      setKind('plot')
      setFlags(old => ({ ...old, grid: true }))
      append('>> heating\nΔT(end) = ' + fmt(run.dT.at(-1)!) + ' K')
    }
    setRuns(old => [run, ...old.slice(0,1)])
    setFigures(old => ({ ...old, [source]: run }))
    const hit=source==='Simulink'?pauseAt(run,studio):-1
    if(hit>=0){
      locate('library')
      move(hit)
      patch({values:true})
      setAction('portValues')
      notify('命中暂停条件 · t = '+fmt(run.t[hit])+' s · 已定位至计算完成的样本')
    }else locate(key, true)
  }
  function clear() {
    setExtraVars({})
    setVariables(undefined)
    setOutput(undefined)
    setPaused(false)
    append('>> clear')
  }
  function csv() {
    if (figure) download('heating.csv', responseCsv(figure))
    else setError('请先运行当前示例。')
  }
  function dismiss(){
    setAction('')
    setReading('')
    setModule(undefined)
    info('')
    notify('')
  }
  function toggle(key:string){
    setFlags(f=>({...f,[key]:!f[key]}))
  }
  function chooseAction(value:string){
    if(!action)return
    if(action.target==='variable'){
      const [k,v]=value.split('=')
      setExtraVars(old=>({...old,[k]:v}))
      setFlags(old=>({...old,Workspace:false}))
    } else if(action.target==='component')setObjects(old=>[...old,value])
    else if(action.target==='style')applyStyle(action.id,value)
    else if(action.id==='mode')setMode(value)
    else if(action.id==='loadModel' && snapshot){
      setStudio(snapshot.studio);setModel(snapshot.model);setDraft(snapshot.draft);setObjects(snapshot.objects)
      locate('library')
    }
    dismiss()
  }
  function contextMenu(key:string,index:number,x:number,y:number){
    if(key==='blockContext'||key==='blockDialog')locate(blocks[index])
    if(key==='signalContext'){
      setSignal(true)
      patch({selected:index,trace:''})
      setPicked('Signal')
    }
    act(key)
    setAnchor(x)
    setPopupTop(y)
  }
  function act(commandKey: string) {
    if(!commandKey.endsWith('Context'))setPopupTop(0)
    dismiss()
    const link=commands[commandKey]?.target
    const [key,child]=link?.startsWith('@') ? link.slice(1).split(':') : [commandKey]
    if(child)return locate(key,false,child)
    setGuide('操作讲解')
    const nextAction=commands[key]
    if(nextAction){
      const {target}=nextAction
      setAction(key)
      if(!matlab && (viewer||tool||parent==='settings')&&target!=='search'){
        setParams(new URLSearchParams({topic:'library',block}),{replace:true})
        setPicked(activeTab)
      }
      if(target==='search'){setHidden(false);setGuide('查控件');return}
      if(key==='logging'){
        patch({signals:studio.signals.map((s,i)=>i===studio.selected?{...s,log:!s.log}:s)})
        return
      }
      if(target==='manageBreaks'){
        const activate=!studio.breaks.every(b=>b.enabled)
        patch({breaks:key==='clearBreaks'?[]:studio.breaks.map(b=>({...b,enabled:activate}))})
        notify(key==='clearBreaks'?'已清除信号断点':!studio.breaks.length?'暂无断点':activate?'已启用信号断点':'已禁用信号断点')
        return
      }
      if(target==='trace'){
        patch({trace:key==='traceSource'?'source':key==='traceDestination'?'destination':''})
        return
      }
      if(target==='comment'){
        if(key==='passThrough'&&(block==='step'||block==='scope'))return notify('请选择有一个输入和一个输出的 Gain 或 Transfer Fcn。')
        setModel({...model,comments:blocks.map((b,i)=>b===block?(key==='uncomment'?'':key):model.comments?.[i]??'')})
        return
      }
      if(target==='dock')return toggle('dockDiagnostics')
      if(target==='brush'){
        toggle('formatBrush')
        if(!flags.formatBrush)notify('已取样 '+topicById[block].name+'，点击目标模块应用格式。')
        return
      }
      if(key==='portValues')patch({values:true})
      if(['bold','italic','shadow'].includes(key))return applyStyle(key,style[key]?'':'1')
      if(target==='toggle')return toggle(key)
      if(['performanceAdvisor','advisor','editChecks','diagnose'].includes(key)){
        try {checkModel();notify('模型检查通过 · 4 个模块，3 条连接。')}catch(e){notify((e as Error).message)}
        return
      }
      if(target==='timer'){
        try{setElapsed(measure(()=>calculate('MATLAB',draft,'run')));setAction(key)}
        catch(e){notify((e as Error).message)}
      }
      if(target==='save'){saveSnapshot({model,draft,objects,studio});notify('已保留本次模型快照。')}
      if(target==='clear')setLog([])
      if(target==='arrange'){notify('已按信号方向排列。')}
      if(target==='stop'){move(0);patch({values:false});notify('就绪')}
      if(target==='step' && figures.Simulink){
        move(i=>Math.min(figures.Simulink!.t.length-1,Math.max(0,i+(key==='back'?-1:1))))
        patch({values:true})
      }
      return
    }
    if(key==='new'||key==='restore'){setObjects([]);setSignal(false);setStudio(initialStudio());move(0);setFigures(old=>({...old,Simulink:undefined}))}
    if(key==='simulate')move(0)
    if (key !== 'publishRecord') locate(key)
    try {
      switch (key) {
        case 'sim': return locate('library')
        case 'save':
          parseParameters(draft, 'exact')
          return download('heating.m', scriptText(draft))
        case 'clear': return clear()
        case 'workspace':
          setFlags(old => ({ ...old, Workspace: false }))
          return
        case 'publishRecord': {
          const r = figures.MATLAB
          if (!r) throw new Error('请先运行脚本。')
          const values = Object.fromEntries(Object.entries(r.params).map(([k,v]) => [k,String(v)])) as Draft
          return download('heating.txt', scriptText(values) + '\n\n' + responseCsv(r))
        }
        case 'run':
        case 'section': {
          const second = key === 'section' && (line ?? 0) >= 7
          if (second || (paused && key === 'run')) {
            if (!variables) throw new Error('请先运行输入参数节。')
            return calculate('MATLAB', variables, key)
          }
          if (key === 'run' && flags.conditional && (!threshold.trim() || !Number.isFinite(Number(threshold)))) {
            throw new Error('请在 Debugger 中指定有效的功率阈值。')
          }
          const stopHere = flags.break || flags.conditional && Number(draft.P) > Number(threshold)
          if (key === 'section' || stopHere) {
            parseParameters(draft, 'exact')
            setVariables(draft)
            setPaused(key === 'run')
            append(key === 'run' ? '断点暂停 · 点击 Continue 继续。' : '已写入输入参数。')
            return
          }
          return calculate('MATLAB', draft, key)
        }
        case 'simulate': return calculate('Simulink', draft, key)
        case 'plot': case 'stairs': case 'scatter':
          if (!output) throw new Error('请先运行脚本生成 t 和 dT。')
          setKind(key)
          return locate(key, true)
        case 'grid': case 'numbers': case 'signals': case 'names': case 'labels': case 'break':
          setFlags(old => ({ ...old, [key]: !old[key], ...(key === 'break' ? { conditional: false } : {}) }))
          if (key === 'grid') locate(key,true)
          return
        case 'data':
          locate(key,true)
          return
        case 'csv':
          locate(key,true)
          return csv()
        case 'command':
          setFlags(old => ({ ...old, 'Command Window': false }))
          requestAnimationFrame(() => input.current?.focus())
          return
        case 'new': case 'restore': return setModel(diagramState(key === 'restore'))
      }
    } catch (e) {
      setError((e as Error).message)
    }
  }
  function submit() {
    const submitted = command.trim()
    const cmd = submitted.replace(/;$/, '').trim()
    if (!cmd) return
    setHistory(old => [submitted, ...old.slice(0,49)])
    setCommand('')
    if (cmd === 'clc') return setLog([])
    if (cmd === 'clear') return clear()
    if (cmd === 'heating') return act('run')
    const scalar = parameters.find(k => k === cmd)
    const reply = scalar && variables ? variables[scalar] : output ? queryResponse(cmd,output) : '请先运行 heating。'
    if (cmd === 'plot(t,dT)') return act('plot')
    const silent = submitted.endsWith(';') && /^[0-9eE+.\s-]+$/.test(reply)
    append('>> ' + submitted + (silent ? '' : '\n' + reply))
  }

  const stale = Boolean(figure && (parameters.some(k => draft[k].trim() === '' || Number(draft[k]) !== figure.params[k])
    || (!matlab && (solver !== figure.solver || modelError()))))
  const chart = figure ? <>
    {stale
      ? <p className="ml-notice">输入已更改，图中仍为上次运行结果。</p> : null}
    {title && <h3>{title}</h3>}
    <ResponsePlot run={figure} legend={!flags.hideLegend} dark={false} grid={flags.grid} kind={kind}/>
  </> : <p className="ml-empty">尚无结果，请先点击 {label('Run')}。</p>
  const lastRun = id === 'inspector' ? runs[0] : figures[app]
  const valid = !matlab && ['diagnose','update'].includes(id)
  let diagnostic = ''
  if (valid) {
    try { checkModel() } catch (e) { diagnostic = (e as Error).message }
  }
  const panel = tool && <ToolPanel pane={pane} choose={choose} draft={draft} power={v => change('P',v)}
    act={act} locate={locate} flags={flags} setFlags={setFlags} output={output} last={lastRun} runs={runs}
    publish={() => act('publishRecord')}/>
  const extras = extra && <div className="ml-overlay-controls">
    <PaneTabs pane={pane} choose={choose}/>
    {pane.id === 'standard' && <label><input type="checkbox" checked={Boolean(flags.break)}
      onChange={() => setFlags({ ...flags, break: !flags.break, conditional: false })}/>heating.m · 9</label>}
    {pane.id === 'conditional' && <>
      <label><input type="checkbox" checked={Boolean(flags.conditional)}
        onChange={() => setFlags({ ...flags, conditional: !flags.conditional, break: false })}/>启用条件断点</label>
      <label>P &gt; <input aria-label="功率阈值" type="number" value={threshold} onChange={e => setThreshold(e.target.value)}/> W</label>
    </>}
    {pane.id === 'errors' && <p>{pane.help}</p>}
    {pane.id === 'stack' && <p>{paused ? 'heating.m · 9 · ' + lines[8].code : '未暂停'}</p>}
    {id === 'debugger' && paused && <button onClick={() => setPaused(false)}>{label('Stop Debugging')}</button>}
    {pane.id === 'title' && <label>{label('Title')}<input value={title} onChange={e => setTitle(e.target.value)}/></label>}
    {pane.id === 'legend' && <label><input type="checkbox" checked={!flags.hideLegend}
      onChange={() => setFlags({ ...flags, hideLegend: !flags.hideLegend })}/>显示图例</label>}
    {id === 'overlays' && <label><input type="checkbox" checked={Boolean(flags[pane.id === 'types' ? 'labels' : pane.id])}
      onChange={e => setFlags({ ...flags, [pane.id === 'types' ? 'labels' : pane.id]: e.target.checked })}/>显示{pane.zh}</label>}
  </div>
  const openAction=action && !['manageBreaks','trace','comment','dock','brush','toggle','save','stop','clear','arrange','search'].includes(action.target) && !['bold','italic','shadow'].includes(action.id)
  return <div onKeyDown={e=>{if(e.key==='Escape'){if(!action&&settingsOpen)cancelSettings();else dismiss()}}} className={'ml-workbench' + (hidden ? ' ml-clean' : '')}>
    <div className="ml-header">
      <WorkbenchSwitcher/>
      <button onClick={() => window.dispatchEvent(new Event(OPEN_GLOBAL_SEARCH_EVENT))}>全站搜索</button>
      <MobileFullscreenButton/>
    </div>
    <nav ref={navigation} className="ml-title" aria-label="本站教学导航">
      <button aria-pressed={!thermal && matlab} onClick={() => locate('script')}>MATLAB</button>
      <button aria-pressed={!thermal && !matlab} onClick={() => locate('library')}>Simulink</button>
      <span>本站教学</span>
      <button aria-pressed={!!thermal} onClick={() => locate('heatDesign')}>热管理讲解</button>
      <button onClick={showKnowledge}>专业知识</button>
      <button onClick={() => locate('heatPlate')}>冷板算例</button>
      {!matlab && !thermal && <button title={topicById.restore.zh} onClick={() => act('restore')}>{label('Restore Example')}</button>}
      <button className="ml-toggle" onClick={() => setHidden(!hidden)}>{hidden ? '显示讲解' : '收起讲解'}</button>
      <button aria-pressed={chinese} onClick={toggleLanguage} title="切换界面语言，保留代码和变量名">{chinese ? 'English' : '中文界面'}</button>
    </nav>
    {thermal ? <>
      <div className="mt-directory" aria-label="热管理讲解目录">
        {['分析与验证','系统建模'].map(group => <div key={group}>
          <strong>{group}</strong>
          {thermalTopics.filter(t => t.group === group).map(t => <button key={t.id} title={t.zh}
            aria-pressed={id === t.id} onClick={() => locate(t.id)}>{t.name}</button>)}
        </div>)}
      </div>
      <div className="ml-path"><span>本站讲解 / {thermal.path}</span></div>
    </> : <>
      <div className="ml-window">
        <strong>{matlab ? 'MATLAB R2026a' : 'heating - Simulink'}</strong>
        <span>{startup ? '' : matlab ? 'heating.m' : 'heating.slx'}</span>
      </div>
      <div ref={ribbon} className="ml-tabs ml-ribbon" role="tablist" aria-label="Toolstrip">
        {tabs.map(name => <button role="tab" key={name} aria-selected={activeTab === name}
          onClick={() => {
            if(settingsOpen)cancelSettings()
            else if(!matlab&&(viewer||tool))locate('library')
            else dismiss()
            setPicked(name);setGuide('操作讲解')
          }}>{label(name)}</button>)}
        <button className="mx-search" onClick={() => {setHidden(false);setGuide('查控件')}}>{label('Search','搜索')} ⌕</button>
      </div>
      <div className="ml-tools" key={activeTab} data-strip={activeTab}>
        {groups.map(({group,items}) => <div key={group} data-group={group} className={items.some(t=>compactTool(group,t.id))?'mx-stacked':''}>
          {items.map(t => <Fragment key={t.id}><button data-tool={t.id} title={t.zh} aria-pressed={t.id==='logging'?studio.signals[studio.selected].log:['bold','italic','shadow'].includes(t.id)?!!style[t.id]:flags[t.id]}
            aria-label={label(t.id==='run'&&paused?'Continue':t.name,t.zh)}
            className={['prepare','modelOptions','gallery'].includes(t.id)?'mx-dropdown':compactTool(group,t.id)?'mx-small':''}
            onClick={e => {
              setPopupTop(0)
              setAnchor(e.currentTarget.getBoundingClientRect().left-(ribbon.current?.getBoundingClientRect().left??0))
              if(actionId===t.id&&['menu','gallery','choice'].includes(action?.target))dismiss()
              else act(t.id)
            }}><ToolIcon id={t.id}/>
            {t.id==='mode'?label(mode,mode):t.id==='breakList'?label('Breakpoints List',t.zh):
             !['prepare','modelOptions','gallery'].includes(t.id)&&label(t.id === 'run' && paused ? 'Continue' : t.name,t.zh)}
            {['menu','choice','gallery'].includes(commands[t.id]?.target)&&<i aria-hidden="true">▾</i>}</button>
            {t.id==='stopTime'&&<input className="mx-stop-input" aria-label={label('Stop Time')+' (s)'} value={draft.stop}
              onFocus={()=>{setGuide('操作讲解');info(topicById.stopTime.help+' '+topicById.stopTime.tip)}}
              onChange={e=>change('stop',e.target.value)}/>}
          </Fragment>)}
          <small>{label(group)}</small>
        </div>)}
      </div>
      <div className="ml-path">
        <span>{matlab ? '←   →   ↑   ▱   MATLAB  ›  Thermal' : '▧   heating'}</span>
      </div>
    </>}
    {!!notice && <div className="ml-notice" role="status">{notice}</div>}
    {!thermal && (error || valid || (paused && matlab)) && <div className="ml-notice" role="status">
      {error || diagnostic || (valid ? '模型检查通过 · 4 个模块，3 条连接。' : '已在计算前暂停。Continue 使用暂停时的参数。')}
    </div>}
    <div onPointerDown={e=>{
      if(['menu','choice','gallery'].includes(action?.target)&&!(e.target as HTMLElement).closest('.mx-window,.ml-guide'))dismiss()
    }} className={'ml-desk' + (matlab && !thermal ? layout ? ' ml-native ml-wide' : ' ml-native' : '') + (!matlab ? ' ml-sim' : '')}>
      {heatProps ? <ThermalPanel key={id === 'heatPlate' ? id : thermalPage.id} {...heatProps}/> : matlab ? <>
        <div className="ml-sidebar">
          {['Files','Workspace'].map((name,i) => <button key={name} title={label(name)}
            aria-label={label(name)+' '+label('Panel','面板')} aria-pressed={!flags[name]}
            onClick={() => setFlags({ ...flags,[name]:!flags[name] })}>{['▱','▦','≫'][i]}</button>)}
        </div>
        {!layout && <section className="ml-files">
          {!flags.Files && <><h3>{label('Files')}</h3>
          <button onClick={() => locate('script')}>▧ heating.m</button>
          <button onClick={() => locate('library')}>▨ heating.slx</button></>}
          {!flags.Workspace && <><h3>{label('Workspace')}</h3>
          <div className="ml-table"><span>{label('Name')}</span><span>{label('Value')}</span></div>
          {Object.entries(extraVars).map(([k,v])=><div className="ml-table" key={k}><span>{k}</span><span>{v}</span></div>)}
          {variables && parameters.map(k => <button className="ml-table" key={k} onClick={() => { locate('script'); setLine(lines.findIndex(l => l.key === k)) }}>
            <span>{k}</span><span>{variables[k]}</span></button>)}
          {output && ['t','u','dT'].map(k => <button key={k} className="ml-table" onClick={() => locate('variables')}>{k}<span>1×{output.t.length} double</span></button>)}
          </>}
          {id === 'history' && <><h3>{label('Command History')}</h3>{!history.length && <p>尚无历史命令</p>}
            {history.map((cmd,i) => <button key={i} onClick={() => { setCommand(cmd); input.current?.focus() }}>{cmd}</button>)}</>}
        </section>}
        <div className={startup ? 'ml-center ml-startup' : 'ml-center'}>
          {!startup && <>
          <div className="ml-tabs">
            <button title={topicById.script.zh} aria-pressed={!tool && !showFigure && !table} onClick={() => locate('script')}>heating.m</button>
            {output && <button aria-pressed={table} onClick={() => locate('variables')}>{label('Variables')}</button>}
            {figures.MATLAB && <button aria-pressed={showFigure} onClick={() => locate('data',true)}>{label('Figure')} 1</button>}
          </div>
          {(id === 'find' || id === 'go') && <div className="ml-find">
            <label>{label(topic.name)} <input aria-label="定位代码" value={find} onChange={e => setFind(e.target.value)} placeholder={id === 'go' ? '行号' : 'tau'}/></label>
            {scriptText(draft).split('\n').map((text,i) => (id === 'go' ? Number(find) === i+1 : find && text.toLowerCase().includes(find.toLowerCase())) &&
              <button key={i} onClick={() => { locate('script'); setLine(i) }}>第 {i+1} 行</button>)}
          </div>}
          {extras}
          <section ref={editor} className="ml-editor">{tool ? panel : table ? <VariableTable run={output} stats={id === 'stats'}/> : showFigure ? chart : lines.map(({ code, key }, i) =>
            <div className={'ml-code' + (lineInfo === lines[i] ? ' ml-selected' : '')} key={code}>
              {flags.numbers && <span>{i === 8 && (flags.break || flags.conditional) ? '●' : i+1}</span>}
              <button onClick={() => { locate('script'); setLine(i) }}>{code}</button>
              {key && <><input aria-label={key} value={draft[key]} onFocus={() => { locate('script'); setLine(i) }}
                onChange={e => change(key,e.target.value)}/>; <em>% {fields[key][1]}</em></>}
            </div>)}</section></>}
          <section className="ml-console" hidden={flags['Command Window']}>
            <h3>{label('Command Window')}</h3>
            <pre ref={consoleLog} aria-live="polite">{log.join('\n')}</pre>
            <form onSubmit={e => { e.preventDefault(); submit() }}><strong>&gt;&gt;</strong>
              <input ref={input} aria-label="MATLAB 命令" placeholder="heating 或 dT(end)" value={command} onChange={e => setCommand(e.target.value)}/>
              <button>执行</button></form>
          </section>
          <div className="ml-bottom-panel">
            <button aria-label={label('Command Window')+' '+label('Panel','面板')} title={label('Command Window')}
              aria-pressed={!flags['Command Window']} onClick={() => setFlags({ ...flags,'Command Window':!flags['Command Window'] })}>≫</button>
          </div>
        </div>
      </> : tool ? panel : viewer ? <ResultsViewer key={pane.parent} pane={pane} choose={choose} runs={runs}
        scope={figures.Simulink} locate={locate} csv={r => download('heating.csv',responseCsv(r))} stale={stale}/>
      : <Diagram objects={objects} flags={flags} close={cancelSettings} apply={applySettings} info={info}
        contextMenu={contextMenu} studio={studio} run={figures.Simulink} position={position} stale={stale} act={act}
        diagnostic={(()=>{try{checkModel();return '模型检查通过'}catch(e){return (e as Error).message}})()}
        onSignal={i=>{dismiss();patch({selected:i,trace:''});setSignal(true);setPicked('Signal');setGuide('操作讲解')}}
        removeObject={i=>setObjects(old=>old.filter((_,j)=>i!==j))} browse={(_,child,properties) => openBlock(child,properties)} pane={extra ? resolvePane(block,null) : pane} choose={extra ? child => locate(block,false,child) : choose}
        overlays={extras} dimensions={flags.dimensions} continuous={flags.continuous} block={block} onSelect={pickBlock} model={model} setModel={setModel}
        draft={draft} change={change} solver={solver} setSolver={setSolver} exportData={csv} showScope={() => locate('scopeView')}
        names={flags.names} signals={flags.signals} types={flags.labels}/>}
      {openAction && <ActionWindow studio={studio} patch={patch} anchor={anchor} popupTop={popupTop} stale={stale} block={block} model={model} noticeText={notice} config={config=>setModel({...model,config})} key={action.id} action={action} close={dismiss} act={act} info={info} draft={draft}
        previous={snapshot?.draft} change={change} run={figures.Simulink} toggle={toggle} flags={flags}
        choose={chooseAction} position={position} move={move} time={elapsed}/>}
      {module?.properties ? <BlockProperties key={module.selected}
        selected={module.selected} parameters={()=>openBlock(module.selected)}
        values={blockValues['props:'+module.selected]??{}}
        focus={field=>{setModule({...module,field});setGuide('操作讲解')}}
        apply={v=>setBlockValues({...blockValues,['props:'+module.selected]:v})}
        close={()=>setModule(undefined)}/> : module && <BlockWindow key={module.selected} selected={module.selected}
        focus={field=>{setModule({...module,field});setGuide('操作讲解')}}
        values={blockValues[module.selected]??{}} apply={v=>setBlockValues({...blockValues,[module.selected]:v})}
        close={()=>setModule(undefined)}/>}
      <aside className="ml-guide" hidden={hidden} ref={guidePanel}>
        <div className="ml-tabs">{['操作讲解','案例步骤','查控件'].map(g => <button key={g} aria-pressed={guide === g} onClick={() => setGuide(g)}>{g}</button>)}</div>
        {guide === '专业知识' ? <KnowledgePanel current={thermalPage?.lab ?? libraryEntries.find(e=>e.page.id===module?.selected)?.page.lab ?? 'balance'} go={(key,child) => locate(key,false,child)}/> :
        guide === '操作讲解' && readPage ? <article>
          <small>{topicById[readPage.parent].name} / {readPage.group}</small>
          <h2>{readPage.name}<span>{readPage.zh}</span></h2>
          <p>{readPage.help}</p><h4>怎么设置和检查</h4><p>{readPage.setup}</p>
          <div className="ml-hint">{readPage.tip}</div>
          {thermalPanes.filter(p=>p.parent===readPage.parent).map(p=><button key={p.id} className="ml-map"
            onClick={()=>readLesson(p.parent,p.id)} aria-pressed={p.id===reading}>{p.zh}</button>)}
        </article> :
        guide === '操作讲解' && action ? <article>
          <small>{app} / {label(activeTab)}</small>
          <h2>{action.name}<span>{action.zh}</span></h2>
          <h4>作用</h4><p>{action.help}</p>
          <h4>怎么用</h4><p>{action.tip}</p>
          {['signal','trace','signalScope'].includes(action.target)||action.id==='logging'?<div className="ml-note">
            <b>{studio.signals[studio.selected].name}</b><p>{signalDescriptions[studio.selected]}</p>
            {['breakList','addBreak','pauseTime'].includes(action.id)&&<p>{signalTips.pause}</p>}
          </div>:null}
          {(detail||analysisWindows[action.id])&&<div className="ml-note">{detail||analysisWindows[action.id][0][3]}</div>}
        </article> :
        guide === '操作讲解' && module ? <BlockGuide {...module}/> :
        guide === '操作讲解' && picked && !matlab && !thermal && stripTips[activeTab] ? <article key={activeTab}>
          <small>Simulink / {label(activeTab)}</small>
          <h2>{stripTips[activeTab][0]}</h2>
          <p>{stripTips[activeTab][1]}</p>
          {picked==='Signal'&&<p className="ml-note">{signalDescriptions[studio.selected]}</p>}
          {detail&&<div className="ml-note">{detail}</div>}
          <div className="mx-tabguide"><b>分组查看按钮说明</b>
            {groups.map(g=><details key={g.group}><summary>{label(g.group)} · {g.items.length}</summary>
              {g.items.map(t=><div key={t.id}><b>{t.zh} · {t.name}</b><p>{t.help}</p><p>{t.tip}</p></div>)}</details>)}</div>
        </article> :
        guide === '操作讲解' ? <article>
          {heatProps ? <ThermalGuide {...heatProps}/> : <>
          {picked && <div className="mx-tabguide"><b>{label(activeTab)} · 按钮说明</b>
            {groups.map(g=><details key={g.group}><summary>{label(g.group)} · {g.items.length}</summary>
              {g.items.map(t=><div key={t.id}><b>{t.zh}</b><p>{t.help}</p><p>{t.tip}</p></div>)}</details>)}</div>}
          <small>{app} / {tab === 'Block' ? label('Library Browser') : label(tab)} / {label(topic.group)}</small>
          <h2>{topic.name}<span>{topic.zh}</span></h2>
          {lineInfo && <div className="ml-note"><b>第 {line!+1} 行</b><p>{lineInfo.note}</p>
            <button onClick={() => locate(lineInfo.id)}>对应 {topicById[lineInfo.id].name} →</button></div>}
          {pane && (tool || extra || viewer || id === parent || ['properties','stopTime'].includes(id)) &&
            <div className="ml-note"><b>{pane.group} / {pane.zh}</b><p>{pane.help}</p><p>{pane.tip}</p></div>}
          {detail&&<div className="ml-note">{detail}</div>}
          <h4>这个功能做什么</h4><p>{topic.help}</p><div className="ml-hint"><b>怎么用</b><p>{topic.tip}</p></div>
          <button className="mt-start" onClick={showKnowledge}>看懂热阻、温升和能量守恒 ›</button>
          <h4>脚本与框图对照</h4>
          {['step','gain','transfer','scope'].map((key,i) => <button className="ml-map" key={key} aria-pressed={id === key}
            onClick={() => { if (matlab) locate(key); else { locate('script'); setLine([9,2,10,11][i]) } }}>
            <code>{['P, t0','K','tau','dT'][i]}</code> ↔ {topicById[key].name}</button>)}
          <small>示例值仅用于教学，未连接 MathWorks 软件。</small></>}
        </article> : guide === '案例步骤' ? <div className="ml-list">{thermal ? thermalPanes.filter(p => p.parent === id).map((p,i) =>
          <button key={p.id} aria-pressed={p.id === pane.id} onClick={() => choose(p.id)}>{i+1}. {p.zh}<small>{p.name}</small></button>) : lesson.map(([key,desc],i) =>
          <button key={key} aria-pressed={id === key} onClick={() => locate(key)}>{i+1}. {desc}</button>)}</div> :
          <div className="ml-list"><input type="search" placeholder="输入中文或英文" aria-label="查找控件" value={query} onChange={e => setQuery(e.target.value)}/>
            {!matlab&&!thermal&&studioIndex.filter(({command:t,trail})=>
              [t.name,t.zh,t.help,...trail].join(' ').toLowerCase().includes(query.trim().toLowerCase())).map(({command:t,tab,trail})=>
              <button key={'studio-'+t.id} onClick={()=>{
                if(tab==='Signal')setSignal(true)
                setPicked(tab)
                act(t.id)
                setAnchor(0)
              }}>{t.name} · {t.zh}<small>{label(tab)} / {trail.map(v=>label(v)).join(' / ')}</small></button>)}
            {!thermal && matlab && groups.flatMap(g=>g.items).filter(t=>commands[t.id] && [t.name,t.zh,t.help].join(' ').toLowerCase().includes(query.trim().toLowerCase())).map(t=>
              <button key={'action-'+t.id} onClick={()=>act(t.id)}>{t.name} · {t.zh}</button>)}
            {!thermal&&!matlab&&query.trim()&&browserEntries.filter(e=>!e.page.parent&&[e.page.name,e.page.zh,e.path].join(' ').toLowerCase().includes(query.trim().toLowerCase())).map(({page,path})=>
              <button key={page.id} onClick={()=>openBlock(page.id)}>{page.name} · {page.zh}<small>{path}</small></button>)}
            {topics.filter(t => (matlab||thermal||!commands[t.id])&&[t.app,t.name,t.zh,t.help].join(' ').toLowerCase().includes(query.trim().toLowerCase())).map(t =>
              <button key={t.id} onClick={() => readLesson(t.id)}>{t.name} · {t.zh}<small>{t.tab === '热管理讲解' ? '本站教学' : t.app} / {label(t.tab)}</small></button>)}
            {panes.filter(p => [p.group,p.name,p.zh,p.help,p.tip,'setup' in p ? p.setup : '',topicById[p.parent].name].join(' ').toLowerCase().includes(query.trim().toLowerCase())).map(p =>
              <button key={'pane-' + p.id} onClick={() => libraryEntries.some(e=>e.page.id===p.id) && !matlab && !thermal ? openBlock(p.id) : readLesson(p.parent,p.id)}>{p.name} · {p.zh}
                <small>{'setup' in p ? '本站教学' : topicById[p.parent].app} / {topicById[p.parent].name} / {p.group}</small></button>)}
          </div>}
      </aside>
    </div>
    {thermal ? <div className="ml-status"><span>本站教学 · 热管理</span><span>示例参数 · 本地即时计算</span></div> :
    <div className="ml-status"><span>{app} {label(paused && matlab ? 'Paused' : 'Ready')}</span>
      <span>{lastRun ? '上次运行 · ' + lastRun.t.length + ' 个采样点' : '尚未运行'}</span>
      {!matlab && <span>{label(mode)} · 100%</span>}<span>{matlab ? '固定脚本 · 可编辑数值' : solver === 'exact' ? '解析对照' : 'ode1 (Euler)'}</span></div>}
  </div>
}
