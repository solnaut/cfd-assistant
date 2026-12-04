import { fluentComparison, simulationTree } from './starccmLesson'
import type { ReferenceEntry, TextPair, TreeNode, ViewportId } from '../models/starccmLesson'

const physicsSource = 'https://community.sw.siemens.com/s/article/A-new-user-s-guide-to-STAR-CCM-simulation-Part-4-5-Physics-setup-and-Solvers'
const meshSource = 'https://static.sw.cdn.siemens.com/siemens-disw-assets/public/17uq0txdF2oGpgHovbQGQ8/en-US/siemens-sw-simcenter-star-ccm-meshing-solutions-fact-sheetv2.pdf'
const heatSource = 'https://static.sw.cdn.siemens.com/siemens-disw-assets/public/7m97PQE0esmEZd9JgDfzDb/en-US/siemens-sw-star-ccm-multiphysics-solutions-fact-sheet.pdf'

const notes: Record<string, readonly [TextPair, TextPair, string?]> = {
  geometry: [['Prepare the solids and enclosed fluid volume.', '准备铝实体和封闭的液体体积。'], ['The dimensions and channel geometry are fixed for this sample. Check that both bodies share the intended wet surfaces.', '本算例采用固定尺寸和蛇形流道。检查两体是否在预期湿壁面接触。']],
  '3d-cad': [['Inspect the nominal cold-plate dimensions.', '查看冷板的名义尺寸。'], ['The liquid occupies the serpentine channel cut into the solid. Identify each body before naming port and wall surfaces.', '铝实体中开设蛇形槽，冷却液填充流道。命名进出口与壁面前先区分两个几何体。']],
  parts: [['Import the two named geometric bodies.', '载入两个命名几何体。'], ['Coolant_Path contributes Inlet, Outlet and wetted walls. Al_Cold_Plate contributes Battery Contact, exterior walls and the paired contact faces.', '流道提供进出口和湿壁面。铝板提供电池接触面、外壁和对应的流固接触面。'], physicsSource],
  'coolant-part': [['Inspect the enclosed path.', '检查封闭流道。'], ['At a port, the end cap supplies the boundary face and the cut section defines the flow area.', '进出口端盖用于定义边界，截面用于确定流通面积。']],
  'plate-part': [['Inspect the aluminum body.', '检查铝板实体。'], ['Conduction carries battery heat from the contact surface toward channel walls.', '热量从电池接触面经铝板导热传到流道壁。']],
  operations: [['Inspect the mesh pipeline.', '检查网格操作链。'], ['A mesh operation scopes input parts, surface and volume meshers, defaults, and any local size controls.', '网格操作定义输入部件、表面和体网格器、全局默认值以及局部尺寸控制。'], meshSource],
  'automated-mesh': [['Generate the surface before inspecting the volume.', '先建立表面网格，再检查体网格。'], ['The lesson separates execution into two stages. A sizing edit invalidates the generated mesh and its associated solution.', '本练习将网格执行分为两阶段。修改尺寸后需重新生成网格并初始化解。'], meshSource],
  'surface-remesher': [['Control the reconstructed surface mesh.', '控制重构后的表面网格。'], ['Compare surface elements before volume generation. At bends, inspect whether the surface mesh retains the curvature and contact boundaries.', '在生成体网格前先检查表面单元是否保留弯道曲率和接触边界。'], meshSource],
  'volume-mesher': [['Compare Polyhedral and Trimmed cores.', '对比多面体与切割体网格。'], ['Polyhedral cells form an unstructured core. Trimmed cells use a Cartesian core cut by the solid surfaces. Compare both on the same outputs.', '多面体核心采用非结构单元，切割体以笛卡尔网格为核心并在表面切割。使用相同输出量进行对比。'], meshSource],
  'prism-layer': [['Read first-cell height and total stack thickness.', '检查首层厚度及棱柱层总厚度。'], ['Stretching gives the ratio of successive layers. Compare the opposing wall stacks with the available channel gap and check the jump to the core.', '拉伸率表示相邻层厚度之比。将两侧壁面棱柱层总厚度与流道间隙比较，并检查到核心网格的尺寸跃变。'], meshSource],
  regions: [['Assign the fluid and solid parts to solver domains.', '将流体与固体部件分配到计算区域。'], ['Each region contains boundary faces. For this case, give each body its own region and attach the matching continuum.', '区域下包含各个边界面。本例每个部件分配独立区域，再绑定相应连续体。'], physicsSource],
  'fluid-region': [['Assign Fluid_Physics to Fluid_Coolant.', '给 Fluid_Coolant 分配 Fluid_Physics。'], ['Use a mass-flow inlet, a pressure outlet, and no-slip channel walls. Confirm the fluid side of the thermal interface.', '设置质量流量入口、压力出口和无滑移流道壁面，同时核对流体侧热交界面。'], physicsSource],
  'solid-region': [['Assign Solid_Physics to the aluminum plate.', '给铝冷板分配 Solid_Physics。'], ['Aluminum conducts heat from the battery contact toward the wet wall. Exterior walls are adiabatic in this sample.', '铝板将电池接触面的热量传到湿壁面。本算例外部壁面绝热。'], heatSource],
  inlet: [['Set mass flow and inlet temperature.', '设置质量流量和入口温度。'], ['Increasing mass flow changes the Reynolds number and pressure loss, and generally reduces bulk fluid warming for a fixed heat load.', '提高质量流量会改变雷诺数和压降，且在固定热负荷下一般降低冷却液体平均温升。']],
  outlet: [['Set the gauge pressure reference.', '设置出口表压基准。'], ['For the constant-density teaching case, shifting outlet gauge pressure offsets the pressure field and keeps inlet-minus-outlet pressure drop unchanged.', '在本定密度算例中，改变出口表压会平移静压场，入口减出口的压差保持不变。']],
  'coolant-wall': [['Inspect the no-slip wetted wall.', '查看无滑移湿壁面。'], ['Near-wall shear and heat transfer depend on wall resolution. Inspect prism coverage along straight runs and bends.', '近壁剪切和传热受壁面分辨率影响。直道与弯道都应检查棱柱层覆盖。'], meshSource],
  'heat-source': [['Apply total thermal power at Battery Contact.', '在 Battery Contact 施加总热功率。'], ['The model uses an equivalent uniform surface load over the selected contact area. Its reported maximum is the contact-surface temperature.', '本例把热功率均匀施加在指定接触面积上，最高温度取自该接触面。']],
  adiabatic: [['Keep other outer walls insulated.', '其余外壁设为绝热。'], ['With zero external heat loss, heat input should approach the coolant enthalpy gain in a converged steady solution.', '当外壁无热损失，稳态收敛后输入热量应接近冷却液焓增。'], heatSource],
  interfaces: [['Pair both sides of the contact.', '将接触界面的两侧配对。'], ['Pair the wetted part surfaces after assigning regions. Verify the fluid and solid boundaries named in the interface.', '完成区域分配后配对湿壁面，并检查交界面引用的流体侧及固体侧边界。'], heatSource],
  'cht-interface': [['Enable fluid–solid thermal exchange.', '启用流固热耦合。'], ['A thermally coupled interface exchanges equal and opposite heat rates on its two sides. Energy must be active in both continua.', '热耦合界面两侧热流率大小相等、符号相反。两个连续体都要启用能量模型。'], heatSource],
  continua: [['Inspect the two reusable physics bundles.', '检查两个可复用的物理模型组合。'], ['The fluid uses flow and material models. The aluminum solid uses conduction. Both participate in the steady energy balance.', '流体使用流动和材料模型，铝固体求解导热，两者共同参与稳态能量收支。'], physicsSource],
  'fluid-physics': [['Select flow, material, energy and turbulence.', '选择流动、材料、能量和湍流模型。'], ['Check Reynolds number and wall resolution before choosing a viscous regime or wall treatment. The lesson exposes both RANS choices for comparison.', '选择流态及近壁处理前应检查雷诺数和近壁分辨率。本练习提供两种 RANS 模型供比较。'], physicsSource],
  'solid-physics': [['Select aluminum and enable solid energy.', '选择铝并启用固体能量。'], ['Use a time model compatible with the fluid continuum. Conductivity sets the resistance of the aluminum path.', '时间模型要与流体连续体兼容。铝的导热系数决定板内导热热阻。'], physicsSource],
  'derived-parts': [['Choose where to sample fields.', '选择场量采样位置。'], ['A plane section intersects solution data for visualization and reporting.', '截面切过求解域，用来显示或报告其上的场量。']],
  'plane-section': [['Move the cut along the plate length.', '沿冷板长度移动截面。'], ['The scene shows the plane marker and where it crosses the channels. Move it to compare the channel segments.', '场景标出截面位置及其与流道的交点，可移动截面以比较不同流道段。']],
  'field-functions': [['Inspect built-in quantities or define a scalar.', '查看内置量或定义标量。'], ['The teaching editor applies an offset to a built-in field in matching units. Use a scene to evaluate it across space.', '教学编辑器在内置场量上添加同单位偏移量，可在标量场景中查看空间分布。']],
  solvers: [['Initialize, step and run the teaching solver.', '初始化、单步并运行教学迭代。'], ['Initialization checks geometry, mesh and coupled physics. The run generates deterministic curves for comparing the criteria.', '初始化检查几何、网格及耦合物理设置。运行生成可复现的教学曲线，用于对比判据。'], physicsSource],
  'stopping-criteria': [['Set iteration ceiling and an optional monitor test.', '设置迭代上限和可选的监视量判据。'], ['Maximum Steps caps run length. The optional asymptotic criterion can stop earlier when the enabled monitor stays within the selected range.', '最大步数限制运行长度。启用渐近判据后，如监视量在指定范围内稳定，可提前停止。'], physicsSource],
  'maximum-steps': [['Set the maximum total iteration count.', '设置总迭代步数上限。'], ['Raising the limit allows continuation from the current solution if no other criterion remains satisfied.', '提高上限后，如未满足其他停止条件，可从当前解继续。'], physicsSource],
  asymptotic: [['Set the monitored quantity, window and tolerance.', '设置监视量、窗口和容差。'], ['The lesson tests maximum minus minimum over the recent window. Use Pa, °C or percentage points depending on the monitor.', '本练习比较近期窗口的最大值与最小值之差。容差单位分别为 Pa、℃ 或百分点。'], physicsSource],
  reports: [['Define engineering outputs.', '定义要观察的工程量。'], ['Use consistently scoped values to compare setups. Save the scope alongside the value when documenting an exercise.', '比较设置时保持统计选面一致，记录练习数据时同时保留统计范围。']],
  'pressure-report': [['Track inlet minus outlet pressure.', '跟踪入口减去出口的压差。'], ['Use area-averaged static pressure of the inlet and outlet in the lesson definition.', '本练习将压降定义为入口与出口面积平均静压之差。']],
  'temperature-report': [['Track peak battery contact temperature.', '跟踪电池接触面最高温度。'], ['Scope the maximum to the aluminum battery contact. A coolant outlet average answers a different question about bulk warming.', '将最大值的统计范围限定在铝板电池接触面。冷却液出口平均温度用于观察流体整体温升。']],
  'balance-report': [['Check heat injection against coolant heat gain.', '对比输入热量与冷却液吸热量。'], ['The steady lesson uses abs(Qin − Qout) / abs(Qin) × 100%. The coolant heat gain corresponds to mass flow times specific heat times bulk temperature rise.', '本稳态练习使用 abs(Qin − Qout) / abs(Qin) × 100%。流体吸热量对应质量流量、比热和体平均温升的乘积。'], heatSource],
  monitors: [['Sample report values each iteration.', '逐步记录报告值。'], ['Monitor histories let you check whether a reported value continues drifting after residuals flatten.', '监视历史可用于检查残差趋平后报告值是否仍在漂移。'], physicsSource],
  'report-monitors': [['Choose reports to record.', '选择要记录的报告。'], ['Enable both the report and its monitor to show its history or use it in the asymptotic test.', '同时启用报告和相应监视器后，才能查看历史或用于渐近判断。'], physicsSource],
  plots: [['Choose a residual or report history plot.', '选择残差或报告历史曲线。'], ['The residual plot emphasizes orders of magnitude, while monitor curves retain engineering units.', '残差图查看数量级变化，监视曲线保留工程单位。']],
  'residuals-plot': [['Compare log residuals by equation.', '比较各方程的对数残差。'], ['Check trends together with pressure drop, maximum temperature and heat balance. Laminar operation has no turbulence-equation curves.', '结合压降、最高温度和热平衡检查趋势。层流设置下没有湍流方程曲线。']],
  'monitor-plot': [['Compare steady plateaus in each unit.', '观察各自单位下的稳定平台。'], ['Pressure drop, temperature and heat imbalance use separate vertical scales. Compare each curve against the tolerance for its own quantity.', '压降、温度和热量不平衡分别采用各自纵轴，容差也应对应到本量的单位。']],
  scenes: [['Create a view for the quantity of interest.', '为目标物理量创建视图。'], ['Scenes draw geometry, mesh lines, scalars or arrows over the exercise plate.', '场景用于在冷板上显示几何、网格线、标量或矢量箭头。']],
  'geometry-scene': [['Inspect the plate, coolant ports and wet wall.', '查看冷板、流道口和湿壁。'], ['Toggle the aluminum and liquid displays or highlight the thermal contact to inspect its scope.', '可切换铝板与流道显示，或高亮传热面核对其范围。']],
  'mesh-scene': [['Inspect core cells and prism layers.', '检查核心网格与棱柱层。'], ['Compare regular core cells with the cells around turns. The cross-section inset shows the layer spacing at opposite walls.', '比较主流道和弯道的核心单元。截面小图显示两侧壁面棱柱层间距。'], meshSource],
  'scalar-scene': [['Display temperature, velocity or pressure.', '显示温度、速度或静压。'], ['Inspect the legend units and the inlet-to-outlet trend. Change the selected field function to compare variables.', '查看图例单位及入口到出口的变化趋势，切换场函数比较不同变量。']],
  'vector-scene': [['Inspect the local flow direction.', '查看局部流向。'], ['Arrows trace opposite directions on adjacent serpentine runs. Compare direction around the bends with the inlet and outlet labels.', '相邻蛇形直道的箭头方向相反。结合进出口标记检查弯道附近走向。']],
}

const troubleshooting: readonly [string, string, TextPair, TextPair, TextPair, string][] = [
  ['troubleshoot-interface', 'cht-interface', ['Fluid and solid do not exchange heat', '遗漏区域分配或接触交界面，流固不传热'], ['Check Assign Parts to Regions and Contact Interface.', '检查区域分配及 Contact Interface。'], ['Confirm both regions exist, that the contact links their wetted faces, and that both continua enable Energy. Check coolant heat gain after restarting.', '确认两侧区域已建立、接触交界面引用两侧湿壁且连续体均启用能量，再初始化检查冷却液吸热。'], heatSource],
  ['troubleshoot-mesher', 'volume-mesher', ['Choosing between Polyhedral and Trimmed', 'Polyhedral 与 Trimmed 网格选型误区'], ['Compare actual solution sensitivity.', '用结果对网格的敏感性比较网格。'], ['Keep the case and reported outputs fixed, compare near-wall resolution and bend cells, then repeat at different refinement levels. The cell count alone cannot establish accuracy.', '固定工况和报告定义，比较近壁分辨率和弯道单元，再改变尺寸比较结果。准确度需通过网格敏感性评估。'], meshSource],
  ['troubleshoot-prism', 'prism-layer', ['Prism collapse or abrupt core transition', 'Prism Layer 塌缩或到核心网格过渡剧烈'], ['Check clearance, last-layer height and adjacent core size.', '检查可用间隙、末层高度及邻近核心尺寸。'], ['Reduce total thickness where opposing layers compete for clearance. Adjust stretching or refine the local core to improve the transition, and inspect wall resolution again.', '若两侧棱柱层争夺间隙，降低局部总厚度。通过拉伸率或局部核心加密改善过渡，并重新检查近壁分辨率。'], meshSource],
  ['troubleshoot-models', 'fluid-physics', ['Physics model selection conflict', 'Physics Continuum 模型勾选冲突'], ['Check material, viscous regime and timing.', '检查材料、流态及时间模型。'], ['Select one turbulence model under Turbulent flow, enable energy on both sides of the interface and align the time models. This lesson runs the steady setup.', '在湍流下选择一个湍流模型，确保交界面两侧启用能量并设置一致的时间模型。本练习使用稳态设置运行。'], physicsSource],
  ['troubleshoot-residuals', 'stopping-criteria', ['Residuals plateau while monitors stabilize', '残差趋平但监视量已稳定，如何设置停止判据'], ['Check the physical outputs and energy balance before stopping.', '停止前结合工程监视量及能量收支检查。'], ['Review residual scale and trends, pick a meaningful monitor window and tolerance, and verify mass and energy conservation in a real case before accepting convergence.', '检查残差数量级和趋势，按物理量选择窗口及容差，真实算例还需确认质量和能量守恒。'], physicsSource],
]

function references(nodes: readonly TreeNode[]): ReferenceEntry[] {
  return nodes.flatMap(({ id, name, children }) => {
    const [summary, detail, source] = notes[id]
    return [{ id, name, node: id, summary, detail, source, kind: 'reference' as const }, ...references(children ?? [])]
  })
}

export const starccmReference: readonly ReferenceEntry[] = [
  ...references(simulationTree),
  ...fluentComparison.map(({ star, fluent, note }, index): ReferenceEntry => ({
    id: 'fluent-crosswalk-' + (index + 1), node: ['parts', 'regions', 'continua', 'interfaces', 'reports', 'field-functions', 'scenes'][index],
    name: [star + ' ↔ ' + fluent, 'Fluent 对照 · ' + star],
    summary: note, detail: ['Related concepts may differ in configuration scope.', '相关概念的配置范围可能不同，请结合树节点查看作用域。'],
    kind: 'reference',
  })),
  ...troubleshooting.map(([id, node, name, summary, detail, source]): ReferenceEntry =>
    ({ id, node, name, summary, detail, source, kind: 'troubleshooting' })),
]

const viewsByNode: Partial<Record<string, ViewportId>> = {
  operations: 'mesh', 'automated-mesh': 'mesh', 'surface-remesher': 'mesh', 'volume-mesher': 'mesh',
  'prism-layer': 'mesh', 'mesh-scene': 'mesh', 'scalar-scene': 'scalar', 'plane-section': 'scalar',
  'field-functions': 'scalar', 'vector-scene': 'vector', 'geometry-scene': 'geometry', geometry: 'geometry',
  parts: 'geometry', '3d-cad': 'geometry', 'coolant-part': 'geometry', 'plate-part': 'geometry',
  interfaces: 'geometry', 'cht-interface': 'geometry', 'residuals-plot': 'residuals',
  'monitor-plot': 'monitors', monitors: 'monitors', 'report-monitors': 'monitors',
}

export function resolveStarCcmTarget(id: string) {
  const entry = starccmReference.find((item) => item.id === id || 'node:' + item.id === id)
  if (entry) return { entry, node: entry.node, viewport: viewsByNode[entry.node] }
}

export function treePath(id: string, nodes: readonly TreeNode[] = simulationTree): string[] {
  for (const node of nodes) {
    if (node.id === id) return [id]
    const childPath = treePath(id, node.children ?? [])
    if (childPath.length) return [node.id, ...childPath]
  }
  return []
}
