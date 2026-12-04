import { useEffect, useId, useRef, type Dispatch } from 'react'
import { IcepakIcon } from '../IcepakIcons'
import type { Action, Coordinates, SceneObject, SimState } from '../icepakSimState'

const views: Record<string,[number,number]> = { Iso:[-32,24], '+X':[-90,0], '-X':[90,0], '+Y':[0,90], '-Y':[0,-90], '+Z':[0,0], '-Z':[180,0] }
const colors: Record<string,string> = { cabinet:'#427393', pcb:'#109889', fan:'#3e88ca', grille:'#9971cc', block:'#aa7e59', 'heat-sink':'#7d879e' }
const rad = Math.PI / 180
const sides = [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]

function projector(state: SimState, orientation: string) {
  const [baseYaw,basePitch] = views[orientation] ?? views.Iso
  const yaw = (baseYaw + state.camera.yaw)*rad
  const pitch = (basePitch + state.camera.pitch)*rad
  const spin = state.camera.spin*rad
  return ([a,b,c]: Coordinates): Coordinates => {
    const x = Math.cos(yaw)*a + Math.sin(yaw)*c
    const z = -Math.sin(yaw)*a + Math.cos(yaw)*c
    const y = Math.cos(pitch)*b - Math.sin(pitch)*z
    return [x*Math.cos(spin)-y*Math.sin(spin),x*Math.sin(spin)+y*Math.cos(spin),Math.sin(pitch)*b+Math.cos(pitch)*z]
  }
}

function Graphics({ state, orientation, dispatch }: { state: SimState; orientation: string; dispatch: Dispatch<Action> }) {
  const gradientId = useId()
  const rotate = projector(state,orientation)
  const cabinet = state.project.objects.find((item) => item.type === 'cabinet')
  const center = cabinet?.origin.map((value,index) => value + cabinet.size[index]/2) ?? [.10,.05,.10]
  const scale = state.camera.zoom * 340 / Math.max(...(cabinet?.size ?? [.2]))
  const project = (point: Coordinates): Coordinates => {
    const [x,y,z] = rotate([point[0]-center[0],point[1]-center[1],point[2]-center[2]])
    return [400+x*scale,255-y*scale,z]
  }
  const at = (relative: Coordinates) => relative.map((value,index) => (cabinet?.origin[index] ?? 0) + value*(cabinet?.size[index] ?? .2)) as Coordinates
  const stringify = (points: Coordinates[]) => points.map(([x,y]) => x + ',' + y).join(' ')
  const line = (start: Coordinates,end: Coordinates) => stringify([project(start),project(end)])
  const settings = state.project.settings
  const objects = state.project.objects.filter(({ name,status,type }) => status === 'active' && !state.hidden.includes(type)
    && settings[name + ':model/create/' + type + '/info:visible'] !== '')
  const solids = objects.flatMap((object) => {
    if (object.type !== 'pcb') return [object]
    const prefix = object.name + ':model/create/pcb/properties:'
    const count = Math.min(32,Math.max(1,Number(settings[prefix + 'rack-count'] ?? 4) || 4))
    const inputSpacing = Number(settings[prefix + 'rack-spacing'] ?? .0125)
    const spacing = Number.isFinite(inputSpacing) && inputSpacing > 0 ? inputSpacing : .0125
    return Array.from({ length:count },(_,index): SceneObject => ({
      ...object,origin:[object.origin[0],object.origin[1],object.origin[2]+index*spacing],
    }))
  })
  const faces = solids.flatMap((object,index) => {
    const corners = Array.from({ length:8 },(_,corner) => project(object.origin.map((value,axis) =>
      value + (corner & 2**axis ? object.size[axis] : 0)) as Coordinates))
    return sides.map((side,sideIndex) => {
      const points = side.map((point) => corners[point])
      const depth = points.reduce((sum,point) => sum + point[2],0)/4
      const [a,b,c] = points
      const front = (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]) < 0
      return { points,depth,key:index + '-' + sideIndex,object,front }
    })
  }).sort((a,b) => b.depth - a.depth)
  const cut = state.cutPosition / 100
  const axisIndex = { X:0,Y:1,Z:2 }[state.cutAxis] ?? 2
  const onPlane = (a: number,b: number) => at((axisIndex === 0 ? [cut,a,b] : axisIndex === 1 ? [a,cut,b] : [a,b,cut]) as Coordinates)
  const density = state.meshPreset === 'fine' ? 23 : state.meshPreset === 'normal' ? 15 : 8
  const explicitProbe = ['X','Y','Z'].map((axis) => settings['post/point:origin' + axis])
  const probePoint = explicitProbe.every((value) => typeof value === 'string' && value.trim() && Number.isFinite(Number(value)))
    ? explicitProbe.map(Number) as Coordinates
    : at([.57,.38,.68])
  const planeOverlay = state.overlays.includes('planeCut') && !state.welcome

  return <svg viewBox="0 0 800 510" role="img" aria-label={'3D teaching viewport · ' + orientation}
    data-orientation={orientation} data-shading={state.shading} data-mesh={state.display.mesh ? state.meshPreset : 'off'}
    data-cut-axis={state.cutAxis} data-cut-position={state.cutPosition}>
    <defs><linearGradient id={gradientId}><stop stopColor="#f5d149" /><stop offset="1" stopColor="#d35146" /></linearGradient></defs>
    {state.display.grid && !state.welcome && <g stroke="#527d9c" opacity=".24" fill="none">
      {Array.from({ length:13 },(_,index) => {
        const step = -.4 + index*.15
        return <g key={index}><polyline points={line(at([step,0,-.4]),at([step,0,1.4]))} /><polyline points={line(at([-.4,0,step]),at([1.4,0,step]))} /></g>
      })}
    </g>}
    {!state.welcome && faces.map(({ points,key,object,front }) => {
      if (state.shading === 'hidden' && !front) return null
      const selected = object.name === state.selected
      const wire = state.shading === 'wire' || state.shading === 'hidden' || (state.shading === 'selected' && !selected)
      const color = colors[object.type] ?? '#657ea2'
      const hot = state.overlays.includes('objectFace') && object.type === 'pcb'
      return <polygon key={key} points={stringify(points)}
        fill={wire ? 'none' : hot ? 'url(#' + gradientId + ')' : color}
        fillOpacity={object.type === 'cabinet' ? '.10' : front ? '.91' : '.63'}
        stroke={selected ? '#12456b' : state.shading === 'solid' && !wire ? 'none' : color}
        strokeWidth={selected ? 2 : 1.15} pointerEvents={object.type === 'cabinet' ? 'stroke' : 'visiblePainted'}
        onClick={() => dispatch({type:'select',value:object.name})}><title>{object.name}</title></polygon>
    })}
    {!state.welcome && objects.filter(({type}) => type === 'fan' || type === 'grille').map((object) => {
      const [a,b,c] = object.origin
      const [dx,dy,dz] = object.size
      const atFace = (y:number,z:number) => project([a + dx/2,b + y*dy,c + z*dz])
      const outline = object.type === 'fan' && Array.from({length:32},(_,index) => {
        const angle = index * Math.PI / 16
        return atFace(.5+.39*Math.cos(angle),.5+.39*Math.sin(angle))
      })
      return <g key={object.name} stroke="#10374f" fill="none" strokeWidth={1.6} opacity=".8" pointerEvents="none">
        {outline ? <>
          <polygon points={stringify(outline)} />
          {[0,1,2].map((index) => {
            const angle = index * 2*Math.PI / 3
            const endpoint = atFace(.5+.36*Math.cos(angle),.5+.36*Math.sin(angle))
            const center = atFace(.5,.5)
            const control = atFace(.5+.26*Math.cos(angle+.43),.5+.26*Math.sin(angle+.43))
            return <path key={index} d={'M' + stringify([center]) + ' Q' + stringify([control,endpoint])} strokeWidth="3" />
          })}
        </> : Array.from({length:5},(_,index) => <polyline key={index}
          points={stringify([atFace((index+1)/6,.1),atFace((index+1)/6,.9)])} />)}
      </g>
    })}
    {!state.welcome && state.display.names && objects.map((object) => {
      const [x,y] = project(object.origin.map((value,index) => value + object.size[index]/2) as Coordinates)
      return <text key={object.name} x={x} y={y} className="ip-graphic-label">{object.name}</text>
    })}
    {!state.welcome && state.display.mesh && <g stroke="#2d5c88" strokeWidth=".9" fill="none">
      {state.meshStyle === 'Surface' && <polygon points={stringify([[0,0],[1,0],[1,1],[0,1]].map(([a,b]) => project(onPlane(a,b))))} fill="#709ddf" fillOpacity=".18" />}
      {Array.from({ length:density + 1 },(_,index) => {
        const t = index/density
        return <g key={index}><polyline points={line(onPlane(0,t),onPlane(1,t))} /><polyline points={line(onPlane(t,0),onPlane(t,1))} /></g>
      })}
    </g>}
    {planeOverlay && settings['post/plane-cut:contours'] === 'yes' && <polygon
      points={stringify([[0,0],[1,0],[1,1],[0,1]].map(([a,b]) => project(onPlane(a,b))))}
      fill={'url(#' + gradientId + ')'} fillOpacity=".3" />}
    {planeOverlay && settings['post/plane-cut:vectors'] !== '' && <g stroke="#087478" fill="none" strokeWidth="3">
      {Array.from({ length:20 },(_,index) => {
        const x = .1 + (index % 5)*.18
        const y = .12 + Math.floor(index/5)*.17
        return <polyline key={index} points={stringify([[x,y],[x+.1,y],[x+.067,y+.045],[x+.1,y],[x+.067,y-.045]].map(([a,b]) => project(onPlane(a,b))))} />
      })}
    </g>}
    {!state.welcome && state.overlays.includes('isosurface') && <g fill="#d96962" opacity=".35">
      {Array.from({length:7},(_,index) => {
        const [x,y] = project(at([.48+.04*index,.31+.07*index,.64]))
        return <ellipse key={index} cx={x} cy={y} rx={26+index*4} ry={10+index*3} />
      })}
    </g>}
    {!state.welcome && (state.overlays.includes('pointProbe') || state.overlays.includes('surfaceProbe') || state.overlays.includes('minMax')) &&
      (state.overlays.includes('minMax') ? [[.25,.2,.35,'Min'],[.69,.46,.74,'Max']] : [[.57,.38,.68,'Probe']]).map(([a,b,c,label]) => {
        const [x,y] = project(label === 'Probe' && state.overlays.includes('pointProbe') ? probePoint : at([Number(a),Number(b),Number(c)]))
        return <g key={label}><circle cx={x} cy={y} r="6" fill="#f8bb4e" stroke="#6b3d15" /><text x={x+9} y={y-6} className="ip-graphic-label">{label} · 示意</text></g>
      })}
    {state.display.rulers && <g stroke="#5d7592" fontSize="12" fill="#344a61">
      <path d="M120 458H680" />{Array.from({length:9},(_,index) => <g key={index}>
        <path d={'M'+(120+70*index)+' 453v10'} /><text x={120+70*index} y="482" stroke="none">{Number(((cabinet?.size[0] ?? .2)*index/8).toPrecision(3))} m</text>
      </g>)}
    </g>}
    {state.display.axes && <g transform="translate(58 443)" pointerEvents="none">
      {(['X','Y','Z'] as const).map((axis,index) => {
        const [a,b] = rotate([+(index===0),+(index===1),+(index===2)])
        const color = ['#a72a43','#176549','#124b9e'][index]
        const length = Math.hypot(a,b)
        if (length < .12) return null
        const angle = Math.atan2(-b,a) / rad
        return <g key={axis} stroke={color} fill={color}>
          <line x2={a*32} y2={-b*32} strokeWidth="3" />
          <path d="M0 0l-8 -4v8z" transform={`translate(${a*37} ${-b*37}) rotate(${angle})`} />
          <text x={a*37 + a/length*11} y={-b*37 - b/length*11} textAnchor="middle" dominantBaseline="central"
            stroke="none" fontWeight="700" fontSize="15">{axis}</text>
        </g>
      })}
      <circle r="4.5" fill="#f4faff" stroke="#21445b" strokeWidth="2" />
    </g>}
    {!state.welcome && state.overlays.includes('objectFace') && <g fontSize="13" fill="#26394f">
      <rect x="645" y="392" width="100" height="7" rx="3" fill={'url(#' + gradientId + ')'} /><text x="645" y="419">温度色标 · 示意</text>
    </g>}
  </svg>
}

export function IcepakViewport({ state, dispatch, welcome }: {
  state: SimState; dispatch: Dispatch<Action>; welcome: (kind: string) => void
}) {
  const drag = useRef<{ x:number;y:number } | null>(null)
  const welcomeAction = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (state.welcome) welcomeAction.current?.focus({ preventScroll: true })
  }, [state.welcome])
  const orientations = state.camera.four ? [state.camera.orientation,'-X','+Y','-Z'] : [state.camera.orientation]

  return <section className="ip-viewport" aria-label="Graphics">
    <div className={'ip-graphics ' + (state.camera.four ? 'ip-graphics-four' : '')}
      onPointerDown={(event) => {
        if (state.welcome || event.button !== 0) return
        drag.current = { x:event.clientX,y:event.clientY }
      }}
      onPointerMove={(event) => {
        if (!drag.current || !event.buttons) { drag.current = null; return }
        dispatch({ type:'rotate',yaw:(event.clientX-drag.current.x)*.35,pitch:(event.clientY-drag.current.y)*.35 })
        drag.current = { x:event.clientX,y:event.clientY }
      }}
      onPointerUp={() => { drag.current = null }} onPointerLeave={() => { drag.current = null }}>
      {orientations.map((orientation,index) => <div key={index} className="ip-graphic-cell">
        {state.camera.four && <span>{orientation}</span>}<Graphics state={state} dispatch={dispatch} orientation={orientation} />
      </div>)}
    </div>
    {state.display.brand && <div className="ip-viewport-edition"><strong>CFD Assistant</strong><span>Icepak 2024 R2 教学视口</span></div>}
    <div className="ip-viewport-status">
      <span>{state.welcome ? '未打开项目' : state.project.name}</span>
      {state.display.mesh && <span>{state.meshReady ? '网格示意' : '截面预览'}</span>}
      {state.overlays.length > 0 && <span>结果为示意</span>}
      <strong>{state.camera.orientation}</strong>
      <button type="button" aria-label="Zoom out" onClick={() => dispatch({type:'orient',value:'out'})}>−</button>
    </div>
    {state.welcome && <div className="ip-welcome-scrim">
      <section className="ip-welcome" role="dialog" aria-modal="true" aria-labelledby="ip-welcome-title"
        onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); welcome('quit') } }}>
        <header>
          <IcepakIcon name="app-badge" /><h2 id="ip-welcome-title">Welcome to Icepak</h2>
          <button type="button" aria-label="Close welcome" onClick={() => welcome('quit')}>×</button>
        </header>
        <div className="ip-welcome-body">
          <p>Open an existing project, create a new one, or unpack a teaching archive.</p>
          <p className="ip-muted">教学归档使用 JSON 格式。</p>
          <div className="ip-welcome-actions">
            {[['Existing','open','open'],['New','new','welcome-new'],['Unpack','unpack','unpack'],['Quit','quit','quit']].map(([name,kind,icon]) =>
              <button type="button" key={kind} ref={kind === 'open' ? welcomeAction : undefined} onClick={() => welcome(kind)}><IcepakIcon name={icon} />{name}</button>)}
          </div>
        </div>
      </section>
    </div>}
  </section>
}
