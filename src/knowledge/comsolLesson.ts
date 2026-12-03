import type { ComsolModel, ComsolStep, Parameter, Parameters } from '../models/comsolLesson'

export const comsolDeclaration = {
  zh: '这是 CFD Assistant 的独立多物理场教学工作台。视口、网格、求解记录、场图和派生值均为教学示意或简化估算。工作台不运行有限元求解器，也不能打开或生成原生 MPH 工程。模型和估算的工程适用范围与验证数据待核实（TODO）。',
  en: 'An independent CFD Assistant teaching workbench. Geometry, meshes, solver traces, fields and derived values are illustrations or simplified estimates. No finite-element solve or native MPH interchange is performed. Engineering applicability and validation are TODO.',
}

export const comsolSteps: readonly ComsolStep[] = [
  { id: 'wizard', title: '模型向导', en: 'Model Wizard', node: 'model', instruction: '打开向导，选择三维空间、焦耳热和稳态研究，或直接加载母排案例。', check: '创建包含三维组件的模型。' },
  { id: 'parameters', title: '全局参数', en: 'Global Parameters', node: 'parameters', instruction: '检查母排长宽厚、电势差、环境温度和对流换热系数。修改一个参数并核对单位。', check: '六个参数须处于输入范围。' },
  { id: 'geometry', title: '几何与联合体', en: 'Geometry & Form Union', node: 'geometry', instruction: '检查折弯母排及螺栓的域编号。构建几何并查看联合体是否保留内部边界。', check: '完成 Build All。' },
  { id: 'materials', title: '添加材料', en: 'Copper & Titanium', node: 'materials', instruction: '为导电母排分配铜，为螺栓分配钛合金。检查热学与电学属性是否齐全。', check: '模型须包含铜和钛合金。' },
  { id: 'physics', title: '电热耦合', en: 'Physics & Multiphysics', node: 'multiphysics', instruction: '核对电势、接地和换热边界，然后检查电磁加热耦合的参与接口。', check: '模型须包含电流、固体传热及电磁加热。' },
  { id: 'mesh', title: '网格与质量', en: 'Mesh & Quality', node: 'mesh', instruction: '选择尺寸并生成网格。在质量统计中检查低质量单元的分布。', check: '当前几何须已生成网格。' },
  { id: 'study', title: '研究与收敛', en: 'Compute & Convergence', node: 'study', instruction: '运行教学求解，观察进度和收敛记录。修改上游参数后重新计算。', check: '得到与当前模型一致的估算结果。' },
  { id: 'results', title: '结果与派生值', en: 'Results & Derived Values', node: 'maximum', instruction: '比较温度图和最大值，检查数据集、选择和单位，再查看输出表格。', check: '在保留当前结果的情况下完成 Evaluate。' },
]

export const parameterInfo: Record<Parameter, { title: string; unit: string; min: number; max: number; step: number }> = {
  L: { title: '导电路径长度', unit: 'mm', min: 20, max: 300, step: 1 },
  tbb: { title: '母排厚度', unit: 'mm', min: 1, max: 30, step: 0.1 },
  wbb: { title: '母排宽度', unit: 'mm', min: 10, max: 100, step: 1 },
  Vtot: { title: '端子电势差', unit: 'V', min: 0, max: 0.1, step: 0.001 },
  htc: { title: '表面对流换热系数', unit: 'W/(m²·K)', min: 2, max: 500, step: 1 },
  Tamb: { title: '环境温度', unit: 'K', min: 250, max: 400, step: 1 },
}

export const baselineParameters: Parameters = { L: 96, tbb: 5, wbb: 50, Vtot: 0.02, htc: 8, Tamb: 293.15 }

export function newComsolModel(sample: ComsolModel['sample']): ComsolModel {
  const blank = sample === 'blank'
  const channel = sample === 'channel'
  return {
    name: blank ? 'Untitled' : channel ? 'Conjugate Heat Transfer Channel' : 'busbar_multiphysics.mph',
    sample, dimension: '3D', components: [], parameters: { ...baselineParameters },
    physics: blank ? [] : ['Electric Currents', 'Heat Transfer in Solids', ...(channel ? ['Laminar Flow'] : [])],
    materials: blank ? [] : ['Copper', 'Titanium beta-21S', ...(channel ? ['Air'] : [])],
    couplings: blank ? [] : ['Joule Heating', ...(channel ? ['Nonisothermal Flow'] : [])],
    radiation: !blank, meshMode: 'Physics-controlled', size: 'Normal', study: 'Stationary', sweep: false,
    coupling: 'Fully Coupled', linear: 'Direct', geometryBuilt: false, meshBuilt: false, features: [], deleted: [], settings: {},
  }
}

export const comsolMaterialProperties: Record<string, readonly [number, number, number, number]> = {
  Copper: [8960, 385, 400, 5.8e7],
  'Titanium beta-21S': [4940, 490, 7, 5.7e5],
  Air: [1.2, 1006, 0.026, 0],
  'Water, liquid': [998, 4182, 0.6, 0.005],
  Aluminum: [2700, 897, 237, 3.5e7],
  Silicon: [2330, 700, 148, 0.001],
}

export const comsolEntities = [
  { id: 'copper', title: 'Domain 1 · Copper busbar', kind: 'Domains' },
  { id: 'bolt-1', title: 'Domain 2 · Upper bolt', kind: 'Domains' },
  { id: 'bolt-2', title: 'Domain 3 · First return bolt', kind: 'Domains' },
  { id: 'bolt-3', title: 'Domain 4 · Second return bolt', kind: 'Domains' },
  { id: 'air', title: 'Domain 5 · Air channel', kind: 'Domains' },
  { id: 'voltage', title: 'Boundary 1 · Applied voltage', kind: 'Boundaries' },
  { id: 'ground', title: 'Boundary 2 · Ground', kind: 'Boundaries' },
  { id: 'convection', title: 'Boundary 3 · Exposed surfaces', kind: 'Boundaries' },
] as const
