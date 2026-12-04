import { metricNames, type Field } from '../../models/ansysMeshingLesson'
import { metricZh } from '../ansysMeshingLesson'

export const ribbon = {
  File: ['文件', []],
  Home: ['主页', [
    ['Clipboard','剪贴板', [['Copy','复制','copy'],['Paste','粘贴','paste'],['Duplicate','副本','duplicate'],['Delete','删除','delete']]],
    ['Insert','插入', [['Coordinate System','坐标系','coordinates'],['Named Selection','命名选择','name'],['Virtual Topology','虚拟拓扑','virtual']]],
    ['Tools','工具', [['Units','单位','units'],['Options','选项','options'],['Worksheet','工作表','worksheet'],['Manage Views','管理视图','views']]],
    ['Solve','生成', [['Generate Mesh','生成网格','generate'],['Clear Generated Data','清除网格','clear'],['Update to Fluent','传递 Fluent','transfer']]],
  ]],
  Display: ['显示', [
    ['Style','样式',[['Shaded Exterior & Edges','表面和边线','edges'],['Shaded Exterior','着色表面','shaded'],['Wireframe','线框','wire'],['Show Mesh','显示网格','show-mesh']]],
    ['Views','视角',[['Isometric','等轴测','iso'],['Front','前视','front'],['Top','顶视','top'],['Right','右视','right'],['Zoom to Fit','适应','fit'],['Section Plane','剖切','section']]],
    ['Show','显示项',[['Element Quality Colors','质量着色','colors'],['Annotations','标注','annotations'],['Triad','坐标三轴','triad'],['Ruler','比例尺','ruler']]],
  ]],
  Selection: ['选择', [
    ['Mode','选择模式',[['Single Select','单选','single'],['Box Select','框选','box'],['Lasso Select','套索','lasso']]],
    ['Filter','过滤',[['Vertex','顶点','vertex'],['Edge','边','edge'],['Face','面','face'],['Body','体','body'],['Mesh Element','网格单元','element'],['Node','节点','node']]],
    ['Select','选择范围',[['Extend to Limits','延展到边界','extend'],['Named Selection','命名面组','named-filter'],['Show All Bodies','显示所有体','show-bodies']]],
  ]],
  Automation: ['自动化', [
    ['Scripting','脚本',[['Scripting Console','脚本控制台','console'],['Record Journal','录制日志','record'],['Run Script','运行脚本','script']]],
    ['ACT','扩展',[['Manage Extensions','管理扩展','extensions'],['Mesh Workflow Template','网格流程模板','template']]],
  ]],
  Geometry: ['几何',[
    ['Inspect','检查',[['Properties','属性','properties'],['Check Geometry','检查几何','check-geometry']]],
    ['Visibility','可见性',[['Hide Body','隐藏体','hide'],['Suppress Body','抑制体','suppress'],['Show All','全部显示','show-all']]],
    ['Topology','拓扑',[['Virtual Topology','虚拟拓扑','virtual-geometry'],['Automatic Merge','自动合并','auto-merge'],['Split Face','拆分面','split']]],
  ]],
  Mesh: ['网格',[
    ['Mesh','生成',[['Generate Mesh','生成网格','generate-mesh'],['Preview Surface Mesh','预览表面网格','surface'],['Preview Inflation','预览膨胀','preview-inflation'],['Clear Generated Data','清除生成数据','clear-mesh'],['Update','更新','update']]],
    ['Mesh Control','网格控制',[['Method','方法','method'],['Sizing','尺寸','sizing'],['Contact Sizing','接触尺寸','contact-sizing'],['Refinement','细化','refinement'],['Face Meshing','面网格','face-meshing'],['Match Control','匹配控制','match'],['Pinch','夹点','pinch'],['Inflation','膨胀','inflation']]],
    ['Edit','编辑',[['Mesh Edit','网格编辑','edit'],['Node Merge','节点合并','node-merge'],['Mesh Connection','网格连接','connection']]],
    ['Display','显示',[['Show Mesh','显示网格','mesh-visible'],['Show Errors','显示错误','errors'],['Quality Bar Chart','质量柱图','quality-chart']]],
  ]],
  'Mesh Edit': ['网格编辑',[
    ['Connections','连接',[['Contact Match','接触匹配','contact-match'],['Mesh Connection','网格连接','edit-connect'],['Node Merge Group','节点合并分组','merge-group']]],
    ['Defects','缺陷',[['Pinch','夹点','edit-pinch'],['Merge Nodes','合并节点','merge-nodes'],['Smooth / Repair','光顺修补','repair']]],
    ['Preview','预览',[['Preview Mesh Edit','预览网格编辑','preview-edit']]],
  ]],
  'Named Selection': ['命名选择',[
    ['Create','创建',[['Create Named Selection','创建命名选择','create-name'],['Worksheet Criteria','工作表准则','criteria']]],
    ['Manage','管理',[['Select Entities','选择实体','entities'],['Export to Fluent BC','导出 Fluent 边界','export-bc'],['Check Unassigned Faces','检查未分配面','unassigned']]],
  ]],
  Quality: ['质量',[
    ['Metric','指标',metricNames.map((name,index)=>[name,metricZh[name],('metric-'+index) as `metric-${number}`] as const)],
    ['Diagnostics','诊断',[['Mesh Statistics','网格统计','stats'],['Worst Elements','最差单元','worst'],['y+ Inflation Planner','y+ 膨胀规划','yplus'],['Export Quality CSV','导出质量 CSV','csv']]],
  ]],
} as const

export const dialogs = {
  'File Backstage': { New:'新建', Open:'打开', 'Save / Export':'保存与导出', 'Import Mesh / CAD':'导入网格或 CAD', Options:'选项', Shortcuts:'快捷键', About:'关于' },
  'Meshing Options': { Appearance:'外观', Graphics:'图形', Meshing:'网格', 'Meshing - Defaults':'网格默认值', 'Meshing - Quality':'网格质量', Units:'单位', 'Performance / Parallel':'性能与并行', Export:'导出', 'Journal & Scripting':'日志与脚本' },
  'Mesh Quality Diagnostics': { 'Summary & Targets':'汇总与目标', 'Histogram & Bins':'直方图', 'Worst Elements':'最差单元', 'Solver Readiness':'求解前检查' },
  'Inflation & y+ Planner': { 'Flow & Wall Inputs':'流动和壁面输入', 'Layer Stack Estimate':'层堆叠估算', 'Apply to Inflation':'应用至膨胀' },
  'Mesh Worksheet': { 'Generation Order':'生成顺序', 'Named Selection Rules':'命名规则', 'Batch Controls':'批处理' },
  'Export & Solver Transfer': { 'Fluent (.msh) Preview':'Fluent 网格预览', 'Teaching JSON':'教学 JSON', 'Quality CSV':'质量 CSV' },
  Shortcuts:{}, '教学复刻声明':{}, 'Named Selection Editor':{}, 'View Presets':{}, 'Automation Console':{}, 'Extensions':{}, 'Sizing Scope':{},
} as const
export type DialogName = keyof typeof dialogs
export type RibbonName = keyof typeof ribbon
export const bottomTabs = { 'Mesh Metrics':'网格质量', Messages:'消息', Worksheet:'工作表', 'Section Planes':'剖切平面', 'Progress & Log':'生成日志' } as const
export const detailsZh = { Defaults:'默认值',Sizing:'尺寸',Quality:'质量',Inflation:'膨胀','Assembly Meshing':'装配网格',Advanced:'高级',Statistics:'统计' } as const

export const optionFields = {
  Appearance: [
    { key: 'contrast', label: 'Viewport Contrast', zh: '视口对比度', initial: 'Dark', choices: ['Dark', 'Light'], advice: '切换背景以检查对比度。' },
    { key: 'uiDensity', label: 'Interface Density', zh: '界面紧凑度', initial: 'Standard', choices: ['Standard', 'Compact'], advice: '在高分辨率屏幕上切换经典紧凑属性行高。' },
    { key: 'showBadges', label: 'Show Tree Status Badges', zh: '显示大纲状态徽标', initial: true, advice: '在对象树右侧展示 ✓ / ⚡ / ✕ 实时状态图标。' },
    { key: 'highlightSelection', label: 'Pre-Highlight Hover', zh: '悬停预高亮', initial: true, advice: '鼠标经过几何面或体时高亮候选边界。' },
  ],
  Graphics: [
    { key: 'grid', label: 'Viewport Grid', zh: '视口网格背景', initial: true, advice: '对照背景网格辨认模型方向。' },
    { key: 'spin', label: 'Drag Sensitivity', zh: '旋转灵敏度', initial: 1, min: 0.1, max: 4, advice: '控制视口拖动步长。' },
    { key: 'projection', label: 'Camera Projection', zh: '投影方式', initial: 'Orthographic', choices: ['Orthographic', 'Perspective'], advice: '检查剖面与正交网格时通常优先使用正交投影。' },
    { key: 'showEdges', label: 'Show Mesh Edges on Shaded', zh: '着色模式显示边线', initial: true, advice: '便于检查局部网格加密与边界层过渡。' },
  ],
  Meshing: [
    { key: 'preview', label: 'Auto Preview', zh: '自动预览', initial: true, advice: '控制生成前是否立即显示教学估算。' },
    { key: 'clearOnGeomUpdate', label: 'Clear Mesh on Geometry Update', zh: '几何更新后清除旧网格', initial: true, advice: '防止几何更改后误用过期的网格统计。' },
    { key: 'autoShowMetrics', label: 'Open Mesh Metrics After Generate', zh: '生成后自动切到质量直方图', initial: true, advice: '便于生成完成后第一时间核查正交质量与偏斜度。' },
    { key: 'confirmClear', label: 'Confirm Clear Generated Data', zh: '清除网格前提示记录', initial: false, advice: '在消息栏标注清除网格事件。' },
  ],
  'Meshing - Defaults': [],
  'Meshing - Quality': [
    { key: 'metric', label: 'Default Metric', zh: '默认指标', initial: metricNames[0], choices: metricNames, advice: '修改默认质量指标。' },
    { key: 'orthoWarning', label: 'Min Orthogonal Warning', zh: '正交质量告警下限', initial: 0.15, min: 0.01, max: 0.9, advice: 'CFD 求解通常要求最小正交质量不低于 0.10–0.15。' },
    { key: 'skewWarning', label: 'Max Skewness Warning', zh: '偏斜度告警上限', initial: 0.85, min: 0.1, max: 0.99, advice: 'Fluent 推荐体网格最大偏斜度低于 0.85–0.90。' },
    { key: 'aspectWarning', label: 'Max Aspect Ratio Limit', zh: '长宽比参考上限', initial: 100, min: 5, max: 1000, advice: '核查边界层外核心网格是否出现异常拉长单元。' },
  ],
  Units: [
    { key: 'length', label: 'Display Length Unit', zh: '长度显示单位', initial: 'mm', choices: ['mm', 'cm', 'm', 'in'], advice: '改变输出显示，教学输入统一使用毫米。' },
    { key: 'angleUnit', label: 'Angle Unit', zh: '角度单位', initial: 'deg', choices: ['deg', 'rad'], advice: '用于曲率法向角与倾斜角参考。' },
    { key: 'areaUnit', label: 'Area Display Unit', zh: '面积显示单位', initial: 'mm²', choices: ['mm²', 'cm²', 'm²'], advice: '用于命名选择表面积核对参考。' },
    { key: 'tempUnit', label: 'Temperature Reference Unit', zh: '参考温度单位', initial: '°C', choices: ['°C', 'K'], advice: '用于物性与流动边界参数对照。' },
  ],
  'Performance / Parallel': [
    { key: 'parallelPartMeshing', label: 'Parallel Part Meshing', zh: '多体并行划分模式', initial: 'Automatic', choices: ['Automatic', 'Sequential', 'Distributed'], advice: '控制多部件装配体的线程调度策略。' },
    { key: 'memoryLimitGb', label: 'Memory Target (GB)', zh: '内存预算参考', initial: 16, min: 2, max: 512, integer: true, advice: '记录教学环境的内存预估上限。' },
    { key: 'gpuAccel', label: 'Hardware Graphics Acceleration', zh: '视图硬件加速预览', initial: true, advice: '大网格模型旋转和剖切时建议开启硬件加速。' },
  ],
  Export: [
    { key: 'delimiter', label: 'CSV Delimiter', zh: 'CSV 分隔符', initial: 'Comma', choices: ['Comma', 'Semicolon', 'Tab'], advice: '按表格应用导入设置选择。' },
    { key: 'exportBinary', label: 'Write Binary Mesh File', zh: '二进制格式导出', initial: true, advice: 'Fluent HDF5 / Binary 网格体积更小、读写更快。' },
    { key: 'includeNamedSelections', label: 'Export All Named Selections', zh: '导出全部命名选择', initial: true, advice: '确保入口、出口、壁面自动映射到 Fluent 边界区。' },
    { key: 'scaleToMeters', label: 'Convert Units to Meters (m)', zh: '导出时统一换算为米', initial: true, advice: 'Fluent 求解器默认 SI 长度单位为米。' },
  ],
  'Journal & Scripting': [
    { key: 'journal', label: 'Keep Journal', zh: '保留操作记录', initial: true, advice: '决定自动记录生成与编辑事件。' },
    { key: 'journalFormat', label: 'Script Syntax', zh: '脚本语法模式', initial: 'Teaching Commands', choices: ['Teaching Commands', 'IronPython ACT Preview'], advice: '切换自动化控制台的脚本示例风格。' },
    { key: 'autoTimestamp', label: 'Timestamp Log Entries', zh: '日志附带时间戳', initial: false, advice: '在进度与日志页签中标注事件次序。' },
  ],
} satisfies Record<string, Field[]>
