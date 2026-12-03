import type { ComsolModel } from '../models/comsolLesson'
import { comsolSlug } from '../models/comsolReference'

export type NodeKind = 'model' | 'definitions' | 'geometry' | 'material' | 'physics' | 'mesh' | 'study' | 'solver' | 'plot' | 'data' | 'share'
export type PlotMode = 'geometry' | 'mesh' | 'temperature' | 'potential' | 'isosurface' | 'streamline' | 'sweep' | 'velocity' | 'volume' | 'slice' | 'arrows' | 'contour'
type TreeRow = [id: string, parent: string, label: string, zh: string, kind: NodeKind, note: string, plot?: PlotMode]

const rows: TreeRow[] = [
  ['model', '', 'busbar_multiphysics.mph', '教学模型', 'model', '模型根节点保存全局设置、组件、研究与结果之间的关系。'],
  ['global', 'model', 'Global Definitions', '全局定义', 'definitions', '全局定义可被多个组件引用。'],
  ['parameters', 'global', 'Parameters 1', '参数 1', 'definitions', '用统一单位定义母排几何、驱动电压和冷却条件。'],
  ['inputs', 'global', 'Default Model Inputs', '默认模型输入', 'definitions', '向使用通用温度等输入的特征提供默认值。'],
  ['global-materials', 'global', 'Materials', '全局材料', 'material', '集中存放可供多组件引用的材料定义。'],
  ['component', 'model', 'Component 1 (comp1)', '组件 1', 'model', '组件承载一组共用几何、网格和物理场。'],
  ['definitions', 'component', 'Definitions', '定义', 'definitions', '组件定义在本组件的几何与物理上下文中生效。'],
  ['busbar-selection', 'definitions', 'Explicit 1 (Busbar)', '母排域选择', 'definitions', '将铜母排的域作为可重复引用的命名选择。'],
  ['bolt-selection', 'definitions', 'Explicit 2 (Titanium Bolts)', '钛螺栓域选择', 'definitions', '将三根螺栓的域归到同一个选择。'],
  ['probe', 'definitions', 'Domain Point Probe 1', '域点探针', 'definitions', '跟踪模型内部给定坐标的温度。'],
  ['view', 'definitions', 'View 1', '视图 1', 'definitions', '视图保存相机方向、可见对象及显示范围。'],
  ['geometry', 'component', 'Geometry 1', '几何 1', 'geometry', '按树中先后顺序生成几何对象。'],
  ['wp1', 'geometry', 'Work Plane 1 (wp1)', '工作平面 1', 'geometry', '在平面内定义铜排的折弯轮廓。'],
  ['ext1', 'geometry', 'Extrude 1 (ext1)', '拉伸 1', 'geometry', '将母排二维轮廓扩展成三维导电域。'],
  ['wp2', 'geometry', 'Work Plane 2 (wp2)', '工作平面 2', 'geometry', '用圆形轮廓定位三根螺栓。'],
  ['ext2', 'geometry', 'Extrude 2 (ext2)', '拉伸 2', 'geometry', '按螺栓长度拉伸工作平面中的圆。'],
  ['union', 'geometry', 'Form Union (fin)', '形成联合体', 'geometry', '保留内部界面后可以分别向铜排和螺栓分配材料。'],
  ['materials', 'component', 'Materials', '组件材料', 'material', '将属性分配到当前组件内的具体域。'],
  ['ec', 'component', 'Electric Currents (ec)', '电流', 'physics', '用电势为因变量求取导电域内的电流分布。'],
  ['conservation', 'ec', 'Current Conservation 1', '电流守恒 1', 'physics', '在无体电流源区域维持电流密度的散度为零。'],
  ['insulation-ec', 'ec', 'Electric Insulation 1', '电绝缘 1', 'physics', '避免指定表面有法向导电电流。'],
  ['initial-ec', 'ec', 'Initial Values 1', '电势初始值', 'physics', '为电势提供迭代或时间积分所需的起点。'],
  ['potential', 'ec', 'Electric Potential 1', '电势 1', 'physics', '把上端螺栓电位约束为 Vtot。'],
  ['ground', 'ec', 'Ground 1', '接地 1', 'physics', '为两个回路端子指定共同的零电势。'],
  ['ht', 'component', 'Heat Transfer in Solids (ht)', '固体传热', 'physics', '根据热源、导热与散热边界求取温度。'],
  ['solid', 'ht', 'Solid 1', '固体 1', 'physics', '从材料读取导热系数和热容。'],
  ['initial-ht', 'ht', 'Initial Values 1', '温度初始值', 'physics', '建立初始温度或稳态迭代的温度猜测。'],
  ['insulation-ht', 'ht', 'Thermal Insulation 1', '热绝缘 1', 'physics', '在没有额外散热设置的表面施加零法向热通量。'],
  ['heat-flux', 'ht', 'Heat Flux 1', '热通量 1', 'physics', '用 htc 和 Tamb 定义与环境间的对流换热。'],
  ['ambient-radiation', 'ht', 'Surface-to-Ambient Radiation 1', '表面对环境辐射 1', 'physics', '通过表面发射率和环境温度设定辐射换热。'],
  ['spf', 'component', 'Laminar Flow (spf)', '层流', 'physics', '在流体域中处理速度和压力。'],
  ['fluid-properties', 'spf', 'Fluid Properties 1', '流体属性 1', 'physics', '向流动方程提供密度与动力黏度。'],
  ['wall', 'spf', 'Wall 1', '壁面 1', 'physics', '施加固壁速度或滑移约束。'],
  ['initial-spf', 'spf', 'Initial Values 1', '流动初始值', 'physics', '设置速度和压力的初始状态。'],
  ['inlet', 'spf', 'Inlet 1', '入口 1', 'physics', '定义进入流道的速度或法向流量。'],
  ['outlet', 'spf', 'Outlet 1', '出口 1', 'physics', '指定流道末端的压力基准。'],
  ['multiphysics', 'component', 'Multiphysics', '多物理场', 'physics', '在相互依赖的接口之间传递源项、速度或温度。'],
  ['emh', 'multiphysics', 'Electromagnetic Heating 1 (emh1)', '电磁加热 1', 'physics', '将电阻损失传入传热接口的域热源。'],
  ['nitf', 'multiphysics', 'Nonisothermal Flow 1 (nitf1)', '非等温流动 1', 'physics', '以流动速度输运热量，并允许温度改变流体属性。'],
  ['mesh', 'component', 'Mesh 1', '网格 1', 'mesh', '对建成的几何域执行网格序列。', 'mesh'],
  ['size', 'mesh', 'Size', '单元尺寸', 'mesh', '控制离散密度和指定实体上的局部尺寸。', 'mesh'],
  ['tetra', 'mesh', 'Free Tetrahedral 1', '自由四面体 1', 'mesh', '在难以扫掠的域上填充四面体。', 'mesh'],
  ['layers', 'mesh', 'Boundary Layers 1', '边界层 1', 'mesh', '通过薄层网格分辨近壁速度或温度梯度。', 'mesh'],
  ['study', 'model', 'Study 1', '研究 1', 'study', '组织物理场激活方式、研究步骤及求解器。'],
  ['study-step', 'study', 'Step 1: Stationary', '研究步骤 1', 'study', '选择当前步骤求解的接口和输出形式。'],
  ['sweep', 'study', 'Parametric Sweep', '参数扫描', 'study', '为每个参数值重复求解并把结果按工况索引。'],
  ['solvers', 'study', 'Solver Configurations', '求解器配置', 'solver', '查看研究步骤生成的求解序列。'],
  ['solution', 'solvers', 'Solution 1 (sol1)', '解 1', 'solver', '保存本研究对应的求解序列和结果关联。'],
  ['compile', 'solution', 'Compile Equations', '编译方程', 'solver', '从选中的接口和离散设置组装待求方程。'],
  ['dependent', 'solution', 'Dependent Variables 1', '依变量 1', 'solver', '在求解前设置变量的初值和缩放。'],
  ['stationary-solver', 'solution', 'Stationary Solver 1', '稳态求解器', 'solver', '设置非线性迭代方式和线性系统求解方法。'],
  ['linear', 'stationary-solver', 'Direct / Iterative', '直接或迭代', 'solver', '在内存成本和预条件质量之间比较两类线性算法。'],
  ['coupled', 'stationary-solver', 'Fully Coupled / Segregated', '全耦合或分离', 'solver', '选择联立更新还是按变量组依次更新。'],
  ['results', 'model', 'Results', '结果', 'data', '通过数据集、图层和派生值读取研究输出。'],
  ['datasets', 'results', 'Datasets', '数据集', 'data', '指定下游结果的研究解或采样几何。'],
  ['dataset-solution', 'datasets', 'Study 1/Solution 1', '研究 1 / 解 1', 'data', '直接读取研究产生的第一组解。'],
  ['cut-plane', 'datasets', 'Cut Plane 1', '切平面 1', 'data', '在模型域内选出二维剖面用于后处理。', 'slice'],
  ['cut-line', 'datasets', 'Cut Line 3D 1', '三维截线 1', 'data', '沿指定三维线段采样输出。'],
  ['derived', 'results', 'Derived Values', '派生值', 'data', '从求解数据生成各个可复查的数值指标。'],
  ['maximum', 'derived', 'Volume Maximum 1', '体最大值 1', 'data', '用指定数据集在选中体域查找最高温度。'],
  ['integration', 'derived', 'Surface Integration 1', '表面积分 1', 'data', '累加选中外表面的散热通量。'],
  ['evaluation', 'derived', 'Global Evaluation 1', '全局计算 1', 'data', '对全局电流、功率或参数表达式求值。'],
  ['tables', 'results', 'Tables', '表格', 'data', '管理派生值接受的表格输出。'],
  ['table', 'tables', 'Table 1', '结果表 1', 'data', '以带单位的行保存最近一次教学评价。'],
  ['temperature', 'results', 'Temperature (ht)', '温度 (ht)', 'plot', '通过色带查看母排温度随位置变化。', 'temperature'],
  ['temp-surface', 'temperature', 'Surface 1', '温度表面 1', 'plot', '把温度色图限制到当前可见外表面。', 'temperature'],
  ['temp-arrows', 'temperature', 'Arrow Volume 1', '热流箭头 1', 'plot', '用体箭头表示热流方向。', 'arrows'],
  ['potential-plot', 'results', 'Electric Potential (ec)', '电势 (ec)', 'plot', '检查从施加电势端到接地端的电势变化。', 'potential'],
  ['potential-surface', 'potential-plot', 'Surface 1', '电势表面 1', 'plot', '在导电域的表面显示电势。', 'potential'],
  ['isosurface', 'results', 'Isothermal Contours (ht)', '等温面 (ht)', 'plot', '从空间温度场中抽取指定温度水平。', 'isosurface'],
  ['iso-feature', 'isosurface', 'Isosurface 1', '等值面 1', 'plot', '调整等温面级别和透明度。', 'isosurface'],
  ['streamline', 'results', 'Current Density Streamlines', '电流密度流线', 'plot', '用路径显示电流通过铜排和螺栓的方向。', 'streamline'],
  ['stream-feature', 'streamline', 'Streamline 1', '流线 1', 'plot', '调节种子位置与流线条数。', 'streamline'],
  ['velocity', 'results', 'Velocity (spf)', '速度 (spf)', 'plot', '查看空气流经母排周围的方向与速度。', 'velocity'],
  ['sweep-plot', 'results', 'Parametric Sweep (1D Plot)', '参数扫描一维曲线', 'plot', '横向比较多个参数取值的最高温度。', 'sweep'],
  ['sweep-line', 'sweep-plot', 'Line Graph 1', '线图 1', 'plot', '将某一参数的取值关联到温度估算。', 'sweep'],
  ['export', 'results', 'Export', '导出', 'share', '将数据、图像或播放设置发送到文件。'],
  ['reports', 'results', 'Reports', '报告', 'share', '汇总参数、计算状态和教学数值。'],
]

export const baseNodes = rows.map(([id, parent, label, zh, kind, note, plot]) => ({ id, parent, label, zh, kind, note, plot }))
export type ComsolNode = typeof baseNodes[number]

export function modelNodes(model: ComsolModel): ComsolNode[] {
  const fluid = model.physics.includes('Laminar Flow')
  const disabled = new Set(model.deleted)
  if (!fluid) ['spf', 'velocity', 'nitf'].forEach((id) => disabled.add(id))
  if (!model.couplings.includes('Nonisothermal Flow')) disabled.add('nitf')
  if (!model.couplings.includes('Joule Heating')) disabled.add('emh')
  if (!model.physics.includes('Electric Currents')) disabled.add('ec')
  if (!model.physics.includes('Heat Transfer in Solids')) disabled.add('ht')
  if (!model.radiation) disabled.add('ambient-radiation')
  if (!model.sweep) disabled.add('sweep')
  if (model.meshMode !== 'User-controlled' && !fluid) disabled.add('layers')
  if (model.sample === 'blank') ['wp1', 'wp2', 'ext1', 'ext2', 'busbar-selection', 'bolt-selection', 'probe'].forEach((id) => disabled.add(id))
  const nodes: ComsolNode[] = []
  for (const node of baseNodes) {
    if (disabled.has(node.id) || (node.parent && !nodes.some(({ id }) => id === node.parent))) continue
    const label = {
      model: model.name,
      ht: fluid ? 'Heat Transfer in Solids and Fluids (ht)' : node.label,
      'study-step': 'Step 1: ' + (model.study === 'Parametric Sweep' ? 'Stationary' : model.study),
      'stationary-solver': model.study === 'Time Dependent' ? 'Time-Dependent Solver 1' : node.label,
    }[node.id] ?? node.label
    const zh = node.id === 'ht' && fluid ? '固体与流体传热' : node.zh
    nodes.push({ ...node, label, zh })
  }
  if (nodes.some(({ id }) => id === 'materials')) model.materials.forEach((name, i) => nodes.push({
    id: 'mat-' + comsolSlug(name), parent: 'materials', label: name + ' (mat' + (i + 1) + ')', zh: name,
    kind: 'material', note: '查看材料属性和域分配。数值采用教学值，属性验证待补充（TODO）。', plot: undefined,
  }))
  model.components.forEach((dimension, i) => nodes.push({
    id: 'component-' + (i + 2), parent: 'model', label: 'Component ' + (i + 2) + ' (' + dimension + ')', zh: '组件 ' + (i + 2),
    kind: 'model', note: '此组件记录独立的空间维度，用于练习模型组织。', plot: undefined,
  }))
  for (const name of [...model.physics, ...model.couplings]) {
    if (['Electric Currents', 'Heat Transfer in Solids', 'Laminar Flow', 'Joule Heating', 'Nonisothermal Flow'].includes(name)) continue
    const parent = model.physics.includes(name) ? 'component' : 'multiphysics'
    if (nodes.some(({ id }) => id === parent)) nodes.push({ id: 'interface-' + comsolSlug(name), parent, label: name, zh: name,
      kind: 'physics', note: '在教学模型中配置接口选择与初始变量。扩展方程与验证案例待补充（TODO）。', plot: undefined })
  }
  for (const feature of model.features) {
    const parent = nodes.find(({ id }) => id === feature.parent)
    if (!parent || disabled.has(feature.id)) continue
    const mode = model.settings[feature.id + '.plot-mode']
    nodes.push({ ...feature, zh: feature.label, kind: parent.kind === 'data' ? 'plot' : parent.kind, note: '编辑此特征的输入和几何作用范围。',
      plot: typeof mode === 'string' && ['temperature', 'volume', 'slice', 'potential', 'arrows', 'streamline', 'isosurface', 'contour', 'sweep', 'velocity'].includes(mode) ? mode as PlotMode : parent.plot })
  }
  return nodes
}
