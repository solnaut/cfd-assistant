import { ToolIcon } from './ToolIcon'
import { useLayoutEffect, useRef, useState } from 'react'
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

function DesktopView({ chinese,toggle }: { chinese: boolean, toggle: () => void }) {
  const label = useLabel()
  const [hidden,setHidden] = useState(false)
  const [params, setParams] = useSearchParams()
  const topic = topics.find(t => t.id === params.get('topic')) ?? topicById.command
  const { app, id, tab } = topic
  const matlab = app === 'MATLAB'
  const ribbons = topics.filter(t => t.app === app)

  const [draft, setDraft] = useState(initialDraft)
  const [model, setModel] = useState(diagramState(true))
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
  const thermalPage = thermal && thermalPanes.find(p => p.id === pane.id)
  const heatProps = thermal && thermalPage && { section:thermal, page:thermalPage, go:(key: string,child?: string) => locate(key,false,child) }
  const figure = figures[app]
  const showFigure = matlab && (tab === 'Figure' || params.get('view') === 'plot')
  const activeTab = tab === 'Block' ? 'Simulation' : tab
  const [scriptOpen,setScriptOpen] = useState(() => tab === 'Editor' || tab === 'Publish' || tab === 'View')
  const plainDesktop = matlab && !scriptOpen && ['Home','Plots','Apps'].includes(tab) && id !== 'live' && !showFigure
  const startup = plainDesktop && !tool
  const tabs = plainDesktop ? ['Home','Plots','Apps'] : desktopTabs(app,tab,id,showFigure)
  const strip = ribbons.filter(t => t.tab === activeTab && !['script','restore'].includes(t.id))
  if (activeTab === 'Editor') strip.unshift(topicById.open,topicById.save)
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
  }, [id,pane?.id,guide,line])
  function showKnowledge() {
    setHidden(false)
    setGuide('专业知识')
    requestAnimationFrame(() => guidePanel.current?.scrollIntoView?.({ block:'nearest' }))
  }
  function choose(child: string) {
    if (blocks.some(b => b === parent) && id !== parent) return locate(parent,false,child)
    const next = new URLSearchParams(params)
    next.set('pane', child)
    setParams(next, { replace: true })
    setError('')
  }
  const append = (s: string) => setLog(old => [...old.slice(-30), s])
  function locate(key: string, plot = false, child?: string) {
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
  function checkModel() {
    const msg = wiringError(model)
    if (msg) throw new Error(msg)
    parseParameters(draft, solver)
  }
  function calculate(source: Desktop, values: Draft, key: string) {
    if (source === 'Simulink') {
      const problem = wiringError(model)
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
    locate(key, true)
  }
  function clear() {
    setVariables(undefined)
    setOutput(undefined)
    setPaused(false)
    append('>> clear')
  }
  function csv() {
    if (figure) download('heating.csv', responseCsv(figure))
    else setError('请先运行当前示例。')
  }
  function act(key: string) {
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
    || (!matlab && (solver !== figure.solver || wiringError(model)))))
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
  return <div className={'ml-workbench' + (hidden ? ' ml-clean' : '')}>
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
      <button aria-pressed={chinese} onClick={toggle} title="切换界面语言，保留代码和变量名">{chinese ? 'English' : '中文界面'}</button>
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
        <strong>{matlab ? 'MATLAB' : 'heating - Simulink'}</strong>
        <span>{startup ? '' : matlab ? 'heating.m' : 'heating.slx'}</span>
        <button onClick={() => { setHidden(false); setGuide('查控件') }}>{label('Search','搜索')} ⌕</button>
      </div>
      <div ref={ribbon} className="ml-tabs ml-ribbon" role="tablist" aria-label="Toolstrip">
        {tabs.map(name => <button role="tab" key={name} aria-selected={activeTab === name}
          onClick={() => { if (name !== activeTab) locate(name === 'Home' ? 'command' : name === 'Simulation' ? 'library' : ribbons.find(t => t.tab === name)!.id, name === 'Figure') }}>{label(name)}</button>)}
      </div>
      <div className="ml-tools">
        {[...new Set(strip.map(t => t.group))].map(group => <div key={group}>
          {strip.filter(t => t.group === group).map(t => <button key={t.id} title={t.zh} aria-pressed={flags[t.id]}
            onClick={() => act(t.id)}><ToolIcon id={t.id}/>
            {label(t.id === 'run' && paused ? 'Continue' : t.name,t.zh)}</button>)}
          <small>{label(group)}</small>
        </div>)}
      </div>
      <div className="ml-path">
        <span>{matlab ? 'MATLAB  ›  Thermal' : 'heating'}</span>
        {!matlab && <label>{label('Stop Time')} <input aria-label={label('Stop Time')+' (s)'} value={draft.stop} onChange={e => change('stop',e.target.value)}/> s</label>}
      </div>
    </>}
    {!thermal && (error || valid || (paused && matlab)) && <div className="ml-notice" role="status">
      {error || diagnostic || (valid ? '模型检查通过 · 4 个模块，3 条连接。' : '已在计算前暂停。Continue 使用暂停时的参数。')}
    </div>}
    <div className={'ml-desk' + (matlab && !thermal ? layout ? ' ml-native ml-wide' : ' ml-native' : '') + (!matlab ? ' ml-sim' : '')}>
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
          {!variables && <p>运行脚本后显示变量</p>}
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
      : <Diagram browse={(key,child) => locate(key,false,child)} pane={extra ? resolvePane(block,null) : pane} choose={extra ? child => locate(block,false,child) : choose}
        overlays={extras} dimensions={flags.dimensions} continuous={flags.continuous} block={block} onSelect={key => locate(key)} model={model} setModel={setModel}
        draft={draft} change={change} solver={solver} setSolver={setSolver} exportData={csv} showScope={() => locate('scopeView')}
        names={flags.names} signals={flags.signals} types={flags.labels}/>}
      <aside className="ml-guide" hidden={hidden} ref={guidePanel}>
        <div className="ml-tabs">{['操作讲解','案例步骤','查控件'].map(g => <button key={g} aria-pressed={guide === g} onClick={() => setGuide(g)}>{g}</button>)}</div>
        {guide === '专业知识' ? <KnowledgePanel current={thermalPage?.lab ?? 'balance'} go={(key,child) => locate(key,false,child)}/> :
        guide === '操作讲解' ? <article>
          {heatProps ? <ThermalGuide {...heatProps}/> : <>
          <small>{app} / {tab === 'Block' ? label('Library Browser') : label(tab)} / {label(topic.group)}</small>
          <h2>{topic.name}<span>{topic.zh}</span></h2>
          {lineInfo && <div className="ml-note"><b>第 {line!+1} 行</b><p>{lineInfo.note}</p>
            <button onClick={() => locate(lineInfo.id)}>对应 {topicById[lineInfo.id].name} →</button></div>}
          {pane && !tool && (extra || viewer || id === parent || ['properties','stopTime'].includes(id)) &&
            <div className="ml-note"><b>{pane.group} / {pane.zh}</b><p>{pane.help}</p><p>{pane.tip}</p></div>}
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
            {topics.filter(t => [t.app,t.name,t.zh,t.help].join(' ').toLowerCase().includes(query.trim().toLowerCase())).map(t =>
              <button key={t.id} onClick={() => locate(t.id)}>{t.name} · {t.zh}<small>{t.tab === '热管理讲解' ? '本站教学' : t.app} / {label(t.tab)}</small></button>)}
            {panes.filter(p => [p.group,p.name,p.zh,p.help,p.tip,'setup' in p ? p.setup : '',topicById[p.parent].name].join(' ').toLowerCase().includes(query.trim().toLowerCase())).map(p =>
              <button key={'pane-' + p.id} onClick={() => locate(p.parent,false,p.id)}>{p.name} · {p.zh}
                <small>{'setup' in p ? '本站教学' : topicById[p.parent].app} / {topicById[p.parent].name} / {p.group}</small></button>)}
          </div>}
      </aside>
    </div>
    {thermal ? <div className="ml-status"><span>本站教学 · 热管理</span><span>示例参数 · 本地即时计算</span></div> :
    <div className="ml-status"><span>{app} {label(paused && matlab ? 'Paused' : 'Ready')}</span>
      <span>{lastRun ? '上次运行 · ' + lastRun.t.length + ' 个采样点' : '尚未运行'}</span>
      <span>{matlab ? '固定脚本 · 可编辑数值' : solver === 'exact' ? '解析对照' : 'ode1 (Euler)'}</span></div>}
  </div>
}
