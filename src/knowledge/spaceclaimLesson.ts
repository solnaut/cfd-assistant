import { type Defect, type NodeId, type SpaceClaimStep } from '../models/spaceclaimLesson'

export const documentName = 'valve_manifold.scdoc'
export const initialDefectCounts: Record<Defect, number> = { gaps: 2, extraEdges: 6, smallRounds: 4, interferences: 1 }

export const spaceclaimNodes: Record<NodeId, { name: string; zh: string; detail: string }> = {
  document: { name: documentName, zh: '三通阀组', detail: '展开装配并核对零件、构造几何和 CFD 派生体。' },
  housing: { name: 'Main Housing', zh: '主管壳体', detail: '带三处开口的主体，内壁可作为流体域的壁面命名范围。' },
  bonnet: { name: 'Valve Bonnet', zh: '阀盖', detail: '检查阀盖连接面是否需要保留为传热界面。' },
  bolts: { name: 'Flange Bolts', zh: '法兰螺栓', detail: '螺栓的工程保留条件取决于是否要解析其外流或传热影响。' },
  fluid: { name: 'Internal Fluid Volume', zh: '内部流体域', detail: '由开口封盖和种子侧定义的内部流体区域。' },
  enclosure: { name: 'External Enclosure', zh: '外流包围体', detail: '包围体尺寸与余量直接影响远场边界与物体的距离。' },
  planes: { name: 'Planes', zh: '基准面', detail: '用构造平面辅助截面检查和几何定位。' },
}

export const defects: Record<Defect, { label: string; zh: string; advice: string }> = {
  gaps: { label: 'Gaps', zh: '缝隙', advice: '先检查相邻面的自由边，再用 Stitch 或 Gaps 修合意外开缝。' },
  extraEdges: { label: 'Extra Edges', zh: '多余边', advice: '检查短分割边是否定义了实际边界，再合并不必要的分割。' },
  smallRounds: { label: 'Small Rounds', zh: '小圆角', advice: '只移除对分析无显著影响且会导致局部过密网格的圆角。' },
  interferences: { label: 'Interferences', zh: '干涉', advice: '沿装配接触面检查重叠，消除非预期的实体交叠。' },
}

export const spaceclaimSteps: SpaceClaimStep[] = [
  { id: 'inspect', title: 'Import & Structure', zh: '导入与结构树检查', instruction: '在结构树依次查看壳体、阀盖和螺栓，并核对流体预期经过的三处开口。', target: 'manager:Structure' },
  { id: 'health', title: 'Check Geometry & Units', zh: '检查几何与单位', instruction: '核对驱动尺寸的毫米单位，并记录几何检查中的缺陷数量。', target: 'bottom:Check Geometry' },
  { id: 'repair', title: 'Repair Gaps & Extra Edges', zh: '修复缝隙与多余边', instruction: '执行 Stitch 或 Gaps，再执行 Extra Edges。确认两项计数归零。', target: 'ribbon:Repair' },
  { id: 'defeature', title: 'Remove Interference & Rounds', zh: '清理干涉与小圆角', instruction: '处理干涉和小圆角，核对工艺需要保留的边界。', target: 'ribbon:Prepare' },
  { id: 'volume', title: 'Volume Extract / Enclosure', zh: '抽取流体域或外流盒', instruction: '内流需封闭三个开口并选择正确的种子。外流需指定包围体形状和余量。', target: 'dialog:Volume Extract' },
  { id: 'share', title: 'Share Topology', zh: '设置共享拓扑', instruction: '为流固耦合启用 Share 并复查界面配对。纯内流可在属性中抑制壳体。', target: 'bottom:Share Topology' },
  { id: 'groups', title: 'Named Selections & Parameters', zh: '创建命名选择与驱动参数', instruction: '确认出入口及壁面的命名范围，修改一个直径并观察预估量如何变化。', target: 'manager:Groups' },
  { id: 'transfer', title: 'Validate & Transfer', zh: '校验并传递至网格划分', instruction: '复查缺陷、流体域和边界命名。将教学场景保存为 JSON，供后续网格练习使用。', target: 'ribbon:Workbench' },
]
