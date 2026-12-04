export type ConvergenceStatus = 'converged' | 'oscillating' | 'diverging' | 'insufficient'

export interface MonitorPoint {
  step: number
  value: number
}

interface Column {
  name: string
  kind: 'residual' | 'monitor'
  points: MonitorPoint[]
}

const numberPattern = '[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:[eEdD][+-]?\\d+)?'
const numericToken = new RegExp('^' + numberPattern + '$')
const numericValue = (value: string) => Number(value.replace(/[dD]/, 'e'))
const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length
const residualName = /^(?:continuity|[xyz]-velocity|energy|k|epsilon|omega|nut|sa|tke|uds-\d+|species-.+)$/i
const ignoredColumn = /^(?:time\/iter|flow[- ]time|delta[-_ ]?time|time[- ]step|courant)$/i
const axisName = /^(?:iter(?:ation)?s?|time(?:[- ]step)?|flow[- ]time|step)$/i

function cleanText(rawText: string) {
  const ansiEscape = new RegExp(String.fromCharCode(27) + '\\[[0-?]*[ -/]*[@-~]', 'g')
  return rawText.replace(/^\uFEFF/, '').replace(ansiEscape, '')
}

function summarize(column: Column, windowSize: number) {
  const { points, kind, name } = column
  const window = points.slice(-windowSize)
  const values = window.map(({ value }) => value)
  const average = mean(values)
  const stdDev = Math.sqrt(mean(values.map(value => (value - average) ** 2)))
  const min = values.reduce((a, b) => Math.min(a, b))
  const max = values.reduce((a, b) => Math.max(a, b))
  const peakToPeakPct = max === min ? 0 : average === 0 ? null : 100 * (max - min) / Math.abs(average)
  const center = mean(window.map(({ step }) => step))
  const stepVariance = window.reduce((sum, { step }) => sum + (step - center) ** 2, 0)
  const trendSlope = stepVariance === 0 ? 0 : window.reduce(
    (sum, { step, value }) => sum + (step - center) * (value - average), 0,
  ) / stepVariance
  const initial = points[0].value
  const final = points[points.length - 1].value
  const log10ResidualDrop = kind === 'residual' && initial > 0 && final > 0
    ? Math.log10(initial) - Math.log10(final) : null

  const span = window[window.length - 1].step - window[0].step
  const reference = Math.max(Math.abs(average), min === 0 && max === 0 ? 1 : (max - min) / 2)
  const trendFraction = trendSlope * span / reference
  const residualTarget = /^energy$/i.test(name) ? 1e-6 : 1e-3
  const changes = values.slice(1).map((value, i) => Math.sign(value - values[i])).filter(value => value !== 0)
  const reversals = changes.slice(1).filter((sign, i) => sign !== changes[i]).length
  const unstable = peakToPeakPct === null || peakToPeakPct > (kind === 'residual' ? 30 : 2)
  const smallTrend = Math.abs(trendFraction) <= 0.02
  let status: ConvergenceStatus = 'insufficient'
  if (window.length >= 6) {
    if (kind === 'residual' && (final >= residualTarget || min < 0) && trendFraction > 0.5 && final > 2 * window[0].value) {
      status = 'diverging'
    } else if (kind === 'residual' && min >= 0 && max <= residualTarget) {
      status = 'converged'
    } else if (unstable && reversals >= 2) {
      status = 'oscillating'
    } else if (kind === 'monitor' && !unstable && smallTrend) {
      status = 'converged'
    }
  }

  return { ...column, count: window.length, mean: average, stdDev, peakToPeakPct, trendSlope, log10ResidualDrop, status }
}

const convergenceAdvice: Record<ConvergenceStatus, string> = {
  converged: '当前窗口满足内置残差或监测量稳定参考。再检查质量/能量守恒、工程监测量及目标容差。',
  oscillating: '观察压力、流量或热通量是否同步振荡。检查时间步、边界回流和网格，判断振荡是否具有物理来源。',
  diverging: '先定位最早增长的残差方程，并核查网格、初始化、边界及时间步或松弛因子。',
  insufficient: '需要更多数据或尚未达到参考稳定条件。若残差仍在下降，继续查看趋势与工程监测量。',
}

export function parseResidualOrMonitorLog(rawText: string, windowSize = 20) {
  if (!Number.isSafeInteger(windowSize) || windowSize < 6) throw new Error('统计窗口至少需要 6 个点。')
  const columns = new Map<string, Column>()
  let header: { names: string[]; kind: Column['kind'] } | undefined
  let axis = '迭代 / 步'
  let pointsSkipped = 0
  let hybridInitializing = false
  for (const rawLine of cleanText(rawText).split(/\r?\n/)) {
    const line = rawLine.trim()
    if (line === '' || /^(?:;|#)/.test(line)) continue
    if (/^Initialize using the hybrid initialization method\b/i.test(line)) hybridInitializing = true
    if (/^Hybrid initialization is done\b/i.test(line)) {
      hybridInitializing = false
      header = undefined
      continue
    }
    if (hybridInitializing) continue

    const quotedNames = Array.from(line.matchAll(/"([^"]+)"/g), match => match[1])
    const names = quotedNames.length > 1 ? quotedNames : line.split(/[\s,\t]+/)
    if (names.length > 1 && axisName.test(names[0]) && names.slice(1).some(value => !numericToken.test(value))) {
      const consoleTable = /^iter$/i.test(names[0]) && names.slice(1).some(name => residualName.test(name))
      const reportResidual = quotedNames.length > 1 && names.slice(1).some(name => /residual/i.test(name))
      header = { names: names.slice(1), kind: consoleTable || reportResidual ? 'residual' : 'monitor' }
      axis = /^(?:time|flow[- ]time)$/i.test(names[0]) ? '流动时间 (s)' : '迭代 / 步'
      continue
    }

    const tokens = line.replace(/^\(|\)$/g, '').split(/[\s,]+/)
    if (tokens.length < 2 || !numericToken.test(tokens[0])) continue
    const step = numericValue(tokens[0])
    if (!Number.isFinite(step) || step < 0) continue
    const activeHeader = header ?? {
      names: tokens.slice(1).map((_, i) => '监测量 ' + (i + 1)),
      kind: 'monitor' as const,
    }
    const columnCount = activeHeader.names.findLastIndex(name => !ignoredColumn.test(name)) + 1
    // Fluent interleaves autosave chatter such as "17822 cells, 1 zone" with real rows.
    if (!columnCount || tokens.length <= columnCount || !tokens.slice(1, columnCount + 1).every(
      (token, i) => ignoredColumn.test(activeHeader.names[i]) || numericToken.test(token) || /^[+-]?(?:nan|inf(?:inity)?)$/i.test(token),
    )) continue
    for (const [i, name] of activeHeader.names.entries()) {
      if (ignoredColumn.test(name)) continue
      const token = tokens[i + 1] ?? ''
      const value = numericValue(token)
      if (!numericToken.test(token) || !Number.isFinite(value) || (activeHeader.kind === 'residual' && value < 0)) {
        pointsSkipped++
        continue
      }
      const key = activeHeader.kind + ':' + name
      let column = columns.get(key)
      if (!column) {
        column = { name, kind: activeHeader.kind, points: [] }
        columns.set(key, column)
      }
      const previous = column.points.at(-1)
      if (previous && previous.step > step) column.points = []
      else if (previous?.step === step) column.points.pop()
      column.points.push({ step, value })
    }
  }

  const series = [...columns.values()].map(column => summarize(column, windowSize))
  const diverging = series.some(column => column.status === 'diverging')
  const oscillating = series.some(column => column.status === 'oscillating')
  const status: ConvergenceStatus = diverging ? 'diverging' : oscillating ? 'oscillating'
    : series.length && series.every(column => column.status === 'converged') ? 'converged' : 'insufficient'
  return { axis, series, status, pointsSkipped, advice: convergenceAdvice[status] }
}

export type MeshStatus = 'pass' | 'warn' | 'fail'

const fluentMeshingLink = { href: '/fluent-meshing', label: 'Fluent Meshing 工作台' } as const
const ansysMeshingLink = { href: '/ansys-meshing', label: 'Ansys Meshing 工作台' } as const

interface MeshMetric {
  id: string
  label: string
  value: number | null
  status: MeshStatus
  advice: string
  link: typeof fluentMeshingLink | typeof ansysMeshingLink
}

function meshValue(text: string, label: string, pattern = numberPattern) {
  const match = text.match(new RegExp('(?:' + label + ')\\s*(?:=|:)?\\s*(' + pattern + ')', 'i'))
  if (!match) return null
  const value = numericValue(match[1].replaceAll(',', ''))
  return Number.isFinite(value) ? value : null
}

export function parseCheckMeshReport(rawText: string) {
  const text = cleanText(rawText)
  const orthogonalQuality = meshValue(text, '(?:min(?:imum)?\\.?\\s+orthogonal\\s+quality)')
  const aspectRatio = meshValue(text, '(?:max(?:imum)?\\.?\\s+aspect\\s+ratio)')
  const skewness = meshValue(text, '(?:max(?:imum)?\\.?\\s+skewness)')
  const zoneCounts = new Map(Array.from(text.matchAll(/^\s*([\d,]+)\s+(?:[a-z-]+\s+)?cells?,\s*zone\s+(\d+)\b/gim),
    ([, count, zone]) => [zone, Number(count.replaceAll(',', ''))] as const))
  const zoneTotal = [...zoneCounts.values()].reduce((sum, count) => sum + count, 0)
  const cells = meshValue(text, '(?:total\\s+cells(?:\\s+count)?|^cells)\\b', '[\\d,]+')
    ?? meshValue(text, '(?:^|\\n)\\s*cells\\b', '[\\d,]+')
    ?? meshValue(text, '(?:^|\\n)\\s*(?=[\\d,]+\\s+(?:cells|cell volumes)\\b)', '[\\d,]+')
    ?? (zoneTotal > 0 ? zoneTotal : null)
  const minVolume = meshValue(text, 'min(?:imum)?\\.?\\s+(?:cell\\s+)?volume(?:\\s*\\(m(?:\\^?3|³)\\))?')
  const negativeCount = /(?:negative[\s-]+(?:cell[\s-]+)?volumes?)\s*[:=]\s*([0-9,]+)/i.exec(text)
  const negativeVolumes = Boolean(negativeCount && Number(negativeCount[1].replaceAll(',', '')) > 0) ||
    text.split(/\r?\n/).some(line =>
      /(?:negative[\s-]+(?:cell[\s-]+)?volumes?|non[\s-]*positive[\s-]+(?:cell[\s-]+)?volumes?)/i.test(line) &&
      !/(?:\bno\b|\bnone\b|\b0\s+(?:cells?\s+with\s+)?(?:negative|non[\s-]*positive)|volumes?\s*[:=]\s*0\b)/i.test(line),
    )
  const metric = (id: string, label: string, value: number | null, status: MeshStatus,
    advice: string, link: MeshMetric['link']): MeshMetric => ({
    id, label, value, status: value === null && status !== 'fail' ? 'warn' : status,
    advice: value === null && status !== 'fail' ? '报告缺少此项，请补充完整的网格检查或质量报告。' : advice,
    link,
  })
  const metrics = [
    metric('volume', '最小单元体积 (m³)', minVolume, negativeVolumes || (minVolume !== null && minVolume <= 0) ? 'fail' : 'pass',
      negativeVolumes || (minVolume !== null && minVolume <= 0) ? '存在非正体积警告。定位异常单元，修复几何、重叠与局部拓扑并重新检查。' : '报告未显示非正体积。', fluentMeshingLink),
    metric('orthogonal', '最小正交质量', orthogonalQuality, orthogonalQuality !== null && (orthogonalQuality < 0.01 || orthogonalQuality > 1) ? 'fail' : orthogonalQuality !== null && orthogonalQuality < 0.15 ? 'warn' : 'pass',
      '检查最差单元位置。必要时修复窄隙、调整局部尺寸和过渡，重新生成网格。', fluentMeshingLink),
    metric('skewness', '最大偏斜度', skewness, skewness !== null && (skewness >= 0.98 || skewness < 0) ? 'fail' : skewness !== null && skewness > 0.9 ? 'warn' : 'pass',
      '在曲率、尖角和层网格过渡处检查最差单元，优化局部尺寸与增长率。', ansysMeshingLink),
    metric('aspect', '最大长宽比', aspectRatio, aspectRatio !== null && aspectRatio < 1 ? 'fail' : aspectRatio !== null && aspectRatio > 100 ? 'warn' : 'pass',
      '核对高长宽比单元位置和流向。边界层有意拉伸时同时检查正交质量。', ansysMeshingLink),
    metric('cells', '总单元数', cells, cells !== null && cells > 0 ? 'pass' : 'warn',
      '用总单元数核对版本、资源预算和网格无关性方案。', fluentMeshingLink),
    ...(/\bmesh check failed\b/i.test(text) ? [metric('check', '网格检查', null, 'fail',
      'Fluent 网格检查失败。提高检查详细程度，定位拓扑、面连接或区域问题后重新检查。', fluentMeshingLink)] : []),
  ]
  const status: MeshStatus = metrics.some(item => item.status === 'fail') ? 'fail'
    : metrics.some(item => item.status === 'warn') ? 'warn' : 'pass'
  return { status, metrics, negativeVolumes, orthogonalQuality, aspectRatio, skewness, cells, minVolume }
}

export const SAMPLE_CONVERGED_OUT = [
  '"outlet-temperature-rfile"',
  '"Iteration" "outlet-temperature" "flow-time"',
  '171 302.416 0', '172 302.419 0', '173 302.421 0', '174 302.424 0',
  '175 302.427 0', '176 302.426 0', '177 302.427 0', '178 302.428 0',
  '179 302.428 0', '180 302.429 0',
].join('\n')

export const SAMPLE_OSCILLATING_LOG = [
  '  iter  continuity  x-velocity  y-velocity  energy  time/iter',
  '   211  1.20e-02    3.55e-04    2.18e-04    1.34e-06  0:00:02  10',
  '   212  2.90e-02    6.11e-04    5.31e-04    2.65e-06  0:00:02   9',
  '   213  1.02e-02    3.44e-04    2.36e-04    1.19e-06  0:00:02   8',
  '   214  2.71e-02    6.06e-04    5.44e-04    2.56e-06  0:00:02   7',
  '   215  1.11e-02    3.34e-04    2.25e-04    1.22e-06  0:00:02   6',
  '   216  2.86e-02    6.21e-04    5.40e-04    2.61e-06  0:00:02   5',
  '   217  1.05e-02    3.45e-04    2.45e-04    1.26e-06  0:00:02   4',
  '   218  2.63e-02    6.31e-04    5.30e-04    2.57e-06  0:00:02   3',
  '   219  1.08e-02    3.50e-04    2.12e-04    1.20e-06  0:00:01   2',
  '   220  2.81e-02    6.09e-04    5.34e-04    2.51e-06  0:00:00   1',
].join('\n')

export const SAMPLE_GOOD_MESH_REPORT = [
  'Checking mesh...',
  '  minimum volume (m3): 3.261e-12',
  '  Total Cells: 185,320',
  'Mesh Quality:',
  'Minimum Orthogonal Quality = 2.57400e-01 cell 1832',
  'Maximum Aspect Ratio = 3.32400e+01 cell 2081',
  'Maximum Skewness = 8.52100e-01 cell 1457',
  'Done.',
].join('\n')

export const SAMPLE_BAD_MESH_REPORT = [
  'Checking mesh...',
  '  minimum volume (m3): -2.761e-11',
  'Warning: 4 cells with negative volume.',
  '  Total Cells: 52,480',
  'Mesh Quality:',
  'Minimum Orthogonal Quality = 4.48000e-03 cell 521',
  'Maximum Aspect Ratio = 2.45000e+02 cell 325',
  'Maximum Skewness = 9.98200e-01 cell 988',
  'Done.',
].join('\n')
