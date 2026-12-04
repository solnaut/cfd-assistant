import { useMemo, useRef, useState, type RefObject } from 'react'
import { estimateSpaceClaimGeometry } from '../calculators/spaceclaimGeometryEstimate'
import { defects } from '../knowledge/spaceclaimLesson'
import { type Preferences } from '../knowledge/spaceclaimReference/dialogLessons'
import { type SelectionFilter } from '../knowledge/spaceclaimReference/catalog'
import { defectKeys, type CadMode, type Face, type NodeId, type SpaceClaimLesson } from '../models/spaceclaimLesson'
import { SpaceClaimIcon } from './SpaceClaimIcons'
import { buildScene, enclosureSegments, isNodeVisible, projectPoint, type Camera, type DisplayStyle, type Point3 } from './spaceclaimScene'
import { type ToolGuideItem } from './spaceclaimToolOptions'

export type ViewDisplay = {
  style: DisplayStyle; perspective: boolean; grid: boolean; edges: boolean; axes: boolean; origin: boolean; palette: string; clip: boolean
}
export type SketchMark = { tool: string; points: [number, number][] }
export type CommandPreview = { name: string; value: number; scope: string; note: string }

const viewportTools = ['Spin', 'Pan', 'Zoom In', 'Zoom Out', 'Home', 'Shaded', 'Wireframe', 'Section Mode', 'Sketch Mode', '3D Mode', 'Image Snapshot']
const markPositions: Record<typeof defectKeys[number], Point3> = { gaps: [-0.38, -1, 0.6], extraEdges: [0.2, -1, 0.15], smallRounds: [0.36, -1, 0.7], interferences: [0.05, 0, 1.5] }

export function SpaceClaimViewport({ svgRef, model, mode, camera, setCamera, display, filter, pick, chooseFace,
  node, preferences, activeTool, onTool, sketch, addPoint, preview, guides, onGuide }: {
  svgRef: RefObject<SVGSVGElement | null>; model: SpaceClaimLesson; mode: CadMode; camera: Camera
  setCamera: (value: Camera) => void; display: ViewDisplay; filter: SelectionFilter | ''; pick: Face | ''
  chooseFace: (face: Face) => void; node: NodeId; preferences: Preferences; activeTool: string
  onTool: (tool: string) => void; sketch: SketchMark[]; addPoint: (point: [number, number]) => void; preview: CommandPreview | null
  guides: ToolGuideItem[]; onGuide: (guide: ToolGuideItem) => void
}) {
  const drag = useRef<{ x: number; y: number; camera: Camera; moved: boolean } | null>(null)
  const [activeGuideId, setActiveGuideId] = useState('')
  const showToolGuides = preferences.popular_toolGuides !== false
  const section = mode === 'Section Mode'
  const isSketch = mode === 'Sketch Mode'
  const geometry = useMemo(() => buildScene(model, section, display.palette), [model, section, display.palette])
  const { L_main, D_inlet, t_wall } = model.parameters
  const metrics = estimateSpaceClaimGeometry(model)
  const project = (point: Point3) => projectPoint(point, camera, L_main, display.perspective)
  const visibleFaces = geometry.map((face) => {
    const coords = face.points.map(project)
    return { ...face, coords, depth: coords.reduce((total, point) => total + point[2], 0) / coords.length }
  }).sort((a, b) => b.depth - a.depth)
  const enclosure = isNodeVisible(model, 'enclosure') ? enclosureSegments(model) : []
  const sensitivity = preferences.Navigation === 'Low' ? 0.005 : preferences.Navigation === 'High' ? 0.016 : 0.009
  const zoom = (by: number) => setCamera({ ...camera, scale: Math.min(3.5, Math.max(0.35, camera.scale * by)) })
  const line = (a: Point3, b: Point3, color: string, width: number, key: string | number, dash?: string) => {
    const p = project(a)
    const q = project(b)
    return <line key={key} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={width} strokeDasharray={dash} />
  }
  const openRadius = D_inlet / 2 + t_wall
  const selection = (face: typeof visibleFaces[number]) => {
    if (pick === 'solid_housing') return face.body === 'housing'
    if (pick === 'fluid_zone') return face.body === 'fluid'
    if (pick) return face.face === pick
    if (filter === 'Bodies') return node === 'document' || node === face.body
    if (filter === 'Faces') return Boolean(face.face)
    if (filter === 'Coaxial Faces') return face.face === 'inlet_main' || face.face === 'outlet'
    if (filter === 'Small Faces') return face.body === 'bolts' || face.body === 'bonnet'
    return false
  }

  return <section className="sc-viewport" aria-label="CAD viewport" data-theme={preferences.Appearance}>
    <div className="sc-viewport-head"><span>CFD Assistant · SpaceClaim 2024 R2 教学视口</span><strong>{mode} · {activeTool}</strong></div>
    <div className="sc-viewport-tools" aria-label="Viewport tools">{viewportTools.map((tool) =>
      <button type="button" key={tool} aria-label={tool} title={tool} onClick={() => onTool(tool)}
        aria-pressed={tool === mode || tool === display.style || tool === activeTool}><SpaceClaimIcon name={tool} /></button>)}</div>
    <div className="sc-stage-wrap">
      {showToolGuides && guides.length > 0 && <div className="sc-tool-guides" aria-label="Tool guides">
        <span className="sc-tool-guides-title">Tool Guides</span>
        {guides.map((guide, idx) => <button type="button" key={guide.id}
          aria-pressed={(activeGuideId || guides[0].id) === guide.id}
          title={guide.label + ' · ' + guide.zh}
          onClick={() => { setActiveGuideId(guide.id); onGuide(guide) }}>
          <span className="sc-guide-step">{idx + 1}</span>
          <span>{guide.label}</span>
        </button>)}
      </div>}
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" className="sc-scene" viewBox="0 0 700 390" role="region"
      aria-label="T-Junction Valve Manifold" tabIndex={0} onWheel={(event) => zoom(event.deltaY < 0 ? 1.08 : 0.92)}
      onPointerDown={(event) => {
        if (event.button !== 0 && event.button !== 1) return
        drag.current = { x: event.clientX, y: event.clientY, camera, moved: false }
      }} onPointerMove={(event) => {
        const start = drag.current
        if (!start || isSketch || !event.buttons) return
        const dx = event.clientX - start.x
        const dy = event.clientY - start.y
        if (Math.abs(dx) + Math.abs(dy) < 4 && !start.moved) return
        start.moved = true
        if (!event.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.setPointerCapture?.(event.pointerId)
        setCamera(activeTool === 'Pan' || event.shiftKey || event.buttons === 4
          ? { ...start.camera, x: start.camera.x + dx, y: start.camera.y + dy }
          : { ...start.camera, yaw: start.camera.yaw + dx * sensitivity, pitch: Math.max(-1.57, Math.min(1.57, start.camera.pitch + dy * sensitivity)) })
      }} onPointerUp={(event) => {
        if (isSketch && drag.current) {
          const transform = event.currentTarget.getScreenCTM()
          if (transform) {
            const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(transform.inverse())
            const snap = Number.parseInt(preferences.Snap) || 1
            addPoint([Math.round(p.x / snap) * snap, Math.round(p.y / snap) * snap])
          }
        }
        drag.current = null
      }} onPointerCancel={() => { drag.current = null }}
      onKeyDown={(event) => {
        const key = event.key
        if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', '+', '=', '-', 'Home'].includes(key)) return
        event.preventDefault()
        if (key === 'Home') onTool('Home')
        else if (key === '+' || key === '=' || key === '-') zoom(key === '-' ? 0.88 : 1.14)
        else setCamera({ ...camera, yaw: camera.yaw + (key === 'ArrowLeft' ? -0.12 : key === 'ArrowRight' ? 0.12 : 0),
          pitch: Math.min(1.57, Math.max(-1.57, camera.pitch + (key === 'ArrowUp' ? 0.12 : key === 'ArrowDown' ? -0.12 : 0))) })
      }}>
      <defs>
        <pattern id="sc-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.18" /></pattern>
        <pattern id="sc-cut" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#c6ae85" /><path d="M0 0V5" stroke="#645c59" /></pattern>
        <clipPath id="sc-volume-clip"><rect x="150" y="68" width="400" height="254" rx="10" /></clipPath>
      </defs>
      <rect className="sc-svg-background" width="700" height="390" fill={preferences.Appearance === 'Light' ? '#e6eef2' : preferences.Appearance === 'Slate' ? '#273944' : '#111e2a'} />
      {(display.grid || isSketch) && <rect width="700" height="390" fill="url(#sc-grid)" />}
      {isSketch ? <g className="sc-sketch" stroke="#59d7d5" fill="none" strokeWidth="2">
        <path d="M0 195H700M350 0V390" strokeDasharray="5 5" opacity=".55" />
        {sketch.map(({ tool, points }, index) => {
          const [[x, y], end] = points
          if (!end) return <circle key={index} cx={x} cy={y} r="3" fill="#ffbf6e" />
          if (tool === 'Circle') return <circle key={index} cx={x} cy={y} r={Math.hypot(end[0] - x, end[1] - y)} />
          if (tool === 'Rectangle') return <rect key={index} x={Math.min(x, end[0])} y={Math.min(y, end[1])} width={Math.abs(x - end[0])} height={Math.abs(y - end[1])} />
          if (tool === 'Spline') return <path key={index} d={'M' + x + ' ' + y + ' Q' + x + ' ' + end[1] + ' ' + end.join(' ')} />
          return <line key={index} x1={x} y1={y} x2={end[0]} y2={end[1]} />
        })}
      </g> : <g clipPath={display.clip ? 'url(#sc-volume-clip)' : undefined}>
        {isNodeVisible(model, 'planes') && <polygon points={([[-L_main / 2, -55, 0], [L_main / 2, -55, 0], [L_main / 2, 55, 0], [-L_main / 2, 55, 0]] as Point3[])
          .map(project).map(([x, y]) => x + ',' + y).join(' ')} fill="#9a79c0" opacity=".23" />}
        {enclosure.map(([a, b], i) => line(a, b, '#57c4c2', 1.1, 'shell' + i, '5 4'))}
        {visibleFaces.map((face, index) => {
          const highlighted = selection(face)
          const conformal = metrics.conformalFaces && face.rim && (face.face === 'outlet' || model.shareTopology === 'Share' && face.face)
          const wire = display.style === 'Wireframe'
          return <polygon key={index} data-face={face.face} data-highlighted={highlighted || undefined}
            points={face.coords.map(([x, y]) => x.toFixed(2) + ',' + y.toFixed(2)).join(' ')}
            fill={wire ? 'none' : highlighted ? '#55e9db' : face.color === '#c8a980' ? 'url(#sc-cut)' : face.color}
            fillOpacity={display.style === 'Transparent' ? 0.18 : face.opacity}
            stroke={conformal ? face.body === 'fluid' ? '#43f4e5' : '#e783ef' : highlighted ? '#99f6ed'
              : wire || filter === 'Edges' ? '#79a8c3' : display.edges || display.style === 'Hidden Line Removed' ? '#33576e' : face.color}
            strokeWidth={conformal ? 1.3 : wire || filter === 'Edges' ? 0.55 : display.edges ? 0.48 : 0.32}
            strokeOpacity={face.opacity ? 0.58 : 0.86}
            onClick={face.face ? () => chooseFace(face.face as Face) : undefined} />
        })}
        {(preferences.Advanced === 'Yes' || filter === 'Small Rounds') && isNodeVisible(model, 'housing') && defectKeys.filter((key) => model.defects[key] > 0).map((key) => {
          const [u, v, w] = markPositions[key]
          const [x, y] = project([u * L_main, v * openRadius, w * openRadius])
          return <g key={key} data-defect={key}><title>{defects[key].label} · {model.defects[key]}</title><circle cx={x} cy={y} r="8" fill="#30231b" stroke="#f1b760" strokeWidth="2" />
            <text x={x} y={y + 3.5} textAnchor="middle" fill="#ffe2ac" fontSize="10">{model.defects[key]}</text></g>
        })}
        {display.origin && (() => { const [x, y] = project([0, 0, 0]); return <circle cx={x} cy={y} r="5" fill="#ecb265" /> })()}
        {preview && <g fill="none" stroke="#f1bc69" strokeWidth="2" strokeDasharray="5 4" opacity=".88">
          <ellipse cx={350 + camera.x} cy={225 + camera.y} rx={Math.min(290, 36 + preview.value * 2)} ry={preview.scope === 'Faces' ? 28 : 62} />
          <path d="M350 224v-75l-7 12m7-12 7 12" />
        </g>}
      </g>}
      {display.axes && <g transform="translate(43 339)" fill="none" strokeWidth="2.8">
        <path d="M0 0l29 9" stroke="#d77a7a" /><path d="M0 0l-21 12" stroke="#6fc9aa" /><path d="M0 0v-28" stroke="#72a5ed" />
        <g stroke="none" fill="currentColor" fontSize="11"><text x="32" y="13">X</text><text x="-30" y="23">Y</text><text x="-3" y="-32">Z</text></g>
      </g>}
      {section && <text x="350" y="370" textAnchor="middle" fill="currentColor" fontSize="13">X–Z · 纵向半剖</text>}
      {preview && <text x="350" y="350" textAnchor="middle" fill="#ecb265" fontSize="13">{preview.note || [preview.name, preview.value, preview.scope].join(' · ')}</text>}
    </svg>
    </div>
    <div className="sc-viewport-footer"><span>{pick || filter || 'T-Junction Valve Manifold'}</span><span>{Math.round(camera.scale * 100)}% · {display.perspective ? 'Perspective' : 'Orthographic'}</span></div>
  </section>
}

