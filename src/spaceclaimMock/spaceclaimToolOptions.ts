export interface ToolOptionField {
  key: string
  label: string
  zh: string
  kind: 'checkbox' | 'select' | 'number'
  initial: boolean | string | number
  choices?: string[]
  min?: number
  max?: number
  step?: number
}

export interface ToolGuideItem {
  id: string
  label: string
  zh: string
}

export interface SpaceClaimToolSpec {
  guides: ToolGuideItem[]
  options: ToolOptionField[]
}

const defaultGuides: ToolGuideItem[] = [
  { id: 'select', label: 'Select Target', zh: '选择目标' },
  { id: 'direction', label: 'Direction', zh: '参考方向' },
  { id: 'upto', label: 'Up To', zh: '直至参考面' },
  { id: 'complete', label: 'Complete', zh: '应用完成' },
]

export const spaceclaimToolSpecs: Record<string, SpaceClaimToolSpec> = {
  Select: {
    guides: [
      { id: 'box', label: 'Box Select', zh: '框选' },
      { id: 'lasso', label: 'Lasso', zh: '套索' },
      { id: 'paint', label: 'Paint', zh: '涂抹选择' },
      { id: 'boundary', label: 'Boundary', zh: '边界选择' },
    ],
    options: [
      { key: 'select_mode', label: 'Selection Mode', zh: '选择方式', kind: 'select', initial: 'Box', choices: ['Box', 'Lasso', 'Paint', 'Boundary'] },
      { key: 'select_smart', label: 'Smart Selection', zh: '智能关联选择', kind: 'checkbox', initial: true },
      { key: 'select_coaxial', label: 'Include coaxial faces', zh: '自动包含同轴面', kind: 'checkbox', initial: false },
    ],
  },
  Pull: {
    guides: [
      { id: 'select', label: 'Select Face/Edge', zh: '选面/边' },
      { id: 'dir', label: 'Pull Direction', zh: '拉动方向' },
      { id: 'revolve', label: 'Revolve', zh: '旋转' },
      { id: 'draft', label: 'Draft', zh: '拔模' },
      { id: 'sweep', label: 'Sweep', zh: '扫掠' },
      { id: 'upto', label: 'Up To', zh: '直至' },
    ],
    options: [
      { key: 'pull_action', label: 'Pull Mode', zh: '布尔模式', kind: 'select', initial: 'Automatic', choices: ['Automatic', 'Add', 'Cut', 'No Merge'] },
      { key: 'pull_bothSides', label: 'Pull Both Sides', zh: '双向拉动', kind: 'checkbox', initial: false },
      { key: 'pull_edgeType', label: 'Edge Behavior', zh: '边处理', kind: 'select', initial: 'Round', choices: ['Round', 'Chamfer', 'Extrude Edge', 'Pivot Edge'] },
      { key: 'pull_ruler', label: 'Ruler Dimension', zh: '标尺驱动尺寸', kind: 'checkbox', initial: true },
    ],
  },
  Move: {
    guides: [
      { id: 'select', label: 'Select Component', zh: '选择实体' },
      { id: 'anchor', label: 'Anchor', zh: '锚点定位' },
      { id: 'dir', label: 'Move Direction', zh: '移动方向' },
      { id: 'upto', label: 'Up To', zh: '对齐至' },
      { id: 'orient', label: 'Orient to Object', zh: '定向至对象' },
    ],
    options: [
      { key: 'move_pattern', label: 'Create Patterns', zh: '创建阵列', kind: 'checkbox', initial: false },
      { key: 'move_detach', label: 'Detach First', zh: '先分离再移动', kind: 'checkbox', initial: false },
      { key: 'move_connectivity', label: 'Maintain Sketch Connectivity', zh: '保持草图连通性', kind: 'checkbox', initial: true },
      { key: 'move_radially', label: 'Move Radially', zh: '径向移动', kind: 'checkbox', initial: false },
    ],
  },
  Fill: {
    guides: [
      { id: 'select', label: 'Select Loop/Faces', zh: '选边环/面' },
      { id: 'guide', label: 'Guide Curves', zh: '引导曲线' },
      { id: 'complete', label: 'Fill Complete', zh: '完成填充' },
    ],
    options: [
      { key: 'fill_patchBlend', label: 'Patch Blend', zh: '补片光顺过渡', kind: 'checkbox', initial: true },
      { key: 'fill_tangent', label: 'Tangent Extension', zh: '相切延伸修补', kind: 'checkbox', initial: true },
      { key: 'fill_simplify', label: 'Simplify Result Faces', zh: '合并简化修补面', kind: 'checkbox', initial: false },
    ],
  },
  Combine: {
    guides: [
      { id: 'target', label: 'Select Target', zh: '目标体' },
      { id: 'cutter', label: 'Select Cutter', zh: '切割体' },
      { id: 'region', label: 'Remove Region', zh: '移除多余区域' },
    ],
    options: [
      { key: 'comb_op', label: 'Operation', zh: '操作方式', kind: 'select', initial: 'Merge', choices: ['Merge', 'Split', 'Make Regions'] },
      { key: 'comb_keepCutter', label: 'Keep Cutter', zh: '保留切割体', kind: 'checkbox', initial: false },
      { key: 'comb_mergeDone', label: 'Merge When Done', zh: '完成后合并', kind: 'checkbox', initial: true },
    ],
  },
  'Split Body': {
    guides: [
      { id: 'target', label: 'Target Body', zh: '待分割体' },
      { id: 'cutter', label: 'Cutter Plane/Face', zh: '分割面' },
      { id: 'remove', label: 'Region to Remove', zh: '删除区域' },
    ],
    options: [
      { key: 'split_keepBoth', label: 'Keep Both Halves', zh: '保留两侧实体', kind: 'checkbox', initial: true },
      { key: 'split_extendCutter', label: 'Extend Cutter Plane', zh: '自动延伸切割面', kind: 'checkbox', initial: true },
    ],
  },
  Shell: {
    guides: [
      { id: 'face', label: 'Select Faces to Remove', zh: '选择开口面' },
      { id: 'complete', label: 'Apply Shell', zh: '应用抽壳' },
    ],
    options: [
      { key: 'shell_dir', label: 'Thickness Direction', zh: '壁厚方向', kind: 'select', initial: 'Inside', choices: ['Inside', 'Outside', 'Mid-plane'] },
      { key: 'shell_keepOriginal', label: 'Keep Original Solid', zh: '保留原实体', kind: 'checkbox', initial: false },
    ],
  },
  'Volume Extract': {
    guides: [
      { id: 'edges', label: 'Select Edges', zh: '选开口边环' },
      { id: 'faces', label: 'Select Faces', zh: '选封盖面' },
      { id: 'seed', label: 'Select Seed Face', zh: '选内腔种子面' },
      { id: 'complete', label: 'Complete Extract', zh: '生成流体域' },
    ],
    options: [
      { key: 'vol_capMode', label: 'Selection Method', zh: '封口选取方式', kind: 'select', initial: 'Select Faces', choices: ['Select Faces', 'Select Edges'] },
      { key: 'vol_merge', label: 'Merge with existing fluid', zh: '合并已有流体域', kind: 'checkbox', initial: false },
      { key: 'vol_previewInside', label: 'Preview internal cavity', zh: '高亮内腔预览', kind: 'checkbox', initial: true },
    ],
  },
  Enclosure: {
    guides: [
      { id: 'bodies', label: 'Select Bodies', zh: '选择包围对象' },
      { id: 'align', label: 'Alignment Axis', zh: '对齐参考轴' },
      { id: 'complete', label: 'Create Enclosure', zh: '生成包围体' },
    ],
    options: [
      { key: 'enc_symmetric', label: 'Symmetric dimensions', zh: '六向对称余量', kind: 'checkbox', initial: true },
      { key: 'enc_subtract', label: 'Subtract solid bodies', zh: '布尔扣除内部实体', kind: 'checkbox', initial: true },
    ],
  },
  Share: {
    guides: [
      { id: 'detect', label: 'Detect Pairs', zh: '识别接触面' },
      { id: 'review', label: 'Review Edges', zh: '审查共享边' },
      { id: 'complete', label: 'Apply Share', zh: '应用共享' },
    ],
    options: [
      { key: 'share_tol', label: 'Coincidence Tolerance (mm)', zh: '重合搜索公差', kind: 'number', initial: 0.1, min: 0.001, max: 5, step: 0.01 },
      { key: 'share_highlight', label: 'Color-code conformal edges', zh: '高亮显示共形边', kind: 'checkbox', initial: true },
    ],
  },
  'Share Topology': {
    guides: [
      { id: 'detect', label: 'Detect Pairs', zh: '识别接触面' },
      { id: 'review', label: 'Review Edges', zh: '审查共享边' },
      { id: 'complete', label: 'Apply Share', zh: '应用共享' },
    ],
    options: [
      { key: 'share_tol', label: 'Coincidence Tolerance (mm)', zh: '重合搜索公差', kind: 'number', initial: 0.1, min: 0.001, max: 5, step: 0.01 },
      { key: 'share_highlight', label: 'Color-code conformal edges', zh: '高亮显示共形边', kind: 'checkbox', initial: true },
    ],
  },
}

const repairGuideSet: ToolGuideItem[] = [
  { id: 'detect', label: 'Auto-Detect', zh: '自动扫描' },
  { id: 'next', label: 'Next Problem', zh: '定位下一处' },
  { id: 'complete', label: 'Fix All', zh: '全部修复' },
]

const sketchGuideSet: ToolGuideItem[] = [
  { id: 'plane', label: 'Select Sketch Plane', zh: '选择草图面' },
  { id: 'draw', label: 'Place Points', zh: '绘制轮廓' },
  { id: 'end', label: 'Return to 3D', zh: '返回 3D' },
]

export function getToolSpec(tool: string, isRepair: boolean, isSketch: boolean): SpaceClaimToolSpec {
  if (Object.hasOwn(spaceclaimToolSpecs, tool)) return spaceclaimToolSpecs[tool]
  if (isRepair) {
    return {
      guides: repairGuideSet,
      options: [
        { key: 'repair_tol', label: 'Maximum Distance (mm)', zh: '最大修复容差', kind: 'number', initial: 0.15, min: 0.001, max: 10, step: 0.01 },
        { key: 'repair_angle', label: 'Maximum Angle (deg)', zh: '最大法向夹角', kind: 'number', initial: 12, min: 1, max: 90, step: 1 },
        { key: 'repair_highlight', label: 'Highlight problem areas', zh: '视口标记缺陷位置', kind: 'checkbox', initial: true },
      ],
    }
  }
  if (isSketch) {
    return {
      guides: sketchGuideSet,
      options: [
        { key: 'sketch_center', label: 'Define from center', zh: '从中心点绘制', kind: 'checkbox', initial: false },
        { key: 'sketch_construction', label: 'Layout / Construction line', zh: '构造辅助线', kind: 'checkbox', initial: false },
        { key: 'sketch_snap', label: 'Snap to grid', zh: '捕捉到网格', kind: 'checkbox', initial: true },
      ],
    }
  }
  return {
    guides: defaultGuides,
    options: [
      { key: 'generic_keepOrig', label: 'Keep original geometry', zh: '保留原始几何', kind: 'checkbox', initial: false },
      { key: 'generic_preview', label: 'Show live CAD preview', zh: '开启实时预览', kind: 'checkbox', initial: true },
    ],
  }
}
