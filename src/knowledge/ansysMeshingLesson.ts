import { bodyNames, methods, metricNames, selectionNames, type ControlKind, type Field, type MeshingCase, type MeshingStep, type Values } from '../models/ansysMeshingLesson'

export const meshingDocument = 'valve_manifold.mechdat'

const choice = (key: string, label: string, zh: string, choices: readonly string[], advice: string, initial = choices[0]): Field => ({ key, label, zh, initial, choices, advice })
const number = (key: string, label: string, zh: string, initial: number, min: number, max: number, advice: string, integer = false): Field => ({ key, label, zh, initial, min, max, integer, advice })
const toggle = (key: string, label: string, zh: string, initial: boolean, advice: string): Field => ({ key, label, zh, initial, advice })
const text = (key: string, label: string, zh: string, initial: string, advice: string): Field => ({ key, label, zh, initial, advice })

const size = number('elementSize', 'Element Size (mm)', '单元尺寸', 4, 0.05, 100, '逐级减小尺寸，观察网格规模并记录局部过渡。')
const curvature = toggle('captureCurvature', 'Capture Curvature', '捕捉曲率', true, '查看弯管和支管交界在表面上的离散程度。')
const proximity = toggle('captureProximity', 'Capture Proximity', '捕捉邻近', false, '比较窄缝两侧的单元间距，检查膨胀层剩余空间。')
const growth = number('growthRate', 'Growth Rate', '增长率', 1.2, 1, 2.5, '比较局部细网格向粗网格过渡的变化。')
const body = choice('body', 'Target Body', '目标体', bodyNames, '检查作用域，避免对另一材料域应用错误尺寸。')
const face = choice('face', 'Named Selection', '命名选择', selectionNames.slice(0, 4), '先在视口高亮该面组，再施加控制。')
const layers = number('maxLayers', 'Maximum Layers', '最大层数', 5, 1, 40, '层数和增长率共同决定总厚度。', true)
const first = number('firstLayerHeight', 'First Layer Height (mm)', '首层厚度', 0.15, 0.00001, 50, '区分首层厚度和从壁面到首层中心的距离。')
export const inflationFields = [
  choice('body', 'Scope', '作用域', [bodyNames[0]], '检查膨胀控制属于流体体。'),
  choice('boundary', 'Boundary', '边界', ['wall_manifold', 'inlet_main', 'inlet_side', 'outlet'], '检查增长方向和作用壁面。'),
  choice('option', 'Inflation Option', '膨胀选项', ['Smooth Transition', 'First Layer Thickness', 'Total Thickness', 'First Aspect Ratio'], '不同模式固定不同输入，检查层厚预览。', 'First Layer Thickness'),
  first, layers, growth,
  number('totalThickness', 'Total Thickness (mm)', '总厚度', 1.2, 0.00001, 100, '总厚度模式据此反算首层。'),
  number('firstAspectRatio', 'First Aspect Ratio', '首层长宽比', 20, 1, 10000, '在教学模型中使用局部面尺寸估计首层厚度。'),
  choice('inflationAlgorithm', 'Inflation Algorithm', '膨胀算法', ['Pre', 'Post'], 'Pre 在体网格前生长，Post 在四面体生成后挤压。'),
  choice('collisionAvoidance', 'Collision Avoidance', '碰撞避免', ['Layer Compression', 'Stair Stepping', 'None'], '查看窄缝中的层堆叠，比较连续性。'),
  toggle('fixFirstLayer', 'Fix First Layer', '固定首层厚度', false, '在压缩或退层时尽量保持第一层厚度不变。'),
  number('gapFactor', 'Gap Factor', '间隙因子', 0.5, 0.1, 2, '控制窄缝处允许膨胀层占据的间隙比例。'),
  number('maxHeightOverBase', 'Maximum Height over Base', '最大高宽比', 1.0, 0.1, 10, '限制边界层高度与底层面尺寸之比。'),
]
export const globalFields = {
  Defaults: [
    choice('physicsPreference', 'Physics Preference', '物理偏好', ['CFD', 'Mechanical', 'Electromagnetics'], '按后续分析类型检查默认偏好。'),
    choice('solverPreference', 'Solver Preference', '求解器偏好', ['Fluent', 'CFX', 'Polyflow'], '传递前核对求解器和边界映射。'),
    choice('elementOrder', 'Element Order', '单元阶次', ['Linear', 'Quadratic'], '比较线性和二次单元的教学节点数。'),
    choice('exportFormat', 'Export Format', '导出格式', ['Standard', 'Polyhedral', 'Fluent (.msh.h5)'], '设定向求解器输出网格时的教学格式偏好。'),
    toggle('exportPreviewSurface', 'Export Preview Surface Mesh', '导出预览面网格', false, '便于先在求解器中检查面网格和边界命名。'),
    choice('nonlinearEffects', 'Nonlinear Effects', '非线性设置', ['Program Controlled', 'CFD Standard', 'Mechanical Standard'], '依据物理偏好选择默认几何与曲率离散控制。'),
  ],
  Sizing: [
    toggle('useAdaptiveSizing', 'Use Adaptive Sizing', '自适应尺寸', false, 'CFD 求解通常关闭自适应尺寸，改用曲率与邻近度控制。'),
    size,
    number('maxSize', 'Max Size (mm)', '最大单元尺寸', 12, 0.1, 200, '限制内部体网格增长的最大上限。'),
    number('resolution', 'Resolution', '全局分辨率', 3, 0, 7, '0–7 级全局网格分辨率参考值。', true),
    curvature,
    number('curvatureMinSize', 'Curvature Min Size (mm)', '曲率最小尺寸', 0.8, 0.01, 50, '记录小圆角允许的最小离散尺寸。'),
    number('curvatureNormalAngle', 'Curvature Normal Angle (deg)', '曲率法向角', 18, 1, 180, '比较相邻离散面的法向转角。'),
    proximity,
    number('proximityMinSize', 'Proximity Min Size (mm)', '邻近最小尺寸', 0.5, 0.01, 50, '控制窄缝位置允许细化的最小尺寸。'),
    number('numCellsAcrossGap', 'Cells Across Gap', '跨缝单元数', 3, 1, 30, '在窄缝截面检查离散层数。', true),
    choice('proximitySources', 'Proximity Size Function Sources', '邻近度源', ['Faces and Edges', 'Faces', 'Edges'], '指定参与间隙检测的几何实体。'),
    growth,
  ],
  Quality: [
    choice('checkMeshQuality', 'Check Mesh Quality', '检查网格质量', ['Yes, Errors', 'Yes, Errors and Warnings', 'No'], '控制网格生成后执行的质量检查严格度。'),
    choice('errorLimits', 'Error Limits', '报错阈值标准', ['CFD', 'Standard Mechanical', 'Aggressive Mechanical'], 'CFD 重点约束正交质量与偏斜度阈值。'),
    choice('qualityTarget', 'Quality Target', '质量目标', ['Default', 'Aggressive Mechanical', 'Standard Mechanical'], '将目标结合所用物理模型和质量分布解释。'),
    number('targetElementQuality', 'Target Element Quality', '目标单元质量', 0.2, 0.05, 0.95, '光顺迭代所追求的最低单元质量下限。'),
    choice('smoothing', 'Smoothing', '网格光顺强度', ['Medium', 'Low', 'High'], 'Higher 强度会增加光顺步数以改善偏斜度。'),
    choice('transition', 'Transition', '尺寸过渡方式', ['Slow', 'Fast'], 'CFD 推荐 Slow，避免相邻单元体积跃变过大。'),
    choice('spanAngleCenter', 'Span Angle Center', '跨角细化级别', ['Fine', 'Medium', 'Coarse'], '细化曲面弧段上的网格角度分辨率。'),
    choice('initialSizeSeed', 'Initial Size Seed', '初始尺寸种子', ['Assembly', 'Part'], '决定按整装还是单零件范围估计初始尺寸。'),
  ],
  Inflation: [
    toggle('inflationEnabled', 'Use Inflation', '启用膨胀', true, '与局部膨胀的作用域和抑制状态一起检查。'),
    choice('autoInflation', 'Use Automatic Inflation', '自动膨胀模式', ['Program Controlled', 'None', 'All Faces in Chosen Named Selection'], '决定是否自动对流体壁面添加边界层。'),
    choice('globalInflationOption', 'Global Inflation Option', '全局膨胀选项', ['Smooth Transition', 'Total Thickness', 'First Layer Thickness', 'First Aspect Ratio'], '设置全局默认边界层厚度定义方式。'),
    number('transitionRatio', 'Transition Ratio', '过渡比', 0.272, 0.05, 1, 'Smooth Transition 模式下边界层与体网格尺寸衔接比值。'),
    number('globalMaxLayers', 'Global Maximum Layers', '全局最大层数', 5, 1, 40, '全局自动膨胀使用的默认边界层数。', true),
    number('globalGrowthRate', 'Global Growth Rate', '全局层增长率', 1.2, 1, 2.5, '相邻边界层厚度的等比增长率。'),
    choice('globalInflationAlgorithm', 'Global Algorithm', '全局膨胀算法', ['Pre', 'Post'], 'Pre 算法对复杂流体域边界层连续性通常更好。'),
    choice('globalCollisionAvoidance', 'Global Collision Avoidance', '全局碰撞避免', ['Layer Compression', 'Stair Stepping', 'None'], '窄缝相遇时优先压缩层厚或阶梯退层。'),
  ],
  'Assembly Meshing': [
    choice('assemblyMethod', 'Assembly Method', '装配网格方法', ['None', 'CutCell', 'Tetrahedrons'], '选择是否启用整装笛卡尔 CutCell 或四面体装配划分。'),
    toggle('shareInterfaces', 'Share Interfaces', '共享界面', true, '检查流固两侧接触配对和接口处理。'),
    choice('featureCapture', 'Feature Capture', '特征捕捉', ['Program Controlled', 'Feature Angle'], '控制装配网格对尖锐几何边与圆角的保留方式。'),
    choice('tessellationRefinement', 'Tessellation Refinement', '细化离散精度', ['Program Controlled', 'None'], '平衡装配体表面离散精度与内存占用。'),
    choice('intersectionFeature', 'Intersection Feature Creation', '交线特征创建', ['Program Controlled', 'Yes', 'No'], '自动识别零件相交处的特征边线。'),
    toggle('keepSolidMesh', 'Keep Solid Mesh', '保留固体体网格', true, '共轭传热需同时保留固体域与流体域体网格。'),
    number('morphingFrequency', 'Morphing Frequency', '变形频率', 0, 0, 10, '装配网格贴合曲面时的变形平滑次数。', true),
  ],
  Advanced: [
    toggle('meshDefeaturing', 'Mesh Defeaturing', '网格去特征', true, '保留流动和传热相关的几何细节。'),
    number('defeatureSize', 'Defeature Size (mm)', '去特征尺寸', 0.3, 0.01, 50, '依据局部最小通道宽度判断哪些特征可忽略。'),
    number('workers', 'Parallel Workers', '并行工作数', 4, 1, 64, '记录练习的并行偏好。', true),
    toggle('straightSidedElements', 'Straight Sided Elements', '直边单元', false, '强制高阶单元边线保持直线以减少雅可比畸变。'),
    choice('rigidBodyBehavior', 'Rigid Body Behavior', '刚体行为', ['Dimensionally Reduced', 'Full Mesh'], '控制刚体零部件仅生成面网格还是完整体网格。'),
    choice('triangleSurfaceMesher', 'Triangle Surface Mesher', '三角形面网格器', ['Program Controlled', 'Advancing Front'], 'Advancing Front 对曲率过渡和面尺寸分布更均匀。'),
    toggle('topologyChecking', 'Topology Checking', '拓扑检查', true, '生成网格前检查几何面与边连接一致性。'),
    number('pinchTolerance', 'Global Pinch Tolerance (mm)', '全局夹点公差', 0.25, 0.01, 20, '自动捏合窄缝与尖角特征的公差阈值。'),
    toggle('generatePinchOnRefresh', 'Generate Pinch on Refresh', '刷新时生成夹点', false, '几何更新后自动重新生成夹点控制。'),
  ],
  Statistics: [],
} satisfies Record<string, Field[]>

export const controlFields: Record<ControlKind, Field[]> = {
  Method: [
    body,
    choice('method', 'Method', '方法', methods, '对比同一几何上的连接形态。', 'Tetrahedrons'),
    choice('algorithm', 'Tetrahedron Algorithm', '四面体算法', ['Patch Conforming', 'Patch Independent'], '比较是否需要保留几何补片边界。'),
    choice('sweepSrcTrg', 'Src/Trg Selection', '源面/目标面选择', ['Automatic', 'Manual Source', 'Manual Thin'], '扫掠法需确认源面和目标面的拓扑对应关系。'),
    choice('mappedMeshType', 'Mapped Mesh Type', '映射体类型', ['Hexa', 'Hexa/Prism', 'Prism'], 'MultiZone 映射区域的体单元类型。'),
    choice('freeFaceMeshType', 'Free Face Mesh Type', '自由面网格类型', ['Quad/Tri', 'All Tri', 'All Quad'], '未映射面的表面离散单元偏好。'),
    choice('midsideNodes', 'Element Midside Nodes', '单元中节点', ['Use Global Setting', 'Dropped', 'Kept'], '控制局部体是否采用二次中节点。'),
  ],
  'Body Sizing': [
    body,
    { ...size, initial: 3.5 },
    choice('behavior', 'Behavior', '行为', ['Soft', 'Hard'], '检查局部尺寸与邻接区域过渡的关系。'),
    curvature,
    growth,
  ],
  'Face Sizing': [
    face,
    { ...size, initial: 2.5 },
    choice('behavior', 'Behavior', '行为', ['Soft', 'Hard'], 'Hard 会严格强制面尺寸并压制曲率自动调整。'),
    curvature,
    proximity,
    growth,
  ],
  'Edge Sizing': [
    face,
    choice('type', 'Sizing Type', '尺寸类型', ['Element Size', 'Number of Divisions'], '可比较边长目标或固定分段数。'),
    size,
    number('divisions', 'Number of Divisions', '分段数', 12, 1, 120, '沿着选定面组边界查看分段。', true),
    choice('behavior', 'Behavior', '行为', ['Soft', 'Hard'], '选择是否允许相邻尺寸场覆盖边分段。'),
    choice('bias', 'Bias Type', '偏置类型', ['None', 'Symmetric', 'First-Last'], '先辨认边方向再使用单端偏置。'),
    number('factor', 'Bias Factor', '偏置因子', 2, 1, 100, '检查首末尺寸的差别。'),
  ],
  'Contact Sizing': [
    face,
    { ...size, initial: 2 },
    toggle('symmetric', 'Symmetric Contact Sizing', '双侧接触尺寸', true, '核对接触两侧的尺寸分布。'),
    choice('contactType', 'Sizing Type', '接触尺寸类型', ['Element Size', 'Relevance'], '按绝对边长或相对密度控制接触对网格。'),
  ],
  Inflation: inflationFields,
  'Face Meshing': [
    face,
    toggle('mapped', 'Mapped Face', '映射面', true, '检查面边界能否形成有序分段。'),
    choice('method', 'Internal Method', '内部网格方法', ['Quadrilaterals', 'Triangles', 'MultiZone Quad/Tri'], '指定映射面内部生成的面单元形态。'),
  ],
  'Match Control': [
    face,
    choice('pairedFace', 'Paired Face', '配对面', ['inlet_side', 'outlet', 'inlet_main'], '检查配对面边界和采样数量。'),
    choice('transformation', 'Transformation', '周期变换类型', ['Cyclic', 'Arbitrary'], '用于周期性旋转或平移匹配面网格。'),
  ],
  Pinch: [
    face,
    number('tolerance', 'Pinch Tolerance (mm)', '夹点公差', 0.3, 0.01, 20, '检查公差以内的小边与小缝是否需要保留。'),
    choice('pinchType', 'Pinch Scope', '夹点作用域', ['Master & Slave Faces', 'Short Edges'], '指定主从面或短边捏合范围。'),
  ],
  Refinement: [
    body,
    number('level', 'Refinement Level', '细化级别', 1, 1, 5, '比较细化前后的单元数量和过渡区。', true),
  ],
  'Mesh Edit': [
    face,
    choice('operation', 'Edit Operation', '编辑操作', ['Node Merge', 'Mesh Connection'], '比较合并节点和建立网格连接的区别。'),
    toggle('generateOnUpdate', 'Generate on Update', '更新时自动执行', true, '每次重新生成网格时同步应用该编辑动作。'),
  ],
  'Node Merge': [
    face,
    number('tolerance', 'Merge Tolerance (mm)', '合并公差', 0.1, 0.0001, 20, '检查合并公差是否会跨越预期保留的缝隙。'),
    choice('toleranceType', 'Tolerance Type', '公差类型', ['Value', 'Slider'], '按绝对长度或相对比例定义节点合并容差。'),
  ],
  'Mesh Connection': [
    body,
    choice('pairedBody', 'Paired Body', '配对体', ['Solid_Housing', 'Fluid_Volume'], '比较连接前后流固界面。'),
    toggle('conformal', 'Conformal', '共形', false, '检查两侧网格是否需要节点一一对应。'),
    number('tolerance', 'Connection Tolerance (mm)', '连接公差', 0.2, 0.001, 20, '搜索相邻面网格拓扑连接的距离上限。'),
  ],
}

const hidden = toggle('hidden', 'Hidden', '隐藏', false, '隐藏几何仅影响视图。')
const suppressed = toggle('suppressed', 'Suppressed', '抑制', false, '抑制体会改变练习中的估算范围。')
const selectionFields = [
  text('label', 'Selection Label', '选择标签', '', '保留易识别的命名，并检查其对应的实体。'),
  choice('entity', 'Entity Type', '实体类型', ['Face', 'Body', 'Edge', 'Vertex'], '命名规则应匹配实体维度。'),
  text('criterion', 'Worksheet Criterion', '工作表规则', 'Imported label', '记录从几何到分区名称的映射。'),
]

export const outline: {id: string; label: string; zh: string; parent?: string; fields?: Field[]}[] = [
  {id:'project', label:'Project', zh:'项目', fields:[text('title','Project Name','项目名称','Valve Manifold','名称用于辨识保存的教学项目。')]},
  {id:'model', label:'Model (A3)', zh:'模型', parent:'project', fields:[text('source','Source Document','源文件','valve_manifold.scdoc','接续 SpaceClaim 几何检查。')]},
  {id:'geometry', label:'Geometry', zh:'几何', parent:'model', fields:[choice('unit','Import Units','导入单位',['mm','cm','m','in'],'用已知口径核对导入尺度。'),
      number('mainDiameter','Main Diameter (mm)','主管内径',50,10,90,'核对从 SpaceClaim 带入的主管内径。'),
      number('branchDiameter','Branch Diameter (mm)','支管内径',32,8,70,'核对从 SpaceClaim 带入的支管内径。'),
      number('mainLength','Main Length (mm)','主管长度',220,140,400,'比较主管长度对估算单元数的影响。'),
      number('thickness','Wall Thickness (mm)','壳体厚度',6,1,18,'检查室内流固练习的壳体厚度。')]},
  ...bodyNames.map((id, index) => ({id, label:id, zh:index ? '固体外壳' : '流体域', parent:'geometry', fields:[hidden,suppressed]})),
  {id:'materials', label:'Materials', zh:'材料', parent:'model', fields:[text('fluid','Fluid Reference','流体参考','Water','流体物性需要与估算工况一致。'),text('solid','Solid Reference','固体参考','Steel','核对壳体的材料标签。')]},
  {id:'coordinates', label:'Coordinate Systems', zh:'坐标系', parent:'model'},
  ...['Global CS','Local Inlet CS'].map((label,index) => ({id:'cs'+index,label,zh:index?'入口局部坐标':'全局坐标',parent:'coordinates',
    fields:[number('offset','X Offset (mm)','X 向偏移',0,-300,300,'用零点和正向检查剖切位置。')]})),
  {id:'connections',label:'Connections',zh:'连接',parent:'model',fields:[toggle('autoDetect','Automatic Pair Detection','自动识别配对',true,'检查自动配对的实体范围。')]},
  {id:'contacts',label:'Contacts',zh:'接触',parent:'connections',fields:[choice('pair','Contact Type','接触类型',['Fluid–Solid','Bonded','Interface'],'核对两侧的流固边界。'),number('tolerance','Contact Tolerance (mm)','接触公差',0.2,0.001,20,'检查公差对接触搜索的影响。')]},
  {id:'mesh-connections',label:'Mesh Connections',zh:'网格连接',parent:'connections',fields:controlFields['Mesh Connection']},
  {id:'virtual-topology',label:'Virtual Topology',zh:'虚拟拓扑',parent:'model',fields:[toggle('merge','Merge Small Faces','合并小面',false,'查看合并后保留的功能边界。'),number('tolerance','Merge Tolerance (mm)','合并公差',0.1,0.001,20,'在可见边界确认哪些特征被合并。')]},
  {id:'mesh',label:'Mesh',zh:'网格',parent:'model'},
  {id:'selections',label:'Named Selections',zh:'命名选择',parent:'model',fields:[toggle('validate','Check Face Coverage','检查面覆盖',true,'核对入口、出口和壁面的作用域。')]},
  ...selectionNames.map((id,index) => ({id,label:id,zh:['主入口','侧入口','出口','管壁','流体区','固体区'][index],parent:'selections',
    fields:selectionFields.map((field) => field.key === 'entity' && index >= 4 ? {...field,initial:'Body'} : field)})),
]

export const valuesFor = (fields: Field[]): Values => Object.fromEntries(fields.map(({ key, initial }) => [key, initial]))
export const globalFieldList = Object.values(globalFields).flat()
export const selectionNodeFields = selectionFields

export function initialMeshingCase(): MeshingCase {
  return {
    settings: valuesFor(globalFieldList),
    controls: Object.keys(controlFields).slice(0,11).filter((kind) => !['Contact Sizing','Match Control'].includes(kind)).map((name) => {
      const kind = name as ControlKind
      return {id:'control-'+kind.toLowerCase().replaceAll(' ','-'),kind,suppressed:['Pinch','Refinement','Mesh Edit'].includes(kind),values:valuesFor(controlFields[kind])}
    }),
    worksheet:[
      {id:'fluid-first',type:'generation',target:bodyNames[0],rule:'Generate'},
      {id:'solid-second',type:'generation',target:bodyNames[1],rule:'Generate'},
      {id:'wall-rule',type:'criteria',target:'wall_manifold',rule:'Name contains wall'},
    ],
    properties: {},
    customSelections: [],
    completed: [],
  }
}

export const ansysMeshingSteps: MeshingStep[] = [
  {id:'geometry',title:'检查导入几何与单位',en:'Inspect Geometry & Units',instruction:'核对导入单位与两个体，确认流体体和外壳都参与本轮练习。',target:'node:geometry'},
  {id:'named-selections',title:'核对接触与命名选择',en:'Check Contacts & Named Selections',instruction:'在大纲核对流固配对，依次高亮三个开口面组及壁面。',target:'node:selections'},
  {id:'defaults',title:'设置物理偏好与全局尺寸',en:'CFD/Fluent Preference & Global Size',instruction:'设置 CFD 与 Fluent 偏好，再从尺寸页检查全局 4 mm 初始值。',target:'details:Defaults'},
  {id:'sizing',title:'开启曲率与邻近度捕捉',en:'Capture Curvature & Proximity',instruction:'改变曲率法向角和跨缝数量，比较预览的网格密度。',target:'details:Sizing'},
  {id:'method',title:'指定体网格方法',en:'Assign Mesh Method',instruction:'切换四面体和扫掠方法，比较相同尺寸下的连接形态。',target:'control:Method'},
  {id:'inflation',title:'配置局部尺寸与边界层膨胀',en:'Local Sizing & Inflation',instruction:'在管壁启用膨胀，查看首层厚度、层数和增长率的联合影响。',target:'control:Inflation'},
  {id:'generate',title:'生成网格并剖切检查',en:'Generate Mesh & Section Plane',instruction:'生成教学网格，移动剖面检查中心单元以及靠壁层。',target:'bottom:Section Planes'},
  {id:'quality',title:'审查网格质量并传递至 Fluent',en:'Audit Mesh Metrics & Transfer',instruction:'查看最差单元和质量分布，然后检查送往 Fluent 的区域映射。',target:'dialog:Mesh Quality Diagnostics/Solver Readiness'},
]

export const metricZh: Record<typeof metricNames[number],string> = {
  'Orthogonal Quality':'正交质量','Skewness':'偏斜度','Aspect Ratio':'长宽比','Element Quality':'单元质量','Jacobian Ratio':'雅可比比值',
}

export function teachingBoundaryMapping(model:MeshingCase) {
  const types=['velocity-inlet','velocity-inlet','pressure-outlet','wall','fluid','solid']
  return selectionNames.filter((id)=>id!=='solid_housing'||model.properties.Solid_Housing?.suppressed!==true)
    .map((id)=>({id,name:String(model.properties[id]?.label||id),type:types[selectionNames.indexOf(id)]}))
}
