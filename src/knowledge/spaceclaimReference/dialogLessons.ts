import { type Defect } from '../../models/spaceclaimLesson'

export interface SpaceClaimExtraPref {
  key: string
  label: string
  zh: string
  kind: 'select' | 'checkbox' | 'number'
  initial: string | boolean | number
  choices?: string[]
  min?: number
  max?: number
}

export const preferenceFields = {
  Popular: { label: 'Startup view', zh: '启动视图', choices: ['Isometric', 'Trimetric', 'Front (+X)'], detail: '设置新建课程与重置相机时采用的方向。' },
  Units: { label: 'Display length', zh: '显示长度单位', choices: ['mm', 'cm', 'in'], detail: '转换检查表中的长度显示。驱动尺寸输入沿用标注的毫米。' },
  Snap: { label: 'Sketch snap', zh: '草图捕捉', choices: ['Free', '5 mm', '10 mm'], detail: '设置在草图视图中放置点时的捕捉间距。' },
  Selection: { label: 'Default filter', zh: '默认选择过滤器', choices: ['Bodies', 'Faces', 'Edges'], detail: '重置后使用的默认选择过滤器。' },
  Navigation: { label: 'Spin sensitivity', zh: '旋转灵敏度', choices: ['Normal', 'Low', 'High'], detail: '调整拖动相机时的旋转速度。' },
  Appearance: { label: 'Viewport theme', zh: '视口主题', choices: ['Midnight', 'Slate', 'Light'], detail: '修改视口底色以检查轮廓对比度。' },
  Detailing: { label: 'Metric precision', zh: '量值小数位', choices: ['2', '1', '3'], detail: '调整几何检查面板的量值显示精度。' },
  'File Options': { label: 'JSON format', zh: 'JSON 格式', choices: ['Indented', 'Compact'], detail: '切换导出教学项目 JSON 的缩进形式。' },
  Advanced: { label: 'Show defect markers', zh: '显示缺陷标记', choices: ['Yes', 'No'], detail: '控制叠加的缺陷标记。几何检查表依旧记录全部缺陷。' },
  'Support Files': { label: 'Snapshot background', zh: '快照背景', choices: ['Viewport', 'Transparent'], detail: '指定导出 SVG 快照是否保留视口背景。' },
} satisfies Record<string, { label: string; zh: string; choices: string[]; detail: string }>

export type PreferenceKey = keyof typeof preferenceFields
export type Preferences = Record<PreferenceKey, string> & Record<string, string | boolean | number>
export const optionsKey = 'cfd-spaceclaim-options'

export const extendedPreferenceFields: Record<PreferenceKey, SpaceClaimExtraPref[]> = {
  Popular: [
    { key: 'popular_toolGuides', label: 'Show viewport Tool Guides', zh: '视口显示左侧工具向导', kind: 'checkbox', initial: true },
    { key: 'popular_miniToolbar', label: 'Show mini-toolbar on pick', zh: '选中面时显示状态提示', kind: 'checkbox', initial: true },
    { key: 'popular_autoSave', label: 'Auto-save reminder (min)', zh: '自动保存间隔(分)', kind: 'number', initial: 15, min: 1, max: 120 },
    { key: 'popular_colorTheme', label: 'Ribbon style', zh: '功能区风格', kind: 'select', initial: 'Light Modern', choices: ['Light Modern', 'Classic Blue', 'Compact Gray'] },
  ],
  Units: [
    { key: 'units_system', label: 'Unit system', zh: '单位制', kind: 'select', initial: 'Metric', choices: ['Metric', 'Imperial'] },
    { key: 'units_mass', label: 'Mass display unit', zh: '质量显示单位', kind: 'select', initial: 'kg', choices: ['kg', 'g', 'lbm'] },
    { key: 'units_angle', label: 'Angle unit', zh: '角度单位', kind: 'select', initial: 'Degrees', choices: ['Degrees', 'Radians'] },
    { key: 'units_gridSpacing', label: 'Minor grid spacing (mm)', zh: '草图次网格间距', kind: 'number', initial: 5, min: 1, max: 100 },
  ],
  Snap: [
    { key: 'snap_grid', label: 'Snap to grid', zh: '捕捉到草图网格', kind: 'checkbox', initial: true },
    { key: 'snap_angle', label: 'Snap to angle (deg)', zh: '角度步进捕捉', kind: 'number', initial: 15, min: 1, max: 90 },
    { key: 'snap_midpoint', label: 'Snap to midpoint & tangent', zh: '捕捉中点与切点', kind: 'checkbox', initial: true },
    { key: 'snap_autoConstrain', label: 'Auto-constrain sketch curves', zh: '草图自动几何约束', kind: 'checkbox', initial: true },
  ],
  Selection: [
    { key: 'sel_prehighlight', label: 'Pre-highlight faces & edges', zh: '悬停预高亮面与边', kind: 'checkbox', initial: true },
    { key: 'sel_boxMode', label: 'Box selection behavior', zh: '框选规则', kind: 'select', initial: 'Auto (L→R Enclose / R→L Cross)', choices: ['Auto (L→R Enclose / R→L Cross)', 'Enclosed Only', 'Crossing'] },
    { key: 'sel_throughTransparent', label: 'Select through transparent bodies', zh: '穿透透明体选择内部面', kind: 'checkbox', initial: true },
    { key: 'sel_smartSeed', label: 'Remember last selection filter', zh: '保留上次过滤器状态', kind: 'checkbox', initial: false },
  ],
  Navigation: [
    { key: 'nav_preset', label: 'Mouse navigation scheme', zh: '鼠标导航预设', kind: 'select', initial: 'SpaceClaim Default', choices: ['SpaceClaim Default', 'Ansys Workbench', 'SolidWorks', 'CATIA'] },
    { key: 'nav_zoomCursor', label: 'Zoom toward cursor', zh: '以光标为中心缩放', kind: 'checkbox', initial: true },
    { key: 'nav_reverseWheel', label: 'Reverse scroll wheel zoom', zh: '反转滚轮缩放方向', kind: 'checkbox', initial: false },
    { key: 'nav_animate', label: 'Animate view transitions', zh: '平滑视图切换动画', kind: 'checkbox', initial: true },
  ],
  Appearance: [
    { key: 'app_edgeQuality', label: 'Silhouette edge emphasis', zh: '轮廓边线清晰度', kind: 'select', initial: 'Crisp', choices: ['Crisp', 'Subtle', 'Heavy'] },
    { key: 'app_highlightOpacity', label: 'Selection highlight opacity (%)', zh: '高亮面不透明度', kind: 'number', initial: 85, min: 20, max: 100 },
    { key: 'app_showAxisLabels', label: 'Show XYZ triad labels', zh: '显示坐标三轴文字', kind: 'checkbox', initial: true },
  ],
  Detailing: [
    { key: 'det_standard', label: 'Drafting standard', zh: '工程图标准', kind: 'select', initial: 'ISO', choices: ['ISO', 'ASME', 'JIS'] },
    { key: 'det_trailingZeros', label: 'Trailing zeros', zh: '小数末尾零显示', kind: 'select', initial: 'Keep', choices: ['Keep', 'Remove'] },
    { key: 'det_fontSize', label: 'Annotation font size (pt)', zh: '标注字号', kind: 'number', initial: 10, min: 6, max: 24 },
  ],
  'File Options': [
    { key: 'file_importUnits', label: 'Default CAD import units', zh: '默认导入几何单位', kind: 'select', initial: 'mm', choices: ['Auto', 'mm', 'cm', 'm', 'in'] },
    { key: 'file_autoHeal', label: 'Auto-heal STEP/IGES on import', zh: '导入时自动尝试缝合修复', kind: 'checkbox', initial: true },
    { key: 'file_importFreeCurves', label: 'Import free curves & points', zh: '导入自由曲线与参考点', kind: 'checkbox', initial: false },
    { key: 'file_keepNamedSelections', label: 'Preserve Named Selections', zh: '保留命名选择分组', kind: 'checkbox', initial: true },
  ],
  Advanced: [
    { key: 'adv_facetQuality', label: 'Rendering facet quality', zh: '曲面离散渲染精度', kind: 'select', initial: 'Fine', choices: ['Normal', 'Fine', 'Extra Fine'] },
    { key: 'adv_openEdgesRed', label: 'Highlight open edges in warning color', zh: '告警色标记开口自由边', kind: 'checkbox', initial: true },
    { key: 'adv_apiVersion', label: 'Scripting API version', zh: '脚本接口版本', kind: 'select', initial: 'V242 (2024 R2)', choices: ['V242 (2024 R2)', 'V232 (2023 R2)', 'V222 (2022 R2)'] },
    { key: 'adv_sharePreview', label: 'Auto-preview conformal edges', zh: '共享拓扑后自动着色共形边', kind: 'checkbox', initial: true },
  ],
  'Support Files': [
    { key: 'sup_templatePath', label: 'Template workspace', zh: '模板目录配置', kind: 'select', initial: 'Browser Local (Teaching)', choices: ['Browser Local (Teaching)', 'Project Relative'] },
    { key: 'sup_snapshotScale', label: 'Snapshot scale factor', zh: '快照倍率', kind: 'select', initial: '1x (Vector SVG)', choices: ['1x (Vector SVG)', '2x High-DPI Preview'] },
    { key: 'sup_autoBackup', label: 'Keep script history on export', zh: '导出时保留脚本头注释', kind: 'checkbox', initial: true },
  ],
}

export const defectInventory: Record<Defect, Array<{ id: string; location: string; measured: string; impact: string }>> = {
  gaps: [
    { id: 'GAP-01', location: 'Main Inlet Flange Seam', measured: '0.12 mm open edge', impact: '阻止内流体积抽取（未水密）' },
    { id: 'GAP-02', location: 'Side Branch Collar Split', measured: '0.08 mm free edge', impact: 'Fluent Meshing 可能漏液或报错' },
  ],
  extraEdges: [
    { id: 'EDG-01', location: 'Main Pipe Upper Cylindrical Seam', measured: '112.0 mm split', impact: '强迫面网格沿无意义分界线对齐' },
    { id: 'EDG-02', location: 'Main Pipe Lower Cylindrical Seam', measured: '112.0 mm split', impact: '增加局部狭长三角形单元风险' },
    { id: 'EDG-03', location: 'Branch Neck Transitional Split', measured: '18.4 mm sliver edge', impact: '曲率尺寸函数可能过度加密' },
    { id: 'EDG-04', location: 'Outlet Collar Auxiliary Split (×3)', measured: '3 redundant edges', impact: '影响扫掠/多区网格拓扑识别' },
  ],
  smallRounds: [
    { id: 'RND-01', location: 'Bonnet Boss Root Fillet', measured: 'R = 1.50 mm', impact: '导致壁面局部网格激增但对压降影响极小' },
    { id: 'RND-02', location: 'Flange Rim Chamfer/Round (×3)', measured: 'R = 1.20 mm', impact: '易与边界层膨胀产生低正交单元' },
  ],
  interferences: [
    { id: 'INT-01', location: 'Valve Bonnet ↔ Main Housing', measured: '2.4 cm³ overlap', impact: '共轭传热共享拓扑时产生重叠体冲突' },
  ],
}

export function defaultPreferences(): Preferences {
  const base = Object.fromEntries(Object.entries(preferenceFields).map(([key, field]) => [key, field.choices[0]]))
  const extras = Object.fromEntries(Object.values(extendedPreferenceFields).flat().map((item) => [item.key, item.initial]))
  return { ...base, ...extras } as Preferences
}

export function readPreferences(): Preferences {
  const defaults = defaultPreferences()
  let saved: Record<string, unknown> = {}
  try {
    const value: unknown = JSON.parse(localStorage.getItem(optionsKey) ?? 'null')
    if (value && typeof value === 'object') saved = value as Record<string, unknown>
  } catch { /* Use defaults when stored preferences are unavailable. */ }
  const merged: Record<string, string | boolean | number> = { ...defaults }
  for (const [key, field] of Object.entries(preferenceFields)) {
    const candidate = saved[key]
    if (typeof candidate === 'string' && field.choices.includes(candidate)) merged[key] = candidate
  }
  for (const extra of Object.values(extendedPreferenceFields).flat()) {
    const candidate = saved[extra.key]
    if (extra.kind === 'checkbox' && typeof candidate === 'boolean') merged[extra.key] = candidate
    else if (extra.kind === 'number' && typeof candidate === 'number' && Number.isFinite(candidate)) merged[extra.key] = candidate
    else if (extra.kind === 'select' && typeof candidate === 'string' && extra.choices?.includes(candidate)) merged[extra.key] = candidate
  }
  return merged as Preferences
}

export const dialogNotes: Record<string, string> = {
  New: '载入初始三通阀组，恢复原始尺寸和预置缺陷。',
  Open: '读取此前导出的教学 JSON，或恢复浏览器中最近一次的保存。',
  'Save / Export': '保存当前几何准备状态、命名选择、教程进度和脚本。',
  Share: '复制浏览器中的教学条目链接，或直接将几何状态传递到下游网格工作台。',
  'Print / Image': '配置快照背景和矢量缩放，下载当前视口的 SVG 快照。',
  'SpaceClaim Options': '打开首选项并配置启动视图、单位、捕捉、导航、导入导出与高级离散选项。',
  Shortcuts: '查看本教学工作台提供的浏览和文档快捷键。',
  About: '查看练习范围、近似模型与工程复核要求。',
  'Select Faces': '逐个选中两处入口及出口。三处封口定义内流边界。',
  'Seed & Cap Options': '内部种子和全部开口封盖共同决定待提取区域。',
  'Volume Preview': '检查封口、种子和几何健康状态，确认后生成流体域教学实体。',
  'Shape & Cushion': '选择形状并按组件包络尺寸增加均匀或分方向边界余量。',
  'Alignment & Scope': '用装配范围确定包围体尺寸，并选择轴线方向与布尔扣除策略。',
  'Interference & Output': '查看几何警告及预估包络体积，确认后建立包围体。',
  'Topology Options': '对几何接触的相邻域选择共享或合并方案，并设定共形搜索公差。',
  'Shared Pairs': '查看壳体与内部流体域的教学界面配对及共形计数。',
  Validation: '核对缝隙、干涉和壳体是否纳入物理模型。',
  'Solidify & Gaps': '检查并修复装配体上的自由边和开缝，恢复水密封闭性。',
  'Fix Curves': '复核零散分割边、多余边和短边对网格尺度的影响。',
  'Small Features': '对照目标网格尺寸检查小圆角和微小特征。',
  Interference: '排查原创装配中预置的实体重叠区域。',
  'Geometry Health': '依次检查各类缺陷，再判断流体域提取条件。',
  'Mass & Volume': '对比内流体积、实心壳体体积、估算质量与外包络体积。',
  'Hydraulic Metrics': '用入口截面积和湿周得到水力直径，并查看近似湿壁面积与流道长径比。',
  'Navigation Keys': '使用方向键、加减键及 Home 在视口内改变相机。',
  'Document Keys': '使用 Ctrl / ⌘ 组合键执行文档保存、撤销和重做。',
  'Teaching Scope': '工作台提供原创建模界面和参数化三通教学模型。',
  'Engineering Verification': '工程应用需要复核估算、真实几何、网格连通性和守恒。',
}
