import { useId, useState } from 'react'
import { estimateStarCcm, firstPrismLayer, reportUnits } from '../calculators/starccmEstimate'
import { coldPlate, fieldNames, reportNames } from '../knowledge/starccmLesson'
import { reportIds, residualIds } from '../models/starccmLesson'
import type { ConvergencePoint, Language, MeshSettings, StarCcmCase, TextPair, ViewportId } from '../models/starccmLesson'
import { label } from './starccmLanguage'

type Point = readonly [x: number, y: number]
interface Segment { from: Point; to: Point; position: number }

function channelPoints(): Point[] {
  const points: Point[] = [[0, 40]]
  for (let row = 0; row < 5; row++) {
    const even = row % 2 === 0
    const y = 40 + row * 40
    const inlet = row === 0 ? 0 : even ? 61 : 404
    const outlet = row === 4 ? 470 : even ? 404 : 61
    for (let index = 1; index <= 30; index++) points.push([inlet + (outlet - inlet) * index / 30, y])
    if (row === 4) break
    for (let index = 1; index <= 12; index++) {
      const angle = index * Math.PI / 12
      points.push([outlet + (even ? 1 : -1) * 20 * Math.sin(angle), y + 20 * (1 - Math.cos(angle))])
    }
  }
  return points
}
const points = channelPoints()
const path = points.map(([x, y], index) => (index ? 'L' : 'M') + x.toFixed(2) + ',' + y.toFixed(2)).join(' ')
const length = (from: Point, to: Point) => Math.hypot(to[0] - from[0], to[1] - from[1])
const channelLength = points.reduce((sum, point, index) => index ? sum + length(points[index - 1], point) : sum, 0)
const segments: Segment[] = []
let distance = 0
for (let index = 1; index < points.length; index++) {
  const from = points[index - 1]
  const to = points[index]
  const size = length(from, to)
  segments.push({ from, to, position: (distance + size / 2) / channelLength })
  distance += size
}

const palette = ['#143b82', '#185aa5', '#1386ba', '#24a9b4', '#47b999', '#88c779', '#d1d769', '#f2c850', '#f28d42', '#da5847', '#a52d48']
const chartColors = ['#126f99', '#a64824', '#11845e', '#a02d77', '#b13440', '#5e49b4', '#69702a']
const ramp = (ratio: number) => palette[Math.round(Math.max(0, Math.min(1, ratio)) * (palette.length - 1))]
const ticks = (count: number) => Array.from({ length: count }, (_, index) => index)
const fmt = (value: number, digits = 2) => Number(value.toFixed(digits)).toLocaleString()

export function PrismSection({ mesh, compact = false }: { mesh: MeshSettings; compact?: boolean }) {
  const id = useId()
  const first = firstPrismLayer(mesh)
  let offset = 0
  const layers = mesh.prismEnabled ? ticks(mesh.prismLayers).map((index) => {
    const size = first * mesh.prismStretching ** index
    const from = offset
    offset += size
    return { from: 18 + from * 17, height: size * 17 }
  }) : []
  return <svg className={compact ? 'scc-prism-compact' : 'scc-prism'} viewBox="0 0 210 104" role="img" aria-label="Prism layers cross-section">
    <defs><pattern id={id} width="15" height="16" patternUnits="userSpaceOnUse">
      <path d={mesh.mesher === 'Trimmed' ? 'M0 0H15M0 0V16' : 'M0 4L7.5 0 15 4v8L7.5 16 0 12z'} fill="none" stroke="#87aebd" strokeWidth=".55"/>
    </pattern></defs>
    <rect x="4" y="13" width="202" height="80" rx="3" fill="#fff" stroke="#9eb6c3"/>
    <rect x="12" y="18" width="186" height="68" fill={'url(#' + id + ')'}/>
    <rect x="12" y="14" width="186" height="4" fill="#5a7787"/>
    <rect x="12" y="86" width="186" height="4" fill="#5a7787"/>
    {layers.map(({ from, height }, index) => <g key={index} fill={index % 2 ? '#9edbd2' : '#ccede7'} stroke="#287c78" strokeWidth=".5">
      <rect x="12" y={from} width="186" height={Math.min(height, Math.max(0, 52 - from))}/>
      <rect x="12" y={104 - Math.min(52, from + height)} width="186" height={Math.min(height, Math.max(0, 52 - from))}/>
    </g>)}
    {mesh.prismEnabled && mesh.prismThickness * 2 >= coldPlate.channelHeight && <path d="M12 52h186" stroke="#b0443b" strokeWidth="2" strokeDasharray="5 3"/>}
  </svg>
}

function PlateScene({ model, view, language, selected, select, point }: {
  model: StarCcmCase; view: ViewportId; language: Language; selected: string; select: (id: string) => void; point?: ConvergencePoint
}) {
  const id = useId()
  const [projection, setProjection] = useState('iso')
  const [zoom, setZoom] = useState(100)
  const [showSolid, setShowSolid] = useState(true)
  const [showFluid, setShowFluid] = useState(true)
  const [highlight, setHighlight] = useState(false)
  const [showSection, setShowSection] = useState(false)
  const t = (pair: TextPair) => label(language, pair)
  const estimate = estimateStarCcm(model)
  const meshView = view === 'mesh'
  const scalar = view === 'scalar'
  const vector = view === 'vector'
  const section = showSection || selected === 'plane-section'
  const contact = highlight || selected === 'cht-interface' || selected === 'interfaces'
  const custom = model.scalarField === 'custom'
  const field = model.scalarField === 'custom' ? model.fieldFunction.source : model.scalarField
  const displayOffset = custom ? model.fieldFunction.offset : 0
  const temperature = point?.maxTemperature ?? estimate.maxTemperature
  const heatRemoved = point?.heatRemoved ?? (estimate.thermalActive ? model.boundaries.heatLoad : 0)
  const pressure = point?.pressureDrop ?? estimate.pressureDrop
  const inlet = model.boundaries.inletTemperature
  const temperatureSpan = temperature - inlet
  const fluidRise = heatRemoved / (model.boundaries.flowRate * estimate.cp)
  const fieldData = {
    temperature: [inlet, temperature, '°C'],
    velocity: [0, estimate.velocity * 1.35, 'm/s'],
    pressure: [model.boundaries.outletPressure, model.boundaries.outletPressure + pressure, 'Pa'],
  } as const
  const [lower, upper, units] = fieldData[field]
  const meshSize = Math.max(3, Math.min(25, model.mesh.baseSize * 3.3))
  const scaleBar = 470 * 25 / coldPlate.length * zoom / 100
  const isTrimmed = model.mesh.mesher === 'Trimmed'
  const transformed = projection === 'iso' ? 'matrix(0.94 0.16 -0.49 0.73 202 89)' : 'translate(125 72)'
  const sectionX = 470 * model.section / 100
  const sectionCrossings = segments.flatMap(({ from, to }) => {
    const crosses = from[0] < sectionX && to[0] >= sectionX || to[0] < sectionX && from[0] >= sectionX
    return crosses ? [from[1] + (sectionX - from[0]) / (to[0] - from[0]) * (to[1] - from[1])] : []
  })
  const fieldRatio = (position: number) => {
    if (field === 'pressure') return 1 - position
    if (field === 'temperature') return temperatureSpan > 0 ? fluidRise / temperatureSpan * position : 0
    return 0.65 + 0.27 * Math.sin(position * 9 * Math.PI) ** 2
  }

  return <div className="scc-visual">
    <div className="scc-scene-tools" aria-label="Scene controls">
      <select aria-label="Projection" value={projection} onChange={(event) => setProjection(event.target.value)}>
        <option value="iso">{t(['Isometric', '等轴测'])}</option><option value="plan">{t(['Plan', '俯视'])}</option>
      </select>
      <button type="button" aria-label="Zoom out" disabled={zoom <= 70} onClick={() => setZoom(zoom - 15)}>−</button>
      <button type="button" aria-label="Reset zoom" onClick={() => setZoom(100)}>{zoom}%</button>
      <button type="button" aria-label="Zoom in" disabled={zoom >= 160} onClick={() => setZoom(zoom + 15)}>+</button>
      <button type="button" aria-pressed={showSolid} onClick={() => setShowSolid(!showSolid)}>{t(['Solid', '铝板'])}</button>
      <button type="button" aria-pressed={showFluid} onClick={() => setShowFluid(!showFluid)}>{t(['Coolant', '流道'])}</button>
      <button type="button" aria-pressed={highlight} onClick={() => setHighlight(!highlight)}>{t(['CHT Interface', '传热面'])}</button>
      <button type="button" aria-pressed={showSection} onClick={() => setShowSection(!showSection)}>{t(['Section', '截面'])}</button>
      {section && <button type="button" onClick={() => select('plane-section')}>{t(['Edit section', '编辑截面'])}</button>}
    </div>
    <div className="scc-scene-frame">
      <svg className="scc-plate-svg" viewBox="0 0 730 405" role="img"
        aria-label={meshView ? 'Cold plate mesh visualization' : scalar ? 'Cold plate scalar contour' : vector ? 'Cold plate flow vectors' : 'Battery cold plate geometry'}>
        <defs>
          <linearGradient id={id + 'metal'} x2="0" y2="1">
            <stop stopColor="#e9f2f5"/><stop offset="1" stopColor="#a7c2cf"/>
          </linearGradient>
          <radialGradient id={id + 'thermal'} cx=".72" cy=".73" r=".85">
            <stop stopColor="#a52d48"/><stop offset=".33" stopColor="#eb8141"/><stop offset=".7" stopColor="#e1ca58"/><stop offset="1" stopColor="#72b68d"/>
          </radialGradient>
          <linearGradient id={id + 'side'} x2="0" y2="1"><stop stopColor="#92aebd"/><stop offset="1" stopColor="#628494"/></linearGradient>
          <pattern id={id + 'grid'} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M0 20V0H20" fill="none" stroke="#b5cdd8" strokeWidth=".7"/>
          </pattern>
          <pattern id={id + 'cells'} width={meshSize} height={meshSize} patternUnits="userSpaceOnUse" viewBox="0 0 20 20">
            <path d={isTrimmed ? 'M0 20V0H20' : 'M0 5 8 0 20 5v10L8 20 0 15z M8 0v-2m0 22v2'} fill="none" stroke="#2e5572" strokeWidth={isTrimmed ? 0.8 : 1.05}/>
          </pattern>
          <marker id={id + 'arrow'} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0 0L6 3 0 6z" fill="#e8ffef"/>
          </marker>
        </defs>
        <path d="M24 18h682v365H24z" fill={'url(#' + id + 'grid)'} opacity=".32"/>
        <path d="M24 30V18h12m658 0h12v12m0 341v12h-12m-658 0H24v-12" fill="none" stroke="#6c96a6" strokeWidth="1.4"/>
        {model.imported && <g transform={'translate(365 187) scale(' + zoom / 100 + ') translate(-365 -187)'}>
          <g transform={transformed}>
            {showSolid && <>
              <path d="M0 232h470v18H0z M470 0l10 9v232l-10 9z" fill={'url(#' + id + 'side)'} stroke="#456b80" strokeWidth="1.6"/>
              <rect width="470" height="232" rx="5" fill={scalar && field === 'temperature' && temperatureSpan === 0
                ? ramp(0) : 'url(#' + id + (scalar && field === 'temperature' ? 'thermal)' : 'metal)')}
                stroke={selected === 'plate-part' || selected === 'solid-region' ? '#e3a631' : '#456b80'} strokeWidth="2"/>
              {scalar && field === 'temperature' && temperatureSpan > 0 && [72, 107, 142, 175].map((radius) =>
                <ellipse key={radius} cx="330" cy="170" rx={radius * 0.75} ry={radius * 0.34} fill="none" stroke="#fff2b9" strokeOpacity=".42" strokeWidth="1.2"/>)}
              {meshView && <rect width="470" height="232" fill={'url(#' + id + 'cells)'} opacity={model.meshStage === 'none' ? 0.42 : 0.74}/>}
              <path d="M9 13h28m-14-6v12m410-6h28m-14-6v12M9 220h28m-14-6v12m410-6h28m-14-6v12" stroke="#6a8796" strokeWidth="1.2"/>
            </>}
            {(showFluid || contact) && <>
              <path d={path} fill="none" stroke={contact ? '#cb6b42' : '#426a7b'} strokeWidth={contact ? 26 : 22} strokeLinejoin="round"/>
              <path d={path} fill="none" stroke={vector ? '#146777' : '#5bafbd'} strokeWidth="17" strokeLinejoin="round"/>
              {meshView && <path d={path} stroke="#d7f8ef" strokeWidth="13" pathLength="100" strokeDasharray={meshSize / 100 + ' ' + meshSize / 20} fill="none"/>}
              {scalar && segments.map(({ from, to, position }, index) => <line key={index} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]}
                stroke={ramp(fieldRatio(position))} strokeWidth="17" strokeLinecap="round"/>)}
              {vector && segments.filter((_, index) => index % 4 === 1).map(({ from, to, position }) =>
                <line key={position} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke="#e8ffef"
                  strokeWidth={Math.min(2.5, 1 + estimate.velocity / 2)} markerEnd={'url(#' + id + 'arrow)'}/>)}
              <circle cx="0" cy="40" r="8" fill="#b5edf4" stroke="#194d74" strokeWidth="2"/>
              <circle cx="470" cy="200" r="8" fill="#ffe3af" stroke="#9e6038" strokeWidth="2"/>
            </>}
            {section && <>
              <path d={'M' + sectionX + ' -17V247'} stroke="#623b98" strokeDasharray="7 3" strokeWidth="2.4"/>
              {sectionCrossings.map((y, index) => <circle key={index} cx={sectionX} cy={y} r="5" fill="#fff" stroke="#623b98" strokeWidth="2"/>)}
            </>}
          </g>
        </g>}
        {!model.imported && model.meshStage === 'none' && <g fill="#496676" textAnchor="middle">
          <g transform={transformed} opacity=".4">
            <path d="M0 232h470v18H0z M470 0l10 9v232l-10 9z" fill="#cfdee5" stroke="#7096a7"/>
            <rect width="470" height="232" rx="5" fill="#f2f7f9" stroke="#7096a7"/>
            <path d={path} fill="none" stroke="#6daeb8" strokeWidth="14" strokeLinejoin="round" strokeDasharray="7 4"/>
          </g>
          <rect x="186" y="113" width="358" height="139" rx="9" fill="#f8fbfc" stroke="#a5c0ca" strokeDasharray="5 4"/>
          <path d="M346 146h15l7 7h17v27h-39z" fill="#c9e3e7" stroke="#508392" strokeWidth="1.5"/>
          <text x="365" y="209" fontSize="15" fontWeight="600">{t(['Import Parts to populate the scene', '载入几何部件后显示冷板'])}</text>
          <text x="365" y="232" fontSize="12">{t(['Geometry → Parts → Import Sample Parts', '几何 → 几何零部件 → 载入示例部件'])}</text>
        </g>}
        <g transform="translate(60 339)" strokeWidth="2" fontSize="10" fontWeight="700">
          <path d="M0 0h32" stroke="#b85246"/><text x="37" y="4" fill="#914537">X</text>
          <path d="m0 0-14 12" stroke="#3d9a73"/><text x="-23" y="21" fill="#2c7254">Y</text>
          <path d="M0 0v-29" stroke="#337aaf"/><text x="-4" y="-35" fill="#235f88">Z</text>
        </g>
        <g transform="translate(331 367)" fill="#36576b" stroke="#36576b">
          <path d={'M0 0v6m0-3h' + scaleBar + 'm0-3v6'} fill="none"/>
          <text x={scaleBar / 2} y="18" textAnchor="middle" stroke="none" fontSize="10">25 mm</text>
        </g>
        {scalar && model.imported && <g transform="translate(654 90)" fontSize="10" fill="#23465c">
          <text y="-12">{units}</text>
          {palette.slice().reverse().map((color, index) => <rect key={color} y={18 * index} width="15" height="18" fill={color}/>)}
          {[0, 0.25, 0.5, 0.75, 1].map((fraction) => <text key={fraction} x="21" y={4 + 195 * fraction}>
            {fmt(upper - (upper - lower) * fraction + displayOffset)}
          </text>)}
        </g>}
      </svg>
      {model.imported && (showFluid || contact) && <div className="scc-port-keys">
        <button type="button" onClick={() => select('inlet')} aria-pressed={selected === 'inlet'}><i />{t(['Inlet', '入口'])}</button>
        <button type="button" onClick={() => select('outlet')} aria-pressed={selected === 'outlet'}><i />{t(['Outlet', '出口'])}</button>
      </div>}
      {meshView && model.imported && <aside className="scc-prism-inset">
        <strong>{t(['Wall-normal cut', '近壁截面'])}</strong>
        <PrismSection mesh={model.mesh} compact />
        <span>{estimate.firstLayer.toFixed(3)} mm · y+ {estimate.yPlus.toFixed(1)}</span>
      </aside>}
    </div>
    <div className="scc-scene-foot">
      <span>{meshView ? t([model.mesh.mesher + ' · ' + model.meshStage, model.mesh.mesher + ' · ' + ({ none: '设置预览', surface: '表面网格', volume: '体网格' }[model.meshStage])])
        : scalar ? (custom ? model.fieldFunction.name : t(fieldNames[field])) : vector ? t(['Coolant flow direction', '冷却液流向']) : '180 × 120 × 12 mm'}</span>
      <span>{scalar || vector ? (point ? t(['Iteration ', '迭代 ']) + point.iteration : t(['Estimated field preview', '估算场预览'])) : t(['Schematic scene', '教学示意场景'])}</span>
    </div>
  </div>
}

function ChartGrid({ maxIteration, height, labels, children }: {
  maxIteration: number; height: number; labels: string[]; children: React.ReactNode
}) {
  const x = 66
  const width = 605
  return <>
    {labels.map((item, index) => {
      const y = 14 + height * index / Math.max(1, labels.length - 1)
      return <g key={index}><path d={'M' + x + ' ' + y + 'h' + width} stroke="#d8e5eb" strokeWidth="1"/>
        <text x={x - 9} y={y + 3} textAnchor="end" fill="#496778" fontSize="11">{item}</text></g>
    })}
    {ticks(6).map((index) => <g key={index}>
      <path d={'M' + (x + index * width / 5) + ' 14v' + height} stroke="#e3edf1"/>
      <text x={x + index * width / 5} y={height + 33} textAnchor="middle" fill="#496778" fontSize="11">{Math.round(maxIteration * index / 5)}</text>
    </g>)}
    <path d={'M' + x + ' 14v' + height + 'h' + width} stroke="#708d9c" fill="none"/>
    {children}
  </>
}

function HistoryPlot({ view, model, points: history, language }: {
  view: 'residuals' | 'monitors'; model: StarCcmCase; points: ConvergencePoint[]; language: Language
}) {
  const [held, setHeld] = useState<number | null>(null)
  const [hidden, setHidden] = useState<string[]>([])
  const t = (pair: TextPair) => label(language, pair)
  const availableReports = reportIds.filter((id) => model.reports.enabled[id] && model.reports.monitored[id])
  const activeResiduals = residualIds.filter((id) => history.at(-1)?.residuals[id] !== undefined)
  const maxIteration = Math.max(10, Math.ceil(model.iteration / 10) * 10)
  const x = (i: number) => 66 + i * 605 / maxIteration
  const sample = history[Math.min(Math.max(0, (held ?? history.length) - 1), history.length - 1)]
  const visibleValue = held === null ? model.iteration : Math.min(held, model.iteration)

  return <div className="scc-chart">
    <header>
      <div><h2>{view === 'residuals' ? t(['Equation residuals', '方程残差']) : t(['Engineering monitors', '工程监视量'])}</h2>
        <p>{view === 'residuals' ? t(['Normalized residual · logarithmic scale', '归一化残差 · 对数轴'])
          : t(['Independent scales · iteration history', '独立量纲 · 迭代历史'])}</p></div>
      <output className="scc-chart-counter">{t(['Iteration', '迭代'])} {model.iteration}</output>
    </header>
    {!history.length && <p className="scc-chart-empty">{t(['Initialize and advance the solution to record samples.', '初始化并推进迭代后开始记录数据。'])}</p>}
    {view === 'residuals' ? <>
      <div className="scc-chart-legend">{activeResiduals.map((name) => <button type="button" key={name} aria-pressed={!hidden.includes(name)}
        onClick={() => setHidden(hidden.includes(name) ? hidden.filter((item) => item !== name) : [...hidden, name])}>
        <i style={{ backgroundColor: chartColors[residualIds.indexOf(name)] }} />{name}{sample ? ' ' + sample.residuals[name]?.toExponential(1) : ''}
      </button>)}</div>
      <svg viewBox="0 0 715 271" role="img" aria-label="Log residual history">
        <ChartGrid height={218} maxIteration={maxIteration} labels={['10⁰', '10⁻¹', '10⁻²', '10⁻³', '10⁻⁴', '10⁻⁵', '10⁻⁶', '10⁻⁷', '10⁻⁸']}>
          {activeResiduals.filter((name) => !hidden.includes(name)).map((name) => {
            const color = chartColors[residualIds.indexOf(name)]
            const y = (point: ConvergencePoint) => 14 - Math.log10(point.residuals[name] ?? 1) * 218 / 8
            return <g key={name}><polyline points={history.map((point) => x(point.iteration) + ',' + y(point)).join(' ')}
              fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round"/>
            {sample && <circle cx={x(sample.iteration)} cy={y(sample)} r="3" fill={color}/>}</g>
          })}
          {sample && <path d={'M' + x(sample.iteration) + ' 14v218'} stroke="#466276" strokeDasharray="3 4" opacity=".5"/>}
        </ChartGrid>
      </svg>
    </> : <div className="scc-monitor-plots">
      {!availableReports.length && <p>{t(['Enable a report and its monitor to display a curve.', '启用报告及其监视器后可显示曲线。'])}</p>}
      {availableReports.map((name, index) => {
        const samples = history.filter((point) => point.iteration >= model.monitorStart[name])
        const inspected = sample && sample.iteration >= model.monitorStart[name] ? sample : undefined
        const values = samples.map((point) => point[name])
        const minimum = values.length ? Math.min(...values) : 0
        const maximum = values.length ? Math.max(...values) : 1
        const range = Math.max(0.01, maximum - minimum)
        const floor = minimum - 0.04 * range
        const ceiling = maximum + 0.08 * range
        const y = (point: ConvergencePoint) => 14 + 59 * (ceiling - point[name]) / (ceiling - floor)
        return <section key={name} className="scc-monitor-chart">
          <h3><i style={{ backgroundColor: chartColors[index] }} />{t(reportNames[name])}
            <output>{inspected ? fmt(inspected[name]) : '—'} {reportUnits[name]}</output></h3>
          <svg viewBox="0 0 715 108" role="img" aria-label={reportNames[name][0] + ' history'}>
            <ChartGrid height={59} maxIteration={maxIteration} labels={[fmt(ceiling), fmt((ceiling + floor) / 2), fmt(floor)]}>
              <polyline points={samples.map((point) => x(point.iteration) + ',' + y(point)).join(' ')} fill="none" stroke={chartColors[index]} strokeWidth="2"/>
              {inspected && <circle cx={x(inspected.iteration)} cy={y(inspected)} r="3" fill={chartColors[index]}/>}
            </ChartGrid>
          </svg>
        </section>
      })}
    </div>}
    <div className="scc-plot-scrub">
      <label>{t(['Inspect iteration', '查看迭代点'])} <input type="range" aria-label="Inspect iteration" min={1}
        max={Math.max(1, model.iteration)} value={visibleValue || 1} disabled={!model.iteration}
        onChange={(event) => setHeld(event.currentTarget.valueAsNumber)}/></label>
      <button type="button" onClick={() => setHeld(null)} disabled={held === null}>{t(['Latest', '最新'])}</button>
    </div>
  </div>
}

export function StarCcmViewport({ model, view, language, selected, select, history }: {
  model: StarCcmCase; view: ViewportId; language: Language; selected: string; select: (id: string) => void; history: ConvergencePoint[]
}) {
  if (view === 'residuals' || view === 'monitors') return <HistoryPlot key={view} view={view} model={model} points={history} language={language}/>
  return <PlateScene model={model} view={view} language={language} selected={selected} select={select} point={history.at(-1)}/>
}

