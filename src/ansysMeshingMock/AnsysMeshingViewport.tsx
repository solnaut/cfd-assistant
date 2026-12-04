import { useEffect, useMemo, useRef, useState } from 'react'
import type { MeshEstimate, MeshingCase, Metric, SectionPlane } from '../models/ansysMeshingLesson'
import { downloadMeshingFile } from './meshingPersistence'

type Vector = readonly [number,number,number]
type Camera = {yaw:number;pitch:number;zoom:number}
const views:Record<string,Camera> = {
  Iso:{yaw:-0.32,pitch:0.54,zoom:1},
  Front:{yaw:0,pitch:0,zoom:1},
  Back:{yaw:Math.PI,pitch:0,zoom:1},
  Top:{yaw:0,pitch:Math.PI/2,zoom:1},
  Bottom:{yaw:0,pitch:-Math.PI/2,zoom:1},
  Right:{yaw:Math.PI/2,pitch:0,zoom:1},
  Left:{yaw:-Math.PI/2,pitch:0,zoom:1},
}
const palettes = ['#2453a0','#227da9','#24a6a5','#65c498','#c3d480','#ebba68','#df8360','#d14c56']
const lerp = (min:number,max:number,fraction:number)=>min+(max-min)*fraction
interface Surface {points:Vector[];shade:number;zone:string;sample:number;wire?:boolean;layer?:boolean}
interface Props {
  model:MeshingCase;estimate:MeshEstimate;metric:Metric;section:SectionPlane;mesh:boolean;quality:boolean;style:string
  view:{name:string;serial:number};pick:string;grid:boolean;light:boolean;dragSensitivity:number
  annotations:boolean;triad:boolean;ruler:boolean;unit:string;worst:boolean;selection:string;filter:string
  onPick:(zone:string)=>void;onView:(name:string)=>void;onSection:()=>void;onMesh:()=>void;onQuality:()=>void
}

const zones = ['inlet_main','inlet_side','outlet','wall_manifold','fluid_zone','solid_housing']
const selectionDisplay:Record<string,string> = {inlet_main:'主入口',inlet_side:'侧入口',outlet:'出口',wall_manifold:'阀体管壁'}

function buildScene(model:MeshingCase,estimate:MeshEstimate,section:SectionPlane,mesh:boolean) {
  const scene:Surface[] = []
  const cells = mesh ? Math.max(5,Math.min(32,Math.round(Math.cbrt(estimate.elements||1000)*.72))) : 4
  const segments = mesh ? Math.max(12,Math.min(32,cells+3)) : 24
  const structured = ['Sweep','MultiZone','Cartesian','Hex Dominant'].includes(estimate.method)
  const axis = {X:0,Y:1,Z:2}[section.axis]
  const sectionAt = lerp(section.axis==='X'?-122:section.axis==='Y'?-28:-28,section.axis==='X'?122:section.axis==='Y'?90:28,section.position/100)
  function inside(point:Vector) {
    return !section.enabled || (section.flip ? point[axis]>=sectionAt : point[axis]<=sectionAt)
  }
  function add(points:Vector[],shade:number,zone:string,flags:Pick<Surface,'layer'|'wire'>={}) {
    if (section.enabled && !flags.layer) {
      if (section.showWholeElements) {
        const center:Vector = [0,1,2].map((dimension)=>points.reduce((sum,point)=>sum+point[dimension],0)/points.length) as unknown as Vector
        if (!inside(center)) return
      } else {
        const clipped:Vector[] = []
        points.forEach((point,index)=>{
          const prev = points[(index+points.length-1)%points.length]
          if (inside(prev)!==inside(point)) {
            const t = (sectionAt-prev[axis])/(point[axis]-prev[axis])
            clipped.push([lerp(prev[0],point[0],t),lerp(prev[1],point[1],t),lerp(prev[2],point[2],t)])
          }
          if (inside(point)) clipped.push(point)
        })
        if (clipped.length<3) return
        points=clipped
      }
    }
    scene.push({points,shade,zone,sample:(scene.length*43+11)%120/119,...flags})
  }
  const fluid = !model.properties.Fluid_Volume?.hidden && !model.properties.Fluid_Volume?.suppressed
  const solid = !model.properties.Solid_Housing?.hidden && !model.properties.Solid_Housing?.suppressed
  const layerEdges=[0,...estimate.layerHeightsMm.slice(0,20).map((_,index)=>estimate.layerHeightsMm.slice(0,index+1).reduce((total,height)=>total+height,0))]
  const layerAt=(index:number)=>Math.min(.35,layerEdges[index]*.052)
  function tube(branch:boolean,begin:number,end:number,radius:number,zone:string,beginZone:string,endZone:string,count:number) {
    const point = (x:number,angle:number,r=radius):Vector => branch ? [27+r*Math.cos(angle),x,r*Math.sin(angle)] : [x,r*Math.cos(angle),r*Math.sin(angle)]
    const angles = Array.from({length:segments+1},(_,index)=>index*Math.PI*2/segments)
    for (let level=0;level<count;level++) {
      const x0=lerp(begin,end,level/count), x1=lerp(begin,end,(level+1)/count)
      for (let side=0;side<segments;side++) {
        const a=angles[side], b=angles[side+1]
        const shade=(1+Math.sin(a-.35))/2
        const first=point(x0,a), second=point(x1,a), third=point(x1,b), fourth=point(x0,b)
        if (mesh && !structured) {
          add([first,second,third],shade,zone)
          add([first,third,fourth],shade*.94,zone)
        } else add([first,second,third,fourth],shade,zone)
      }
    }
    for (const [x,cap] of [[begin,beginZone],[end,endZone]] as const) {
      if (!cap) continue
      for (let side=0;side<segments;side++) add([point(x,0,0),point(x,angles[side]),point(x,angles[side+1])],.38,cap)
    }
    if (!section.enabled) return
    const along = branch?1:0
    if (axis===along && sectionAt>begin && sectionAt<end) {
      for (let side=0;side<segments;side++) {
        const a=angles[side], b=angles[side+1]
        const offset = section.flip?.12:-.12
        const cut = sectionAt+offset
        for (let ring=0;ring<Math.max(3,Math.round(segments/3));ring++) {
          const rings=Math.max(3,Math.round(segments/3))
          const r0=radius*ring/rings, r1=radius*(ring+1)/rings
          add([point(cut,a,r0),point(cut,a,r1),point(cut,b,r1),point(cut,b,r0)],.62,'interior')
        }
        if (fluid) estimate.layerHeightsMm.slice(0,20).forEach((_,index)=>{
          const r0=radius*(.98-layerAt(index)), r1=radius*(.98-layerAt(index+1))
          add([point(cut,a,r0),point(cut,a,r1),point(cut,b,r1),point(cut,b,r0)],.65,'wall_manifold',{layer:true})
        })
      }
    } else if (axis!==along && fluid) {
      const offset = branch && axis===0 ? sectionAt-27 : sectionAt
      if (Math.abs(offset)>=radius) return
      const half = Math.sqrt(radius**2-offset**2)
      const cut = sectionAt+(section.flip?.1:-.1)
      const cutPoint=(length:number,span:number):Vector=>branch?(axis===0?[cut,length,span]:[27+span,length,cut]):(axis===1?[length,cut,span]:[length,span,cut])
      for (let row=0;row<count;row++) {
        const x0=lerp(begin,end,row/count),x1=lerp(begin,end,(row+1)/count)
        for (let col=0;col<8;col++) {
          const span0=lerp(-half,half,col/8),span1=lerp(-half,half,(col+1)/8)
          add([cutPoint(x0,span0),cutPoint(x1,span0),cutPoint(x1,span1),cutPoint(x0,span1)],.61,'interior')
        }
        estimate.layerHeightsMm.slice(0,20).forEach((_,index)=>{
          for (const side of [-1,1]) {
            const span0=side*half*(.99-layerAt(index)),span1=side*half*(.99-layerAt(index+1))
            add([cutPoint(x0,span0),cutPoint(x1,span0),cutPoint(x1,span1),cutPoint(x0,span1)],.6,'wall_manifold',{layer:true})
          }
        })
      }
    }
  }
  const zone = solid?'wall_manifold':'fluid_zone'
  if (fluid || solid) {
    tube(false,-117,117,solid?23:18,zone,'inlet_main','outlet',cells)
    tube(true,12,80,solid?17:13,zone,'','inlet_side',Math.max(4,Math.round(cells/3)))
  }
  if (solid) {
    tube(false,-122,-111,28,'solid_housing','inlet_main','',1)
    tube(false,111,122,28,'solid_housing','','outlet',1)
    tube(true,74,86,22,'solid_housing','','inlet_side',1)
  }
  if (!section.enabled && fluid && estimate.layerHeightsMm.length && mesh) {
    estimate.layerHeightsMm.slice(0,20).forEach((_,index)=>{
      const radius = (solid?23:18)*(.96-layerAt(index))
      scene.push({points:Array.from({length:segments+1},(_,side)=>[-123,radius*Math.cos(side*2*Math.PI/segments),radius*Math.sin(side*2*Math.PI/segments)] as Vector),zone:'wall_manifold',shade:.8,sample:0,layer:true,wire:true})
    })
  }
  return scene
}

export function AnsysMeshingViewport(props:Props) {
  const {model,estimate,metric,section,mesh,quality,style,view,pick,grid,light,dragSensitivity,annotations,triad,ruler,unit,worst,selection,filter,onPick,onView,onSection,onMesh,onQuality}=props
  const [camera,setCamera] = useState<{view:number;value:Camera}>({view:-1,value:views.Iso})
  const [spinning,setSpinning]=useState(false)
  const [area,setArea]=useState<[number,number][]>([])
  const [pickedZones,setPickedZones]=useState<string[]>([])
  const svg=useRef<SVGSVGElement>(null)
  const drag=useRef<{x:number;y:number;moved:boolean}|null>(null)
  const current = camera.view===view.serial?camera.value:views[view.name]??views.Iso
  const adjust=(next:Camera)=>setCamera({view:view.serial,value:next})
  useEffect(()=>{
    if(!spinning)return
    const timer=window.setInterval(()=>setCamera((old)=>{
      const frame=old.view===view.serial?old.value:views[view.name]??views.Iso
      return {view:view.serial,value:{...frame,yaw:frame.yaw+.09}}
    }),130)
    return ()=>window.clearInterval(timer)
  },[spinning,view.serial,view.name])
  const scene=useMemo(()=>buildScene(model,estimate,section,mesh||quality||style==='Wireframe'),[model,estimate,section,mesh,quality,style])
  function localPoint(screenX:number,screenY:number):[number,number] {
    const matrix=svg.current?.getScreenCTM()
    if(!matrix)return [screenX,screenY]
    const point=new DOMPoint(screenX,screenY).matrixTransform(matrix.inverse())
    return [point.x,point.y]
  }
  function project([x,y,z]:Vector) {
    const geometry=model.properties.geometry??{}
    const xScaled=x*Number(geometry.mainLength??220)/220
    const yScaled=y*(y>28?Number(geometry.branchDiameter??32)/32:Number(geometry.mainDiameter??50)/50)
    const zScaled=z*Number(geometry.mainDiameter??50)/50
    const horizontal=xScaled*Math.cos(current.yaw)-yScaled*Math.sin(current.yaw)
    const depth=xScaled*Math.sin(current.yaw)+yScaled*Math.cos(current.yaw)
    const vertical = zScaled*Math.cos(current.pitch)+depth*Math.sin(current.pitch)
    return [330+horizontal*current.zoom*1.83,208-vertical*current.zoom*1.83,depth*Math.cos(current.pitch)-z*Math.sin(current.pitch)]
  }
  const surfaces=scene
    .map((surface,index)=>{
      const projected=surface.points.map(project)
      return {...surface,index,points:projected.map(([x,y])=>x.toFixed(1)+','+y.toFixed(1)).join(' '),center:[0,1,2].map((axis)=>projected.reduce((n,p)=>n+p[axis],0)/projected.length),depth:projected.reduce((n,p)=>n+p[2],0)/projected.length}
    }).sort((a,b)=>b.depth-a.depth)
  const stats=estimate.metrics[metric]
  const worstCell=surfaces.find((item)=>item.index%120===stats.worst[0]?.sample)
  const worstPoint=worstCell?.center??project([29,19,17])
  const unitScale:Record<string,number>={mm:1,cm:10,m:1000,in:25.4}
  const rulerLength=Number((100/(1.83*current.zoom*(unitScale[unit]??1))).toPrecision(2))
  function finalizeArea() {
    if(area.length<2)return
    const [x0,y0]=area[0], [x1,y1]=area[area.length-1]
    const inside=(x:number,y:number)=>{
      if(selection==='Box Select')return x>=Math.min(x0,x1)&&x<=Math.max(x0,x1)&&y>=Math.min(y0,y1)&&y<=Math.max(y0,y1)
      return area.reduce((contains,[ax,ay],index)=>{
        const [bx,by]=area[(index+1)%area.length]
        return (ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax?!contains:contains
      },false)
    }
    const selected=[...new Set(surfaces.filter(({center:[x,y]})=>inside(x,y)).map(({zone})=>zone).filter((zone)=>zones.includes(zone)))]
    setPickedZones(selected)
    if(selected[0])onPick(selected[0])
    setArea([])
  }
  function snapshot() {
    if (svg.current) downloadMeshingFile('valve-manifold-mesh.svg',new XMLSerializer().serializeToString(svg.current),'image/svg+xml')
  }
  return <section className="am-viewport" aria-label="Mesh viewport" data-light={light} data-grid={grid}>
    <div className="am-view-toolbar" aria-label="Viewport toolbar">
      <button type="button" aria-pressed={spinning} onClick={()=>{setSpinning(!spinning)}}>Spin</button>
      <button type="button" onClick={()=>adjust({...current,zoom:Math.min(3,current.zoom*1.18)})}>Zoom In</button>
      <button type="button" onClick={()=>adjust({...current,zoom:Math.max(.35,current.zoom/1.18)})}>Zoom Out</button>
      {['Fit','Iso','Front','Top'].map((name)=><button key={name} type="button" onClick={()=>onView(name==='Fit'?'Iso':name)}>{name}</button>)}
      <button type="button" aria-pressed={section.enabled} onClick={onSection}>Section Plane</button>
      <button type="button" aria-pressed={mesh} onClick={onMesh}>Show Mesh</button>
      <button type="button" aria-pressed={quality} onClick={onQuality}>Quality Colors</button>
      <button type="button" onClick={snapshot}>Snapshot</button>
    </div>
    <div className="am-viewport-stage">
      <span className="am-viewport-badge">CFD Assistant · Ansys Meshing 2024 R2 教学视口</span>
      <svg ref={svg} viewBox="0 0 660 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Valve manifold mesh illustration"
        data-method={estimate.method} data-section={section.enabled?section.axis:'Off'} data-pick={pick}
        onPointerDown={(event)=>{drag.current={x:event.clientX,y:event.clientY,moved:false};setPickedZones([]);if(selection!=='Single Select'&&!event.altKey)setArea([localPoint(event.clientX,event.clientY)])}}
        onPointerMove={(event)=>{
          if (!drag.current) return
          const x=event.clientX-drag.current.x,y=event.clientY-drag.current.y
          if (!drag.current.moved && Math.abs(x)+Math.abs(y)<3) return
          event.currentTarget.setPointerCapture?.(event.pointerId)
          drag.current={x:event.clientX,y:event.clientY,moved:true}
          if(selection!=='Single Select'&&!event.altKey) {
            const point=localPoint(event.clientX,event.clientY)
            setArea((old)=>selection==='Box Select'? [old[0]??point,point] : [...old.slice(-220),point])
          } else adjust({...current,yaw:current.yaw+x*.009*dragSensitivity,pitch:Math.max(-1.6,Math.min(1.6,current.pitch+y*.009*dragSensitivity))})
        }}
        onPointerUp={()=>{finalizeArea();setArea([]);if(drag.current?.moved) requestAnimationFrame(()=>{drag.current=null});else drag.current=null}}
        onPointerCancel={()=>{drag.current=null;setArea([])}}
        onWheel={(event)=>adjust({...current,zoom:Math.max(.35,Math.min(3,current.zoom*(event.deltaY<0?1.08:.92)))})}>
        <rect width="660" height="360" fill={light?'#eef6f6':'#142934'} fillOpacity=".28"/>
        <g aria-hidden="true">
          {surfaces.map(({points,index,zone,shade,sample,layer,wire})=>{
            const chosen=pick===zone || pickedZones.includes(zone) || pick==='Fluid_Volume'&&['fluid_zone','inlet_main','inlet_side','outlet','interior'].includes(zone) || pick==='Solid_Housing'&&['solid_housing','wall_manifold'].includes(zone)
            const value=stats.samples[index%stats.samples.length]??sample
            const fraction=(value-stats.min)/(stats.max-stats.min||1)
            const selectedColor=palettes[Math.max(0,Math.min(7,Math.floor(fraction*8)))]
            const hue=zone==='interior'?167:zone==='solid_housing'?213:188
            return <polygon key={index} points={points} data-zone={zone} data-layer={layer?'inflation':undefined}
              fill={wire || style==='Wireframe'&&!layer?'none':layer?'#deb56a':chosen?'#f1c56b':quality?selectedColor:`hsl(${hue} 43% ${28+shade*35}%)`}
              stroke={chosen||layer?'#f3cb81':mesh||quality||style==='Wireframe'||style==='Shaded Exterior & Edges'?'#152c3a':'none'}
              strokeWidth={chosen?1.35:layer?1.2:.55}
              onClick={()=>{if (!drag.current?.moved) onPick(filter==='Body'?(zone==='solid_housing'?'Solid_Housing':'Fluid_Volume'):zones.includes(zone)?zone:'fluid_zone')}}/>
          })}
        </g>
        {area.length>1&&(selection==='Box Select'
          ? <rect x={Math.min(area[0][0],area[1][0])} y={Math.min(area[0][1],area[1][1])} width={Math.abs(area[1][0]-area[0][0])} height={Math.abs(area[1][1]-area[0][1])} fill="#6bc5bb44" stroke="#98e0d8" pointerEvents="none"/>
          : <polygon points={area.map((point)=>point.join(',')).join(' ')} fill="#6bc5bb44" stroke="#98e0d8" pointerEvents="none"/>)}
        {annotations&&Object.entries(selectionDisplay).map(([zone,name],index)=>{
          const anchors:Vector[]=[[-122,0,1],[27,87,2],[122,0,2],[46,19,-25]]
          const [x,y]=project(anchors[index])
          return <g key={zone} pointerEvents="none"><circle cx={x} cy={y} r="3" fill="#eed59f"/><text x={x+7} y={y-7} fontSize="12" fill={light?'#163443':'#e4f2f4'}>{name}</text></g>
        })}
        {triad&&<g transform="translate(42 311)" strokeWidth="2" fontSize="11"><path d="M0 0H27" stroke="#e48069"/><text x="31" y="4" fill="#e48069">X</text><path d="M0 0V-25" stroke="#7ccbaf"/><text y="-29" fill="#7ccbaf">Y</text><path d="M0 0 -13 12" stroke="#8aafeb"/><text x="-20" y="23" fill="#8aafeb">Z</text></g>}
        {ruler&&<g transform="translate(272 330)" stroke={light?'#15333e':'#b5cdd0'}><path d="M0 -5V5M0 0H100M50 -5V5M100 -5V5"/><text x="31" y="17" fontSize="10" stroke="none" fill={light?'#15333e':'#b5cdd0'}>{rulerLength} {unit}</text></g>}
        {(quality||worst)&&stats.worst.length>0&&<g transform={`translate(${worstPoint[0]} ${worstPoint[1]})`} pointerEvents="none"><circle r="8" fill="none" stroke="#fbe2a3" strokeWidth="2"/><text x="12" y="-8" fill={light?'#283642':'#fbe2a3'} fontSize="10">Worst #{stats.worst[0].id}</text></g>}
      </svg>
      {!surfaces.length&&<p className="am-no-geometry">当前视图中没有可显示的体</p>}
      {quality&&<div className="am-colorbar"><span>{metric}</span><div>{palettes.map((color)=><i key={color} style={{background:color}}/>)}</div><small>{stats.min.toFixed(2)} <span>{stats.max.toFixed(2)}</span></small></div>}
    </div>
    <div className="am-view-foot"><span>{view.name} / {selection}{filter ? ' · '+filter : ''}{pick?' · '+pick:''}{pickedZones.length>1?' + '+(pickedZones.length-1):''}</span><span>{section.enabled?`SECTION ${section.axis} · ${section.position}%`:style} · {estimate.method}</span></div>
  </section>
}
