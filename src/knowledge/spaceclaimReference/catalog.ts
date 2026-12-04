export const ribbonTabs = ['File', 'Design', 'Display', 'Detail', 'Assembly', 'Sheet Metal', 'Facets', 'Repair', 'Prepare', 'Workbench', 'Measure', 'Scripting'] as const
export type RibbonTab = typeof ribbonTabs[number]

function group(name: string, data: string) {
  return {
    name,
    commands: data.trim().split('\n').map((line) => {
      const [name, zh, detail] = line.trim().split('|')
      return { name, zh, detail }
    }),
  }
}

export const ribbonGroups = {
  File: [],
  Design: [
    group('Orient', `Spin|旋转|绕当前视图中心旋转装配，检查开口和法兰的相对位置。
Pan|平移视图|在屏幕平面上移动视图，保持视角和尺度。
Zoom|缩放|调整视图倍率以检查小特征。
Home|初始视图|恢复预设等轴方向和缩放。
Plan View|平面视图|沿基准面法向观察轮廓。`),
    group('Mode', `Sketch Mode|草图模式|在辅助网格上构造二维轮廓。
Section Mode|截面模式|打开纵向半剖，检查三通内通道和壁厚。
3D Mode|三维模式|返回完整的三维装配显示。`),
    group('Sketch', `Line|直线|以两个端点确定一段直线。
Rectangle|矩形|以两个对角点构造四条连续边。
Circle|圆|用圆心和半径描述圆形截面。
Spline|样条|以控制点近似光顺轮廓。
Trim Away|修剪|在相交点处删去多余的曲线段。
Offset Curve|偏移曲线|在同一平面内按法向距离生成偏置轮廓。
Dimension|尺寸|标记可核对的长度或截面尺寸。`),
    group('Edit', `Select|选择|选择实体、面或边作为后续工具的作用对象。
Pull|拉动|沿选定面的法向修改驱动尺寸。
Move|移动|检查沿轴平移或旋转对装配定位的影响。
Fill|填充|用补片封闭轮廓，之后检查边界连通性。
Combine|组合|对相交实体预览合并或切除的作用范围。
Split Body|分割实体|以独立切割面分出两段实体。
Split|分割|在选定面或边上设置分界。
Project|投影|将轮廓沿指定方向投到目标平面。`),
    group('Insert', `Plane|基准面|增加用于截切、草绘或定位的辅助平面。
Axis|轴|按圆柱中心线建立参考方向。
Cylinder|圆柱|以直径和长度构造圆柱预览。
Sphere|球|用一个参考点和半径构造球面预览。
Shell|抽壳|调整内外表面之间的壁厚。
Mirror|镜像|以镜面检查几何的对称位置。
Pattern|阵列|以重复间距布置相同特征。`),
  ],
  Display: [
    group('Graphics', `Shaded|着色|用面颜色和光照辨认各个实体。
Wireframe|线框|显示轮廓和背面的网格线。
Hidden Line Removed|消除隐藏线|仅强调可见的曲面边界。
Transparent|透明|透过壳体检查背后与内部的区域。`),
    group('Color', `Color|颜色|给当前装配选用一套可辨识的材料颜色。
Randomize Colors|随机配色|按实体分配对比色以检查零件归属。`),
    group('Show', `Edges|边线|显示或隐藏曲面网格边线。
Axes|坐标轴|查看三维坐标方向。
World Origin|全局原点|定位全局原点在模型上的投影。
Grid|网格|显示参考网格以辅助草绘。`),
    group('Camera', `Perspective|透视|用近大远小的投影判断深度。
Orthographic|正交|用无透视变形的投影检查形状。
Clip with Volume|裁切显示|只检查包围体界定的视口区域。`),
  ],
  Detail: [
    group('Annotation', `Dimension|尺寸|添加可读的工程尺寸标记。
Note|注释|为所选特征保留可见的说明。
Datum|基准|指定测量或尺寸引用的基准位置。`),
    group('Drawing Sheet', `New Sheet|新建图纸|准备新的教学图纸视图。
General View|一般视图|投影装配图并保持参考方向。
Section View|剖视图|定位剖切平面并检查内部结构。
BOM Table|物料表|清点各装配件及派生实体。`),
  ],
  Assembly: [
    group('Condition', `Align|对齐|以参考面或轴线检查装配对齐关系。
Orient|定向|统一零件的参考方向以比较基准。
Tangent|相切|检查曲面和目标面相切时的接触位置。
Anchor|固定|把参考零件作为装配定位的固定端。
Rigid|刚性|按刚性连接看待组内零件的相对位置。`),
    group('Component', `Create Component|创建组件|按零件作用整理装配结构。
Move to New Component|移至新组件|将所选对象单独标记为一个组件。
Lightweight|轻量化|切换为简化显示用于大装配定位。`),
  ],
  'Sheet Metal': [
    group('Create', `Convert|转换钣金|检查均匀厚度和可展开的面。
Bend|折弯|指定折弯参考线与角度。
Tab|凸片|从板边构造连接凸片预览。
Flange|翻边|沿基准边构造翻边预览。`),
    group('Modify', `Unfold|展开|查看折弯件的平面展开示意。
Split|分割|把连续薄板划分为制造段。
Junctions|接头|检查板边接头形式和缝隙。
Reliefs|止裂槽|在折弯根部预留释放空间。`),
  ],
  Facets: [
    group('Convert', `Convert to Solid|转为实体|检查三角面片是否闭合后再考虑实体化。
Shrinkwrap|收缩包裹|以包络面绕过不需要的内部细节。
Smooth|平滑|降低局部锯齿并检查曲面偏差。
Reduce|简化面片|用更少的三角面片表达同一轮廓。`),
    group('Check Facets', `Check Facets|检查面片|诊断开口、重复面或不连续的边。
Auto Fix|自动修复|选择要处理的缺陷并复查剩余数量。
Fill Holes|填孔|检查闭合边环并预览补片。
Separate All|分离面片|按连通分量区分面片区域。`),
  ],
  Repair: [
    group('Solidify', `Stitch|缝合|连接在容差范围内的自由边。
Gaps|缝隙|定位和闭合意外的曲面缝隙。
Missing Faces|缺失面|识别由缺失面造成的开口边环。
Merge Faces|合并面|合并相邻、几何连续的分割面。`),
    group('Fix Curves', `Extra Edges|多余边|移除仅用于分割同一表面的边。
Split Edges|断续边|查看可拼合为一条曲线的连续边段。
Duplicates|重复项|查找占据相同位置的实体或曲线。
Small Curves|短曲线|找出可能导致网格过密的短曲线。
Inexact Edges|不精确边|检查曲线与相邻曲面的间距偏差。`),
    group('Adjust', `Simplify|简化|将符合容差的复杂曲面归约为简单几何。
Fix Short Edges|修复短边|合并不需要保留的短边。
Fit Curves|拟合曲线|按容差用光滑曲线表达原轮廓。`),
  ],
  Prepare: [
    group('Detect & Remove', `Interference|干涉|定位并消除相互交叠的装配体积。
Short Edges|短边|检查短边是否需要在网格中解析。
Small Faces|小面|排查显著小于局部网格尺度的面。
Rounds|圆角|移除工程上不需要的小圆角。
Small Bodies|小实体|查找体积较小且可能来源于转换误差的实体。`),
    group('Analysis', `Volume Extract|体积抽取|封闭入口与出口，从种子侧定义流体域。
Enclosure|包围体|为外流选择包围体形状、作用范围及边界余量。
Midsurface|中面|以中间参考面表达均匀薄壁。
Extend|延伸|将选定的边或面延长至参考位置。
Imprint|压印|在接触面上刻画匹配的边界。
Beams|梁|以轴线和截面描述细长构件。`),
    group('Workbench', `Share|共享|设置共用面并检查共形界面计数。
Review Shared Topology|复查共享拓扑|检查哪组相邻实体共享界面。`),
  ],
  Workbench: [
    group('Topology & Params', `Share|共享|在网格划分前选择共享拓扑策略。
Review Shared Topology|复查共享拓扑|复查拓扑条件和界面配对。
Driving Dimensions|驱动尺寸|调整三通内径、长度、壁厚和外流余量。`),
    group('Transfer', `Update to Ansys Meshing|交接至 Ansys Meshing|检查教学模型并导出几何准备状态。
Send to Fluent Meshing|交接至 Fluent Meshing|核查几何和命名区域后前往 Fluent 网格教学。`),
  ],
  Measure: [
    group('Inspect', `Measure|测量|读取三通驱动尺寸与特征直径。
Mass Properties|质量属性|比较教学模型的内流体积和壳体体积。
Check Geometry|检查几何|查看缺陷状态、密闭性与可用于网格的几何条件。
Deviation|偏差|比较测量值和参考值之间的差。`),
    group('Quality', `Draft|拔模|沿指定方向检查表面倾斜。
Curvature|曲率|以曲率半径观察局部几何急变。
Dihedral Angle|二面角|检查相邻表面法向之间的夹角。`),
  ],
  Scripting: [
    group('Record', `New Script|新建脚本|开始新的操作记录。
Record|录制|把后续支持的几何操作追加到脚本。
Play|运行|按顺序回放脚本中的教学指令。
Stop|停止|结束记录并保留已有脚本。`),
    group('Parameters', `Create Parameter|创建参数|从三通驱动参数中选择要记录的变量。
Export Python Script|导出 Python 脚本|将当前记录保存为教学 Python 文件。`),
  ],
} satisfies Record<RibbonTab, ReturnType<typeof group>[]>

export const managerTabs = ['Structure', 'Layers', 'Selection', 'Groups', 'Views'] as const
export const propertiesTabs = ['Options', 'Properties'] as const
export const bottomTabs = ['Messages', 'Check Geometry', 'Share Topology', 'Script Editor'] as const
export const explanationTabs = ['当前功能', '全部功能', '常见报错排查'] as const
export const selectionFilters = ['Bodies', 'Faces', 'Edges', 'Small Rounds', 'Coaxial Faces', 'Small Faces'] as const
export type SelectionFilter = typeof selectionFilters[number]

export const dialogTabs = {
  'File Backstage': ['New', 'Open', 'Save / Export', 'Share', 'Print / Image', 'SpaceClaim Options', 'Shortcuts', 'About'],
  'SpaceClaim Options': ['Popular', 'Units', 'Snap', 'Selection', 'Navigation', 'Appearance', 'Detailing', 'File Options', 'Advanced', 'Support Files'],
  'Volume Extract': ['Select Faces', 'Seed & Cap Options', 'Volume Preview'],
  Enclosure: ['Shape & Cushion', 'Alignment & Scope', 'Interference & Output'],
  'Share Topology': ['Topology Options', 'Shared Pairs', 'Validation'],
  'Repair Diagnostics': ['Solidify & Gaps', 'Fix Curves', 'Small Features', 'Interference'],
  'Check Geometry & Mass Properties': ['Geometry Health', 'Mass & Volume', 'Hydraulic Metrics'],
  Shortcuts: ['Navigation Keys', 'Document Keys'],
  'Teaching Declaration': ['Teaching Scope', 'Engineering Verification'],
} as const

export type DialogKind = keyof typeof dialogTabs
export const ribbonNames = Object.entries(ribbonGroups).flatMap(([, groups]) => groups.flatMap(({ commands }) => commands.map(({ name }) => name)))

export const translations: Record<string, string> = {
  File: '文件', Design: '设计', Display: '显示', Detail: '详细设计', Assembly: '装配', 'Sheet Metal': '钣金',
  Facets: '小平面', Repair: '修复', Prepare: '准备', Workbench: '工作台', Measure: '测量', Scripting: '脚本',
  Structure: '结构树', Layers: '图层', Selection: '选择', Groups: '组 / 命名选择', Views: '视图',
  Options: '工具选项', Properties: '属性', Messages: '消息', 'Check Geometry': '几何检查',
  'Share Topology': '共享拓扑', 'Script Editor': '脚本编辑器', 'File Backstage': '文件工作区',
  New: '新建', Open: '打开', 'Save / Export': '保存 / 导出', Share: '共享', 'Print / Image': '打印 / 图片',
  'SpaceClaim Options': 'SpaceClaim 选项', Shortcuts: '快捷键', About: '关于', Popular: '常用', Units: '单位',
  Snap: '捕捉', Navigation: '导航', Appearance: '外观', Detailing: '详图', 'File Options': '文件选项',
  Advanced: '高级', 'Support Files': '支持文件', 'Volume Extract': '体积抽取',
  'Select Faces': '选择面', 'Seed & Cap Options': '种子与封盖选项', 'Volume Preview': '体积预览',
  Enclosure: '包围体', 'Shape & Cushion': '形状与余量', 'Alignment & Scope': '对齐与范围', 'Interference & Output': '干涉与输出',
  'Topology Options': '拓扑选项', 'Shared Pairs': '共享配对', Validation: '校验', 'Repair Diagnostics': '修复诊断',
  'Solidify & Gaps': '实体化与缝隙', 'Fix Curves': '修复曲线', 'Small Features': '小特征', Interference: '干涉',
  'Check Geometry & Mass Properties': '几何检查与质量属性', 'Geometry Health': '几何健康',
  'Mass & Volume': '质量与体积', 'Hydraulic Metrics': '水力指标', 'Teaching Declaration': '教学复刻声明',
  'Navigation Keys': '导航按键', 'Document Keys': '文档按键', 'Teaching Scope': '教学范围', 'Engineering Verification': '工程验证',
}

