import type { Bilingual, CfdPostObject, CfdPostObjectKind, CfdPostStep, CfdPostVariable, CfdPostWorkspace } from '../models/cfdPostLesson'

export const cfdPostObjectNames: Record<CfdPostObjectKind, Bilingual> = {
  Plane: ['Plane', '切片'], IsoSurface: ['Iso-Surface', '等值面'], Streamline: ['Streamline', '流线'],
  Vector: ['Vector', '矢量'], VolumeRendering: ['Volume Rendering', '体渲染'], Line: ['Line', '采样线'], Contour: ['Contour', '云图'],
}

export const cfdPostVariableLabels: Record<CfdPostVariable, Bilingual> = {
  Velocity: ['Velocity', '速度'], Pressure: ['Pressure', '静压'], 'Total Pressure': ['Total Pressure', '总压'],
  Temperature: ['Temperature', '温度'], 'Turbulence Eddy Viscosity': ['Turbulence Eddy Viscosity', '湍流涡黏度'],
  'Wall Yplus': ['Wall Yplus', '壁面 y+'], 'Wall Heat Flux': ['Wall Heat Flux', '壁面热通量'],
}

export const cfdPostSteps: CfdPostStep[] = [
  { id: 'load-results', title: ['Load results', '载入结果'], instruction: ['Activate the baseline tee-manifold dataset and identify the inlet, two outlets, and heated wall.', '载入三通阀组基线工况，识别入口、两个出口与加热壁面。'], check: ['Confirm the matching case/data filenames and the pressure reference before comparing numerical values.', '比较数值前，确认 case/data 文件配对与压力参考一致。'], action: 'load-results' },
  { id: 'plane-contour', title: ['Plane and contour', '切片与云图'], instruction: ['Create a plane through the junction. Select Temperature or Velocity and adjust the normal and position.', '建立穿过三通交汇处的切片，选择温度或速度并调整法向和位置。'], check: ['Switch to Global range when comparing plots. Always show the applicable units and numerical color limits.', '对比云图时使用统一范围，并检查色标单位和实际上下限。'], action: 'Plane' },
  { id: 'streamline-vector', title: ['Streamlines and vectors', '流线与矢量'], instruction: ['Seed streamlines from the inlet, then create vectors on the junction plane and vary glyph density.', '从入口布设流线，再在交汇切片上添加速度矢量并调整密度。'], check: ['Inspect the split between both exits. Streamlines describe the instantaneous velocity field.', '观察两个出口的分流。流线描述瞬时速度场。'], action: 'Streamline' },
  { id: 'isosurface-volume', title: ['Isosurface and volume', '等值面与体渲染'], instruction: ['Sweep the temperature isovalue and adjust the opacity of the volume view.', '扫描温度等值面阈值，再调整体渲染透明度。'], check: ['An empty isosurface is expected when the requested value is outside the sampled field range.', '阈值超出场变量范围时，等值面为空是正常现象。'], action: 'IsoSurface' },
  { id: 'cel-expressions', title: ['CEL expressions', 'CEL 表达式'], instruction: ['Save the total-pressure loss and hot-wall temperature as reusable expressions.', '将总压损失和热壁温度保存为可重复求值的表达式。'], check: ['Calculate the loss along a named flow path. For the whole manifold, account for both outlets and their flow rates.', '明确压损对应的流路。若评价整个阀组，需纳入两个出口及其流量。'], action: 'cel-expressions' },
  { id: 'function-calculator', title: ['Quantify a surface', '定量提取面数据'], instruction: ['Evaluate areaAve and massFlowAve at the outlet, then evaluate areaInt of Wall Heat Flux at wall_hot.', '在出口比较面积平均与质量流量平均，再对热壁的热通量做面积积分。'], check: ['Use mass-flow weighting for transported quantities and area weighting for wall quantities.', '输运量通常按质量流量加权，壁面量按面积加权。'], action: 'function-calculator' },
  { id: 'chart-compare', title: ['Extract and compare', '沿线提取与工况对比'], instruction: ['Enable Case B, draw a sampling line, then compare the two profiles and inspect B − A.', '启用工况 B，绘制采样线，对比两条曲线并查看 B − A。'], check: ['Compare at the same physical locations, with aligned units and a symmetric scale for signed differences.', '用同一物理位置和统一单位比较，差值图的色标围绕零对称。'], action: 'chart-compare' },
  { id: 'save-picture', title: ['Export and report', '出图与汇总'], instruction: ['Set the figure width, height, and print resolution. Review the white-background preview and export a PNG.', '设置图片宽高和印刷分辨率，核对白底预览后导出 PNG。'], check: ['Read the printed size in millimetres. Record the variable, units, case, and averaging method in the teaching summary.', '检查按毫米计算的印刷尺寸，并在教学摘要记录变量、单位、工况和平均方法。'], action: 'save-picture' },
]

export const cfdPostSampleFiles = { case: 'valve_manifold_solved.cas.h5', data: 'valve_manifold_solved.dat.h5' }
export const cfdPostDefaultTransform = { yaw: 0, pitch: 0, zoom: 1 }

export const cfdPostExpressionPresets = [
  { name: 'PressureDrop', formula: 'massFlowAve(Total Pressure)@inlet - massFlowAve(Total Pressure)@outlet' },
  { name: 'WallTemperature', formula: 'areaAve(Temperature)@wall_hot' },
  { name: 'HeatTransferIndex', formula: 'areaAve(Wall Heat Flux)@wall_hot / (areaAve(Temperature)@wall_hot - massFlowAve(Temperature)@outlet)' },
  { name: 'OutletTemperatureDelta', formula: 'massFlowAve(Temperature)@CASE:2.outlet - massFlowAve(Temperature)@CASE:1.outlet' },
]

export function createCfdPostObject(kind: CfdPostObjectKind, id: string, variable: CfdPostVariable = 'Temperature'): CfdPostObject {
  return { id, kind, name: cfdPostObjectNames[kind][0], visible: true, variable, axis: 'Z', position: 0,
    isoValue: 318, location: 'inlet', sourceId: '', opacity: 0.8, density: 8, lighting: true, palette: 'Viridis', range: 'Global' }
}

export function loadCfdPostResults(
  workspace: CfdPostWorkspace,
  names: CfdPostWorkspace['comparison']['datasetNames'],
  includeB: boolean,
  comparisonView = false,
): CfdPostWorkspace {
  return {
    ...workspace,
    comparison: {
      loaded: true,
      compare: includeB,
      active: 'A',
      datasetNames: { A: names.A.trim() || 'Baseline valve', B: names.B.trim() || 'Optimized valve' },
    },
    view: includeB && comparisonView ? 'Case Comparison Split' : '3D Viewer',
  }
}

export function createCfdPostWorkspace(): CfdPostWorkspace {
  return {
    language: 'both', tab: 'Outline', detailsTab: 'Geometry', selected: 'junction', variable: 'Temperature',
    objects: [{ ...createCfdPostObject('Plane', 'junction'), name: 'Junction plane' },
      { ...createCfdPostObject('Streamline', 'traces', 'Velocity'), name: 'Inlet traces', opacity: 0.65 }],
    expressions: [{ ...cfdPostExpressionPresets[0] }],
    query: { fn: 'massFlowAve', location: 'outlet', variable: 'Temperature', fluid: 'All Fluids', direction: 'X' },
    chart: { variable: 'Temperature', start: [-3, 0, 0], end: [3, 0, 0], samples: 31, showBoth: true },
    comparison: { loaded: false, compare: false, active: 'A', datasetNames: { A: 'Baseline valve', B: 'Optimized valve' } },
    picture: { width: 2400, height: 1600, dpi: 300, white: true, legend: true },
    view: '3D Viewer', camera: 'Iso', transform: { ...cfdPostDefaultTransform }, mesh: false, guide: true, notes: false, note: '', step: 'load-results',
  }
}
