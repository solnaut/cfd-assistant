import { comsolSlug } from '../models/comsolReference'

export interface RibbonCommand {
  label: string
  zh: string
  action: string
  note: string
}

type CommandRow = [label: string, zh: string, note: string, action?: string]
const group = (title: string, ...rows: CommandRow[]) => ({
  title, commands: rows.map(([label, zh, note, action]): RibbonCommand => ({ label, zh, note, action: action ?? comsolSlug(label) })),
})

export const fileTabs = ['New', 'Open', 'Save / Export', 'Application Libraries', 'Import', 'Preferences', 'Shortcuts', 'About'] as const
export const bottomTabs = ['Messages', 'Progress', 'Log', 'Convergence Plot 1', 'Table 1', 'Selection List'] as const
export const plotTabs = ['Data', 'Expression', 'Coloring and Style', 'Selection'] as const
export const solverTabs = ['General', 'Fully Coupled / Segregated', 'Direct / Iterative', 'Time Stepping', 'Log & Output'] as const
export const shareTabs = ['Data', 'Image', 'Animation', 'Report'] as const
export const preferenceTabs = ['General', 'User Interface', 'Graphics and Plot Windows', 'Files', 'Multicore and Cluster', 'Results', 'Geometry', 'Mesh', 'Security', 'Updates'] as const
export const physicsTabs = ['Physics Interfaces', 'Multiphysics Couplings'] as const
export const materialTabs = ['Built-In', 'AC/DC', 'Heat Transfer', 'Liquids & Gases', 'Semiconductors / MEMS', 'User-Defined'] as const
export const statisticsTabs = ['Summary', 'Quality Histogram', 'Domain Breakdown'] as const
export const builderTabs = ['Form Editor', 'Method Editor', 'Main Window', 'Declarations'] as const
export const wizardTabs = ['New', 'Space Dimension', 'Select Physics', 'Select Study'] as const

export const ribbon = [
  { title: 'File', zh: '文件', groups: [] },
  { title: 'Home', zh: '开始', groups: [
    group('Workspace', ['Application Builder', '应用程序开发器', '在表单中组合输入、操作按钮和计算输出。', 'builder'], ['Model Manager', '模型管理器', '检查浏览器保存的教学模型，恢复记录中的完整参数。', 'file:Open'], ['Windows', '窗口', '打开结果输出区、图形窗口或教学侧栏。', 'windows'], ['Reset Desktop', '重置桌面', '恢复默认窗口和图形视角。', 'reset-desktop']),
    group('Component', ['Add Component', '添加组件', '新增空间维度独立的组件，用来组织物理域和变量。', 'component'], ['Parameters', '参数', '定义全局可复用的尺寸和工况。', 'node:parameters'], ['Variables', '变量', '添加随当前求解状态变化的本地表达式。', 'add:definitions'], ['Functions', '函数', '选择解析函数、分段函数或基于数据的插值。', 'functions'], ['Component Couplings', '组件算子', '添加积分或平均算子来汇总域或边界上的量。', 'couplings'], ['Selections', '选择', '将重复使用的域或边界保存为命名选择。', 'selections']),
    group('Build', ['Build All', '构建全部', '更新几何序列并清除过期网格。', 'geometry'], ['Import', '导入', '查看教学模型、几何预览和数据导入入口。', 'file:Import'], ['Add Material', '添加材料', '按用途浏览材料并分配到组件。', 'material'], ['Blank Material', '空白材料', '创建由用户填写物性的材料。', 'blank-material'], ['Add Physics', '添加物理场', '启用新的守恒方程组并查看因变量。', 'physics'], ['Add Multiphysics', '添加多物理场', '选择共享源项或变量的物理场耦合。', 'multiphysics'], ['Build Mesh', '构建网格', '根据当前网格尺寸刷新教学网格。', 'mesh']),
    group('Solve', ['Add Study', '添加研究', '为组件选择稳态、瞬态、频域或参数扫描。', 'study-dialog'], ['Compute', '计算', '按当前设置生成教学结果、记录和收敛曲线。', 'compute']),
  ] },
  { title: 'Definitions', zh: '定义', groups: [
    group('Expressions', ['Local Variables', '局部变量', '将表达式的有效范围限定在组件或指定选择。', 'add:definitions'], ['Parameters', '参数', '集中管理固定量供几何和边界引用。', 'node:parameters'], ['Analytic', '解析函数', '为显式公式声明自变量及单位。', 'add:definitions'], ['Interpolation', '插值函数', '为离散数据指定插值及超出数据范围时的行为。', 'add:definitions'], ['Piecewise', '分段函数', '为互不重叠的自变量区间填写表达式。', 'add:definitions'], ['Step', '阶跃函数', '设置从低值过渡到高值的位置和宽度。', 'add:definitions']),
    group('Selections', ['Explicit Selection', '显式选择', '记录手动选中的实体，便于多个边界条件复用。', 'add:definitions'], ['Box Selection', '框选', '按坐标区间筛选模型实体。', 'add:definitions'], ['Domain Probe', '域探针', '按迭代或时间记录某个域上的量。', 'add:definitions'], ['Boundary Probe', '边界探针', '沿求解过程监测边界平均值、积分或极值。', 'add:definitions'], ['Point Probe', '点探针', '追踪指定点位置的场变量。', 'add:definitions']),
    group('Operators', ['Integration Coupling', '积分算子', '在指定几何选择上计算积分。', 'add:definitions'], ['Average Coupling', '平均算子', '按选定实体的测度对积分值归一化。', 'add:definitions'], ['Coordinate System', '坐标系', '改变张量或矢量分量的参考方向。', 'add:definitions'], ['Identity Pair', '一致对', '为装配体相邻界面建立映射。', 'add:definitions'], ['Deforming Domain', '变形域', '定义移动网格允许发生位移的域。', 'add:definitions']),
  ] },
  { title: 'Geometry', zh: '几何', groups: [
    group('Sequence', ['Build All', '构建全部', '执行几何序列并更新下游选择。', 'geometry'], ['Build Selected', '构建选中', '执行到当前选中的几何特征。', 'geometry-selected'], ['Import', '导入几何', '加载可读的教学几何预览文件。', 'file:Import'], ['Export', '导出几何', '导出当前教学几何图形。', 'share:Image']),
    group('Primitives', ['Block', '长方体', '用三个边长和基点创建体块。', 'add:geometry'], ['Cylinder', '圆柱', '用半径、高度和轴向创建圆柱体。', 'add:geometry'], ['Sphere', '球体', '用圆心和半径定义球形域。', 'add:geometry'], ['Work Plane', '工作平面', '在指定平面上绘制二维轮廓。', 'add:geometry'], ['Extrude', '拉伸', '沿工作平面法向拉伸轮廓。', 'add:geometry'], ['Revolve', '旋转成形', '绕指定轴旋转轮廓生成三维域。', 'add:geometry'], ['Fillet', '圆角', '以给定半径平滑尖角。', 'add:geometry']),
    group('Operations', ['Union', '并集', '合并输入对象的占据区域。', 'add:geometry'], ['Difference', '差集', '从保留对象扣除工具对象覆盖的区域。', 'add:geometry'], ['Intersection', '交集', '保留多个输入对象共同占据的区域。', 'add:geometry'], ['Form Union / Assembly', '形成联合体或装配体', '选择共享边界或通过边界对连接对象。', 'node:union'], ['Array', '阵列', '沿指定方向按间距复制对象。', 'add:geometry'], ['Mirror', '镜像', '关于一个平面反射所选对象。', 'add:geometry'], ['Move', '移动', '按定义的位移分量平移对象。', 'add:geometry'], ['Measure', '测量', '查看母排尺寸并定位几何选择。', 'measure']),
  ] },
  { title: 'Materials', zh: '材料', groups: [
    group('Libraries', ['Add Material', '添加材料', '打开材料库并检查属性。', 'material'], ['Browse Materials', '浏览材料', '按模块和物相查找材料条目。', 'material'], ['Blank Material', '空白材料', '新增可编辑属性的材料条目。', 'blank-material'], ['Global Materials', '全局材料', '查看可供不同组件引用的材料定义。', 'node:global-materials']),
    group('Quick assign', ['Copper', '铜', '为母排导电域分配铜的教学物性。', 'mat:Copper'], ['Titanium beta-21S', '钛合金 beta-21S', '为三根螺栓分配钛合金的教学物性。', 'mat:Titanium beta-21S'], ['Air', '空气', '新增用于流动域的空气物性。', 'mat:Air'], ['Water, liquid', '液态水', '预览液体的密度、比热与导热系数。', 'mat:Water, liquid'], ['Aluminum', '铝', '比较铜和铝的导电与散热属性。', 'mat:Aluminum'], ['Silicon', '硅', '预览硅的热学与电学材料输入。', 'mat:Silicon']),
  ] },
  { title: 'Physics', zh: '物理场', groups: [
    group('Interfaces', ['Add Physics', '添加物理场', '选择需在组件中求解的接口。', 'physics'], ['Add Multiphysics', '添加耦合', '检查耦合需要的接口与变量。', 'multiphysics'], ['Current Conservation', '电流守恒', '在导电域内约束电流连续性。', 'feature:ec:conservation'], ['Solid', '固体', '为固体域提供导热方程。', 'feature:ht:solid'], ['Fluid', '流体', '为流体域定义含平流项的传热。', 'add:ht'], ['Heat Source', '热源', '向选中域施加以体积为基准的热输入。', 'add:ht']),
    group('Boundaries', ['Electric Potential', '电势', '为加压端设置参考电势差。', 'feature:ec:potential'], ['Ground', '接地', '为导电路径指定零电势基准。', 'feature:ec:ground'], ['Electric Insulation', '电绝缘', '使选中表面法向电流为零。', 'feature:ec:insulation-ec'], ['Heat Flux', '热通量', '按换热系数或指定热流密度施加边界通量。', 'feature:ht:heat-flux'], ['Temperature', '温度', '在选择边界上约束给定温度。', 'add:ht'], ['Thermal Insulation', '热绝缘', '封闭选中边界的法向热通路。', 'feature:ht:insulation-ht'], ['Surface-to-Ambient Radiation', '表面对环境辐射', '在表面与大环境之间计入辐射交换。', 'radiation'], ['Inlet', '入口', '为流道入口指定速度或流量。', 'feature:spf:inlet'], ['Outlet', '出口', '在流道出口指定压力参考。', 'feature:spf:outlet'], ['Wall', '壁面', '检查流体速度与壁面的约束关系。', 'feature:spf:wall']),
    group('Coupled', ['Electromagnetic Heating (emh)', '电磁加热', '把电流损耗作为传热方程的源项。', 'couple:Joule Heating'], ['Nonisothermal Flow (nitf)', '非等温流动', '让速度参与能量输运并检查温度反馈。', 'couple:Nonisothermal Flow']),
  ] },
  { title: 'Mesh', zh: '网格', groups: [
    group('Inspect', ['Build Mesh', '构建网格', '按当前尺寸和序列生成离散示意。', 'mesh'], ['Clear Mesh', '清除网格', '删除已生成网格并使已有结果失效。', 'clear-mesh'], ['Statistics', '网格统计', '比较单元数、质量分布和域级统计。', 'statistics'], ['Plot', '绘制网格', '在图形区查看已生成网格。', 'view:mesh']),
    group('Sequence', ['Physics-controlled', '物理场控制', '用接口推荐的组合设置网格序列。', 'mesh-mode:Physics-controlled'], ['User-controlled', '用户控制', '按自选顺序组织网格特征。', 'mesh-mode:User-controlled'], ['Free Tetrahedral', '自由四面体', '对拓扑复杂的三维域使用四面体离散。', 'node:tetra'], ['Swept', '扫掠网格', '将源面网格沿拓扑匹配的域扫掠到目标面。', 'add:mesh'], ['Boundary Layers', '边界层网格', '在壁面法向堆叠薄层单元。', 'mesh-layers'], ['Size', '尺寸', '选择全局预设或调整局部尺寸。', 'node:size'], ['Distribution', '分布', '为边或扫掠方向指定单元分段方式。', 'add:mesh'], ['Corner Refinement', '拐角细化', '在尖角周围缩短单元长度。', 'add:mesh'], ['Adapt', '自适应', '依据选定的场量判断哪里需要重新离散。', 'add:mesh']),
  ] },
  { title: 'Study', zh: '研究', groups: [
    group('Run', ['Compute', '计算', '生成当前模型的教学估算。', 'compute'], ['Get Initial Value', '获取初始值', '在日志中检查依变量进入求解时的初值。', 'initial'], ['Update Solution', '更新解', '用修改后的输入刷新教学结果。', 'compute'], ['Add Study', '添加研究', '选择要添加的研究步骤。', 'study-dialog']),
    group('Steps', ['Stationary', '稳态', '在状态不随时间改变的条件下建立研究。', 'study:Stationary'], ['Time Dependent', '瞬态', '指定时间范围、输出步与初始条件。', 'study:Time Dependent'], ['Eigenfrequency', '特征频率', '针对自振模态检查求解设置。', 'study:Eigenfrequency'], ['Frequency Domain', '频域', '在给定激励频率下组织响应分析。', 'study:Frequency Domain'], ['Parametric Sweep', '参数扫描', '对一组离散输入重复评估同一个模型。', 'study:Parametric Sweep']),
    group('Solvers', ['Show Default Solver', '显示默认求解器', '展开研究生成的方程编译、依变量和求解器。', 'node:solvers'], ['Fully Coupled', '全耦合', '同时更新各组依变量。', 'solver:Fully Coupled'], ['Segregated', '分离求解', '轮流更新不同依变量组。', 'solver:Segregated'], ['Direct / Iterative', '直接或迭代', '选择线性系统的分解法或迭代法。', 'solver:Direct / Iterative']),
  ] },
  { title: 'Results', zh: '结果', groups: [
    group('Plot groups', ['3D Plot Group', '三维绘图组', '以三维数据集绘制域和表面量。', 'plot-add:temperature'], ['2D Plot Group', '二维绘图组', '在切平面或二维数据集上绘制图层。', 'plot-add:slice'], ['1D Plot Group', '一维绘图组', '显示线数据或参数扫描序列。', 'plot-add:sweep'], ['Surface', '表面图', '在边界上使用颜色编码标量场。', 'plot-feature:temperature'], ['Volume', '体图', '对域内部标量着色。', 'plot-feature:volume'], ['Slice', '切片', '在模型内部的平面上查看场量。', 'plot-feature:slice'], ['Arrow Volume', '体箭头图', '查看矢量方向并区分箭长与颜色的作用。', 'plot-feature:arrows'], ['Streamline', '流线', '从种子点沿局部矢量方向追踪。', 'plot-feature:streamline'], ['Isosurface', '等值面', '显示取同一场值的位置集合。', 'plot-feature:isosurface'], ['Line Graph', '线图', '以弧长或参数为横坐标比较数值。', 'plot-feature:sweep']),
    group('Datasets and values', ['Cut Plane', '切平面', '通过坐标和法向定义采样面。', 'node:cut-plane'], ['Cut Line 3D', '三维截线', '用空间端点定义一条采样线。', 'node:cut-line'], ['Volume Maximum', '体最大值', '在选定域内评价最大场值。', 'node:maximum'], ['Surface Integration', '表面积分', '将表面场量按面积积分。', 'node:integration'], ['Global Evaluation', '全局计算', '计算无需空间位置的全局表达式。', 'node:evaluation'], ['Table', '表格', '打开派生值表格并检查单位。', 'bottom:Table 1']),
    group('Share', ['Image Snapshot', '图像快照', '下载当前视口的 SVG 图像。', 'snapshot'], ['Export Data', '导出数据', '选择估算表或扫描点并导出 CSV。', 'share:Data'], ['Report', '报告', '生成包含当前参数与结果状态的教学报告。', 'share:Report']),
  ] },
  { title: 'Developer', zh: '开发', groups: [
    group('Application', ['Application Builder', '应用程序开发器', '查看应用表单、方法和声明。', 'builder'], ['Form Editor', '表单编辑器', '配置应用输入标签并查看表单预览。', 'builder:Form Editor'], ['Method Editor', '方法编辑器', '编辑教学按钮执行的方法文本。', 'builder:Method Editor'], ['Record Method', '录制方法', '将教学工作台的操作记录到方法预览。', 'record'], ['Compact History', '压缩历史', '合并重复操作并移除已撤销操作的历史。', 'compact'], ['Save as Java File', '保存为 Java', '导出当前教学参数为 Java 示例源代码。', 'java'], ['Add-in Libraries', '加载项库', '选择用于应用预览的界面扩展。', 'addons']),
  ] },
  { title: 'Plot', zh: '绘图', groups: [
    group('Selected plot', ['Plot', '绘制', '按当前绘图组选择刷新视口。', 'plot'], ['Surface', '表面', '在已有绘图组里添加边界着色。', 'plot-feature:temperature'], ['Volume', '体', '在绘图组内叠加体场。', 'plot-feature:volume'], ['Slice', '截面', '在选定绘图组显示内部切片。', 'plot-feature:slice'], ['Arrow Volume', '体箭头', '以箭头叠加矢量场。', 'plot-feature:arrows'], ['Streamline', '流线', '显示沿矢量方向延伸的轨迹。', 'plot-feature:streamline'], ['Isosurface', '等值面', '按照等值阈值预览封闭或开放曲面。', 'plot-feature:isosurface'], ['Contour', '等值线', '在指定平面上显示等值线。', 'plot-feature:contour'], ['Color Table', '色表', '选择区分高低值的颜色映射。', 'color'], ['Export Image', '导出图像', '选择文件名并导出 SVG。', 'share:Image'], ['Animation', '动画', '连续浏览教学场的多个状态。', 'share:Animation']),
  ] },
  { title: 'Work Plane / Sketch', zh: '工作平面与草图', groups: [
    group('Sketch', ['Rectangle', '矩形', '用长宽定义二维轮廓。', 'sketch'], ['Circle', '圆形', '用圆心和半径绘制圆。', 'sketch'], ['Polygon', '多边形', '连接坐标点形成封闭轮廓。', 'sketch'], ['Fillet', '圆角', '将草图拐角替换为圆弧。', 'sketch'], ['Chamfer', '倒角', '在拐角处插入直线过渡。', 'sketch'], ['Union', '草图并集', '合并同一工作平面中的轮廓。', 'sketch'], ['Difference', '草图差集', '从外轮廓扣除内轮廓。', 'sketch'], ['Build All', '构建草图', '将工作平面轮廓刷新到几何序列。', 'geometry-selected']),
  ] },
] as const
