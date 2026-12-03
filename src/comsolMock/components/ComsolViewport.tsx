import { useId, useRef, useState, type PointerEvent } from 'react'
import { EngineeringChart } from '../../components/EngineeringChart'
import type { BusbarEstimate } from '../../calculators/comsolBusbarEstimate'
import { comsolEntities, parameterInfo } from '../../knowledge/comsolLesson'
import { meshPresets, type ComsolModel } from '../../models/comsolLesson'
import { ComsolIcon } from '../ComsolIcons'
import type { PlotMode } from '../comsolModelTree'
import { colorTables, graphicsTools, type Camera, type ColorTable } from '../comsolViewData'

type Vec = [number, number, number]
type Face = { points: Vec[]; fill: string; entity: string; mesh?: boolean }
type ZoomBox = { x: number; y: number; width: number; height: number }
function prism(x: number, y: number, z: number, dx: number, dy: number, dz: number, fill: string, entity: string): Face[] {
  const v: Vec[] = [[x,y,z],[x+dx,y,z],[x+dx,y+dy,z],[x,y+dy,z],[x,y,z+dz],[x+dx,y,z+dz],[x+dx,y+dy,z+dz],[x,y+dy,z+dz]]
  return [[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]].map((indices) => ({ points: indices.map((i) => v[i]), fill, entity, mesh: true }))
}

function bolt([x, y, z]: Vec, radius: number, length: number, alongX: boolean, id: string, fill: string) {
  const rings = [0, length, length + 5].map((d, ring) => Array.from({ length: 12 }, (_, i): Vec => {
    const a = i * Math.PI / 6
    const r = radius * (ring ? 1.3 : 1)
    return alongX ? [x + d, y + Math.cos(a) * r, z + Math.sin(a) * r] : [x + Math.cos(a) * r, y + Math.sin(a) * r, z + d]
  }))
  const result: Face[] = rings.slice(1).flatMap((ring, j) => ring.map((v, i) => {
    const next = (i + 1) % ring.length
    return { points: [rings[j][i], rings[j][next], ring[next], v], fill: i % 3 === 0 ? '#e0e5f1' : fill, entity: id, mesh: true }
  }))
  return [...result, { points: rings[2], fill: '#b5c7dd', entity: id }]
}

function lerp(a: Vec, b: Vec, t: number): Vec {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
}

const plotLabels: Record<PlotMode, [string, string]> = {
  geometry: ['Geometry', 'mm'], mesh: ['Mesh', 'mm'], temperature: ['Temperature', 'K'], potential: ['Electric potential', 'V'],
  isosurface: ['Isothermal surfaces', 'K'], streamline: ['Current density', 'A/m²'], sweep: ['Parametric sweep', 'K'],
  velocity: ['Velocity', 'm/s'], volume: ['Volume temperature', 'K'], slice: ['Temperature slice', 'K'],
  arrows: ['Heat-flow arrows', 'K'], contour: ['Temperature contours', 'K'],
}

export function ComsolViewport({ model, estimate, current, plot, camera, colors, selection, changeCamera, choose, tool, plotId }: {
  model: ComsolModel; estimate: BusbarEstimate; current: boolean; plot: PlotMode; camera: Camera; colors: ColorTable; selection: string;
  changeCamera: (camera: Camera) => void; choose: (id: string) => void; tool: (action: string) => void; plotId: string
}) {
  const uid = useId().replaceAll(':', '')
  const drag = useRef<{ x: number; y: number; camera: Camera; moved: boolean } | null>(null)
  const [zoomBox, setZoomBox] = useState<ZoomBox>()
  const justDragged = useRef(false)
  const fluid = model.physics.includes('Laminar Flow')
  const width = Math.min(78, Math.max(22, model.parameters.wbb || 50))
  const len = Math.min(142, Math.max(50, model.parameters.L || 96))
  const t = Math.min(15, Math.max(2.5, model.parameters.tbb || 5))
  const mesh = plot === 'mesh' && model.meshBuilt
  const field = current && !['geometry', 'mesh', 'sweep'].includes(plot)
  const palette = colorTables[colors]
  const legend = field && model.settings[plotId + '.legend'] !== false
  const opacity = model.settings[plotId + '.opacity']
  const faceOpacity = opacity !== undefined && opacity !== '' ? Math.min(1, Math.max(0.05, Number(opacity) / 100)) : 1
  const select = model.settings[plotId + '.selection']
  const heatColor = (x: number) => palette[Math.max(0, Math.min(5, Math.floor((x + len * 0.5) / len * 6)))]
  const project = ([x,y,z]: Vec): Vec => {
    const u = x * Math.cos(camera.yaw) - y * Math.sin(camera.yaw)
    const depth = x * Math.sin(camera.yaw) + y * Math.cos(camera.yaw)
    const v = depth * Math.sin(camera.pitch) - z * Math.cos(camera.pitch)
    const scale = 2.85 * camera.zoom
    const perspective = model.settings['view.projection'] === 'Perspective preview' ? 1 + depth / 400 : 1
    return [345 + scale * (u * perspective - camera.centerX), 192 + scale * ((v + 15) * perspective - camera.centerY), depth * Math.cos(camera.pitch) + z * Math.sin(camera.pitch)]
  }
  const points = (vs: Vec[]) => vs.map((v) => project(v).slice(0, 2).join(',')).join(' ')
  const line = (vs: Vec[]) => vs.map((v, i) => (i === 0 ? 'M' : 'L') + project(v).slice(0, 2).join(' ')).join(' ')
  const copper = '#cb845e'
  const air = fluid ? prism(-len / 2 - 12,-width / 2 - 9,-10,len + 31,width + 18,60,'#a3c9ef','air') : []
  const hardware = [
    ...bolt([len / 2 + 10,0,32],7.3,10,true,'bolt-1', '#8494ad'),
    ...bolt([-len / 2 + 13,-width / 4,t],6.6,9,false,'bolt-2', '#8494ad'),
    ...bolt([-len / 2 + 13,width / 4,t],6.6,9,false,'bolt-3', '#8494ad'),
  ]
  const tutorialFaces = model.sample !== 'blank' ? [
    ...prism(-len / 2,-width / 2,0,len,width,t,copper,'copper'),
    ...prism(len / 2 - t,-width / 2,t,t,width,43,copper,'copper'), ...hardware,
  ] : []
  const features = model.features.filter((item) => item.parent === 'geometry' && !model.deleted.includes(item.id)).flatMap((item, i) => {
    const size = Math.max(1, Math.min(48, Number(model.settings[item.id + '.size']) || 20))
    const height = Math.max(1, Math.min(42, Number(model.settings[item.id + '.height']) || 12))
    const x = -32 + i * 9 + Math.max(-80, Math.min(80, Number(model.settings[item.id + '.offset']) || 0))
    const y = model.sample === 'blank' ? -16 + i * 7 : -width / 2 - size - 5 - i * 4
    if (item.label.startsWith('Cylinder')) return bolt([x, y, 0], size / 2, height, false, item.id, '#a5adcf')
    return prism(x,y,0,size,size,height,'#a5adcf',item.id)
  })
  const faces = [...air, ...tutorialFaces, ...features].filter((face) => {
    if (camera.clip && face.points.every((point) => point[1] > 0) && face.entity !== 'air') return false
    if (!field || !select || select === 'All domains') return true
    return select === 'Busbar' ? face.entity === 'copper' : select === 'Air channel' ? face.entity === 'air' : face.entity.startsWith('bolt-')
  }).sort((a, b) => {
    const depth = (face: Face) => face.points.reduce((sum, point) => sum + project(point)[2], 0) / face.points.length
    if ((a.entity === 'air') !== (b.entity === 'air')) return a.entity === 'air' ? -1 : 1
    return depth(a) - depth(b)
  })
  const unit = String(model.settings[plotId + '.unit'] ?? plotLabels[plot][1])
  const temperatureOffset = unit === '°C' ? 273.15 : 0
  const range = plot === 'potential' ? [0, model.parameters.Vtot] : plot === 'velocity' ? [0, Number(model.settings['inlet.velocity'] ?? 0.6)]
    : plot === 'streamline' ? [0, estimate.current / (width * t * 1e-6)] : [estimate.min - temperatureOffset, estimate.max - temperatureOffset]
  const selectFace = (entity: string) => {
    if (justDragged.current) return
    choose(camera.mode === 'Domains' ? entity : entity === 'bolt-1' ? 'voltage' : entity.startsWith('bolt-') ? 'ground' : 'convection')
  }
  const selected = (entity: string) => selection === entity || (selection === 'voltage' && entity === 'bolt-1')
    || (selection === 'ground' && ['bolt-2', 'bolt-3'].includes(entity)) || (selection === 'convection' && entity === 'copper')
  const grid = Array.from({ length: 13 }, (_, i) => (i - 6) * 12)
  const meshDensity = 11 - meshPresets.indexOf(model.size)
  const subdivisions = Array.from({ length: meshDensity - 1 }, (_, i) => (i + 1) / meshDensity)
  const section = Number(model.settings['cut-plane.offset']) || 0
  const planePosition = Math.max(-width / 2, Math.min(width / 2, section))
  const dataset = model.settings[plotId + '.dataset']
  function viewPoint(event: PointerEvent<SVGSVGElement>, x: number, y: number) {
    const rect = event.currentTarget.getBoundingClientRect()
    const scale = Math.min(rect.width / 700, rect.height / 382) || 1
    return [(x - rect.left - (rect.width - 700 * scale) / 2) / scale, (y - rect.top - (rect.height - 382 * scale) / 2) / scale]
  }
  function onPointerDown(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0) return
    justDragged.current = false
    drag.current = { x: event.clientX, y: event.clientY, camera, moved: false }
    if (camera.box) event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  return <section className="cs-panel cs-graphics" aria-label="Graphics">
    <div className="cs-panel-heading"><h2>Graphics</h2><span>{plotLabels[plot][0]}</span></div>
    <div className="cs-graphics-tools">{graphicsTools.map(([label, action, symbol]) => <button key={action} aria-label={label} title={label}
      aria-pressed={action === 'Domains' || action === 'Boundaries' ? camera.mode === action :
        ['wire', 'transparent', 'clip', 'light', 'box'].includes(action) ? Boolean(camera[action as keyof Camera]) : undefined} onClick={() => tool(action)}>
      {action === 'snapshot' ? <ComsolIcon name="share" size={17} /> : symbol}
    </button>)}</div>
    <div className="cs-scene">
      {plot === 'sweep' && current && <div className="cs-sweep-chart"><EngineeringChart title="Parametric Sweep" xLabel={estimate.sweepKey + ' (' + parameterInfo[estimate.sweepKey].unit + ')'}
        yLabel="Maximum temperature (K)" series={[{ points: estimate.sweep, color: '#2c857d', name: 'Teaching estimate' }]} /></div>}
      <svg data-comsol-scene="true" role="img" aria-label={plotLabels[plot][0] + ' · Busbar teaching geometry'} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 382"
        style={{ display: plot === 'sweep' && current ? 'none' : undefined, cursor: camera.box ? 'crosshair' : 'grab' }}
        onPointerDown={onPointerDown}
        onPointerMove={(event) => {
          const start = drag.current
          if (!start || !event.buttons) return
          const dx = event.clientX - start.x, dy = event.clientY - start.y
          if (Math.abs(dx) + Math.abs(dy) < 3 && !start.moved) return
          start.moved = true
          if (start.camera.box) {
            const [x1, y1] = viewPoint(event, start.x, start.y), [x2, y2] = viewPoint(event, event.clientX, event.clientY)
            setZoomBox({ x: Math.min(x1, x2), y: Math.min(y1, y2), width: Math.abs(x2 - x1), height: Math.abs(y2 - y1) })
          } else changeCamera({ ...start.camera, yaw: start.camera.yaw + dx * 0.012, pitch: start.camera.pitch + dy * 0.012 })
        }}
        onPointerUp={() => {
          justDragged.current = !!drag.current?.moved
          if (drag.current?.camera.box && zoomBox && zoomBox.width > 8 && zoomBox.height > 8) {
            const scale = 2.85 * camera.zoom
            changeCamera({ ...camera, zoom: Math.min(4, camera.zoom * Math.min(700 / zoomBox.width, 382 / zoomBox.height)),
              centerX: camera.centerX + (zoomBox.x + zoomBox.width / 2 - 345) / scale,
              centerY: camera.centerY + (zoomBox.y + zoomBox.height / 2 - 192) / scale, box: false })
          }
          drag.current = null
          setZoomBox(undefined)
        }} onPointerCancel={() => { drag.current = null; setZoomBox(undefined) }} onPointerLeave={() => { if (!camera.box) drag.current = null }}>
        <defs>
          <linearGradient id={uid + 'bg'} x2="0" y2="1"><stop stopColor="#e6eff8"/><stop offset=".6" stopColor="#f7fafd"/><stop offset="1" stopColor="#fff"/></linearGradient>
          <linearGradient id={uid + 'color'} x2="0" y2="1">{[...palette].reverse().map((color, i) => <stop key={color} offset={i / 5} stopColor={color} />)}</linearGradient>
          <linearGradient id={uid + 'field'}>{palette.map((color, i) => <stop key={color} offset={i / 5} stopColor={color} />)}</linearGradient>
        </defs>
        <rect data-scene-background="true" width="700" height="382" fill={'url(#' + uid + 'bg)'} />
        {model.settings['view.grid'] !== false && <g stroke="#9bb1c0" strokeOpacity=".34" strokeWidth=".65" fill="none">{grid.map((n) => <path key={n} d={line([[-90,n,-15],[90,n,-15]]) + line([[n,-75,-15],[n,75,-15]])} />)}</g>}
        {faces.map((face, i) => {
          const x = face.points.reduce((sum, point) => sum + point[0], 0) / face.points.length
          const a = face.points
          const fill = face.entity === 'air' || !field ? face.fill : face.entity === 'copper' && a.some((p) => p[0] < x - 15) ? 'url(#' + uid + 'field)' : heatColor(x)
          const highlighted = selected(face.entity)
          return <g key={i} onClick={() => selectFace(face.entity)} style={{ cursor: 'pointer' }}>
            <polygon points={points(a)} fill={camera.wire ? 'none' : highlighted ? '#2563eb' : fill}
              fillOpacity={face.entity === 'air' ? 0.16 : (camera.transparent ? 0.42 : camera.light ? 0.98 : 0.78) * faceOpacity}
              stroke={highlighted ? '#1d4ed8' : '#45546d'} strokeOpacity={highlighted ? 1 : 0.68} strokeWidth={highlighted ? 1.6 : 0.85} />
            {mesh && face.mesh && a.length === 4 && <g fill="none" stroke="#243847" strokeWidth=".55" opacity=".8">
              {subdivisions.map((n) => <path key={n} d={line([lerp(a[0],a[1],n),lerp(a[3],a[2],n)]) + line([lerp(a[0],a[3],n),lerp(a[1],a[2],n)]) + line([lerp(a[0],a[3],n),lerp(a[1],a[2],Math.min(n+1/meshDensity,1))])} />)}
            </g>}
          </g>
        })}
        {(camera.clip || (field && (dataset === 'Cut Plane 1' || ['slice', 'isosurface', 'contour', 'volume'].includes(plot)))) && <g opacity=".64">
          {Array.from({ length: camera.clip || plot === 'slice' || dataset === 'Cut Plane 1' ? 1 : Math.max(1, Math.min(6, Number(model.settings[plotId + '.levels']) || 3)) }, (_, i) => <polygon key={i}
            points={points([[-len/2 + i*len/12,planePosition,-8],[len/2 - i*len/18,planePosition,-8],[len/2 - i*len/18,planePosition,52-i*7],[-len/2 + i*len/12,planePosition,52-i*7]])}
            fill={camera.clip ? '#78c2e7' : palette[i]} fillOpacity=".3" stroke={palette[i]} strokeDasharray="4 3" />)}
        </g>}
        {field && dataset === 'Cut Line 3D 1' && <path d={line([[-len/2,0,t+1],[len/2,0,t+1]])} fill="none" stroke="#384e85" strokeDasharray="4 3" strokeWidth="2" />}
        {field && ['velocity', 'arrows', 'streamline'].includes(plot) && <g fill="none" stroke="#147d93" strokeWidth="2.1" opacity=".86">
          {[-18,-9,0,9,18].map((y) => <path key={y} d={line([[-len/2-9,y,14],[-len/4,y,9],[len/4,y,9],[len/2-8,y,31]]) + line([[len/2-16,y-3,27],[len/2-8,y,31],[len/2-18,y+3,32]])} />)}
        </g>}
        {legend && <g fontFamily="system-ui" fontSize="12" fill="#33435d"><text x="590" y="101">{unit}</text>
          <rect x="590" y="112" width="12" height="124" rx="2" fill={'url(#' + uid + 'color)'}/>
          {[1, 0.75, 0.5, 0.25, 0].map((n) => <text key={n} x="609" y={240 - n * 124}>{Number((range[0] + n * (range[1] - range[0])).toPrecision(4))}</text>)}
        </g>}
        <g fontFamily="system-ui" fontWeight="700" fontSize="11">
          {([[1,0,0,'x','#be5a50'],[0,1,0,'y','#3a9067'],[0,0,1,'z','#4669b8']] as const).map(([x,y,z,label,color]) => {
            const origin = project([0,0,0]), end = project([x*9,y*9,z*9])
            const dx = (end[0]-origin[0])/camera.zoom, dy = (end[1]-origin[1])/camera.zoom
            return <g key={label} fill={color}><path d={'M55 328l' + dx + ' ' + dy} stroke={color} strokeWidth="2.6" /><text x={52 + dx} y={324 + dy}>{label}</text></g>
          })}
          <circle cx="55" cy="328" r="3" fill="#345369" />
        </g>
        <text x="676" y="356" textAnchor="end" fontFamily="system-ui" fontSize="11" fill="#4b657c">CFD Assistant · COMSOL 6.3 教学视口</text>
        {zoomBox && <rect x={zoomBox.x} y={zoomBox.y} width={zoomBox.width} height={zoomBox.height} fill="#bde8f6" fillOpacity=".25" stroke="#337c9e" strokeDasharray="5 3" />}
      </svg>
      <div className="cs-scene-caption"><span>{current ? '教学估算' : plot === 'geometry' ? '几何预览' : '预览 · 运行 Compute 生成结果'}</span>
        <span>{comsolEntities.find((item) => item.id === selection)?.title ?? camera.mode}</span></div>
    </div>
  </section>
}
