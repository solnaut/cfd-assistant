import { useId, useMemo, useRef } from 'react'
import type { PointerEvent } from 'react'
import { airfoilSurface, clamp, contourColor, createSampler, cylinder, domain, extractXY, inDomain,
  insideSolid, streamlines, variableUnits } from '../calculators/tecplotEstimate'
import type { FieldSample, Point, TecplotState, ViewSettings, Zone } from '../models/tecplotLesson'

export type PlotTool = 'Zoom' | 'Translate' | 'Rotate' | 'Probe' | 'Slice Tool' | 'Streamtrace Placement'
export type ProbeReading = { point: Point; variable: string; value: number; frame: string }
type Pixel = [number, number]
const ink = '#25424e'
const fine = '#bfced2'
const teal = '#087970'
const W = 760
const H = 424
const p = (x: number, y: number, z = 0): Point => ({ x, y, z })
const asPoints = (points: Pixel[]) => points.map(([x, y]) => x.toFixed(2) + ',' + y.toFixed(2)).join(' ')
const nx = 94
const ny = 38
const dx = (domain.xMax - domain.xMin) / nx
const dy = (domain.yMax - domain.yMin) / ny
const circle = Array.from({ length: 72 }, (_, i) => p(cylinder.x + cylinder.radius * Math.cos(i * Math.PI / 36), cylinder.y + cylinder.radius * Math.sin(i * Math.PI / 36)))
const chord = Array.from({ length: 65 }, (_, i) => {
  const x = (1 - Math.cos(i * Math.PI / 64)) / 2
  return p(x, airfoilSurface(x, true))
})
const airfoil = [...chord, ...chord.slice(1, -1).reverse().map(({ x }) => p(x, airfoilSurface(x, false)))]
const bounds = [p(domain.xMin, domain.yMin), p(domain.xMax, domain.yMin), p(domain.xMax, domain.yMax), p(domain.xMin, domain.yMax)]
const axisTicks = { x: [0, 1, 2, 3, 4], y: [-0.8, -0.4, 0, 0.4, 0.8] }
const zoneFor = ({ y }: Point): Zone => Math.abs(y) > 0.75 ? 'Near_Wall_Zone' : 'Fluid_Domain'
const font = 'Arial, sans-serif'

function transform(threeD: boolean, view: ViewSettings, legendLeft: boolean) {
  const yaw = threeD ? view.yaw * Math.PI / 180 : 0
  const pitch = threeD ? view.pitch * Math.PI / 180 : 0
  const scale = 125 * view.zoom
  const cx = (domain.xMax + domain.xMin) / 2
  const ox = (legendLeft ? 409 : 353) + view.panX
  const oy = 213 + view.panY
  function project({ x, y, z }: Point): Pixel {
    const u = (x - cx) * Math.cos(yaw) - y * Math.sin(yaw)
    const v = (x - cx) * Math.sin(yaw) + y * Math.cos(yaw)
    return [ox + u * scale, oy - (v * Math.cos(pitch) + z * Math.sin(pitch)) * scale]
  }
  function invert(x: number, y: number): Point {
    const u = (x - ox) / scale
    const v = (oy - y) / (scale * Math.cos(pitch))
    return p(cx + u * Math.cos(yaw) + v * Math.sin(yaw), -u * Math.sin(yaw) + v * Math.cos(yaw))
  }
  return { project, invert }
}

function locate(event: PointerEvent<SVGSVGElement>): Pixel {
  const rect = event.currentTarget.getBoundingClientRect()
  return [(event.clientX - rect.left) * W / (rect.width || W), (event.clientY - rect.top) * H / (rect.height || H)]
}

function FigureText({ x, y, children, small = false, anchor = 'start' }: {
  x: number; y: number; children: string; small?: boolean; anchor?: 'start' | 'middle' | 'end'
}) {
  return <text x={x} y={y} fill={ink} fontFamily={font} fontSize={small ? 11 : 14} textAnchor={anchor}>{children}</text>
}

function Legend({ settings }: { settings: TecplotState['contour'] }) {
  const x = settings.legendPosition === 'Left' ? 30 : 663
  const top = 109
  const height = 200
  const bands = settings.banded ? settings.levels - 1 : 64
  const values = Array.from({ length: 6 }, (_, index) => settings.max - index * (settings.max - settings.min) / 5)
  return <g data-layer="legend" fontFamily={font} fill={ink}>
    <text x={x} y="86" fontSize={settings.legendFont}>{settings.variable}</text>
    <text x={x} y="100" fontSize={Math.max(8, settings.legendFont - 2)}>{variableUnits[settings.variable] ?? ''}</text>
    {Array.from({ length: bands }, (_, index) => {
      const t = (index + 0.5) / bands
      return <rect key={index} x={x} y={top + index * height / bands} width="15" height={height / bands + 0.35}
        fill={contourColor(settings.max - t * (settings.max - settings.min), settings)} />
    })}
    <rect x={x} y={top} width="15" height={height} fill="none" stroke={ink} strokeWidth=".6" />
    {values.map((value, index) => <g key={index}>
      <line x1={x + 15} y1={top + index * height / 5} x2={x + 20} y2={top + index * height / 5} stroke={ink} />
      <text x={x + 23} y={top + index * height / 5 + 4} fontSize={settings.legendFont} fill={ink}>
        {Number(value.toPrecision(4)).toString()}
      </text>
    </g>)}
  </g>
}

interface PlotProps {
  state: TecplotState
  probe: ProbeReading | null
  onProbe: (probe: ProbeReading) => void
  onChange: (patch: Partial<TecplotState>) => void
  tool: PlotTool
  name: string
}

function isoSegments(sample: (point: Point) => FieldSample, variable: string, value: number, z: number) {
  const n = 38
  const m = 20
  const grid = Array.from({ length: (n + 1) * (m + 1) }, (_, i) => {
    const point = p(domain.xMin + (i % (n + 1)) * (domain.xMax - domain.xMin) / n,
      domain.yMin + Math.floor(i / (n + 1)) * (domain.yMax - domain.yMin) / m, z)
    return { point, value: insideSolid(point) ? NaN : sample(point)[variable] }
  })
  return Array.from({ length: n * m }, (_, i) => {
    const anchor = i % n + Math.floor(i / n) * (n + 1)
    const corners = [grid[anchor], grid[anchor + 1], grid[anchor + n + 2], grid[anchor + n + 1]]
    const points = corners.flatMap((a, j) => {
      const b = corners[(j + 1) % 4]
      if (!Number.isFinite(a.value + b.value) || (a.value < value) === (b.value < value)) return []
      const t = (value - a.value) / (b.value - a.value)
      return [p(a.point.x + t * (b.point.x - a.point.x), a.point.y + t * (b.point.y - a.point.y), z)]
    })
    return [[points[0], points[1]], [points[2], points[3]]].filter((segment) => segment.every(Boolean))
  }).flat()
}

function FieldPlot({ state, probe, onProbe, onChange, tool, name }: PlotProps) {
  const clip = useId()
  const drag = useRef<{ x: number; y: number; view: ViewSettings } | null>(null)
  const { layers, zones, contour, slice, iso, equations, time, view } = state
  const threeD = state.plotType === '3D Cartesian'
  const legendLeft = contour.legend && contour.legendPosition === 'Left'
  const { project, invert } = useMemo(() => transform(threeD, view, legendLeft), [threeD, view, legendLeft])
  const wakeStyle = zones.Wake_Slice
  const z = slice.enabled && slice.axis === 'Z' ? slice.position : 0
  const sample = useMemo(() => createSampler(equations, time), [equations, time])
  const grid = useMemo(() => Array.from({ length: nx * ny }, (_, i) => {
    const x = domain.xMin + (i % nx) * dx
    const y = domain.yMin + Math.floor(i / nx) * dy
    const point = p(x + dx / 2, y + dy / 2, z)
    return { i, x, y, point, zone: zoneFor(point), values: insideSolid(point) ? null : sample(point) }
  }), [sample, z])
  const traces = useMemo(() => state.stream.enabled ? streamlines(state) : [], [state])
  const isos = useMemo(() => iso.enabled ? (threeD ? [-0.17, -0.085, 0, 0.085, 0.17] : [z])
    .flatMap((depth) => isoSegments(sample, iso.variable, iso.value, depth)) : [], [iso, sample, threeD, z])
  const anyVolume = zones.Fluid_Domain.visible || zones.Near_Wall_Zone.visible
  const plates = useMemo(() => {
    const groups = new Map<string, { layer: 'contour' | 'shade' | 'mesh'; color: string; opacity: number; parts: string[] }>()
    for (const { i, x, y, zone, values } of grid) {
      const style = zones[zone]
      if (!style.visible || !values) continue
      const build = (layer: 'contour' | 'shade' | 'mesh', color: string, length: number) => {
        const key = zone + layer + color
        let group = groups.get(key)
        if (!group) {
          group = { layer, color, opacity: 1 - style.translucency / 100, parts: [] }
          groups.set(key, group)
        }
        const quad = [p(x, y, z), p(x + dx * length, y, z), p(x + dx * length, y + dy * length, z), p(x, y + dy * length, z)]
        group.parts.push('M' + asPoints(quad.map(project)).split(' ').join('L') + 'Z')
      }
      if (layers.contour && style.contour) build('contour', contourColor(values[contour.variable], contour), 1.009)
      else if (layers.shade) build('shade', '#dceae8', 1.009)
      if (layers.mesh && i % nx % 2 === 0 && Math.floor(i / nx) % 2 === 0 && style.mesh) build('mesh', '#182e4c', 2)
    }
    return Array.from(groups.values())
  }, [contour, grid, layers, project, z, zones])
  const line = (a: Point, b: Point, color = ink, width = 1) => {
    const [x1, y1] = project(a)
    const [x2, y2] = project(b)
    return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} />
  }

  function act(pixel: Pixel) {
    const point = { ...invert(...pixel), z }
    if (tool === 'Zoom') onChange({ view: { ...view, zoom: clamp(view.zoom * 1.22, 0.4, 4) } })
    if (!inDomain(point)) return
    if (tool === 'Slice Tool') {
      const position = point[slice.axis.toLowerCase() as keyof Point]
      onChange({ slice: { ...slice, enabled: true, position } })
    }
    if (tool === 'Streamtrace Placement' && !insideSolid(point)) onChange({ stream: { ...state.stream, enabled: true, seed: point } })
    if (tool === 'Probe' && !insideSolid(point) && zones[zoneFor(point)].visible) {
      onProbe({ point, variable: contour.variable, value: sample(point)[contour.variable], frame: name })
    }
  }

  function onDown(event: PointerEvent<SVGSVGElement>) {
    const [x, y] = locate(event)
    if (tool !== 'Translate' && tool !== 'Rotate') return
    drag.current = { x, y, view }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  function onUp(event: PointerEvent<SVGSVGElement>) {
    const moved = drag.current
    drag.current = null
    const [x, y] = locate(event)
    if (!moved) return act([x, y])
    const tx = x - moved.x
    const ty = y - moved.y
    if (tool === 'Translate') onChange({ view: { ...moved.view, panX: clamp(moved.view.panX + tx, -450, 450), panY: clamp(moved.view.panY + ty, -300, 300) } })
    if (tool === 'Rotate') onChange({ plotType: '3D Cartesian', view: { ...moved.view,
      yaw: clamp(moved.view.yaw + (tx || 24) * 0.2, -60, 60), pitch: clamp(moved.view.pitch + ty * 0.22, -65, 65) } })
  }

  const guidePlane = (axis: 'X' | 'Y' | 'Z', position: number) => {
    if (axis === 'Z') return bounds.map((point) => ({ ...point, z: position }))
    const front = axis === 'X' ? [p(position, domain.yMin), p(position, domain.yMax)] : [p(domain.xMin, position), p(domain.xMax, position)]
    return threeD ? [...front.map((point) => ({ ...point, z: -0.2 })), ...front.slice().reverse().map((point) => ({ ...point, z: 0.2 }))] : front
  }

  return <svg className="tp-scientific" data-tp-export="" data-plot-type={state.plotType} data-tool={tool}
    viewBox={`0 0 ${W} ${H}`} role="img" aria-label={name + ' ' + state.plotType + ' plot'}
    tabIndex={0} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { drag.current = null }}
    onClick={(event) => { if (event.detail === 0) act(locate(event as unknown as PointerEvent<SVGSVGElement>)) }}
    onKeyDown={(event) => { if (event.key === 'Enter') act([W / 2, H / 2]) }}>
    <defs><clipPath id={clip}><rect x="17" y="47" width="726" height="314" /></clipPath></defs>
    <rect x="0" y="0" width={W} height={H} fill="#ffffff" />
    <FigureText x={30} y={33}>{name + ' / ' + contour.variable}</FigureText>
    <line x1="30" y1="48" x2="730" y2="48" stroke={fine} strokeWidth=".8" />
    <g clipPath={'url(#' + clip + ')'}>
      {threeD && anyVolume && layers.edge && <g data-layer="depth">
        <polygon points={asPoints(bounds.map((point) => project({ ...point, z: -domain.span / 2 })))} fill="#ecf4f4" stroke={fine} />
        {bounds.map((point, i) => <g key={i}>{line(point, { ...point, z: -domain.span / 2 }, fine)}</g>)}
      </g>}
      <g data-layer="field" shapeRendering={threeD ? 'geometricPrecision' : 'crispEdges'}>
        {plates.filter(({ layer }) => layer !== 'mesh').map(({ layer, color, opacity, parts }, index) =>
          <path key={index} data-layer={layer} d={parts.join('')} fill={color} stroke={color} strokeWidth=".36" opacity={opacity} />)}
      </g>
      {layers.mesh && <g>
        {plates.filter(({ layer }) => layer === 'mesh').map(({ color, opacity, parts }, index) =>
          <path key={index} data-layer="mesh" d={parts.join('')} fill="none" stroke={color} strokeWidth=".42" opacity={opacity} />)}
      </g>}
      {layers.scatter && <g data-layer="scatter">
        {grid.filter(({ i, values, zone }) => values && zones[zone].visible && zones[zone].scatter &&
          i % 5 === 0 && Math.floor(i / nx) % 4 === 0).map(({ i, point, zone }) => {
          const [cx, cy] = project(point)
          return <circle key={i} cx={cx} cy={cy} r="1.35" fill="#ffffff" stroke={ink} strokeWidth=".5"
            opacity={1 - zones[zone].translucency / 100} />
        })}
      </g>}
      {layers.vector && <g data-layer="vector">
        {grid.filter(({ i, values, zone }) => values && zones[zone].visible && i % nx % state.vector.spacing === 0 &&
          Math.floor(i / nx) % state.vector.spacing === 0).map(({ i, point, values }) => {
          if (!values) return null
          const [x, y] = project(point)
          const [ex, ey] = project(p(point.x + values.U * 0.005 * state.vector.scale, point.y + values.V * 0.005 * state.vector.scale, z))
          const angle = Math.atan2(ey - y, ex - x)
          return <polyline key={i} points={asPoints([[x, y], [ex, ey],
            [ex - 3 * Math.cos(angle - 0.55), ey - 3 * Math.sin(angle - 0.55)], [ex, ey],
            [ex - 3 * Math.cos(angle + 0.55), ey - 3 * Math.sin(angle + 0.55)]])}
            fill="none" stroke="#20334b" strokeWidth="1" />
        })}
      </g>}
      {layers.edge && anyVolume && <polygon data-layer="edge" points={asPoints(bounds.map((point) => project({ ...point, z })))}
        fill="none" stroke={ink} strokeWidth="1" />}
      {zones.Near_Wall_Zone.visible && layers.boundary && <g data-layer="boundary">
        {[-0.75, 0.75].map((y) => <g key={y}>{line(p(domain.xMin, y, z), p(domain.xMax, y, z), '#eef7f7', 0.85)}</g>)}
      </g>}
      {wakeStyle.visible && <g data-layer="wake-section" opacity={1 - wakeStyle.translucency / 100}>
        {threeD && layers.shade && <polygon points={asPoints(guidePlane('X', 2.4).map(project))}
          fill="#abc8d9" fillOpacity=".25" stroke={layers.edge ? '#587688' : 'none'} />}
        {Array.from({ length: 20 }, (_, i) => {
          const a = p(2.4, domain.yMin + (domain.yMax - domain.yMin) * i / 20, z)
          const b = p(2.4, domain.yMin + (domain.yMax - domain.yMin) * (i + 1) / 20, z)
          const [x, y] = project(a)
          return <g key={i}>
            {layers.contour && wakeStyle.contour && line(a, b, contourColor(sample(a)[contour.variable], contour), 2.6)}
            {layers.mesh && wakeStyle.mesh && line({ ...a, z: -0.2 }, { ...a, z: 0.2 }, '#395872', 0.85)}
            {layers.scatter && wakeStyle.scatter && <circle data-layer="scatter" cx={x} cy={y} r="1.7" fill="#ffffff" stroke={ink} strokeWidth=".6" />}
          </g>
        })}
        {layers.boundary && <polyline points={asPoints(guidePlane('X', 2.4).map(project))} fill="none" stroke="#fcf9f3" strokeWidth="1.45" strokeDasharray="4 4" />}
      </g>}
      {zones.Wall_Surface.visible && (layers.shade || layers.edge || layers.boundary || layers.mesh || layers.contour || layers.scatter) &&
        <g data-layer="wall" opacity={1 - zones.Wall_Surface.translucency / 100}>
          {[airfoil, circle].map((body, i) => <g key={i}>
            <polygon points={asPoints(body.map((point) => project({ ...point, z })))}
              fill={layers.shade ? '#f9fcfb' : 'none'} stroke={layers.edge || layers.mesh && zones.Wall_Surface.mesh ? ink : 'none'} strokeWidth="1.3" />
            {layers.contour && zones.Wall_Surface.contour && body.map((point, j) => <g key={j}>
              {line({ ...point, z }, { ...body[(j + 1) % body.length], z }, contourColor(sample({ ...point, z })[contour.variable], contour), 1.45)}
            </g>)}
            {layers.scatter && zones.Wall_Surface.scatter && body.filter((_, j) => j % 5 === 0).map((point, j) => {
              const [cx, cy] = project({ ...point, z })
              return <circle key={j} data-layer="scatter" cx={cx} cy={cy} r="1.4" fill={ink} />
            })}
          </g>)}
        </g>}
      {slice.enabled && anyVolume && <polygon data-layer="slice" points={asPoints(guidePlane(slice.axis, slice.position).map(project))}
        fill={threeD || slice.axis === 'Z' ? '#84d4d2' : 'none'} fillOpacity=".22" stroke="#075c62" strokeWidth="1.7" />}
      {iso.enabled && anyVolume && <g data-layer="iso">
        {isos.map(([a, b], index) => <g key={index}>{line(a, b, '#f0e680', 2)}</g>)}
      </g>}
      {state.stream.enabled && anyVolume && <g data-layer="streamtrace">
        {traces.map((trace, i) => <polyline key={i} points={asPoints(trace.map(project))} stroke="#f6fdf6" strokeWidth="1.25" fill="none" />)}
      </g>}
    </g>
    {state.axes && <g data-layer="axes">
      {axisTicks.x.map((x) => {
        const [sx, sy] = project(p(x, domain.yMin, z))
        return sx > 22 && sx < 735 && sy > 65 && sy < 359 ? <g key={x}>
          <line x1={sx} x2={sx} y1={sy} y2={sy + 5} stroke={ink} />
          <FigureText small x={sx} y={sy + 18} anchor="middle">{String(x)}</FigureText>
        </g> : null
      })}
      {axisTicks.y.map((y) => {
        const [sx, sy] = project(p(domain.xMin, y, z))
        return sx > 28 && sx < 730 && sy > 63 && sy < 354 ? <g key={y}>
          <line x1={sx - 5} x2={sx} y1={sy} y2={sy} stroke={ink} />
          <FigureText small x={sx - 8} y={sy + 4} anchor="end">{String(y)}</FigureText>
        </g> : null
      })}
      <FigureText small x={W / 2} y={377} anchor="middle">X [m]</FigureText>
      <FigureText small x={30} y={69}>Y [m]</FigureText>
      {threeD && <FigureText small x={30} y={405}>X / Y / Z [m] · projected</FigureText>}
    </g>}
    {contour.legend && layers.contour && anyVolume && <Legend settings={contour} />}
    {state.extracted && state.profile.kind !== 'Chord Cp' && <g data-layer="extraction">
      {line(state.profile.start, state.profile.end, '#ffedd0', 2)}
    </g>}
    {probe?.frame === name && <g data-layer="probe">
      <circle cx={project(probe.point)[0]} cy={project(probe.point)[1]} r="5" fill="#ffffff" stroke="#163b41" strokeWidth="1.5" />
    </g>}
    {state.caption && <FigureText small x={W / 2} y={405} anchor="middle">{state.caption}</FigureText>}
  </svg>
}

const plotRect = { x: 86, y: 65, width: 609, height: 268 }
const seriesColors = ['#087970', '#b04351']

function XYPlot({ state, probe, onProbe, name }: PlotProps) {
  const { profile, equations, time } = state
  const data = useMemo(() => extractXY(profile, equations, time), [profile, equations, time])
  const points = data.series.flatMap((series) => series.points).filter(({ y }) => Number.isFinite(y))
  const xMin = points.length ? Math.min(...points.map(({ x }) => x)) : 0
  const xMax = points.length ? Math.max(...points.map(({ x }) => x)) : 1
  const yMin = points.length ? Math.min(...points.map(({ y }) => y)) : 0
  const yMax = points.length ? Math.max(...points.map(({ y }) => y)) : 1
  const xSpread = xMax - xMin || 1
  const yPadding = (yMax - yMin || 1) * 0.12
  const yLow = yMin - yPadding
  const ySpread = yMax + yPadding - yLow
  const toX = (x: number) => plotRect.x + (x - xMin) / xSpread * plotRect.width
  const toY = (y: number) => plotRect.y + (data.invertY ? (y - yLow) / ySpread : 1 - (y - yLow) / ySpread) * plotRect.height
  const ticks = Array.from({ length: 6 }, (_, i) => i / 5)
  function read([x, y]: Pixel) {
    const closest = points.reduce<typeof points[number] | undefined>((best, point) => {
      const distance = (toX(point.x) - x) ** 2 + (toY(point.y) - y) ** 2
      return !best || distance < (toX(best.x) - x) ** 2 + (toY(best.y) - y) ** 2 ? point : best
    }, undefined)
    if (closest) onProbe({ point: closest.point, variable: data.yLabel, value: closest.y, frame: name })
  }
  const marker = probe?.frame === name ? points.find(({ point, y }) => point.x === probe.point.x && point.y === probe.point.y && y === probe.value) : undefined
  return <svg className="tp-scientific" data-tp-export="" data-plot-type="XY Line" viewBox={`0 0 ${W} ${H}`}
    role="img" aria-label={name + ' XY Line plot'} tabIndex={0} onPointerUp={(event) => read(locate(event))}
    onClick={(event) => { if (event.detail === 0) read(locate(event as unknown as PointerEvent<SVGSVGElement>)) }}
    onKeyDown={(event) => { if (event.key === 'Enter') read([W / 2, H / 2]) }}>
    <rect x="0" y="0" width={W} height={H} fill="#ffffff" />
    <FigureText x={30} y={33}>{name + ' / ' + profile.kind}</FigureText>
    <line x1="30" y1="48" x2="730" y2="48" stroke={fine} strokeWidth=".8" />
    {state.axes && <g data-layer="axes">
      {ticks.map((t) => {
        const x = toX(xMin + t * xSpread)
        const y = toY(yLow + t * ySpread)
        return <g key={t}>
          <line x1={x} x2={x} y1={plotRect.y} y2={plotRect.y + plotRect.height + 5} stroke={fine} strokeWidth=".7" />
          <line x1={plotRect.x - 5} x2={plotRect.x + plotRect.width} y1={y} y2={y} stroke={fine} strokeWidth=".7" />
          <FigureText small x={x} y={plotRect.y + plotRect.height + 22} anchor="middle">{Number((xMin + t * xSpread).toPrecision(3)).toString()}</FigureText>
          <FigureText small x={plotRect.x - 9} y={y + 4} anchor="end">{Number((yLow + t * ySpread).toPrecision(3)).toString()}</FigureText>
        </g>
      })}
      <rect x={plotRect.x} y={plotRect.y} width={plotRect.width} height={plotRect.height} fill="none" stroke={ink} strokeWidth=".9" />
      <FigureText x={W / 2} y={380} anchor="middle">{data.xLabel}</FigureText>
      <FigureText small x={30} y={61}>{data.yLabel}</FigureText>
    </g>}
    {data.series.map((series, i) => {
      const segments: Pixel[][] = [[]]
      for (const { x, y } of series.points) {
        if (Number.isFinite(y)) segments.at(-1)?.push([toX(x), toY(y)])
        else if (segments.at(-1)?.length) segments.push([])
      }
      return <g key={series.name} data-layer="xy-series">
        {segments.map((segment, index) => <polyline key={index} points={asPoints(segment)} fill="none" stroke={seriesColors[i]} strokeWidth="2.4" />)}
      </g>
    })}
    {!points.length && <FigureText x={W / 2} y={H / 2} anchor="middle">No valid fluid samples</FigureText>}
    {points.length > 0 && <g data-layer="legend">
      <rect x="533" y="82" width="145" height={15 + data.series.length * 20} fill="#ffffff" stroke={fine} />
      {data.series.map(({ name: seriesName }, i) => <g key={seriesName}>
        <line x1="547" x2="571" y1={99 + i * 20} y2={99 + i * 20} stroke={seriesColors[i]} strokeWidth="2.4" />
        <FigureText small x={578} y={103 + i * 20}>{seriesName}</FigureText>
      </g>)}
    </g>}
    {marker && <circle data-layer="probe" cx={toX(marker.x)} cy={toY(marker.y)} r="4.8" fill="#ffffff" stroke={teal} strokeWidth="2" />}
    {state.caption && <FigureText small x={W / 2} y={405} anchor="middle">{state.caption}</FigureText>}
  </svg>
}

export function TecplotViewport(props: Omit<PlotProps, 'name'>) {
  const { state } = props
  const primary = state.frameMode === 'Tile Contour + XY Line' && state.plotType === 'XY Line' ? { ...state, plotType: '2D Cartesian' as const } : state
  const comparison = state.frameMode === 'Side-by-Side Compare'
  const second = comparison ? { ...state, plotType: state.plotType === 'XY Line' ? '2D Cartesian' as const : state.plotType,
    contour: { ...state.contour, banded: !state.contour.banded } } : { ...state, plotType: 'XY Line' as const }
  const frames = [{ name: primary.plotType === 'XY Line' ? 'Profile A' : 'Flow field A', state: primary }]
  if (state.frameMode !== 'Single Frame') {
    frames.push({ name: comparison ? (second.contour.banded ? 'Banded B' : 'Continuous B') : 'Profile B', state: second })
  }
  return <div className="tp-frames" data-layout={state.frameMode} aria-label="Multi-frame viewport">
    {frames.map((frame) => <figure className="tp-frame" key={frame.name}>
      <figcaption className="tp-frame-bar"><span>{frame.name}</span><span>{frame.state.plotType}</span></figcaption>
      {frame.state.plotType === 'XY Line' ? <XYPlot {...props} {...frame} /> : <FieldPlot {...props} {...frame} />}
    </figure>)}
  </div>
}

