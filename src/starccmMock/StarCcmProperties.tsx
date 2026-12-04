import type { ReactNode } from 'react'
import { estimateStarCcm, reportUnits } from '../calculators/starccmEstimate'
import { coldPlate, reportNames, sceneNodes, viewNames } from '../knowledge/starccmLesson'
import { resolveStarCcmTarget } from '../knowledge/starccmReference'
import { reportIds } from '../models/starccmLesson'
import type { ConvergencePoint, Language, ReportId, SceneId, StarCcmCase, TextPair, ViewportId } from '../models/starccmLesson'
import { CheckField, FluidFields, MeshFields, NumberField, Readouts, ScalarField, SolidFields, StoppingFields } from './StarCcmControls'
import type { DialogId } from './StarCcmModalDialogs'
import { label } from './starccmLanguage'
import { initializationIssue, type CaseEdit } from './starccmRuntime'

interface Props {
  node: string
  model: StarCcmCase
  language: Language
  running: boolean
  latest?: ConvergencePoint
  onEdit: (action: CaseEdit) => void
  open: (dialog: DialogId) => void
  select: (node: string, view?: ViewportId) => void
  solve: (action: 'initialize' | 'step' | 'run' | 'stop') => void
}

export function StarCcmProperties({ node, model, language, running, latest, onEdit, open, select, solve }: Props) {
  const t = (pair: TextPair) => label(language, pair)
  const target = resolveStarCcmTarget(node)
  const estimate = estimateStarCcm(model)
  const { boundaries, mesh, fluid, solid, reports, stopping } = model
  const status = (value: boolean) => value ? t(['Ready', '已就绪']) : t(['Pending', '未建立'])
  const button = (title: TextPair, action: () => void) => <button type="button" onClick={action}>{t(title)}</button>
  const buttons = (...items: ReactNode[]) => <div className="scc-property-actions">{items.map((item, index) => <span key={index}>{item}</span>)}</div>
  const regions = () => button(['Assign Parts to Regions', '分配零部件到区域'], () => open('assign'))
  const meshDialog = () => button(['Mesh Pipeline', '网格流程'], () => open('mesh'))
  const models = () => button(['Select Models', '选择模型'], () => open('physics'))
  const manager = () => button(['Manage Reports & Criteria', '管理报告与判据'], () => open('reports'))
  const createScene = (scene: SceneId) => { onEdit({ kind: 'scene', value: scene }); select(sceneNodes[scene], scene) }
  const dimensions = [[t(['Plate size', '冷板尺寸']), '180 × 120 × 12 mm'], [t(['Channel cross-section', '流道截面']), '8 × 4 mm']] as const
  const report = (id: ReportId) => {
    const setEnabled = (enabled: boolean) => onEdit({ kind: 'reports', stopping, reports: { ...reports, enabled: { ...reports.enabled, [id]: enabled } } })
    const setMonitored = (monitored: boolean) => onEdit({ kind: 'reports', stopping, reports: { ...reports, monitored: { ...reports.monitored, [id]: monitored } } })
    return <>
      <Readouts rows={[[t(['Latest sample', '最新采样']), latest && reports.enabled[id] ? latest[id].toFixed(2) + ' ' + reportUnits[id] : '—']]}/>
      {id === 'heatBalance' && <Readouts rows={[
        [t(['Input heat', '输入热量']), boundaries.heatLoad + ' W'],
        [t(['Coolant heat gain', '冷却液吸热']), latest ? latest.heatRemoved.toFixed(1) + ' W' : '—'],
        [t(['Outlet bulk temperature', '出口体平均温度']), latest ? (boundaries.inletTemperature + latest.heatRemoved / (boundaries.flowRate * estimate.cp)).toFixed(2) + ' °C' : '—'],
      ]}/>}
      <CheckField title={t(['Enable Report', '启用报告'])} checked={reports.enabled[id]} change={setEnabled}/>
      <CheckField title={t(['Enable Monitor', '启用监视器'])} checked={reports.monitored[id]} disabled={!reports.enabled[id]} change={setMonitored}/>
    </>
  }
  let detail: ReactNode
  switch (node) {
    case 'geometry':
    case '3d-cad':
    case 'parts':
    case 'coolant-part':
    case 'plate-part':
      detail = <>
        <Readouts rows={[...dimensions, [t(['Parts loaded', '已载入部件']), model.imported ? '2 / 2' : '0 / 2'],
          [t(['Body type', '几何体类型']), node === 'plate-part' ? 'Solid' : node === 'coolant-part' ? 'Fluid' : 'Solid + Fluid']]}/>
        {buttons(button(['Import Sample Parts', '载入示例部件'], () => { onEdit({ kind: 'import' }); select(node, 'geometry') }), regions())}
      </>
      break
    case 'operations':
    case 'automated-mesh':
    case 'surface-remesher':
    case 'volume-mesher':
    case 'prism-layer':
      detail = <>
        <MeshFields mesh={mesh} language={language} change={(value) => onEdit({ kind: 'mesh', value })}
          scope={node === 'surface-remesher' ? 'surface' : node === 'volume-mesher' ? 'core' : node === 'prism-layer' ? 'prism' : 'all'}/>
        <Readouts rows={[[t(['Mesh stage', '网格阶段']), { none: 'Preview', surface: 'Surface', volume: 'Volume' }[model.meshStage]],
          [t(['Estimated volume cells', '估算体单元']), estimate.volumeCells.toLocaleString()],
          [t(['First prism layer', '棱柱层首层']), estimate.firstLayer.toFixed(3) + ' mm'],
          ['y+', estimate.yPlus.toFixed(2)], ['Re', estimate.reynolds.toFixed(0)]]}/>
        {buttons(meshDialog())}
      </>
      break
    case 'regions':
    case 'fluid-region':
    case 'solid-region':
    case 'interfaces':
    case 'cht-interface':
      detail = <>
        <Readouts rows={[[t(['Region assignment', '区域分配']), status(model.assigned)],
          [t(['Fluid continuum', '流体连续体']), model.assigned ? 'Fluid_Physics' : '—'],
          [t(['Solid continuum', '固体连续体']), model.assigned ? 'Solid_Physics' : '—'],
          [t(['CHT Interface', '流固传热面']), status(model.interfaceEnabled)]]}/>
        {(node === 'interfaces' || node === 'cht-interface') && <CheckField title={t(['Enable CHT Contact', '启用流固接触'])}
          checked={model.interfaceEnabled} disabled={!model.assigned} change={(coupled) => onEdit({ kind: 'assign', coupled })}/>}
        {buttons(regions())}
      </>
      break
    case 'inlet':
    case 'outlet':
    case 'heat-source':
    case 'coolant-wall':
    case 'adiabatic':
      detail = <>
        {node === 'inlet' && <>
          <NumberField title={t(['Mass Flow Rate (kg/s)', '质量流量（kg/s）'])} field="flowRate" value={boundaries.flowRate}
            change={(flowRate) => onEdit({ kind: 'boundaries', value: { ...boundaries, flowRate } })}/>
          <NumberField title={t(['Inlet Temperature (°C)', '入口温度（℃）'])} field="inletTemperature" value={boundaries.inletTemperature}
            change={(inletTemperature) => onEdit({ kind: 'boundaries', value: { ...boundaries, inletTemperature } })}/>
        </>}
        {node === 'outlet' && <NumberField title={t(['Gauge Pressure (Pa)', '表压（Pa）'])} field="outletPressure" value={boundaries.outletPressure}
          change={(outletPressure) => onEdit({ kind: 'boundaries', value: { ...boundaries, outletPressure } })}/>}
        {node === 'heat-source' && <>
          <NumberField title={t(['Total Heat Load (W)', '总热负荷（W）'])} field="heatLoad" value={boundaries.heatLoad}
            change={(heatLoad) => onEdit({ kind: 'boundaries', value: { ...boundaries, heatLoad } })}/>
          <Readouts rows={[[t(['Applied area', '施加面积']), coldPlate.heatArea + ' m²'], [t(['Equivalent heat flux', '等效热流密度']), (boundaries.heatLoad / coldPlate.heatArea).toFixed(0) + ' W/m²']]}/>
        </>}
        <Readouts rows={[[t(['Boundary type', '边界类型']), {
          inlet: 'Mass Flow Inlet', outlet: 'Pressure Outlet', 'heat-source': 'Wall / Heat Flux',
          'coolant-wall': 'Wall / No Slip', adiabatic: 'Wall / Adiabatic',
        }[node]]]} />
      </>
      break
    case 'continua':
    case 'fluid-physics':
    case 'solid-physics':
      detail = <>
        {buttons(models())}
        {node === 'fluid-physics' && <FluidFields fluid={fluid} language={language} change={(next) => onEdit({ kind: 'models', fluid: next, solid })}/>}
        {node === 'solid-physics' && <SolidFields solid={solid} language={language} change={(next) => onEdit({ kind: 'models', fluid, solid: next })}/>}
        {node === 'continua' && <Readouts rows={[[t(['Fluid', '流体']), fluid.material + ' / ' + fluid.flow], [t(['Solid', '固体']), solid.material],
          [t(['Energy in both domains', '两域能量方程']), status(fluid.energy && solid.energy)]]}/>}
      </>
      break
    case 'derived-parts':
    case 'plane-section':
      detail = <>
        <Readouts rows={[[t(['Normal direction', '法向']), 'X'], [t(['Scope', '作用域']), 'Fluid_Coolant + Solid_AlPlate']]}/>
        <NumberField title={t(['Plane Position (%)', '截面位置（%）'])} field="section" value={model.section} change={(value) => onEdit({ kind: 'section', value })}/>
        {buttons(button(['Show Plane Section', '显示截面'], () => select('plane-section', 'scalar')))}
      </>
      break
    case 'field-functions':
      detail = <>
        <ScalarField model={model} language={language} change={(value) => onEdit({ kind: 'scalar', value })}/>
        {buttons(button(['Edit Field Functions', '编辑场函数'], () => open('field')))}
      </>
      break
    case 'solvers': {
      const issue = initializationIssue(model)
      detail = <>
        <Readouts rows={[[t(['Solution initialized', '解已初始化']), status(model.initialized)],
          [t(['Iteration', '迭代']), model.iteration + ' / ' + stopping.maxSteps]]}/>
        {issue && <p className="scc-alert">{issue}</p>}
        {buttons(button(['Initialize', '初始化'], () => solve('initialize')), button(['Step', '单步'], () => solve('step')),
          running ? button(['Stop', '停止'], () => solve('stop')) : button(['Run', '运行'], () => solve('run')))}
      </>
      break
    }
    case 'stopping-criteria':
    case 'maximum-steps':
    case 'asymptotic':
      detail = <>
        <StoppingFields reports={reports} stopping={stopping} language={language}
          scope={node === 'maximum-steps' ? 'maximum' : node === 'asymptotic' ? 'asymptotic' : 'all'}
          change={(value) => onEdit({ kind: 'reports', reports, stopping: value })}/>
        {buttons(button(['Open Criteria Manager', '打开停止判据管理'], () => open('stopping')))}
      </>
      break
    case 'pressure-report':
      detail = report('pressureDrop')
      break
    case 'temperature-report':
      detail = report('maxTemperature')
      break
    case 'balance-report':
      detail = report('heatBalance')
      break
    case 'reports':
    case 'monitors':
    case 'report-monitors':
      detail = <>
        <Readouts rows={reportIds.map((id) => [t(reportNames[id]), latest && reports.enabled[id] ? latest[id].toFixed(2) + ' ' + reportUnits[id] : '—'])}/>
        {buttons(manager(), button(['Show Monitor Plot', '显示监视曲线'], () => select('monitor-plot', 'monitors')))}
      </>
      break
    case 'plots':
    case 'residuals-plot':
    case 'monitor-plot':
      detail = <>
        <Readouts rows={[[t(['Recorded iterations', '已记录迭代数']), model.iteration], [t(['Scale', '坐标轴']), node === 'residuals-plot' ? 'Log10' : t(['Engineering units', '工程量单位'])]]}/>
        {buttons(button(viewNames.residuals, () => select('residuals-plot', 'residuals')), button(viewNames.monitors, () => select('monitor-plot', 'monitors')))}
      </>
      break
    case 'scenes':
      detail = <>{buttons(...(['geometry', 'mesh', 'scalar', 'vector'] as const).map((scene) =>
        button(viewNames[scene], () => createScene(scene))))}</>
      break
    case 'scalar-scene':
      detail = <>
        <ScalarField model={model} language={language} change={(value) => onEdit({ kind: 'scalar', value })}/>
        {buttons(button(['Edit Field Functions', '编辑场函数'], () => open('field')), button(['Show Plane Section', '显示截面'], () => select('plane-section', 'scalar')))}
      </>
      break
    case 'geometry-scene':
    case 'mesh-scene':
    case 'vector-scene': {
      const scene = node === 'geometry-scene' ? 'geometry' : node === 'mesh-scene' ? 'mesh' : 'vector'
      detail = <>
        <Readouts rows={[[t(['Scene created', '已创建场景']), status(model.scenes.includes(scene))],
          [t(['Display scope', '显示范围']), scene === 'vector' ? 'Fluid_Coolant' : 'Fluid_Coolant + Solid_AlPlate']]}/>
        {buttons(button(viewNames[scene], () => createScene(scene)))}
      </>
      break
    }
  }

  return <section className="scc-properties" aria-label="Properties">
    <header><h2>{t(['Properties', '属性'])}</h2></header>
    <div className="scc-properties-body" key={node}>
      <h3>{t(target?.entry.name ?? [node, node])}</h3>
      {detail}
    </div>
  </section>
}
