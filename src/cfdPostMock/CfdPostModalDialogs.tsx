import { useEffect, useRef, useState } from 'react'
import type { Dispatch, ReactNode, SetStateAction } from 'react'
import { cfdPostPictureSize, evaluateCfdPostCel, evaluateCfdPostQuery, formatCfdPostValue, validCfdPostExpressionName } from '../calculators/cfdPostEstimate'
import { cfdPostExpressionPresets, cfdPostSampleFiles, cfdPostVariableLabels } from '../knowledge/cfdPostLesson'
import { cfdPostFunctions, cfdPostLocations, cfdPostText, cfdPostVariables } from '../models/cfdPostLesson'
import type { Bilingual, CfdPostChart, CfdPostDialog, CfdPostExpression, CfdPostObject, CfdPostPicture, CfdPostQuery, CfdPostWorkspace } from '../models/cfdPostLesson'
import { CfdPostNumber, CfdPostSelect } from './cfdPostControls'
import { CfdPostChartPlot, CfdPostComparisonPlot, CfdPostFieldView } from './CfdPostViewport'
import { cfdPostChartCsv, cfdPostSummary, downloadCfdPostFile, exportCfdPostPng } from './cfdPostPersistence'

const titles: Record<CfdPostDialog, Bilingual> = {
  'load-results': ['Load Results', '载入结果'], 'case-comparison': ['Case Comparison', '工况对比'],
  'cel-expressions': ['CEL Expression Editor', 'CEL 表达式编辑器'], 'function-calculator': ['Function Calculator', '函数计算器'],
  'chart-compare': ['Chart & Line Extraction', '绘图与沿线提取'], 'save-picture': ['Save Picture & Report', '保存图片与报告'],
  animation: ['Animation', '切片动画'], shortcuts: ['Shortcuts', '快捷键'], disclaimer: ['Teaching Simulation', '教学复刻声明'],
}

type CommonProps = { workspace: CfdPostWorkspace; setWorkspace: Dispatch<SetStateAction<CfdPostWorkspace>> }

function dialogText(workspace: CfdPostWorkspace) { return (english: string, chinese: string) => cfdPostText(workspace.language, [english, chinese]) }

function Result({ result }: { result: ReturnType<typeof evaluateCfdPostCel> }) {
  return result.ok === true ? <output className="cp-result"><strong>{formatCfdPostValue(result.value)} <span>{result.unit}</span></strong><small>{result.description}</small></output>
    : <output className="cp-result cp-error">{result.error}</output>
}

function LoadResults({ workspace, setWorkspace, comparisonOnly, onClose }: CommonProps & { comparisonOnly: boolean; onClose: () => void }) {
  const [includeB, setIncludeB] = useState(workspace.comparison.compare || comparisonOnly)
  const [names, setNames] = useState(workspace.comparison.datasetNames)
  const tr = dialogText(workspace)
  return <div className="cp-form">
    <p>{tr('The built-in valve manifold cases use schematic water-flow and temperature fields. File names describe the upstream Fluent handoff.', '内置三通阀组示例使用水流与温度教学场，文件名用于说明上游 Fluent 数据交接。')}</p>
    <div className="cp-file-list"><code>{cfdPostSampleFiles.case}</code><code>{cfdPostSampleFiles.data}</code></div>
    <label className="cp-field-control"><span>{tr('Case A name', '基线 A 名称')}</span><input maxLength={64} value={names.A} onChange={event => setNames({ ...names, A: event.target.value })} /></label>
    <label className="cp-check"><input type="checkbox" aria-label="Include Case B" checked={includeB} onChange={event => setIncludeB(event.target.checked)} />{tr('Include optimized Case B', '同时载入优化工况 B')}</label>
    {includeB && <><label className="cp-field-control"><span>{tr('Case B name', '优化 B 名称')}</span><input maxLength={64} value={names.B} onChange={event => setNames({ ...names, B: event.target.value })} /></label>
      <p className="cp-notice">{tr('Exercise difference: B − A on the shared analytical domain. Native CFD-Post computes Case 1 − Case 2.', '练习采用共享解析域上的 B − A。CFD-Post 软件内置比较为 Case 1 − Case 2。')}</p></>}
    <div className="cp-dialog-actions"><button type="button" className="cp-primary" onClick={() => {
      setWorkspace(current => ({ ...current, comparison: { loaded: true, compare: includeB, active: 'A',
        datasetNames: { A: names.A.trim() || 'Baseline valve', B: names.B.trim() || 'Optimized valve' } },
        view: includeB && comparisonOnly ? 'Case Comparison Split' : '3D Viewer' }))
      onClose()
    }}>{comparisonOnly ? tr('Apply Comparison', '应用对比') : tr('Load Teaching Results', '载入教学结果')}</button></div>
  </div>
}

function CelEditor({ workspace, setWorkspace, initial, onClose }: CommonProps & { initial?: CfdPostExpression; onClose: () => void }) {
  const [draft, setDraft] = useState(initial ?? { name: '', formula: '' })
  const tr = dialogText(workspace)
  const sameName = workspace.expressions.some(item => item.name === draft.name && item.name !== initial?.name)
  const saved = [{ ...draft }, ...workspace.expressions.filter(item => item.name !== initial?.name && item.name !== draft.name)]
  const result = draft.formula.trim() ? evaluateCfdPostCel(draft.formula, workspace.comparison.active, saved, workspace.comparison.compare) : null
  const canSave = validCfdPostExpressionName(draft.name) && !sameName && result?.ok === true && (Boolean(initial) || workspace.expressions.length < 40)
  return <div className="cp-form">
    <div className="cp-preset-list" aria-label="CEL syntax presets">{cfdPostExpressionPresets.map(preset => <button key={preset.name} type="button" onClick={() => {
      const available = !workspace.expressions.some(item => item.name === preset.name && item.name !== initial?.name)
      setDraft({ name: available ? preset.name : draft.name, formula: preset.formula })
    }}>{preset.name}</button>)}</div>
    <label className="cp-field-control"><span>{tr('Expression name', '表达式名称')}</span><input aria-label="Expression name" value={draft.name} maxLength={64} onChange={event => setDraft({ ...draft, name: event.target.value })} placeholder="OutletVelocity" /></label>
    <label className="cp-field-control"><span>{tr('Definition', '表达式定义')}</span><textarea aria-label="CEL formula" maxLength={1024} rows={4} value={draft.formula} onChange={event => setDraft({ ...draft, formula: event.target.value })} placeholder="areaAve(Temperature)@wall_hot" /></label>
    {sameName && <p className="cp-notice" role="alert">{tr('An expression with this name already exists.', '已有同名表达式。')}</p>}
    {result && <Result result={result} />}
    {!workspace.comparison.loaded && <small>{tr('The preview uses built-in Case A values until results are loaded.', '载入结果前，预览使用内置工况 A。')}</small>}
    <p className="cp-microcopy">{tr('Use letters, digits and underscores in names. Addition and subtraction require matching units.', '名称可用字母、数字和下划线，加减运算需量纲相同。')}</p>
    <div className="cp-dialog-actions"><button type="button" disabled={!canSave} className="cp-primary" onClick={() => {
      setWorkspace(current => ({ ...current, tab: 'Expressions', expressions: current.expressions.some(item => item.name === initial?.name)
        ? current.expressions.map(item => item.name === initial?.name ? draft : item) : [...current.expressions, draft] }))
      onClose()
    }}>{tr('Save Expression', '保存表达式')}</button></div>
  </div>
}

function FunctionCalculator({ workspace, setWorkspace }: CommonProps) {
  const { query, comparison } = workspace
  const [result, setResult] = useState<ReturnType<typeof evaluateCfdPostQuery> | null>(null)
  const tr = dialogText(workspace)
  function update(patch: Partial<CfdPostQuery>) {
    setWorkspace(current => ({ ...current, query: { ...current.query, ...patch } }))
    setResult(null)
  }
  return <div className="cp-form">
    <div className="cp-two-fields">
      <CfdPostSelect label={tr('Function', '函数')} choices={cfdPostFunctions} value={query.fn} onChange={fn => update({ fn })} />
      <CfdPostSelect label={tr('Location', '位置')} choices={cfdPostLocations} value={query.location} onChange={location => update({ location })} />
      <CfdPostSelect label={tr('Variable', '变量')} choices={cfdPostVariables} value={query.variable} disabled={query.fn === 'force'} onChange={variable => update({ variable })} />
      <CfdPostSelect label={tr('Fluid', '流体')} choices={['All Fluids', 'Water']} value={query.fluid} onChange={fluid => update({ fluid })} />
      {query.fn === 'force' && <CfdPostSelect label={tr('Direction', '方向')} choices={['X', 'Y', 'Z']} value={query.direction} onChange={direction => update({ direction })} />}
    </div>
    <code>{query.fn}({query.fn === 'force' ? '' : query.variable})@{query.location}</code>
    <p className="cp-microcopy">{tr('Single-phase water. Pressure force is an axial pressure contribution. In Difference mode the calculator subtracts two independently evaluated results.', '单相水教学算例。作用力为压力沿选定方向的贡献。差值模式对两个工况分别求值后相减。')}</p>
    {result && <Result result={result} />}
    <div className="cp-dialog-actions"><button type="button" className="cp-primary" onClick={() => setResult(evaluateCfdPostQuery(query, comparison.active))}>{tr('Evaluate', '求值')}</button></div>
  </div>
}

function ChartEditor({ workspace, setWorkspace, onClose, onAddLine }: CommonProps & { onClose: () => void; onAddLine: () => void }) {
  const { chart, comparison } = workspace
  const tr = dialogText(workspace)
  const update = (patch: Partial<CfdPostChart>) => setWorkspace(current => ({ ...current, chart: { ...current.chart, ...patch },
    objects: patch.variable ? current.objects.map(item => item.kind === 'Line' ? { ...item, variable: patch.variable! } : item) : current.objects }))
  return <div className="cp-form">
    <div className="cp-two-fields"><CfdPostSelect label={tr('Chart variable', '曲线变量')} choices={cfdPostVariables} value={chart.variable}
      names={value => cfdPostText(workspace.language, cfdPostVariableLabels[value])} onChange={variable => update({ variable })} />
      <CfdPostNumber label={tr('Sample count', '采样点数')} value={chart.samples} min={2} max={201} onChange={samples => update({ samples: Math.round(samples) })} /></div>
    {(['start', 'end'] as const).map(key => <fieldset key={key} className="cp-three-fields"><legend>{key === 'start' ? tr('Start coordinates', '起点坐标') : tr('End coordinates', '终点坐标')}</legend>
      {(['X', 'Y', 'Z'] as const).map((axis, i) => <CfdPostNumber key={axis} label={`${key} ${axis}`} min={-5} max={5} step={0.1} value={chart[key][i]} onChange={value => {
        const point = [...chart[key]] as CfdPostChart['start']
        point[i] = value
        update({ [key]: point })
      }} />)}</fieldset>)}
    <p className="cp-microcopy">{tr('One coordinate unit = 0.05 m. Samples outside the fluid domain are blank.', '每个坐标单位为 0.05 m。超出流体域的采样值留空。')}</p>
    {comparison.compare && <label className="cp-check"><input type="checkbox" checked={chart.showBoth} onChange={event => update({ showBoth: event.target.checked })} />{tr('Show Case A and Case B', '同时显示工况 A 与 B')}</label>}
    <CfdPostChartPlot workspace={workspace} />
    <div className="cp-dialog-actions"><button type="button" disabled={!comparison.loaded} onClick={() => downloadCfdPostFile(new Blob([cfdPostChartCsv(workspace)], { type: 'text/csv;charset=utf-8' }), 'valve-line-profile.csv')}>{tr('Export CSV', '导出 CSV')}</button>
      <button type="button" className="cp-primary" onClick={() => { onAddLine(); onClose() }}>{tr('Show Chart', '显示曲线')}</button></div>
  </div>
}

function SavePicture({ workspace, setWorkspace }: CommonProps) {
  const { picture } = workspace
  const size = cfdPostPictureSize(picture)
  const svgRef = useRef<SVGSVGElement>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const tr = dialogText(workspace)
  const patch = (values: Partial<CfdPostPicture>) => setWorkspace(current => ({ ...current, picture: { ...current.picture, ...values } }))
  async function save() {
    if (!svgRef.current || !size.valid) return
    setBusy(true)
    setMessage('')
    try {
      await exportCfdPostPng(svgRef.current, picture)
      setMessage(tr('PNG ready for download.', 'PNG 已生成。'))
    } catch (error) {
      setMessage(error instanceof Error ? error.message : tr('Picture export failed.', '图片导出失败。'))
    } finally {
      setBusy(false)
    }
  }
  return <div className="cp-form">
    <div className="cp-three-fields">
      <CfdPostNumber label={tr('Width (px)', '宽度（像素）')} value={picture.width} min={0} max={8192} onChange={width => patch({ width })} />
      <CfdPostNumber label={tr('Height (px)', '高度（像素）')} value={picture.height} min={0} max={8192} onChange={height => patch({ height })} />
      <CfdPostNumber label="DPI" value={picture.dpi} min={0} max={2400} onChange={dpi => patch({ dpi })} />
    </div>
    <div className="cp-two-fields"><label className="cp-check"><input type="checkbox" checked={picture.white} onChange={event => patch({ white: event.target.checked })} />{tr('White background', '白色背景')}</label>
      <label className="cp-check"><input type="checkbox" checked={picture.legend} onChange={event => patch({ legend: event.target.checked })} />{tr('Include legend', '保留色标或图例')}</label></div>
    <output className="cp-notice" data-valid={size.valid}>{size.valid ? `${size.widthMm.toFixed(1)} × ${size.heightMm.toFixed(1)} mm @ ${picture.dpi} DPI` : tr('Use at least 320 × 240 px, at most 24 MP, and 72–2400 DPI.', '宽高至少 320 × 240 像素，总像素最多 2400 万，DPI 为 72–2400。')}</output>
    {workspace.view === 'Chart Viewer' ? <CfdPostChartPlot workspace={workspace} svgRef={svgRef} white={picture.white} showLegend={picture.legend} />
      : workspace.view === 'Case Comparison Split' ? <CfdPostComparisonPlot workspace={workspace} svgRef={svgRef} white={picture.white} showLegend={picture.legend} />
        : <CfdPostFieldView workspace={workspace} svgRef={svgRef} white={picture.white} showLegend={picture.legend} />}
    {message && <output>{message}</output>}
    <div className="cp-dialog-actions">
      <button type="button" onClick={() => downloadCfdPostFile(new Blob([JSON.stringify(cfdPostSummary(workspace), null, 2)], { type: 'application/json' }), 'cfd-post-teaching-summary.json')}>{tr('Export JSON Summary', '导出 JSON 教学摘要')}</button>
      <button type="button" className="cp-primary" disabled={!size.valid || busy || !workspace.comparison.loaded} onClick={() => void save()}>{tr('Export PNG', '导出 PNG')}</button>
    </div>
  </div>
}

export interface CfdPostAnimation { planeId: string; speed: number; playing: boolean }

function Animation({ workspace, animation, onAnimation, onMove }: { workspace: CfdPostWorkspace; animation: CfdPostAnimation;
  onAnimation: (animation: CfdPostAnimation) => void; onMove: (object: CfdPostObject, position: number) => void }) {
  const planes = workspace.objects.filter(item => item.kind === 'Plane')
  const plane = planes.find(item => item.id === animation.planeId)
  const tr = dialogText(workspace)
  return <div className="cp-form">
    <p>{tr('Sweep a plane through the steady field. Select Global range for consistent colors across frames.', '在稳态场中移动切片。统一使用全局范围，可以保持每一帧的颜色含义一致。')}</p>
    {planes.length ? <><CfdPostSelect label={tr('Animated plane', '动画切片')} choices={planes.map(item => item.id)} value={animation.planeId}
      names={id => planes.find(item => item.id === id)?.name ?? id} onChange={planeId => onAnimation({ ...animation, planeId })} />
      <CfdPostNumber label={tr('Speed', '扫描速度')} value={animation.speed} min={1} max={6} range onChange={speed => onAnimation({ ...animation, speed })} />
      {plane && <CfdPostNumber label={tr('Frame position', '帧位置')} min={plane.axis === 'Z' ? -0.95 : plane.axis === 'Y' ? -0.95 : -3.3}
        max={plane.axis === 'Z' ? 0.95 : plane.axis === 'Y' ? 2.7 : 3.3} step={0.01} value={plane.position} range onChange={position => onMove(plane, position)} />}
      {plane && <CfdPostFieldView workspace={{ ...workspace, selected: plane.id }} />}
      <div className="cp-dialog-actions"><button type="button" className="cp-primary" disabled={!plane || !workspace.comparison.loaded} onClick={() => onAnimation({ ...animation, playing: !animation.playing })}>{animation.playing ? tr('Pause', '暂停') : tr('Play', '播放')}</button></div></>
      : <p className="cp-notice">{tr('Create a plane first.', '请先创建切片。')}</p>}
  </div>
}

export function CfdPostModalDialogs({ mode, workspace, setWorkspace, onClose, initial, onAddLine, animation, onAnimation, onMove }:
  CommonProps & { mode: CfdPostDialog; onClose: () => void; initial?: CfdPostExpression; onAddLine: () => void;
    animation: CfdPostAnimation; onAnimation: (animation: CfdPostAnimation) => void; onMove: (object: CfdPostObject, position: number) => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const tr = dialogText(workspace)
  useEffect(() => {
    const dialog = dialogRef.current
    const previous = document.activeElement
    if (dialog && typeof dialog.showModal === 'function') dialog.showModal()
    else dialog?.setAttribute('open', '')
    closeRef.current?.focus()
    return () => {
      if (dialog?.open && typeof dialog.close === 'function') dialog.close()
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus()
    }
  }, [])
  const common = { workspace, setWorkspace }
  let content: ReactNode
  switch (mode) {
    case 'load-results': case 'case-comparison': content = <LoadResults {...common} comparisonOnly={mode === 'case-comparison'} onClose={onClose} />; break
    case 'cel-expressions': content = <CelEditor {...common} initial={initial} onClose={onClose} />; break
    case 'function-calculator': content = <FunctionCalculator {...common} />; break
    case 'chart-compare': content = <ChartEditor {...common} onClose={onClose} onAddLine={onAddLine} />; break
    case 'save-picture': content = <SavePicture {...common} />; break
    case 'animation': content = <Animation workspace={workspace} animation={animation} onAnimation={onAnimation} onMove={onMove} />; break
    case 'shortcuts': content = <div className="cp-form"><dl className="cp-shortcuts">
      <dt><kbd>F</kbd></dt><dd>{tr('Fit the viewport', '适配视口')}</dd><dt><kbd>M</kbd></dt><dd>{tr('Toggle mesh', '切换网格')}</dd>
      <dt><kbd>?</kbd></dt><dd>{tr('Show shortcuts', '显示快捷键')}</dd><dt><kbd>Esc</kbd></dt><dd>{tr('Close dialog', '关闭对话框')}</dd>
    </dl><p>{tr('Drag to rotate. Scroll to zoom. Double-click to reset the local view.', '拖动旋转，滚轮缩放，双击还原视角。')}</p></div>; break
    case 'disclaimer': content = <div className="cp-form"><p>{tr('Independent open-source CFD teaching simulation. Ansys CFD-Post 2024 R2 is the version referenced in the workflow notes and terminology.', '这是独立开源的 CFD 教学模拟，流程说明和术语以 Ansys CFD-Post 2024 R2 为参照。')}</p>
      <p>{tr('The included water-flow and temperature estimates use a schematic model. The displayed Fluent filenames describe a sample handoff. Engineering assessment requires solver results and validation in the relevant operating conditions.', '内置水流与温度数据来自示意教学模型。界面所列 Fluent 文件名用于说明样例交接。工程评估需使用求解结果，并针对实际工况验证。')}</p></div>; break
  }
  return <dialog ref={dialogRef} className="cp-dialog" aria-label={titles[mode][0]} onCancel={event => { event.preventDefault(); onClose() }}
    onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); onClose() } }}>
    <header className="cp-dialog-header"><h2>{cfdPostText(workspace.language, titles[mode])}</h2><button ref={closeRef} type="button" aria-label="Close dialog" onClick={onClose}>×</button></header>
    {content}
  </dialog>
}
