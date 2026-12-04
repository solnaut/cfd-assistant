import type { GuidedStep, SceneId, StarCcmCase, TextPair, TreeNode, ViewportId } from '../models/starccmLesson'

function node(id: string, en: string, zh: string, icon: TreeNode['icon'], children?: TreeNode[]): TreeNode {
  return { id, name: [en, zh], icon, children }
}

export const simulationTree: readonly TreeNode[] = [
  node('geometry', 'Geometry', '几何', 'folder', [
    node('3d-cad', '3D-CAD', '三维 CAD', 'part'),
    node('parts', 'Parts', '几何零部件', 'folder', [
      node('coolant-part', 'Coolant_Path', '冷却液流道', 'part'),
      node('plate-part', 'Al_Cold_Plate', '铝冷板', 'part'),
    ]),
  ]),
  node('operations', 'Operations', '操作', 'folder', [
    node('automated-mesh', 'Automated Mesh', '自动网格', 'mesh', [
      node('surface-remesher', 'Surface Remesher', '表面重构器', 'mesh'),
      node('volume-mesher', 'Volume Mesher', '体网格器', 'mesh'),
      node('prism-layer', 'Prism Layer Mesher', '棱柱层网格器', 'mesh'),
    ]),
  ]),
  node('regions', 'Regions', '计算区域', 'folder', [
    node('fluid-region', 'Fluid_Coolant', '冷却液域', 'part', [
      node('inlet', 'Inlet', '质量流量入口', 'settings'),
      node('outlet', 'Outlet', '压力出口', 'settings'),
      node('coolant-wall', 'Coolant Walls', '冷却液侧壁面', 'settings'),
    ]),
    node('solid-region', 'Solid_AlPlate', '铝冷板固体域', 'part', [
      node('heat-source', 'Battery Contact', '电池接触面', 'settings'),
      node('adiabatic', 'Exterior Walls', '外部绝热壁', 'settings'),
    ]),
    node('interfaces', 'Interfaces', '交界面', 'folder', [
      node('cht-interface', 'Coolant_to_AlPlate', '流固传热面', 'part'),
    ]),
  ]),
  node('continua', 'Continua', '连续体', 'folder', [
    node('fluid-physics', 'Fluid_Physics', '流体物理', 'physics'),
    node('solid-physics', 'Solid_Physics', '固体物理', 'physics'),
  ]),
  node('derived-parts', 'Derived Parts', '派生零部件', 'folder', [
    node('plane-section', 'Plane Section', '截面', 'part'),
  ]),
  node('field-functions', 'Field Functions', '场函数', 'settings'),
  node('solvers', 'Solvers', '求解器', 'settings'),
  node('stopping-criteria', 'Stopping Criteria', '停止判据', 'settings', [
    node('maximum-steps', 'Maximum Steps', '最大迭代步', 'settings'),
    node('asymptotic', 'Asymptotic Criterion', '渐近判据', 'settings'),
  ]),
  node('reports', 'Reports', '报告', 'folder', [
    node('pressure-report', 'Pressure Drop', '压降报告', 'plot'),
    node('temperature-report', 'Maximum Battery Temperature', '电池接触面最高温度', 'plot'),
    node('balance-report', 'CHT Heat Balance', '共轭传热热平衡', 'plot'),
  ]),
  node('monitors', 'Monitors', '监视器', 'folder', [
    node('report-monitors', 'Report Monitors', '报告监视器', 'plot'),
  ]),
  node('plots', 'Plots', '曲线', 'folder', [
    node('residuals-plot', 'Residuals Plot', '残差曲线', 'plot'),
    node('monitor-plot', 'Monitor Plot', '监视曲线', 'plot'),
  ]),
  node('scenes', 'Scenes', '场景', 'folder', [
    node('geometry-scene', 'Geometry Scene', '几何场景', 'scene'),
    node('mesh-scene', 'Mesh Scene', '网格场景', 'scene'),
    node('scalar-scene', 'Scalar Scene', '标量场景', 'scene'),
    node('vector-scene', 'Vector Scene', '矢量场景', 'scene'),
  ]),
]

export const viewNames: Record<ViewportId, TextPair> = {
  geometry: ['Geometry Scene', '几何场景'],
  mesh: ['Mesh Scene', '网格场景'],
  scalar: ['Scalar Scene', '标量场景'],
  vector: ['Vector Scene', '矢量场景'],
  residuals: ['Residuals Plot', '残差曲线'],
  monitors: ['Monitor Plot', '监视曲线'],
}

export const sceneNodes: Record<SceneId, string> = {
  geometry: 'geometry-scene', mesh: 'mesh-scene', scalar: 'scalar-scene', vector: 'vector-scene',
}

export const reportNames = {
  pressureDrop: ['Pressure Drop', '压降'],
  maxTemperature: ['Maximum Battery Temperature', '电池接触面最高温度'],
  heatBalance: ['CHT Heat Balance', '热量不平衡率'],
} as const

export const fieldNames = {
  temperature: ['Temperature', '温度'],
  velocity: ['Velocity Magnitude', '速度大小'],
  pressure: ['Static Pressure', '静压'],
} as const

export const coldPlate = {
  length: 180, width: 120, thickness: 12, channelWidth: 8, channelHeight: 4,
  channelLength: 850, heatArea: 0.018, aluminumConductivity: 167,
} as const

export function initialStarCcmCase(): StarCcmCase {
  return {
    name: 'battery_coldplate_cht.sim',
    imported: false,
    assigned: false,
    interfaceEnabled: false,
    mesh: {
      surfaceRemesher: true, mesher: 'Polyhedral', baseSize: 2.5, prismEnabled: true,
      prismLayers: 5, prismStretching: 1.25, prismThickness: 0.9,
    },
    meshStage: 'none',
    fluid: {
      space: 'Three Dimensional', time: 'Steady', material: 'Water-Glycol', flow: 'Segregated Flow',
      equationOfState: 'Constant Density', viscousRegime: 'Turbulent', turbulence: 'SST k-Omega',
      energy: true, gravity: false,
    },
    solid: { space: 'Three Dimensional', time: 'Steady', material: 'Aluminum', energy: true },
    boundaries: { flowRate: 0.035, inletTemperature: 25, outletPressure: 0, heatLoad: 450 },
    reports: {
      enabled: { pressureDrop: true, maxTemperature: true, heatBalance: true },
      monitored: { pressureDrop: true, maxTemperature: true, heatBalance: true },
    },
    monitorStart: { pressureDrop: 1, maxTemperature: 1, heatBalance: 1 },
    stopping: { maxSteps: 240, asymptotic: false, monitor: 'maxTemperature', window: 20, tolerance: 0.05 },
    fieldFunction: { name: 'Temperature Offset', source: 'temperature', offset: 0 },
    scalarField: 'temperature',
    section: 50,
    scenes: ['geometry', 'mesh', 'scalar'],
    initialized: false,
    iteration: 0,
    stopReason: null,
  }
}

export const starCcmSteps: readonly GuidedStep[] = [
  { id: 'import-parts', title: ['Import the cold plate', '载入冷板零部件'], node: 'parts', view: 'geometry',
    instruction: ['Load the two sample bodies in Properties and inspect the ports in the geometry scene.', '在属性面板载入两个示例零部件，然后在几何场景识别入口和出口。'],
    observation: ['Coolant_Path is the enclosed liquid volume. Al_Cold_Plate is the surrounding aluminum.', 'Coolant_Path 是封闭的液体体积，Al_Cold_Plate 是包围流道的铝实体。'] },
  { id: 'assign-regions-interfaces', title: ['Assign regions and interface', '分配区域并建立交界面'], node: 'regions', view: 'geometry',
    instruction: ['Open Assign Parts to Regions, create one region per part and enable the thermal contact.', '打开 Assign Parts to Regions，每个零部件建立一个区域，并启用流固热耦合。'],
    observation: ['A matching geometric contact needs an interface to exchange heat between the two regions.', '几何接触配对完成后，还需建立交界面才能在两个区域间传热。'] },
  { id: 'automated-mesh', title: ['Generate the surface and volume mesh', '生成表面与体网格'], node: 'automated-mesh', view: 'mesh',
    instruction: ['Compare both core meshers, edit the base size and prism stack, then execute surface and volume stages.', '对比两种核心网格器，设置基础尺寸和棱柱层，再执行表面网格和体网格。'],
    observation: ['Read the first-layer height, the prism-to-gap ratio, and the estimated cell count before proceeding.', '继续前查看首层厚度、棱柱层相对流道间隙和估算单元数。'] },
  { id: 'physics-continua', title: ['Choose the physics models', '选择两个连续体的物理模型'], node: 'fluid-physics', view: 'mesh',
    instruction: ['Compare Realizable k-Epsilon and SST k-Omega. Verify that both continua have energy enabled.', '比较 Realizable k-Epsilon 和 SST k-Omega，检查流体和固体均启用能量。'],
    observation: ['Use steady operation on both continua for this exercise.', '本练习在两个连续体中均采用稳态设置。'] },
  { id: 'boundary-conditions', title: ['Apply flow and thermal conditions', '设置流动和热边界'], node: 'inlet', view: 'geometry',
    instruction: ['Inspect the inlet, outlet and battery contact. Apply the coolant flow and the total heat load.', '依次检查入口、出口和电池接触面，设置冷却液流量及总热负荷。'],
    observation: ['The outlet uses gauge pressure; only the battery contact injects heat in this case.', '出口采用表压，本算例只在电池接触面输入热量。'] },
  { id: 'reports-monitors-stopping', title: ['Set reports and stopping criteria', '设置报告、监视和停止判据'], node: 'stopping-criteria', view: 'monitors',
    instruction: ['Enable pressure and temperature monitors. Try an asymptotic window as well as the maximum step limit.', '启用压降和温度监视器，对比滑动窗口渐近判据与最大迭代步数。'],
    observation: ['A report defines a value. Its monitor samples that value as the iteration advances.', '报告定义观测量，监视器在迭代过程中采样该量。'] },
  { id: 'run-residuals', title: ['Initialize and run', '初始化并检查收敛'], node: 'solvers', view: 'residuals',
    instruction: ['Initialize the solution, take one step, then Run. Compare residuals with both engineering monitors.', '初始化后单步推进，再连续运行，对照残差和两条工程监视曲线。'],
    observation: ['Assess monitor stability and energy balance together with the residual trends.', '结合监视量稳定性、能量收支和残差趋势判断收敛。'] },
  { id: 'scenes-post', title: ['Inspect the flow and thermal fields', '查看流场和温度场'], node: 'scalar-scene', view: 'scalar',
    instruction: ['Switch the scalar field, move the plane marker and create a vector scene.', '切换标量场函数，移动截面位置并创建矢量场景。'],
    observation: ['Locate the downstream temperature rise and check the pressure-loss direction along the serpentine path.', '沿蛇形流道检查下游温升和压降方向。'] },
]

export const fluentComparison: readonly { star: string; fluent: string; note: TextPair }[] = [
  { star: 'Parts / Part Surfaces', fluent: 'Geometry bodies / Named Selections', note: ['Parts describe geometry and named faces before a solver region is assigned.', 'Parts 描述几何体和命名面，是建立求解区域的来源。'] },
  { star: 'Regions / Boundaries', fluent: 'Cell Zones / Boundary Zones', note: ['Regions provide the solver domains. Each region has its own boundaries and uses an assigned continuum.', 'Regions 是求解域，内部含边界并绑定一个物理连续体。'] },
  { star: 'Physics Continua', fluent: 'Models / Materials / Cell Zone Conditions', note: ['A continuum bundles reusable physics and material choices. Several regions may use the same continuum.', 'Continua 打包物理模型与材料，多个区域可共用一个连续体。'] },
  { star: 'Contact Interface', fluent: 'Coupled wall / mesh interface', note: ['Both sides of the thermal coupling must be scoped and have compatible thermal physics.', '界面两侧都需正确定义并启用兼容的热物理模型。'] },
  { star: 'Reports / Monitors / Stopping Criteria', fluent: 'Report Definitions / Monitors / Convergence Conditions', note: ['Report definitions, history and stopping decisions are separate objects.', '报告定义、历史采样和停止判断是三个独立对象。'] },
  { star: 'Field Functions / Derived Parts', fluent: 'Custom Field Functions / Surfaces', note: ['A field function evaluates a local quantity. A derived part scopes where it is sampled or drawn.', '场函数计算局部量，派生部件定义采样或绘制的位置。'] },
  { star: 'Scenes / Plots', fluent: 'Graphics / Plots', note: ['Scenes visualize spatial data. Plots display relationships and monitor histories.', 'Scenes 显示空间分布，Plots 显示变量关系和监视历史。'] },
]
