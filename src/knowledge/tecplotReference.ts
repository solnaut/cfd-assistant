import type { TecplotReferenceEntry } from '../models/tecplotLesson'
import { tecplotSteps } from './tecplotLesson'

const manual = 'https://tecplot.azureedge.net/products/360/current/help/users_manual/'
const scripting = 'https://tecplot.azureedge.net/products/360/current/360-scripting-guide.html'

const entries: TecplotReferenceEntry[] = [
  { id: 'file', title: '数据及布局文件', en: 'File', category: 'Menu', path: 'File → Load Data / Export', dialog: 'load', step: 'load-data',
    description: '选择和文件格式对应的加载器。SZPLT 保存分区数据，LAY 保存绘图布局并引用数据文件。移动项目时同时检查数据路径。',
    check: '核对 Fluent case/data 配对、CGNS Base 和 Zone 数量。', source: manual + 'data-loading.html' },
  { id: 'edit', title: '编辑与撤销', en: 'Edit', category: 'Menu', path: 'Edit → Undo',
    description: '按操作顺序撤销教学工作区变更。保存后的绘图状态可通过重新加载工作区恢复。',
    check: '重置前先导出 JSON 保存当前教学配置。' },
  { id: 'view', title: '视图和探针', en: 'View', category: 'Menu', path: 'View → Fit',
    description: '缩放、平移和旋转作用于相机。探针读取屏幕点对应的有效流场样本。',
    check: '切换视图后仍应得到一致的物理坐标和变量读数。' },
  { id: 'plot', title: '绘图类型与图层', en: 'Plot', category: 'Menu', path: 'Plot → Zone Style', dialog: 'zones', step: 'plot-sidebar-layers',
    description: '笛卡尔图使用 Zone 和图层。XY 图使用提取样本与坐标变量构成曲线。',
    check: '检查 Plot Type、全局图层和单区可见性。' },
  { id: 'insert', title: '图中文字', en: 'Insert', category: 'Menu', path: 'Insert → Text', dialog: 'caption',
    description: '添加工况、子图编号或取样位置。简短图注优先写入图版留白区。',
    check: '以最终出图尺寸复检文字与数据的空间关系。' },
  { id: 'animate', title: '时间序列与动画', en: 'Animate', category: 'Menu', path: 'Animate → Time', dialog: 'animate',
    description: '时间步控制教学尾流相位。真实瞬态绘图还需核对各区的 Strand 和 Solution Time 设置。',
    check: '逐帧比较时固定色标范围。' },
  { id: 'specify-equations', title: '指定方程', en: 'Specify Equations', category: 'Menu', path: 'Data → Alter → Specify Equations', dialog: 'equations', step: 'specify-equations',
    description: '花括号标识按名称读取的变量。先检查表达式与单位，再看采样区间并计算。',
    check: '用来流处的 Cp≈0 检查参考压力和动压。' },
  { id: 'extract-xy-frame', title: '提取截面或折线', en: 'Extract Slice / Polyline', category: 'Menu', path: 'Data → Extract', dialog: 'extract', step: 'extract-xy-frame',
    description: '沿指定线段均匀采样并保留物理坐标。翼型预设包含上下表面，尾流预设以 U∞=20 m/s 归一化。',
    check: '排查线段越域、穿固体和采样不足。' },
  { id: 'perform-integration', title: '执行积分', en: 'Perform Integration', category: 'Menu', path: 'Analyze → Perform Integration', dialog: 'integration', step: 'perform-integration',
    description: '质量流率取截面法向通量；标量积分将局部标量按面积加权。教学压力力取圆柱侧面的表压贡献。',
    check: '标注正法向与积分域，面积平均应除以有效面积。', source: manual + 'cfda.html' },
  { id: 'scripting', title: '录制与执行宏', en: 'Scripting', category: 'Menu', path: 'Scripting → Record Macro / Play Macro', dialog: 'export', step: 'export-paper-macro',
    description: '用文本宏保存可重现的样式和导出操作。对文件读取、帧切换及输出分别录制短片段检查路径。',
    check: '先用一个工况确认输出，再应用到批量任务。', source: scripting },
  { id: 'zone-style', title: '分区样式', en: 'Zone Style', category: 'Plot Sidebar', path: 'Plot Sidebar → Zone Style', dialog: 'zones', step: 'plot-sidebar-layers',
    description: '全局图层控制整帧，同名的分区样式控制单区是否参与该图层。透明度可让叠加区域更易辨认。',
    check: '以单区开关排查重复网格、空白区和遮挡。' },
  { id: 'contour-colormap', title: '等值图与色图', en: 'Contour & Multi-Coloring Details', category: 'Plot Sidebar', path: 'Plot Sidebar → Contour', dialog: 'contour', step: 'contour-colormap',
    description: '色图编码变量数值。连续色标显示连续梯度，分级色标突出指定阈值。发散色图适用于具有明确中心的相对量。',
    check: '确保最大值大于最小值，并用固定范围对比工况。', source: manual + 'contour.html' },
  { id: 'slice-streamtrace', title: '固定坐标截面', en: 'Slices', category: 'Plot Sidebar', path: 'Plot Sidebar → Slices', dialog: 'slice', step: 'slice-streamtrace',
    description: '截面给出沿平面切过数据体的场。在 2D 教学视图中 X/Y 截面显示其与采样平面的交线。',
    check: '确认截面轴、坐标和激活的来源区。' },
  { id: 'iso-surfaces', title: '等值面', en: 'Iso-Surfaces', category: 'Plot Sidebar', path: 'Plot Sidebar → Iso-Surfaces', dialog: 'iso', step: 'slice-streamtrace',
    description: '等值面的构造条件是变量值等于阈值。教学工作台显示若干深度上的等值轮廓。',
    check: '阈值应落在场的范围内，避免裁剪掉关心的结构。' },
  { id: 'streamtraces', title: '种子与流线', en: 'Streamtraces', category: 'Plot Sidebar', path: 'Plot Sidebar → Streamtraces', dialog: 'stream', step: 'slice-streamtrace',
    description: '沿瞬时速度方向推进种子可形成流线。种子密度影响展示效果，瞬态流线通常不同于粒子路径线。',
    check: '确保种子处于有效流体区域，区分流线与速度矢量。' },
  { id: 'vectors', title: '速度矢量', en: 'Vector', category: 'Plot Sidebar', path: 'Plot Sidebar → Vector', dialog: 'vector',
    description: '矢量箭头表示局部速度方向，幅值通过给定缩放比例表现。',
    check: '先增大采样间隔再调箭长，避免箭头遮蔽等值图。' },
  { id: 'legend-axes', title: '图例与坐标轴', en: 'Legend & Axes', category: 'Plot Sidebar', path: 'Plot Sidebar → Legend & Axes', dialog: 'axes',
    description: '色标应注明变量和单位。曲线图应在横纵轴写明测量量、归一化方式及单位。',
    check: '导出前确认重叠、有效数字和字号。' },
  { id: 'frame-layout', title: '多帧排版', en: 'Frame Layout', category: 'Plot Sidebar', path: 'Frame → Tile', dialog: 'frame', step: 'extract-xy-frame',
    description: '将等值图与提取的 XY 曲线组合，或并排比较同一变量的分级和连续色图。',
    check: '共用色标范围时，改变帧布局仍应保持同值同色。' },
  { id: 'export-paper-macro', title: '论文图版输出', en: 'Publication exports', category: 'Publication', path: 'File → Export', dialog: 'export', step: 'export-paper-macro',
    description: '按期刊要求确定图宽、最小字号与图像格式。PNG 像素宽等于图宽（英寸）乘以 DPI，EPS/PDF 保留绘图的矢量形状。',
    check: '最终尺寸复核刻度、图例与色图，必要时打印灰度校样。' },
  { id: 'fluent-import', title: 'Fluent .cas/.dat 导入乱码或单元中心变量', en: 'Fluent input and cell-centered data', category: 'Troubleshooting',
    path: 'File → Load Data → Fluent', dialog: 'load', description: '核对文件版本与 case/data 配对。路径含特殊字符时先用短英文路径复现。单元中心变量按单元存储；结点平均会平滑局部梯度。',
    check: '检查变量位置、单位及壁面区，保留原始数据用于对照。' },
  { id: 'rainbow-colormap', title: 'Rainbow 色带色盲不友好与投稿拒稿', en: 'Rainbow palette and accessibility', category: 'Troubleshooting',
    path: 'Plot → Contour → Color Map', dialog: 'contour', description: '彩虹色带的亮度次序不均匀，可能制造看似突变的边界。单向量可用 Viridis，对称偏差可用带零点的发散图。',
    check: '用灰度和色觉缺陷模拟复核，按目标期刊图形要求出图。' },
  { id: 'equation-braces', title: 'Specify Equations 变量花括号语法报错', en: 'Equation syntax errors', category: 'Troubleshooting',
    path: 'Data → Alter → Specify Equations', dialog: 'equations', description: '变量使用 ASCII 花括号，常量直接写数值。本课支持 +、−、*、/、** 及圆括号，变量名区分大小写。',
    check: '逐项预览参考量，检查零分母、未知变量及依赖顺序。' },
  { id: 'frame-export-fonts', title: '双 Frame 联动与导出 600 DPI 字体模糊', en: 'Linked frames and export fonts', category: 'Troubleshooting',
    path: 'Frame → Linking / File → Export', dialog: 'export', description: '真实 Tecplot 中检查帧组和所链接的轴、视图或时间。矢量文字可避免由重复截图和缩放造成的模糊。',
    check: '以最终图宽核查有效像素和可读字号，核对期刊的文件要求。' },
  { id: 'macro-paths', title: 'Macro .mcr 批量出图路径问题', en: 'Macro batch output paths', category: 'Troubleshooting',
    path: 'Scripting → Play Macro', dialog: 'export', description: '确认当前工作目录、被引用的数据文件和输出目录权限。将路径包含在引号中，不同运行环境分别检查路径。',
    check: '先在非生产目录单步跑一个输出，确保自动生成文件不覆盖已有结果。', source: manual + 'batch.html' },
]

const english: Record<string, [string, string]> = {
  file: ['Choose the loader that matches the source. An SZPLT file stores zone data. A LAY file stores plot settings and references data files.', 'Check Fluent case/data pairing, CGNS bases and the zone count.'],
  edit: ['Undo and redo changes to the workspace. Reopening the lesson restores its saved plotting state.', 'Export the workspace as JSON before resetting if you want a separate record.'],
  view: ['Zoom, translate and rotate control the camera. The probe reads a field sample at the corresponding physical coordinates.', 'The same physical point should retain its coordinates and values after a change of view.'],
  plot: ['Cartesian plots draw zone layers. XY plots map selected variables from an extracted profile to the axes.', 'Check the plot type, global layers and visibility of each zone.'],
  insert: ['Label the operating condition, panel or sampling location with a short note in the available figure space.', 'Check caption and data overlap at the final figure width.'],
  animate: ['Time controls the phase of the teaching wake. Native transient cases also use strand IDs and solution times.', 'Lock the color range when comparing frames.'],
  'specify-equations': ['Variable names use braces. Review the units and sampled range before computing a derived field.', 'Use Cp near zero in the inflow to check reference pressure and dynamic pressure.'],
  'extract-xy-frame': ['Sample a line at uniform intervals while retaining the physical coordinates. The chord preset samples both surfaces and the wake preset uses an inflow speed of 20 m/s.', 'Check for out-of-domain points, solid intersections and insufficient sampling.'],
  'perform-integration': ['The mass flow is the flux normal to a section. A scalar integral weights each sample by area. The wall force uses cylinder surface gauge pressure.', 'State the normal and integration domain. Divide scalar integrals by area to obtain area means.'],
  scripting: ['Use text macros to reproduce plotting and export commands. Record short examples of file reads, frame changes and exports.', 'Verify one operating condition before running the full batch.'],
  'zone-style': ['Global layers apply to a frame. Per-zone styles allow each zone to opt into a layer. Translucency can improve readability when surfaces overlap.', 'Toggle one area at a time to diagnose overlapping or missing data.'],
  'contour-colormap': ['A continuous palette shows gradients. A banded palette highlights intervals and thresholds. A diverging palette is appropriate when the center has physical meaning.', 'Use a valid range and keep it fixed when comparing operating conditions.'],
  'slice-streamtrace': ['A slice intersects a data volume at a given plane. In the 2D lesson, an X or Y slice appears as its intersection with the sampled view.', 'Check the normal axis, coordinate and active source zones.'],
  'iso-surfaces': ['An iso-surface joins points where a field reaches one value. The lesson draws iso-contours on several depths to illustrate the geometry.', 'Choose a threshold inside the field range.'],
  streamtraces: ['A streamline follows the instantaneous velocity field from a seed. In unsteady flow it can differ from a particle path.', 'Place seeds in the fluid and distinguish streamline paths from vector arrows.'],
  vectors: ['Each arrow points in the velocity direction and scales with magnitude.', 'Increase spacing first, then adjust length to avoid hiding the contour field.'],
  'legend-axes': ['The colorbar identifies the variable and its unit. Each profile axis includes the quantity and normalization.', 'Review lettering size, precision and overlap before export.'],
  'frame-layout': ['Pair contours with an XY profile or compare banded and continuous styles side by side.', 'Keep the color scale endpoints fixed when comparing the same quantity.'],
  'export-paper-macro': ['Choose the width, font and format required by the journal. PNG width in pixels equals width in inches times DPI. EPS and PDF retain plot vectors.', 'Review ticks, legends and colors at the final figure size.'],
  'fluent-import': ['Check matching case and data versions. A short ASCII path can help test filename issues. Nodal averaging can smooth gradients in cell-centered data.', 'Check variable locations, units and wall zones against the original data.'],
  'rainbow-colormap': ['Rainbow lightness is uneven and may make smooth gradients appear discontinuous. Viridis suits ordered fields and diverging palettes suit meaningful signed deviations.', 'Check grayscale and color-vision-deficiency previews and follow the journal requirements.'],
  'equation-braces': ['Use ASCII braces for variable names and write numeric constants directly. The lesson accepts arithmetic, powers and parentheses.', 'Check for unknown variables, divide-by-zero and dependency order.'],
  'frame-export-fonts': ['Check linked axes, time or views in the native frame group. Vector text stays sharp after scaling.', 'Review effective pixel count and font size at the target figure width.'],
  'macro-paths': ['Check the working directory, referenced datasets and output permissions. Quote file paths and verify them in each runtime environment.', 'Test a single output in a separate directory before batch export.'],
}

export const tecplotReference = entries.map((entry) => ({
  ...entry, descriptionEn: english[entry.id][0], checkEn: english[entry.id][1],
}))

const aliases: Record<string, string> = {
  'load-data': 'file', 'plot-sidebar-layers': 'zone-style', data: 'specify-equations', analyze: 'perform-integration',
  'load': 'file', 'contour': 'contour-colormap', 'integration': 'perform-integration', 'export': 'export-paper-macro',
}

export function resolveTecplotTarget(id: string | null | undefined) {
  if (!id) return undefined
  const key = id.trim().toLowerCase().replace(/^tecplot-/, '')
  const entry = tecplotReference.find((topic) => topic.id === (aliases[key] ?? key) ||
    topic.en.toLowerCase() === key || topic.en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '') === key)
  const step = tecplotSteps.find((item) => item.id === key || item.id === entry?.step)
  return entry || step ? { entry, step, dialog: entry?.dialog ?? step?.dialog } : undefined
}
