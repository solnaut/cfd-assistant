import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { materialProperties } from '../knowledge/materialProperties'
import { evaluateMaterialProperties, fitFluentProperty, getMaterialPropertyTable, propertyFields } from '../calculators/fluidProperties'
import type { PropertyKey, PropertyPoint } from '../calculators/fluidProperties'
import {
  parseCheckMeshReport, parseResidualOrMonitorLog, SAMPLE_BAD_MESH_REPORT, SAMPLE_CONVERGED_OUT,
  SAMPLE_GOOD_MESH_REPORT, SAMPLE_OSCILLATING_LOG,
} from '../calculators/cfdDiagnostics'
import { generateFluentJournal, generateFluentUdf, generateNamedExpression } from '../calculators/fluentCodeGen'
import type { FluentJournalConfig, FluentUdfTemplate, NamedExpressionPreset } from '../calculators/fluentCodeGen'
import {
  buildSimulationChecklistJson, buildSimulationChecklistMarkdown, CFD_WORKBENCH_SYNC_EVENT,
  CFD_WORKBENCH_SYNC_KEY, readCfdWorkbenchSync, simulationChecklist, workbenchParameterRows,
} from '../utils/cfdWorkbenchSync'
import type { CfdWorkbenchSync } from '../utils/cfdWorkbenchSync'
import { copyToClipboard } from '../utils/clipboard'
import './cfdToolkit.css'

const tabs = [
  { id: 'properties', title: '物性库与 Fluent 拟合' },
  { id: 'diagnostics', title: '残差与网格本地诊断' },
  { id: 'codegen', title: 'Fluent 脚本 / 表达式 / UDF' },
  { id: 'checklist', title: '仿真核查单与参数联动' },
] as const
type Tab = typeof tabs[number]['id']

function attempt<T>(run: () => T) {
  try {
    return { value: run(), error: '' }
  } catch (error: unknown) {
    return { value: undefined, error: error instanceof Error ? error.message : String(error) }
  }
}
function display(value: number | null) {
  if (value === null || !Number.isFinite(value)) return '—'
  if (value !== 0 && (Math.abs(value) < 0.001 || Math.abs(value) > 1e6)) return value.toExponential(4)
  return Number(value.toPrecision(6)).toString()
}

function readNumber(value: string | number | undefined) {
  return value === undefined || String(value).trim() === '' ? NaN : Number(value)
}

function NumericField({ label, value, onChange }: { label: string; value: string | number; onChange: (value: string) => void }) {
  return <label>{label}<input type="number" step="any" value={value} onChange={event => onChange(event.target.value)} /></label>
}

function CopyButton({ text, label = '复制' }: { text: string; label?: string }) {
  const [message, setMessage] = useState<{ text: string; copied: boolean }>()
  return <span className="toolkit-copy">
    <button type="button" onClick={async () => setMessage({ text, copied: await copyToClipboard(text) })}>{label}</button>
    <span role="status">{message?.text === text && (message.copied ? '已复制' : '复制失败，请手动选取文本。')}</span>
  </span>
}

function downloadText(filename: string, content: string, mime = 'text/plain') {
  const urlApi = URL
  const url = urlApi.createObjectURL(new Blob([content], { type: mime + ';charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  try {
    link.click()
  } finally {
    link.remove()
    window.setTimeout(() => urlApi.revokeObjectURL(url), 1000)
  }
}

interface PlotLine {
  label: string
  points: readonly PropertyPoint[]
  color: string
  markers?: boolean
}

const plotColors = ['#075aaa', '#087f6b', '#b55615', '#7752a6', '#a62664', '#567115']
const plotSize = { width: 720, height: 270, x0: 94, x1: 698, y0: 19, y1: 222 }

function bounds(values: Iterable<number>) {
  let min = Infinity
  let max = -Infinity
  for (const value of values) {
    min = Math.min(min, value)
    max = Math.max(max, value)
  }
  return { min, max }
}

function closestPoint(points: readonly PropertyPoint[], x: number) {
  let left = 0
  let right = points.length - 1
  while (left < right) {
    const middle = Math.floor((left + right) / 2)
    if (points[middle][0] < x) left = middle + 1
    else right = middle
  }
  return left > 0 && x - points[left - 1][0] < points[left][0] - x ? points[left - 1] : points[left]
}

function ToolkitPlot({ lines, title, xLabel, yLabel, logScale = false }: {
  lines: PlotLine[]; title: string; xLabel: string; yLabel: string; logScale?: boolean
}) {
  const [position, setPosition] = useState(1)
  const { width, height, x0, x1, y0, y1 } = plotSize
  const plot = useMemo(() => {
    const available = lines.map(line => ({
      ...line, points: line.points.filter(([, value]) => Number.isFinite(value) && (!logScale || value > 0)),
    })).filter(line => line.points.length)
    const points = available.flatMap(line => line.points)
    const xBounds = bounds(points.map(([x]) => x))
    const convertY = (value: number) => logScale ? Math.log10(value) : value
    const yBounds = bounds(points.map(([, y]) => convertY(y)))
    if (yBounds.min === yBounds.max) {
      const padding = logScale ? 0.5 : Math.max(Math.abs(yBounds.min) * 0.01, 1e-12)
      yBounds.min -= padding
      yBounds.max += padding
    }
    const xSpan = xBounds.max - xBounds.min
    const px = (x: number) => x0 + (xSpan ? (x - xBounds.min) / xSpan : 0.5) * (x1 - x0)
    const py = (value: number) => y1 - (convertY(value) - yBounds.min) / (yBounds.max - yBounds.min) * (y1 - y0)
    return { available, xBounds, yBounds, xSpan, px, py }
  }, [lines, logScale, x0, x1, y0, y1])
  if (!plot.available.length) return <p className="toolkit-hint">没有可绘制的数据点。对数坐标需要正值残差。</p>

  const x = plot.xBounds.min + position * plot.xSpan
  const cursor = plot.available.map(line => ({ line, point: closestPoint(line.points, x) }))
  const ticks = [0, 0.25, 0.5, 0.75, 1]
  function moveCursor(event: PointerEvent<SVGSVGElement>) {
    if (event.pointerType === 'touch' && event.buttons === 0) return
    const location = event.currentTarget.getBoundingClientRect()
    if (location.width === 0) return
    const viewX = width * (event.clientX - location.left) / location.width
    setPosition(Math.min(1, Math.max(0, (viewX - x0) / (x1 - x0))))
  }
  return <figure className="toolkit-plot">
    <svg viewBox={['0', '0', width, height].join(' ')} role="img" aria-label={title} onPointerMove={moveCursor} onPointerDown={moveCursor}>
      <title>{title}</title>
      {ticks.map(fraction => {
        const y = y1 - fraction * (y1 - y0)
        const value = plot.yBounds.min + fraction * (plot.yBounds.max - plot.yBounds.min)
        return <g key={fraction} className="toolkit-grid-line">
          <line x1={x0} x2={x1} y1={y} y2={y} />
          <text x={x0 - 9} y={y + 4} textAnchor="end">{logScale ? '10^' + display(value) : display(value)}</text>
        </g>
      })}
      <path className="toolkit-axis" d={'M ' + x0 + ' ' + y0 + ' V ' + y1 + ' H ' + x1} />
      {ticks.filter(fraction => plot.xSpan || fraction === 0.5).map(fraction =>
        <text key={fraction} x={x0 + fraction * (x1 - x0)} y={y1 + 20} textAnchor="middle">{display(plot.xBounds.min + fraction * plot.xSpan)}</text>)}
      <text x={(x0 + x1) / 2} y={height - 8} textAnchor="middle">{xLabel}</text>
      <text transform={'translate(18 ' + (y0 + y1) / 2 + ') rotate(-90)'} textAnchor="middle">{yLabel}</text>
      {plot.available.map(line => {
        // Keep the extremes of each bucket so thin residual spikes remain visible.
        const size = Math.ceil(line.points.length / 700)
        const visible: PropertyPoint[] = []
        for (let i = 0; i < line.points.length; i += size) {
          const bucket = line.points.slice(i, i + size)
          const low = bucket.reduce((a, b) => a[1] <= b[1] ? a : b)
          const high = bucket.reduce((a, b) => a[1] >= b[1] ? a : b)
          visible.push(...(low === high ? [low] : low[0] < high[0] ? [low, high] : [high, low]))
        }
        return <g key={line.label}>
          <polyline points={visible.map(([t, value]) => plot.px(t) + ',' + plot.py(value)).join(' ')}
            fill="none" stroke={line.color} strokeWidth="2" strokeDasharray={line.markers ? '5 4' : undefined} />
          {(line.markers || visible.length === 1) && visible.map(([t, value]) =>
            <circle key={t} cx={plot.px(t)} cy={plot.py(value)} r="3.6" fill={line.color} />)}
        </g>
      })}
      <line className="toolkit-cursor" x1={plot.px(x)} x2={plot.px(x)} y1={y0} y2={y1} />
      {cursor.map(({ line, point }) => <circle key={line.label} cx={plot.px(point[0])} cy={plot.py(point[1])} r="4.6" fill={line.color} stroke="white" strokeWidth="1.5" />)}
    </svg>
    <figcaption>
      <label className="toolkit-cursor-control">图表取点 · {display(x)}
        <input type="range" min="0" max="1000" value={Math.round(position * 1000)} disabled={!plot.xSpan}
          onChange={event => setPosition(Number(event.target.value) / 1000)} />
      </label>
      <div className="toolkit-legend">
        {cursor.map(({ line, point }) => <span key={line.label}>
          <i style={{ background: line.color }} aria-hidden="true" />{line.label} · {display(point[1])}（{display(point[0])}）
        </span>)}
      </div>
    </figcaption>
  </figure>
}

const primaryProperties: PropertyKey[] = ['rho', 'cp', 'k', 'mu']
const propertyKeys = Object.keys(propertyFields) as PropertyKey[]

function PropertiesPanel() {
  const [materialId, setMaterialId] = useState('air')
  const [temperature, setTemperature] = useState<string | number>(300)
  const [propKey, setPropKey] = useState<PropertyKey>('k')
  const [tMin, setTMin] = useState<string | number>(250)
  const [tMax, setTMax] = useState<string | number>(600)
  const [degree, setDegree] = useState(3)
  const material = getMaterialPropertyTable(materialId)
  const validMin = material.rows[0][0]
  const validMax = material.rows[material.rows.length - 1][0]
  const evaluated = attempt(() => evaluateMaterialProperties(materialId, readNumber(temperature)))
  const fit = useMemo(() => attempt(() => fitFluentProperty(materialId, propKey, readNumber(tMin), readNumber(tMax), degree)),
    [materialId, propKey, tMin, tMax, degree])

  function changeMaterial(id: string) {
    const next = getMaterialPropertyTable(id)
    const min = next.rows[0][0]
    const max = next.rows[next.rows.length - 1][0]
    setMaterialId(id)
    setTemperature(Math.min(max, Math.max(min, 300)))
    setTMin(min)
    setTMax(max)
    if (next.phase === 'solid' && (propKey === 'mu' || propKey === 'nu' || propKey === 'Pr')) setPropKey('k')
  }
  return <div className="toolkit-columns toolkit-properties">
    <section className="toolkit-card">
      <h2>材料与温度</h2>
      <div className="toolkit-fields">
        <label>材料
          <select value={materialId} onChange={event => changeMaterial(event.target.value)}>
            <optgroup label="流体">{materialProperties.filter(entry => entry.phase === 'fluid').map(entry => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</optgroup>
            <optgroup label="固体">{materialProperties.filter(entry => entry.phase === 'solid').map(entry => <option key={entry.id} value={entry.id}>{entry.name}</option>)}</optgroup>
          </select>
        </label>
        <NumericField label="查询温度 (K)" value={temperature} onChange={setTemperature} />
      </div>
      <p className="toolkit-hint">有效温区 {validMin}–{validMax} K。{material.conditions}</p>
      {evaluated.error && <p role="alert">{evaluated.error}</p>}
      {evaluated.value?.warning && <p role="status" className="toolkit-notice">{evaluated.value.warning}</p>}
      <table className="toolkit-table">
        <thead><tr><th scope="col">物性</th><th scope="col">SI 单位</th><th scope="col">数值</th></tr></thead>
        <tbody>{propertyKeys.map(key => <tr key={key}>
          <th scope="row">{propertyFields[key].label}</th><td>{propertyFields[key].unit}</td>
          <td>{evaluated.value ? display(evaluated.value[key]) : '—'}</td>
        </tr>)}</tbody>
      </table>
      {material.phase === 'solid' && <p className="toolkit-hint">固体表包含体膨胀与热扩散率，流动黏度和 Pr 留空。</p>}
      <ul className="toolkit-source-links">
        {material.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a></li>)}
      </ul>
    </section>
    <section className="toolkit-card">
      <h2>Fluent 温度函数拟合</h2>
      <div className="toolkit-fields">
        <label>拟合物性<select value={propKey} onChange={event => setPropKey(event.target.value as PropertyKey)}>
          {propertyKeys.filter(key => material.phase === 'fluid' || !['mu', 'nu', 'Pr'].includes(key))
            .map(key => <option key={key} value={key}>{propertyFields[key].label}</option>)}
        </select></label>
        <label>多项式阶数<select value={degree} onChange={event => setDegree(Number(event.target.value))}>
          {[2, 3, 4].map(value => <option key={value} value={value}>{value} 阶</option>)}
        </select></label>
        <NumericField label="拟合温度下限 (K)" value={tMin} onChange={setTMin} />
        <NumericField label="拟合温度上限 (K)" value={tMax} onChange={setTMax} />
      </div>
      {fit.error && <p role="alert" className="toolkit-notice">{fit.error}</p>}
      {fit.value && <>
        <div className="toolkit-stat-row">
          <div><span>决定系数 R²</span><strong>{display(fit.value.rSquared)}</strong></div>
          <div><span>区间抽样最大相对误差</span><strong>{display(fit.value.maxRelErrorPct)}{fit.value.maxRelErrorPct === null ? '' : ' %'}</strong></div>
        </div>
        <ToolkitPlot title="物性表值与多项式拟合曲线" xLabel="温度 (K)" yLabel={propertyFields[propKey].unit}
          lines={[
            { label: '表值 / 分段线性', points: fit.value.piecewiseLinear, color: plotColors[1], markers: true },
            { label: '多项式', points: fit.value.polynomial, color: plotColors[0] },
          ]} />
        {fit.value.warnings.map(warning => <p key={warning} className="toolkit-notice">{warning}</p>)}
        {!primaryProperties.includes(propKey) && <p className="toolkit-hint">该结果用于分析或对应属性的自定义函数。请核对 Fluent 接收字段和量纲。</p>}
        <p className="toolkit-hint">温度使用绝对温标 K。复制列数据后按 Fluent 对话框字段顺序填入，并核对拟合温区。</p>
        <details className="toolkit-details">
          <summary>Piecewise-Linear · 温度与物性值</summary>
          <CopyButton text={fit.value.piecewiseText} label="复制分段线性数据" />
          <pre>{fit.value.piecewiseText}</pre>
        </details>
        <details className="toolkit-details" open>
          <summary>Polynomial · 升幂系数 c₀、c₁…</summary>
          <CopyButton text={fit.value.polynomialText} label="复制多项式系数" />
          <pre>{fit.value.polynomialText}</pre>
        </details>
      </>}
    </section>
  </div>
}

const verdictLabels = {
  converged: '符合参考稳定条件', oscillating: '存在振荡', diverging: '存在发散趋势', insufficient: '未达到判定条件',
  pass: '通过初筛', warn: '需要复核', fail: '存在严重问题',
} as const
const verdictColors = {
  converged: 'pass', oscillating: 'warn', diverging: 'fail', insufficient: 'warn', pass: 'pass', warn: 'warn', fail: 'fail',
} as const

function Verdict({ status }: { status: keyof typeof verdictLabels }) {
  return <strong className={'toolkit-verdict toolkit-' + verdictColors[status]}>{verdictLabels[status]}</strong>
}

function DiagnosticsPanel() {
  const [mode, setMode] = useState<'residual' | 'mesh'>('residual')
  const [rawLog, setRawLog] = useState('')
  const [rawMesh, setRawMesh] = useState('')
  const [fileMessage, setFileMessage] = useState('')
  const [windowSize, setWindowSize] = useState(20)
  const [residualScale, setResidualScale] = useState(true)
  const [selectedMonitor, setSelectedMonitor] = useState('')
  const fileVersion = useRef(0)
  const deferredLog = useDeferredValue(rawLog)
  const deferredMesh = useDeferredValue(rawMesh)
  const log = useMemo(() => parseResidualOrMonitorLog(deferredLog, windowSize), [deferredLog, windowSize])
  const mesh = useMemo(() => parseCheckMeshReport(deferredMesh), [deferredMesh])
  const residuals = log.series.filter(series => series.kind === 'residual')
  const monitors = log.series.filter(series => series.kind === 'monitor')
  const activeMonitor = monitors.find(series => series.name === selectedMonitor) ?? monitors[0]
  const residualLines = useMemo(() => log.series.filter(series => series.kind === 'residual').map((series, i) => ({
    label: series.name, color: plotColors[i % plotColors.length],
    points: series.points.map(({ step, value }): PropertyPoint => [step, value]),
  })), [log])
  const monitorLines = activeMonitor ? [{
    label: activeMonitor.name, color: plotColors[1], points: activeMonitor.points.map(({ step, value }): PropertyPoint => [step, value]),
  }] : []

  function replaceLog(value: string) {
    fileVersion.current++
    setRawLog(value)
    setFileMessage('')
  }
  async function loadFile(file: File | undefined) {
    if (!file) return
    const version = ++fileVersion.current
    if (!/\.(out|txt|trn)$/i.test(file.name)) {
      setFileMessage('请选择 .out、.txt 或 .trn 文本文件。')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setFileMessage('文件超过 5 MiB，请截取需要诊断的日志区间。')
      return
    }
    try {
      const data = await file.text()
      if (version === fileVersion.current) {
        setRawLog(data)
        setFileMessage('已载入 ' + file.name)
      }
    } catch {
      if (version === fileVersion.current) setFileMessage('读取失败，请检查文件或粘贴文本。')
    }
  }

  return <section className="toolkit-card">
    <div className="toolkit-mode" role="group" aria-label="诊断模式">
      <button type="button" aria-pressed={mode === 'residual'} onClick={() => setMode('residual')}>.out / 残差曲线分析</button>
      <button type="button" aria-pressed={mode === 'mesh'} onClick={() => setMode('mesh')}>Check Mesh 网格报告诊断</button>
    </div>
    {mode === 'residual' ? <>
      <div className="toolkit-actions">
        <button type="button" onClick={() => replaceLog(SAMPLE_CONVERGED_OUT)}>载入稳定监测示例</button>
        <button type="button" onClick={() => replaceLog(SAMPLE_OSCILLATING_LOG)}>载入振荡残差示例</button>
      </div>
      <div className="toolkit-drop"
        onDragOver={event => event.preventDefault()}
        onDrop={event => { event.preventDefault(); void loadFile(event.dataTransfer.files[0]) }}>
        <label>上传或拖入 .out / .txt / .trn（最大 5 MiB）
          <input type="file" accept=".out,.txt,.trn,text/plain" onChange={event => {
            void loadFile(event.target.files?.[0])
            event.target.value = ''
          }} />
        </label>
        {fileMessage && <p role="status">{fileMessage}</p>}
      </div>
      <label className="toolkit-text">监测或残差日志<textarea rows={7} value={rawLog} onChange={event => replaceLog(event.target.value)}
        placeholder="粘贴含 Iteration 或 iter 表头与数据行的日志" /></label>
      <div className="toolkit-controls">
        <label>尾部统计窗口<select value={windowSize} onChange={event => setWindowSize(Number(event.target.value))}>
          {[10, 20, 50, 100].map(size => <option key={size} value={size}>{size} 步</option>)}
        </select></label>
        {residuals.length > 0 && <label>残差纵轴<select value={residualScale ? 'log' : 'linear'}
          onChange={event => setResidualScale(event.target.value === 'log')}>
          <option value="log">对数</option><option value="linear">线性</option>
        </select></label>}
      </div>
      {deferredLog.trim() && <>
        <div className="toolkit-diagnosis"><Verdict status={log.status} /><p>{log.advice}</p></div>
        {log.pointsSkipped > 0 && <p className="toolkit-hint">跳过 {log.pointsSkipped} 个缺失或无效的数据值。</p>}
        {residuals.length > 0 && <ToolkitPlot lines={residualLines} title="残差曲线" xLabel={log.axis}
          yLabel={residualScale ? '残差 · 对数轴' : '残差'} logScale={residualScale} />}
        {activeMonitor && <>
          {monitors.length > 1 && <label className="toolkit-text">图表监测量<select value={activeMonitor.name}
            onChange={event => setSelectedMonitor(event.target.value)}>
            {monitors.map(series => <option key={series.name}>{series.name}</option>)}
          </select></label>}
          <ToolkitPlot lines={monitorLines} title="监测量曲线" xLabel={log.axis} yLabel={activeMonitor.name} />
        </>}
        {log.series.length > 0 && <div className="toolkit-scroll">
          <table className="toolkit-table">
            <thead><tr>{['序列', '点数', '尾段均值', '标准差', '峰峰波动 (%)', '趋势斜率 / 步', '残差下降 (数量级)', '判定'].map(header =>
              <th scope="col" key={header}>{header}</th>)}</tr></thead>
            <tbody>{log.series.map(series => <tr key={series.kind + series.name}>
              <th scope="row">{series.name}</th><td>{series.count}</td><td>{display(series.mean)}</td>
              <td>{display(series.stdDev)}</td><td>{display(series.peakToPeakPct)}</td><td>{display(series.trendSlope)}</td>
              <td>{display(series.log10ResidualDrop)}</td><td><Verdict status={series.status} /></td>
            </tr>)}</tbody>
          </table>
        </div>}
      </>}
    </> : <>
      <div className="toolkit-actions">
        <button type="button" onClick={() => setRawMesh(SAMPLE_GOOD_MESH_REPORT)}>载入良好网格示例</button>
        <button type="button" onClick={() => setRawMesh(SAMPLE_BAD_MESH_REPORT)}>载入问题网格示例</button>
      </div>
      <label className="toolkit-text">网格检查与质量报告<textarea rows={7} value={rawMesh} onChange={event => setRawMesh(event.target.value)}
        placeholder="粘贴 Fluent Check Mesh / Report Quality 输出" /></label>
      {deferredMesh.trim() && <>
        <div className="toolkit-diagnosis"><Verdict status={mesh.status} /><p>按常用质量阈值初筛。结合边界层拉伸、单元类型和目标模型检查最差单元位置。</p></div>
        <div className="toolkit-metrics">{mesh.metrics.map(metric => <article key={metric.id} className={'toolkit-metric toolkit-' + metric.status}>
          <h3>{metric.label}</h3><strong>{display(metric.value)}</strong><Verdict status={metric.status} />
          <p>{metric.advice}</p><Link to={metric.link.href}>{metric.link.label} ↗</Link>
        </article>)}</div>
      </>}
    </>}
  </section>
}

const diagnosticDocs = {
  expressions: 'https://ansyshelp.ansys.com/public/Views/Secured/corp/v242/en/flu_ug/flu_ug_expressions_examples.html',
  udf: 'https://ansyshelp.ansys.com/public/Views/Secured/corp/v242/en/flu_udf/flu_udf_ModelSpecificDEFINE.html',
  file: 'https://ansyshelp.ansys.com/public/Views/Secured/corp/v242/en/flu_tcl/x1-50005.html',
}

function CodePreview({ title, code, filename, notes, source }: {
  title: string; code: string; filename?: string; notes: string[]; source: string
}) {
  return <section className="toolkit-card toolkit-code-preview">
    <h2>{title}</h2>
    <div className="toolkit-actions">
      <CopyButton text={code} label="复制代码" />
      {filename && <button type="button" className="toolkit-primary" onClick={() => downloadText(filename, code)}>下载 {filename}</button>}
    </div>
    <pre tabIndex={0}><code>{code}</code></pre>
    <ul className="toolkit-notes">{notes.map(note => <li key={note}>{note}</li>)}</ul>
    <a href={source} target="_blank" rel="noreferrer">Fluent 2024 R2 参考 ↗</a>
  </section>
}

const journalDefaults: FluentJournalConfig = {
  inputType: 'case', inputPath: 'input.cas.h5', outputStem: 'result', cores: 4,
  iterations: 200, autosaveEvery: 50, meshScale: 1, energy: 'keep', turbulence: 'keep', setupJournal: '',
}
const journalNumericFields = [
  ['cores', 'MPI 核数'], ['iterations', '稳态迭代步数'], ['autosaveEvery', '自动保存间隔（0 为关闭）'],
  ['meshScale', '网格比例（各方向）'],
] as const
type JournalField = typeof journalNumericFields[number][0]

function JournalPanel() {
  const [config, setConfig] = useState(journalDefaults)
  const [numberFields, setNumberFields] = useState<Partial<Record<JournalField, string>>>({})
  const output = attempt(() => generateFluentJournal({
    ...config, cores: readNumber(numberFields.cores ?? config.cores),
    iterations: readNumber(numberFields.iterations ?? config.iterations),
    autosaveEvery: readNumber(numberFields.autosaveEvery ?? config.autosaveEvery),
    meshScale: readNumber(numberFields.meshScale ?? config.meshScale),
  }))
  return <div className="toolkit-columns">
    <section className="toolkit-card">
      <h2>稳态批处理设置</h2>
      <div className="toolkit-fields">
        <label>输入类型<select value={config.inputType} onChange={event => {
          const inputType = event.target.value as FluentJournalConfig['inputType']
          setConfig({ ...config, inputType, inputPath: inputType === 'case' ? 'input.cas.h5' : 'input.msh.h5' })
        }}><option value="case">已配置 case</option><option value="mesh">原始体网格 mesh</option></select></label>
        <label>输入文件路径<input value={config.inputPath}
          onChange={event => setConfig({ ...config, inputPath: event.target.value })} /></label>
        <label>结果文件名（不带扩展名）<input value={config.outputStem}
          onChange={event => setConfig({ ...config, outputStem: event.target.value })} /></label>
        <label>附加工况设置 (.jou，可选)<input value={config.setupJournal}
          onChange={event => setConfig({ ...config, setupJournal: event.target.value })} /></label>
        {journalNumericFields.map(([key, label]) => <NumericField key={key} label={label}
          value={numberFields[key] ?? config[key] ?? 1} onChange={value => setNumberFields({ ...numberFields, [key]: value })} />)}
        <label>能量方程<select value={config.energy} onChange={event => setConfig({ ...config, energy: event.target.value as FluentJournalConfig['energy'] })}>
          <option value="keep">保留原设置</option><option value="on">开启</option><option value="off">关闭</option>
        </select></label>
        <label>黏性模型<select value={config.turbulence} onChange={event => setConfig({ ...config, turbulence: event.target.value as FluentJournalConfig['turbulence'] })}>
          <option value="keep">保留原设置</option><option value="laminar">层流</option>
          <option value="ke-standard">标准 k–ε</option><option value="kw-sst">SST k–ω</option>
        </select></label>
      </div>
      {output.error && <p role="alert" className="toolkit-notice">{output.error}</p>}
      {output.value && <div className="toolkit-command">
        <h3>启动命令</h3><code>{output.value.launchCommand}</code>
        <CopyButton text={output.value.launchCommand} label="复制启动命令" />
      </div>}
    </section>
    {output.value && <CodePreview title="Journal 预览" code={output.value.journal} filename="run.jou"
      notes={output.value.notes} source={diagnosticDocs.file} />}
  </div>
}

type CodeNumberField = readonly [key: string, label: string, defaultValue: number]
const pipeFields: CodeNumberField[] = [['radius', '圆管半径 (m)', 0.025], ['centerY', '圆心 Y (m)', 0], ['centerZ', '圆心 Z (m)', 0]]
const rampFields: CodeNumberField[] = [['startTime', '启动时间 (s)', 0], ['duration', '爬坡时长 (s)', 5]]
const temperatureFields: CodeNumberField[] = [['minTemperature', '温区下限 (K)', 280], ['maxTemperature', '温区上限 (K)', 330]]
const expressionPresets: Record<NamedExpressionPreset, { label: string; fields: CodeNumberField[] }> = {
  'pipe-velocity': { label: '充分发展圆管层流剖面', fields: [['averageVelocity', '截面平均速度 (m/s)', 1], ...pipeFields] },
  'sinusoidal-inlet': { label: '正弦瞬态入口', fields: [['baseVelocity', '平均速度 (m/s)', 1], ['amplitude', '速度振幅 (m/s)', 0.2], ['period', '周期 (s)', 2]] },
  'ramped-heat-flux': { label: '爬坡热通量', fields: [['heatFlux', '目标热通量 (W/m²)', 1000], ...rampFields] },
  'linear-viscosity': { label: '温度线性黏度', fields: [
    ['refTemperature', '参考温度 (K)', 300], ['refValue', '参考黏度 (Pa·s)', 1.85e-5],
    ['slope', '黏度温度斜率 (Pa·s/K)', 4.7e-8], ...temperatureFields,
  ] },
  'linear-density': { label: '温度线性密度', fields: [
    ['refTemperature', '参考温度 (K)', 300], ['refValue', '参考密度 (kg/m³)', 1.177],
    ['slope', '密度温度斜率 (kg/(m³·K))', -0.0039], ...temperatureFields,
  ] },
}
const udfPresets: Record<FluentUdfTemplate, { label: string; fields: CodeNumberField[] }> = {
  'parabolic-profile': { label: 'DEFINE_PROFILE · 抛物线速度', fields: [['averageVelocity', '截面平均速度 (m/s)', 1], ...pipeFields] },
  'power-law-profile': { label: 'DEFINE_PROFILE · 幂律速度', fields: [['peakVelocity', '中心线速度 (m/s)', 1.2], ['exponentN', '幂律指数 n', 7], ...pipeFields] },
  'time-ramp-profile': { label: 'DEFINE_PROFILE · 时间爬坡', fields: [['startValue', '起始值 (SI)', 0], ['endValue', '目标值 (SI)', 1], ...rampFields] },
  'polynomial-property': { label: 'DEFINE_PROPERTY · 温度多项式', fields: temperatureFields },
  'piecewise-property': { label: 'DEFINE_PROPERTY · 温度分段线性', fields: [] },
  'volumetric-heat-source': { label: 'DEFINE_SOURCE · 体积热源', fields: [['heatSource', '体积热源 (W/m³)', 100000]] },
  'porous-momentum-sink': { label: 'DEFINE_SOURCE · 多孔区动量阻力', fields: [
    ['viscousResistance', '黏性阻力 1/α (1/m²)', 1e7], ['inertialResistance', '惯性阻力 C₂ (1/m)', 100],
  ] },
}

function CodeNumbers({ fields, entries, onChange }: {
  fields: CodeNumberField[]; entries: Record<string, string>; onChange: (key: string, value: string) => void
}) {
  return fields.map(([key, label, initial]) => <NumericField key={key} label={label} value={entries[key] ?? initial}
    onChange={value => onChange(key, value)} />)
}

function codeParams(fields: CodeNumberField[], entries: Record<string, string>) {
  return Object.fromEntries(fields.map(([key, , initial]) => [key, readNumber(entries[key] ?? initial)]))
}

function ExpressionsPanel() {
  const [preset, setPreset] = useState<NamedExpressionPreset>('pipe-velocity')
  const [entries, setEntries] = useState<Record<string, string>>({})
  const { fields } = expressionPresets[preset]
  const output = attempt(() => generateNamedExpression(preset, codeParams(fields, entries)))
  return <div className="toolkit-columns">
    <section className="toolkit-card">
      <h2>表达式参数</h2>
      <div className="toolkit-fields">
        <label>表达式预设<select value={preset} onChange={event => {
          setPreset(event.target.value as NamedExpressionPreset); setEntries({})
        }}>{Object.entries(expressionPresets).map(([id, { label }]) => <option value={id} key={id}>{label}</option>)}</select></label>
        <CodeNumbers fields={fields} entries={entries} onChange={(key, value) => setEntries({ ...entries, [key]: value })} />
      </div>
      {output.error && <p role="alert" className="toolkit-notice">{output.error}</p>}
    </section>
    {output.value && <CodePreview title={output.value.name} code={output.value.expression}
      notes={output.value.notes} source={diagnosticDocs.expressions} />}
  </div>
}

function UdfPanel() {
  const [template, setTemplate] = useState<FluentUdfTemplate>('parabolic-profile')
  const [entries, setEntries] = useState<Record<string, string>>({})
  const [name, setName] = useState('')
  const [coeffs, setCoeffs] = useState('8e-7, 5.7e-8')
  const [pointText, setPointText] = useState('280 1.75e-5\n300 1.85e-5\n330 2e-5')
  const [momentumComponent, setMomentumComponent] = useState<'x' | 'y' | 'z'>('x')
  const { fields } = udfPresets[template]
  const output = attempt(() => generateFluentUdf(template, {
    ...codeParams(fields, entries), name: name.trim() || undefined, momentumComponent,
    coefficients: template === 'polynomial-property' ? coeffs.trim().split(/[,\s]+/).map(readNumber) : undefined,
    points: template === 'piecewise-property' ? pointText.trim().split(/\r?\n/).filter(line => line.trim()).map(line => {
      const values = line.trim().split(/[,\s]+/)
      if (values.length !== 2) throw new Error('每行填写一个温度和一个对应物性值。')
      return [readNumber(values[0]), readNumber(values[1])]
    }) : undefined,
  }))
  return <div className="toolkit-columns">
    <section className="toolkit-card">
      <h2>UDF 参数</h2>
      <div className="toolkit-fields">
        <label>UDF 模板<select value={template} onChange={event => {
          setTemplate(event.target.value as FluentUdfTemplate); setEntries({})
        }}>{Object.entries(udfPresets).map(([id, { label }]) => <option value={id} key={id}>{label}</option>)}</select></label>
        <label>函数名（可选）<input value={name} placeholder={template.replaceAll('-', '_')}
          onChange={event => setName(event.target.value)} /></label>
        <CodeNumbers fields={fields} entries={entries} onChange={(key, value) => setEntries({ ...entries, [key]: value })} />
        {template === 'porous-momentum-sink' && <label>动量分量<select value={momentumComponent}
          onChange={event => setMomentumComponent(event.target.value as typeof momentumComponent)}>
          <option value="x">X 动量</option><option value="y">Y 动量</option><option value="z">Z 动量（3D）</option>
        </select></label>}
      </div>
      {template === 'polynomial-property' && <label className="toolkit-text">系数 c₀、c₁…（升幂）
        <input value={coeffs} onChange={event => setCoeffs(event.target.value)} />
      </label>}
      {template === 'piecewise-property' && <label className="toolkit-text">点对（每行 T [K] 与 SI 物性值）
        <textarea rows={5} value={pointText} onChange={event => setPointText(event.target.value)} />
      </label>}
      {output.error && <p role="alert" className="toolkit-notice">{output.error}</p>}
    </section>
    {output.value && <CodePreview title="C 源码与编译核查" code={output.value.code} filename="fluent_udf.c"
      notes={output.value.checklist} source={diagnosticDocs.udf} />}
  </div>
}

function CodegenPanel() {
  const [mode, setMode] = useState<'journal' | 'expressions' | 'udf'>('journal')
  return <>
    <div className="toolkit-mode toolkit-mode-top" role="group" aria-label="生成类型">
      <button type="button" aria-pressed={mode === 'journal'} onClick={() => setMode('journal')}>TUI Journal .jou</button>
      <button type="button" aria-pressed={mode === 'expressions'} onClick={() => setMode('expressions')}>Named Expressions</button>
      <button type="button" aria-pressed={mode === 'udf'} onClick={() => setMode('udf')}>UDF .c 模板</button>
    </div>
    <div hidden={mode !== 'journal'}><JournalPanel /></div>
    <div hidden={mode !== 'expressions'}><ExpressionsPanel /></div>
    <div hidden={mode !== 'udf'}><UdfPanel /></div>
  </>
}

const linkedPreset: CfdWorkbenchSync = {
  boundaryLayer: { targetYPlus: 1, firstLayerMm: 0.08, layers: 10, growthRate: 1.2, totalThicknessMm: 2.0766946 },
  inletTurbulence: { velocity: 10, intensityPct: 5, hydraulicDiameterM: 0.1, k: 0.375, omega: 159.719, viscosityRatio: 160.732 },
}

function ChecklistPanel() {
  const [sync, setSync] = useState(readCfdWorkbenchSync)
  const [example, setExample] = useState(false)
  const [project, setProject] = useState('')
  const [caseName, setCaseName] = useState('')
  const [notes, setNotes] = useState('')
  const [checked, setChecked] = useState<Record<string, boolean>>({})
  useEffect(() => {
    const refresh = () => setSync(readCfdWorkbenchSync())
    const onStorage = (event: StorageEvent) => {
      if (event.key === CFD_WORKBENCH_SYNC_KEY || event.key === null) refresh()
    }
    window.addEventListener(CFD_WORKBENCH_SYNC_EVENT, refresh)
    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener(CFD_WORKBENCH_SYNC_EVENT, refresh)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  const synced = example ? linkedPreset : sync
  const rows = workbenchParameterRows(synced)
  const input = { project, caseName, notes, checked, synced, parameterSource: example ? 'example' as const : rows.length ? 'workbench' as const : undefined }
  return <div className="toolkit-columns">
    <section className="toolkit-card">
      <h2>联动参数</h2>
      <div className="toolkit-actions">
        <button type="button" onClick={() => { setExample(false); setSync(readCfdWorkbenchSync()) }}>读取已联动参数</button>
        <button type="button" onClick={() => setExample(true)}>载入参数示例</button>
      </div>
      {example && <p className="toolkit-notice">正在查看示例参数。导出时会标记为示例。</p>}
      {rows.length ? <dl className="toolkit-parameter-list">{rows.map(row => <div key={row.label}>
        <dt>{row.label}</dt><dd>{display(row.value)} {row.unit}</dd>
      </div>)}</dl> : <p className="toolkit-hint">当前会话还没有网格或入口湍流联动参数。</p>}
      <div className="toolkit-actions">
        <Link to="/calculators/near-wall-mesh/y-plus-first-layer-height">y⁺ 与首层厚度 ↗</Link>
        <Link to="/calculators/flow-piping/inlet-turbulence">入口湍流 ↗</Link>
      </div>
    </section>
    <section className="toolkit-card">
      <h2>项目核查与导出</h2>
      <div className="toolkit-fields">
        <label>项目<input value={project} onChange={event => setProject(event.target.value)} /></label>
        <label>算例<input value={caseName} onChange={event => setCaseName(event.target.value)} /></label>
      </div>
      <label className="toolkit-text">工况与验收备注<textarea rows={3} value={notes} onChange={event => setNotes(event.target.value)} /></label>
      {(Object.keys(simulationChecklist) as (keyof typeof simulationChecklist)[]).map(phase => <fieldset key={phase} className="toolkit-checks">
        <legend>{phase === 'preRun' ? '求解前' : '求解后'}</legend>
        {simulationChecklist[phase].map(item => <label key={item.id}>
          <input type="checkbox" checked={checked[item.id] ?? false} onChange={event => setChecked({ ...checked, [item.id]: event.target.checked })} />
          {item.label}
        </label>)}
      </fieldset>)}
      <div className="toolkit-actions">
        <button type="button" className="toolkit-primary" onClick={() => downloadText('cfd-checklist.md', buildSimulationChecklistMarkdown(input), 'text/markdown')}>下载 Markdown</button>
        <button type="button" onClick={() => downloadText('cfd-checklist.json', buildSimulationChecklistJson(input), 'application/json')}>下载 JSON</button>
      </div>
    </section>
  </div>
}

const panels = { properties: PropertiesPanel, diagnostics: DiagnosticsPanel, codegen: CodegenPanel, checklist: ChecklistPanel }

export default function CfdToolkitPage() {
  const [params, setParams] = useSearchParams()
  const tab = tabs.find(item => item.id === params.get('tab'))?.id ?? 'properties'
  function selectTab(id: Tab) {
    const next = new URLSearchParams(params)
    next.set('tab', id)
    setParams(next, { preventScrollReset: true })
  }
  function handleTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = { ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length,
      Home: 0, End: tabs.length - 1 }[event.key]
    if (next === undefined) return
    event.preventDefault()
    selectTab(tabs[next].id)
    event.currentTarget.parentElement?.querySelectorAll('button')[next]?.focus()
  }
  return <div className="page cfd-toolkit">
    <PageHeader title="CFD 工程工具箱" description="查物性、诊断 Fluent 输出、生成脚本与整理核查单。计算和文件处理均在当前浏览器完成。" />
    <div className="toolkit-tabs" role="tablist" aria-label="CFD 工程工具箱功能">
      {tabs.map(({ id, title }, index) => <button type="button" role="tab" key={id}
        id={'toolkit-tab-' + id} aria-controls={'toolkit-panel-' + id} aria-selected={tab === id} tabIndex={tab === id ? 0 : -1}
        onClick={() => selectTab(id)} onKeyDown={event => handleTabKey(event, index)}>{title}</button>)}
    </div>
    {tabs.map(({ id }) => {
      const Panel = panels[id]
      return <div key={id} role="tabpanel" id={'toolkit-panel-' + id} aria-labelledby={'toolkit-tab-' + id} hidden={tab !== id}><Panel /></div>
    })}
  </div>
}
