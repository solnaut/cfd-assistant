import { zoneNames } from '../models/tecplotLesson'
import type { ContourSettings, DialogId, ExtractProfile, GuidedStep, TecplotState, ZoneStyle } from '../models/tecplotLesson'

export const dialogTitles: Record<DialogId, [string, string]> = {
  load: ['Load Data', '载入数据'], zones: ['Zone Style', '区域样式'],
  contour: ['Contour & Multi-Coloring Details', '等值图与色带'], equations: ['Specify Equations', '指定方程'],
  extract: ['Extract Slice / Polyline', '提取截面 / 折线'], integration: ['Perform Integration', '执行积分'],
  export: ['Export & Macro (.mcr)', '导出图件与宏'], slice: ['Slices', '截面'], iso: ['Iso-Surfaces', '等值面'],
  stream: ['Streamtraces', '流线'], vector: ['Vector', '速度矢量'], axes: ['Legend & Axes', '图例与坐标轴'],
  frame: ['Frame Layout', '多帧布局'], caption: ['Insert Text', '插入图注'], animate: ['Animate Time', '时间动画'],
  disclaimer: ['Teaching Disclaimer', '教学复刻声明'],
}

export const tecplotSteps: GuidedStep[] = [
  { id: 'load-data', title: '载入教学数据', en: 'Load data', dialog: 'load',
    objectiveEn: 'Select a loader and inspect the airfoil, cylinder wake and heated duct zones.',
    objective: '选择加载器，载入翼型、圆柱尾流与换热管道的多区域算例。', check: '核对四个 Zone 的角色、坐标和变量单位，区分体域、截面和壁面。' },
  { id: 'plot-sidebar-layers', title: '检查绘图图层', en: 'Inspect plot layers', dialog: 'zones',
    objectiveEn: 'Switch mesh, contours, shading and vectors. Compare global layers with individual zone styles.',
    objective: '从绘图侧栏切换 Mesh、Contour、Shade 与 Vector，比较全局图层及单区样式。', check: '只关闭一个区域时，其余区域和图层设置仍可独立调节。' },
  { id: 'contour-colormap', title: '设置等值图与色标', en: 'Set contours and colors', dialog: 'contour',
    objectiveEn: 'Compare sequential velocity colors and diverging Cp colors at a fixed range.',
    objective: '比较速度的顺序色图和 Cp 的发散色图，指定范围和分级。', check: '对比图使用相同物理量、单位和色标范围。' },
  { id: 'specify-equations', title: '计算派生变量', en: 'Compute a variable', dialog: 'equations',
    objectiveEn: 'Preview Cp using a consistent reference pressure, density and inflow speed.',
    objective: '用一致的参考压力、密度和来流速度计算 Cp，查看预览后再写入。', check: '先检查量纲、括号及分母，确认新变量可被等值图选中。' },
  { id: 'slice-streamtrace', title: '查看截面与流线', en: 'Place slices and traces', dialog: 'slice',
    objectiveEn: 'Move a slice plane, place streamline seeds and inspect an iso-value.',
    objective: '移动截面位置，随后用流线工具放置种子或启用等值面。', check: '截面位置以 m 计，流线方向由瞬时速度场决定。' },
  { id: 'extract-xy-frame', title: '提取曲线与排版', en: 'Extract a profile', dialog: 'extract',
    objectiveEn: 'Extract chordwise Cp or wake U/U∞, then tile plots and probe a sampled point.',
    objective: '提取弦向 Cp 或尾流 U/U∞，铺排等值图和 XY 图并用探针读数。', check: '确认横轴位置、取样方向、归一化尺度及测点坐标。' },
  { id: 'perform-integration', title: '计算面积、通量与力', en: 'Integrate a quantity', dialog: 'integration',
    objectiveEn: 'Integrate mass flux on the wake plane or pressure force on the cylinder wall.',
    objective: '在 Wake_Slice 计算质量流率，或在 Wall_Surface 计算压力合力。', check: '检查法向、积分量及单位，区分面积平均、标量积分与通量。' },
  { id: 'export-paper-macro', title: '导出论文图与宏', en: 'Export figures and macros', dialog: 'export',
    objectiveEn: 'Set the physical figure width and DPI, then download a figure and a macro template.',
    objective: '设定图宽和 DPI，下载论文图及 Tecplot 宏模板。', check: '按成图尺寸检查文字、曲线、色标及导出路径。' },
]

export const equationPresets = {
  Cp: '{Cp} = ({P} - 101325) / (0.5 * 1.225 * 20**2)',
  Vorticity: '{Vorticity} = {OMEGA_Z}',
  T_star: '{T_star} = ({T} - 293.15) / (353.15 - 293.15)',
}

export const contourPresets = {
  VelocityMag: { min: 0, max: 28, colorMap: 'Viridis' },
  Cp: { min: -2, max: 2, colorMap: 'Diverging Blue-Red' },
  T: { min: 293, max: 353, colorMap: 'Magma' },
  Vorticity: { min: -110, max: 110, colorMap: 'Diverging Blue-Red' },
} satisfies Record<string, Partial<ContourSettings>>

export const profilePresets: Record<ExtractProfile['kind'], ExtractProfile> = {
  'Chord Cp': { kind: 'Chord Cp', start: { x: 0, y: 0, z: 0 }, end: { x: 1, y: 0, z: 0 }, variable: 'Cp', samples: 81 },
  'Wake U/U_inf': { kind: 'Wake U/U_inf', start: { x: 2.4, y: -0.64, z: 0 }, end: { x: 2.4, y: 0.64, z: 0 }, variable: 'U', samples: 81 },
  'Custom Polyline': { kind: 'Custom Polyline', start: { x: 2, y: -0.65, z: 0 }, end: { x: 2, y: 0.65, z: 0 }, variable: 'T', samples: 81 },
}

export function initialTecplotCase(): TecplotState {
  const styles = zoneNames.map((zone) => [zone, { visible: true, mesh: true, contour: true, scatter: true, translucency: 0 }])
  return {
    dataset: { filename: 'airfoil_cylinder_flow.szplt', loader: 'Tecplot SZPLT', variableLocation: 'Native', sourceFiles: [] },
    plotType: '2D Cartesian',
    layers: { mesh: false, contour: true, shade: true, vector: false, edge: true, scatter: false, boundary: true },
    zones: Object.fromEntries(styles) as Record<typeof zoneNames[number], ZoneStyle>,
    contour: { variable: 'VelocityMag', ...contourPresets.VelocityMag, levels: 14, banded: false, legend: true, legendPosition: 'Right', legendFont: 11 },
    slice: { enabled: false, axis: 'X', position: 2.4 },
    iso: { enabled: false, variable: 'VelocityMag', value: 15 },
    stream: { enabled: false, seed: { x: -0.6, y: 0, z: 0 }, count: 9 },
    equations: [], frameMode: 'Single Frame', profile: structuredClone(profilePresets['Wake U/U_inf']), extracted: false,
    integration: { type: 'Mass Flow Rate', zone: 'Wake_Slice', variable: 'P' },
    export: { format: 'PNG', dpi: 600, widthIn: 6.5, basename: 'airfoil_cylinder' },
    view: { zoom: 1, panX: 0, panY: 0, yaw: 0, pitch: 22 }, vector: { spacing: 4, scale: 1 },
    axes: true, caption: '', time: 0, language: 'both', guide: true, notes: true, annotation: '',
  }
}
