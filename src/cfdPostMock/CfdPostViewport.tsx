import { useId, useRef } from 'react'
import type { PointerEvent, Ref } from 'react'
import { cfdPostChartSeries, cfdPostField, cfdPostInside, cfdPostRange, cfdPostVariableUnits, formatCfdPostValue, isCfdPostWallVariable, sampleCfdPostLine } from '../calculators/cfdPostEstimate'
import { cfdPostText } from '../models/cfdPostLesson'
import type { CfdPostAxis, CfdPostCase, CfdPostObject, CfdPostPalette, CfdPostPoint, CfdPostVariable, CfdPostViewTransform, CfdPostWorkspace } from '../models/cfdPostLesson'
import { cfdPostDefaultTransform } from '../knowledge/cfdPostLesson'

const palettes: Record<CfdPostPalette, string[]> = {
  Viridis: ['#440154', '#39568c', '#1f948c', '#6ece58', '#fde725'],
  Rainbow: ['#353598', '#1686ec', '#42d973', '#f8db46', '#e74334'],
  'Cool-Warm': ['#364da4', '#77a4e4', '#f4f4ee', '#e88f75', '#a81532'],
  Thermal: ['#1a2155', '#7c297d', '#d84a68', '#ff9c47', '#fff29c'],
}

type Project = (point: CfdPostPoint) => [number, number]
const positions = { '+X': [Math.PI / 2, 0], '+Y': [0, Math.PI / 2], '+Z': [0, 0], Iso: [-0.53, -0.38], Fit: [-0.53, -0.38] }
const stations: { label: string; point: CfdPostPoint }[] = [
  { label: 'inlet', point: [-3.4, 0, 0] }, { label: 'outlet', point: [3.4, 0, 0] }, { label: 'outlet_branch', point: [0, 2.8, 0] },
]
const bodyRings = [
  ...Array.from({ length: 9 }, (_, i) => Array.from({ length: 25 }, (_, j): CfdPostPoint => [(i - 4) * 0.85, Math.cos(j * Math.PI / 12), Math.sin(j * Math.PI / 12)])),
  ...Array.from({ length: 5 }, (_, i) => Array.from({ length: 25 }, (_, j): CfdPostPoint => [0.73 * Math.cos(j * Math.PI / 12), 0.8 + i / 2, 0.73 * Math.sin(j * Math.PI / 12)])),
]

function planePoint(axis: CfdPostAxis, position: number, u: number, v: number): CfdPostPoint {
  if (axis === 'X') return [position, u, v]
  if (axis === 'Y') return [u, position, v]
  return [u, v, position]
}

function fieldPlane(axis: CfdPostAxis, position: number, variable: CfdPostVariable, active: CfdPostCase, resolution = 27) {
  const maxU = axis === 'X' ? 2.8 : 3.4
  const minU = axis === 'X' ? -1 : -3.4
  const maxV = axis === 'Z' ? 2.8 : 1
  const du = (maxU - minU) / resolution
  const dv = (maxV + 1) / resolution
  return Array.from({ length: resolution ** 2 }, (_, i) => {
    const u = minU + i % resolution * du
    const v = -1 + Math.floor(i / resolution) * dv
    const point = planePoint(axis, position, u + du / 2, v + dv / 2)
    const value = cfdPostField(variable, point, active)
    return value === null ? [] : [{ value, point, corners: [planePoint(axis, position, u, v), planePoint(axis, position, u + du, v),
      planePoint(axis, position, u + du, v + dv), planePoint(axis, position, u, v + dv)] }]
  }).flat()
}

function interpolateColor(palette: CfdPostPalette, range: [number, number], value: number) {
  const colors = palettes[palette]
  const progress = Math.max(0, Math.min(1, (value - range[0]) / (range[1] - range[0]))) * (colors.length - 1)
  const i = Math.min(colors.length - 2, Math.floor(progress))
  const rgb = [1, 3, 5].map(offset => {
    const first = parseInt(colors[i].slice(offset, offset + 2), 16)
    const second = parseInt(colors[i + 1].slice(offset, offset + 2), 16)
    return Math.round(first + (progress - i) * (second - first))
  })
  return `rgb(${rgb.join(',')})`
}

function colorRange(object: CfdPostObject, active: CfdPostCase, local: number[]) {
  return cfdPostRange(object.variable, local, active, object.range === 'Global')
}

const points = (project: Project, vertices: CfdPostPoint[]) => vertices.map(vertex => project(vertex).map(value => Number(value.toFixed(2))).join(',')).join(' ')

function locator(object: CfdPostObject, workspace: CfdPostWorkspace) {
  const source = workspace.objects.find(item => item.id === object.sourceId && item.kind === 'Plane')
  return { axis: source?.axis ?? object.axis, position: source?.position ?? object.position }
}

function plotSamples(object: CfdPostObject, workspace: CfdPostWorkspace, active: CfdPostCase) {
  const { kind, variable, density } = object
  if (isCfdPostWallVariable(variable)) {
    if (kind !== 'Contour') return []
    const wallPoint = (x: number, angle: number): CfdPostPoint => [x, -Math.cos(angle), Math.sin(angle)]
    return Array.from({ length: 28 * 10 }, (_, i) => {
      const x = -1.9 + (i % 28) * 3.8 / 28
      const angle = -0.7 + Math.floor(i / 28) * 0.14
      const dx = 3.8 / 28
      const point = wallPoint(x + dx / 2, angle + 0.07)
      return { value: cfdPostField(variable, point, active, true)!, point, corners: [wallPoint(x, angle),
        wallPoint(x + dx, angle), wallPoint(x + dx, angle + 0.14), wallPoint(x, angle + 0.14)] }
    })
  }
  const { axis, position } = locator(object, workspace)
  const count = Math.min(density, 10)
  const layers = kind === 'VolumeRendering' ? Array.from({ length: count }, (_, i) => ((i + 0.5) / count * 2 - 1) * 0.9) : [position]
  return layers.flatMap(layer => fieldPlane(axis, layer, variable, active, kind === 'VolumeRendering' ? 14 : kind === 'Vector' ? density : 27))
}

function streamPaths(object: CfdPostObject, active: CfdPostCase) {
  return Array.from({ length: object.density }, (_, i) => {
    const offset = (i / (object.density - 1) - 0.5) * 1.55
    const toBranch = object.location === 'outlet_branch' || (object.location === 'inlet' && i >= object.density * (active === 'B' ? 0.62 : 0.72))
    const start = object.location === 'outlet' ? 0.15 : object.location === 'mid_plane' ? -0.24 : -3.35
    return Array.from({ length: 21 }, (_, sample): CfdPostPoint => {
      const t = sample / 20
      if (toBranch) return [start * (1 - t) ** 3 + offset * t * 0.43, offset * (1 - t) + 2.8 * t ** 3, offset * 0.32]
      return [start + (3.4 - start) * t, offset + 0.13 * Math.sin(t * Math.PI) * (active === 'B' ? 0.4 : 1), offset * 0.38]
    })
  })
}

function isoCrossings(object: CfdPostObject, active: CfdPostCase) {
  const hits: CfdPostPoint[] = []
  for (let y = -0.9; y <= 2.8; y += 0.15) {
    for (let z = -0.9; z < 1; z += 0.15) {
      let previous: number | null = null
      for (let x = -3.4; x <= 3.4; x += 0.13) {
        const next = cfdPostField(object.variable, [x, y, z], active)
        if (previous !== null && next !== null && next !== previous && (previous < object.isoValue) !== (next < object.isoValue)) {
          hits.push([x - 0.13 * (next - object.isoValue) / (next - previous), y, z])
        }
        previous = next
      }
    }
  }
  return hits
}

function plotObject(object: CfdPostObject, workspace: CfdPostWorkspace, active: CfdPostCase, project: Project) {
  if (!object.visible) return null
  const { kind, variable, id } = object
  const palette = active === 'Difference' ? 'Cool-Warm' : object.palette
  const light = object.lighting ? 1 : 0.72
  if (kind === 'Line') {
    const { start, end } = workspace.chart
    const samples = sampleCfdPostLine({ ...workspace.chart, variable }, active)
    const range = colorRange(object, active, samples.map(sample => sample.value).filter(value => value !== null))
    return <g key={id} data-object={id} opacity={object.opacity * light}><polyline points={points(project, [start, end])} stroke="#ffb66c" strokeWidth="2" strokeDasharray="6 4" fill="none" />
      {samples.slice(1).map(({ point, value }, i) => value === null || samples[i].value === null ? null :
        <polyline key={i} points={points(project, [samples[i].point, point])} stroke={interpolateColor(palette, range, value)} strokeWidth="3.5" fill="none" />)}
      {[start, end].map((point, i) => <circle key={i} cx={project(point)[0]} cy={project(point)[1]} r="4" fill="#ffb66c" />)}</g>
  }
  if (kind === 'Streamline') {
    const paths = object.location === 'wall_hot' ? [] : streamPaths(object, active)
    const samples = paths.flatMap(path => path.map(point => cfdPostField(variable, point, active))).filter(value => value !== null)
    const range = colorRange(object, active, samples)
    return <g key={id} data-object={id} fill="none" opacity={object.opacity * light}>{paths.map((path, i) => <g key={i}>
      {path.slice(1).map((end, j) => {
        const value = cfdPostField(variable, path[j], active)
        return value === null || !cfdPostInside(end) ? null : <polyline key={j} points={points(project, [path[j], end])}
          stroke={interpolateColor(palette, range, value)} strokeWidth="1.8" strokeLinecap="round" />
      })}</g>)}</g>
  }
  if (kind === 'IsoSurface') {
    const cloud = isoCrossings(object, active)
    const range = colorRange(object, active, [object.isoValue])
    const fill = interpolateColor(palette, range, object.isoValue)
    return <g key={id} data-object={id} fill={fill} opacity={object.opacity * light * 0.75}>{cloud.map((point, i) => {
      const [x, y] = project(point)
      return <circle key={i} cx={x} cy={y} r="3.5" />
    })}</g>
  }
  const samples = plotSamples(object, workspace, active)
  const range = colorRange(object, active, samples.map(sample => sample.value))
  return <g key={id} data-object={id} opacity={object.opacity * light}>{samples.map(({ value, point, corners }, i) => {
    const paint = interpolateColor(palette, range, value)
    if (kind === 'Vector') {
      const direction = Math.exp(-(point[0] ** 2) / 0.7) * Math.max(0, point[1] + 0.2)
      const speed = cfdPostField('Velocity', point, active) ?? 0
      const length = Math.max(0.08, Math.abs(speed) / 9)
      const [x, y] = project(point)
      const [endX, endY] = project([point[0] + length / (1 + direction), point[1] + length * direction, point[2]])
      const angle = Math.atan2(endY - y, endX - x)
      const head = [endX - 5 * Math.cos(angle - 0.55), endY - 5 * Math.sin(angle - 0.55), endX - 5 * Math.cos(angle + 0.55), endY - 5 * Math.sin(angle + 0.55)]
      return <path key={i} d={`M${x} ${y}L${endX} ${endY}M${head[0]} ${head[1]}L${endX} ${endY}L${head[2]} ${head[3]}`} stroke={paint} fill="none" strokeWidth="1.65" />
    }
    return <polygon key={i} points={points(project, corners)} fill={paint} stroke={paint} strokeWidth="0.55" opacity={kind === 'VolumeRendering' ? 0.29 : 1} />
  })}</g>
}

export function CfdPostEmptyView({ language, onLoad }: { language: CfdPostWorkspace['language']; onLoad: () => void }) {
  return <div className="cp-empty-view">
    <p>{cfdPostText(language, ['Load the teaching results', '载入教学结果'])}</p>
    <button type="button" className="cp-primary" onClick={onLoad}>
      {cfdPostText(language, ['Load Baseline Case A', '一键载入三通阀组结果'])}
    </button>
  </div>
}

export function CfdPostFieldView({ workspace, active = workspace.comparison.active, white = false, showLegend = true, svgRef, onTransform }:
  { workspace: CfdPostWorkspace; active?: CfdPostCase; white?: boolean; showLegend?: boolean; svgRef?: Ref<SVGSVGElement>; onTransform?: (transform: CfdPostViewTransform) => void }) {
  const id = useId().replace(/[^\w-]/g, '')
  const drag = useRef<[number, number] | null>(null)
  const { transform } = workspace
  const [yaw, pitch] = positions[workspace.camera].map((value, i) => value + (i === 0 ? transform.yaw : transform.pitch))
  const scale = (workspace.camera === 'Fit' ? 72 : 62) * transform.zoom
  const project: Project = ([x, y, z]) => {
    const depth = Math.sin(yaw) * x + Math.cos(yaw) * z
    return [339 + scale * (Math.cos(yaw) * x - Math.sin(yaw) * z),
      255 - scale * (Math.cos(pitch) * y - Math.sin(pitch) * depth)]
  }
  function move(event: PointerEvent<SVGSVGElement>) {
    if (!drag.current) return
    const [x, y] = drag.current
    drag.current = [event.clientX, event.clientY]
    onTransform?.({ ...transform, yaw: (transform.yaw + (event.clientX - x) * 0.009) % (2 * Math.PI),
      pitch: Math.min(1.3, Math.max(-1.3, transform.pitch - (event.clientY - y) * 0.009)) })
  }
  const fg = white ? '#183849' : '#c7dae2'
  const geom = white ? '#5b7d90' : '#517c91'
  const selected = workspace.objects.find(object => object.id === workspace.selected && object.visible)
  const primary = selected ?? workspace.objects.find(object => object.visible)
  const variable = primary?.variable ?? workspace.variable
  const rangeMode = primary?.range ?? 'Global'
  const palette = active === 'Difference' ? 'Cool-Warm' : primary?.palette ?? 'Viridis'
  const plane = primary ? locator(primary, workspace) : { axis: 'Z' as const, position: 0 }
  const local = rangeMode !== 'Local' ? [] : primary?.kind === 'IsoSurface' ? [primary.isoValue]
    : primary?.kind === 'Streamline' ? streamPaths(primary, active).flatMap(path => path.map(point => cfdPostField(variable, point, active))).filter(value => value !== null)
      : primary?.kind === 'Line' ? sampleCfdPostLine({ ...workspace.chart, variable }, active).map(sample => sample.value).filter(value => value !== null)
        : primary ? plotSamples(primary, workspace, active).map(sample => sample.value) : []
  const range = cfdPostRange(variable, local, active, rangeMode === 'Global')
  return <svg ref={svgRef} className="cp-field" role="img" aria-label={`${active === 'Difference' ? 'Case B minus Case A' : `Case ${active}`} field viewport`}
    data-plane-position={plane.position} data-camera={workspace.camera} data-variable={variable} viewBox="0 0 700 428" width="700" height="428" xmlns="http://www.w3.org/2000/svg"
    onPointerDown={onTransform ? event => { drag.current = [event.clientX, event.clientY]; event.currentTarget.setPointerCapture?.(event.pointerId) } : undefined}
    onPointerMove={onTransform ? move : undefined} onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}
    onDoubleClick={onTransform ? () => onTransform(cfdPostDefaultTransform) : undefined}
    onWheel={onTransform ? event => onTransform({ ...transform, zoom: Math.max(0.6, Math.min(1.65, transform.zoom - event.deltaY * 0.001)) }) : undefined}
    fontFamily="system-ui, sans-serif">
    <defs><pattern id={`${id}-grid`} width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke={fg} strokeOpacity="0.11" /></pattern>
      <linearGradient id={`${id}-scale`} x1="0" y1="100%" x2="0" y2="0">{palettes[palette].map((color, i, list) => <stop key={color} offset={i / (list.length - 1)} stopColor={color} />)}</linearGradient></defs>
    <rect width="700" height="428" fill={white ? '#ffffff' : '#101f2a'} />
    {!white && <rect width="700" height="428" fill={`url(#${id}-grid)`} />}
    <text x="22" y="32" fill={fg} fontSize="14" fontWeight="600">{active === 'Difference' ? 'Difference · B − A' : `Case ${active} · ${workspace.comparison.datasetNames[active]}`}</text>
    {workspace.comparison.loaded ? <>
      <g fill="none" stroke={geom} strokeWidth={workspace.mesh ? 1.1 : 1.5}>
        {bodyRings.map((ring, i) => (workspace.mesh || [0, 8, 9, 13].includes(i)) && <polyline key={i} points={points(project, ring)} opacity={workspace.mesh ? 0.64 : 0.9} />)}
        {Array.from({ length: workspace.mesh ? 12 : 4 }, (_, i) => {
          const spoke = i * (workspace.mesh ? 2 : 6)
          return <g key={i}><polyline points={points(project, bodyRings.slice(0, 9).map(ring => ring[spoke]))} />
            <polyline points={points(project, bodyRings.slice(9).map(ring => ring[spoke]))} /></g>
        })}
      </g>
      {workspace.objects.map(object => plotObject(object, workspace, active, project))}
      {stations.map(({ label, point }) => {
        const [x, y] = project(point)
        return <text key={label} x={x} y={y - 14} fill={fg} fontSize="12" textAnchor="middle">{label}</text>
      })}
      <g transform="translate(42 378)" strokeWidth="2" fontSize="11" fontWeight="700">
        {([['X', [0.65, 0, 0], '#f57c78'], ['Y', [0, 0.65, 0], '#7cc178'], ['Z', [0, 0, 0.65], '#75abf4']] as const).map(([axis, position, color]) => {
          const [x, y] = project([...position])
          return <g key={axis}><path d={`M0 0L${x - 339} ${y - 255}`} stroke={color} /><text x={x - 335} y={y - 258} fill={color}>{axis}</text></g>
        })}
      </g>
      {selected && isCfdPostWallVariable(variable) && selected.kind !== 'Contour' && <text x="350" y="399" textAnchor="middle" fill={fg} fontSize="12">Wall variable · use a Contour / 壁面量请用云图对象</text>}
      {showLegend && <g data-range={rangeMode} transform="translate(594 87)" fill={fg} fontSize="11">
        <text x="0" y="-24" fontWeight="700" textAnchor="middle" aria-label={`Legend: ${variable}`}>{variable.length > 18 ? `${variable.slice(0, 17)}…` : variable}</text>
        <text x="0" y="-8" textAnchor="middle">{cfdPostVariableUnits[variable]} · {rangeMode}</text>
        <rect x="0" width="12" height="202" rx="3" fill={`url(#${id}-scale)`} />
        {[0, 1, 2, 3, 4].map(i => <text key={i} x="19" y={4 + i * 50.5}>{formatCfdPostValue(range[1] - (range[1] - range[0]) * i / 4)}</text>)}
      </g>}
    </> : <text x="350" y="217" textAnchor="middle" fill={fg} fontSize="16">Load the teaching results / 载入教学结果</text>}
    <text x="678" y="404" textAnchor="end" fill={fg} fontSize="11">Analytical teaching field</text>
  </svg>
}

export function CfdPostChartPlot({ workspace, white = false, showLegend = true, svgRef }:
  { workspace: CfdPostWorkspace; white?: boolean; showLegend?: boolean; svgRef?: Ref<SVGSVGElement> }) {
  const series = workspace.comparison.loaded ? cfdPostChartSeries(workspace) : []
  const values = series.flatMap(item => item.samples.flatMap(point => point.value ?? []))
  const fg = white ? '#203847' : '#c5dae7'
  const low = Math.min(...values)
  const high = Math.max(...values)
  const span = high === low ? Math.max(Math.abs(low) * 0.01, 0.00001) : high - low
  const length = series[0]?.samples.at(-1)?.distance ?? 0
  const palette = { A: '#28a5a0', B: '#f08d46', Difference: '#a28be8' }
  return <svg ref={svgRef} className="cp-chart" role="img" aria-label="Line profile chart" viewBox="0 0 700 428" width="700" height="428" xmlns="http://www.w3.org/2000/svg" fontFamily="system-ui, sans-serif" fontSize="12" fill={fg}>
    <rect width="700" height="428" fill={white ? '#fff' : '#101f2a'} />
    <text x="22" y="30" fontSize="15" fontWeight="700">{workspace.chart.variable} [{cfdPostVariableUnits[workspace.chart.variable]}]</text>
    {values.length && length > 0 ? <>
      {[0, 1, 2, 3, 4].map(i => <g key={i}><path d={`M76 ${55 + i * 72}H668`} stroke={fg} strokeOpacity="0.24" />
        <text x="67" y={59 + i * 72} textAnchor="end">{formatCfdPostValue(low + span * (1 - i / 4))}</text>
        <text x={76 + i * 148} y="369" textAnchor="middle">{formatCfdPostValue(length * i / 4)}</text></g>)}
      <path d="M76 55V343H668" stroke={fg} fill="none" />
      {series.map(({ active, samples }) => <path key={active} stroke={palette[active]} strokeWidth="3" fill="none" d={samples.map(({ distance, value }, i) => value === null ? '' :
        `${i === 0 || samples[i - 1].value === null ? 'M' : 'L'}${76 + distance * 592 / length} ${343 - (value - low) * 288 / span}`).join(' ')} />)}
    </> : <text x="350" y="211" textAnchor="middle">{workspace.comparison.loaded ? 'No valid samples / 无可用采样值' : 'Load results to sample / 载入结果后采样'}</text>}
    <text x="372" y="400" textAnchor="middle">Distance along line [m]</text>
    {showLegend && series.map(({ active }, i) => <text key={active} x={495 + i * 81} y="30" fill={palette[active]} fontWeight="700">{active === 'Difference' ? 'B − A' : `Case ${active}`}</text>)}
  </svg>
}

export function CfdPostComparisonPlot({ workspace, white, showLegend, svgRef }:
  { workspace: CfdPostWorkspace; white: boolean; showLegend: boolean; svgRef: Ref<SVGSVGElement> }) {
  return <svg ref={svgRef} className="cp-field" role="img" aria-label="Case comparison picture" viewBox="0 0 1400 856" width="1400" height="856" xmlns="http://www.w3.org/2000/svg">
    <rect width="1400" height="856" fill={white ? '#fff' : '#101f2a'} />
    {(['A', 'B', 'Difference'] as const).map((active, i) => <g key={active} transform={`translate(${[0, 700, 350][i]} ${i === 2 ? 428 : 0})`}>
      <CfdPostFieldView workspace={workspace} active={active} white={white} showLegend={showLegend} />
    </g>)}
  </svg>
}
