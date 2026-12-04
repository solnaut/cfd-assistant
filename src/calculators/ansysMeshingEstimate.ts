import { bodyNames, metricNames, methods, type FlowInputs, type MeshEstimate, type MeshingCase, type Metric, type MetricSeries } from '../models/ansysMeshingLesson'

// TODO: author review and Ansys Meshing solver benchmark validation
export const initialFlow: FlowInputs = { speed: 2, diameter: 42, viscosity: 0.000001, target: 1 }
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value))
const active = (model: MeshingCase) => model.controls.filter(({ suppressed, values }) => !suppressed && model.properties[String(values.body)]?.suppressed !== true)

function layerStack(model: MeshingCase, size: number) {
  const inflation = active(model).findLast(({ kind }) => kind === 'Inflation')?.values
  if (!model.settings.inflationEnabled || !inflation) return []
  const layers = Number(inflation.maxLayers)
  const growth = Number(inflation.growthRate)
  const weights = Array.from({ length: layers }, (_, index) => growth ** index)
  const sum = weights.reduce((total, value) => total + value, 0)
  const height = {
    'Smooth Transition': size * 0.18 / weights[layers - 1],
    'First Layer Thickness': Number(inflation.firstLayerHeight),
    'Total Thickness': Number(inflation.totalThickness) / sum,
    'First Aspect Ratio': size / Number(inflation.firstAspectRatio),
  }[String(inflation.option)] ?? Number(inflation.firstLayerHeight)
  const factor = inflation.collisionAvoidance === 'Layer Compression' ? Math.min(1, 4 / (height * sum)) : 1
  return weights.map((weight) => height * weight * factor)
    .filter((_, index) => inflation.collisionAvoidance !== 'Stair Stepping' || weights.slice(0, index + 1).reduce((total, value) => total + value, 0) * height <= 4)
}

function summarize(samples: number[], elements: number, metric: Metric, upper: number): MetricSeries {
  if (!elements) return { min:0,max:0,average:0,stdDev:0,bins:Array.from({length:10},(_,index)=>({from:index*upper/10,to:(index+1)*upper/10,count:0})),samples:[],worst:[] }
  const weights = samples.map((_,index) => Math.floor(elements / samples.length) + Number(index < elements % samples.length))
  const average = samples.reduce((total, value,index) => total + value * weights[index], 0) / elements
  const bins = Array.from({ length:10 }, (_,index) => ({from:index * upper / 10,to:(index + 1) * upper / 10,count:0}))
  samples.forEach((value,index) => { bins[Math.min(9, Math.floor(value / upper * 10))].count += weights[index] })
  const used = samples.slice(0,Math.min(elements,samples.length))
  const descending = metric === 'Skewness' || metric === 'Aspect Ratio' || metric === 'Jacobian Ratio'
  return {
    min:Math.min(...used),max:Math.max(...used),average,
    stdDev:Math.sqrt(samples.reduce((total,value,index)=>total+(value-average)**2*weights[index],0)/elements),
    bins,samples:used,
    worst:used.map((value,index)=>({value,sample:index,id:Math.floor(index*elements/used.length)+1}))
      .sort((a,b)=>descending?b.value-a.value:a.value-b.value).slice(0,5),
  }
}

export function estimateAnsysMeshing(model: MeshingCase, metric: Metric = 'Orthogonal Quality', flow: FlowInputs = initialFlow): MeshEstimate {
  const settings = model.settings
  const controls = active(model)
  const methodControl = controls.findLast(({ kind,values }) => kind === 'Method' && values.body === 'Fluid_Volume') ?? controls.findLast(({ kind })=>kind==='Method')
  const method = (methodControl?.values.method ?? methods[0]) as typeof methods[number]
  const structured = ['Sweep','MultiZone','Cartesian','Hex Dominant'].includes(method) || settings.assemblyMethod === 'CutCell'
  const size = Number(settings.elementSize)
  const faceSize = controls.filter(({ kind })=>kind==='Face Sizing').reduce((value,control)=>Math.min(value,Number(control.values.elementSize)),size)
  const layerHeightsMm = layerStack(model, faceSize)
  const firstLayerHeightMm = layerHeightsMm[0] ?? 0
  const inflationTotalThicknessMm = layerHeightsMm.reduce((a,b)=>a+b,0)
  const curvature = settings.captureCurvature ? Math.min(0.45,5/Number(settings.curvatureNormalAngle))*Math.min(1,size/Number(settings.curvatureMinSize)) : 0
  const proximity = settings.captureProximity ? 0.045*Number(settings.numCellsAcrossGap) : 0
  const refinement = controls.filter(({kind})=>kind==='Refinement').reduce((sum,{values})=>sum+Number(values.level),0)
  const sizes = controls.filter(({kind})=>['Face Sizing','Edge Sizing','Contact Sizing'].includes(kind))
  const local = sizes.reduce((sum,{values})=>sum+Math.log2(1+size/(values.type==='Number of Divisions'?40/Number(values.divisions):Number(values.elementSize))),0)
  const bodies = bodyNames.filter((body) => model.properties[body]?.suppressed !== true)
  const geometry=model.properties.geometry??{}
  const lengthRatio=Number(geometry.mainLength??220)/220
  const mainRatio=Number(geometry.mainDiameter??50)/50
  const branchRatio=Number(geometry.branchDiameter??32)/32
  const fluidScale=.78*lengthRatio*mainRatio**2+.22*branchRatio**2
  const solidScale=(.78*lengthRatio*mainRatio+.22*branchRatio)*Number(geometry.thickness??6)/6
  const base = bodies.reduce((sum,body) => {
    const scope = controls.filter(({kind,values})=>kind==='Body Sizing' && values.body===body)
    const effective = scope.reduce((current,{values})=>values.behavior==='Hard'?Number(values.elementSize):Math.min(current,Number(values.elementSize)),size)
    return sum + (body==='Fluid_Volume'?570000*fluidScale:370000*solidScale)/effective**3
  },0)
  const defeature = settings.meshDefeaturing ? Math.min(.15,Number(settings.defeatureSize)/size*.1) : 0
  const resolutionFactor = 1 + (Number(settings.resolution ?? 3) - 3) * 0.04
  const transitionFactor = settings.transition === 'Fast' ? 0.93 : 1
  const elements = base ? Math.round(clamp(base*(structured?.72:1.65)*resolutionFactor*transitionFactor*(1+curvature+proximity+.14*local+.27*refinement+.045*layerHeightsMm.length-defeature),1,40_000_000)) : 0
  const nodes = Math.ceil(elements*(structured?1.1:.32)*(settings.elementOrder==='Quadratic'?3:1))
  const layerPenalty = Math.max(0,inflationTotalThicknessMm-2.5)*.04
  const targetBonus = settings.qualityTarget==='Aggressive Mechanical'?.04:settings.qualityTarget==='Standard Mechanical'?.019:0
  const smoothingBonus = settings.smoothing==='High'?.028:settings.smoothing==='Low'?-.025:0
  const spanBonus = settings.spanAngleCenter==='Fine'?.012:settings.spanAngleCenter==='Coarse'?-.018:0
  const baseQuality = .88 - .20*Math.max(0,Number(settings.growthRate)-1.2) - layerPenalty - Math.min(.15,size/100) + (structured?.046:0)+targetBonus+smoothingBonus+spanBonus
  const sampleCount = 120
  const samples: Record<Metric,number[]> = {'Orthogonal Quality':[],'Skewness':[],'Aspect Ratio':[],'Element Quality':[],'Jacobian Ratio':[]}
  for (let index=0;index<sampleCount;index++) {
    const phase = ((index*43+11)%sampleCount)/(sampleCount-1)
    const tail = phase ** 4
    const orthogonal = clamp(baseQuality - tail*(.53 - .21*curvature - .2*proximity) - .035*Math.sin(index),.02,.99)
    samples['Orthogonal Quality'].push(orthogonal)
    samples.Skewness.push(clamp(1 - orthogonal + .06*Math.cos(index*2),.01,.99))
    samples['Aspect Ratio'].push(1+tail*clamp(size/Math.max(firstLayerHeightMm,.05),2,200))
    samples['Element Quality'].push(clamp(orthogonal*(.85+.14*Math.sin(index)),.01,.99))
    samples['Jacobian Ratio'].push(1+tail*(structured?3.2:6.5)*(1+layerPenalty))
  }
  const metrics = Object.fromEntries(metricNames.map((name)=>[name,summarize(samples[name],elements,name,name==='Aspect Ratio'||name==='Jacobian Ratio'?Math.ceil(Math.max(...samples[name])):1)])) as Record<Metric,MetricSeries>
  const minOrthogonalQuality = metrics['Orthogonal Quality'].min
  const maxSkewness = metrics.Skewness.max
  const warnings: string[] = []
  if (!elements) warnings.push('All bodies suppressed · 所有体均被抑制')
  if (elements && maxSkewness > .85) warnings.push('Skewness > 0.85 · 检查偏斜单元')
  if (elements && minOrthogonalQuality < .15) warnings.push('Orthogonal Quality < 0.15 · 检查低正交质量区域')
  if (settings.physicsPreference==='CFD' && !layerHeightsMm.length) warnings.push('Inflation disabled or missing · 流体壁面缺少膨胀层')
  if (settings.solverPreference!=='Fluent' || settings.physicsPreference!=='CFD') warnings.push('Fluent transfer expects CFD / Fluent preferences · 核对传递偏好')
  if (!bodies.includes('Fluid_Volume')) warnings.push('Fluid volume suppressed · 流体体已抑制')
  if (controls.some(({kind,values})=>kind==='Inflation' && values.boundary!=='wall_manifold')) warnings.push('Inflation boundary differs from wall_manifold · 核对膨胀面')
  if (['inlet_main','inlet_side','outlet','wall_manifold'].some((id)=>model.properties[id]?.entity&&model.properties[id].entity!=='Face')) warnings.push('Boundary mapping needs review · 至少一组边界未指定为面')
  if (inflationTotalThicknessMm>4) warnings.push('Layer stack exceeds local teaching clearance · 层堆叠超过示意间隙')
  const reynolds = flow.speed * flow.diameter / 1000 / flow.viscosity
  const friction = reynolds < 2300 ? 64 / reynolds : .3164 / reynolds ** .25
  const wallRate = flow.speed * Math.sqrt(friction / 8) / flow.viscosity
  return {
    nodes,elements,surfaceFaces:Math.ceil(elements ** (2/3)*4.1),minOrthogonalQuality,avgOrthogonalQuality:metrics['Orthogonal Quality'].average,maxSkewness,avgSkewness:metrics.Skewness.average,
    maxAspectRatio:metrics['Aspect Ratio'].max,minElementQuality:metrics['Element Quality'].min,minJacobianRatio:metrics['Jacobian Ratio'].min,
    firstLayerHeightMm,inflationTotalThicknessMm,estimatedYPlus:firstLayerHeightMm/2000*wallRate,targetFirstLayerHeightMm:flow.target/wallRate*2000,
    layerHeightsMm,method,metrics,histogram:metrics[metric].bins,warnings,readiness:warnings.length?'Needs Improvement':'Ready for Fluent',
  }
}
