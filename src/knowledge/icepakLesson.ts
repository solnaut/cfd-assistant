import type { IcepakStep, IcepakView } from '../models/icepakLesson'

const manual = 'https://ansyshelp.ansys.com/public/Views/Secured/corp/v242/en/ice_ug/'
const modelSource = `${manual}ice_ug_sec_start_build_mdl.html`

export const icepakCase = {
  title: '风扇冷却机箱内的电路板',
  version: 'Classic Icepak 2024 R2',
  boardCount: 4,
  summary: '用进风扇把空气送入机箱，练习设置发热板组和出口格栅，再检查板间气流与温度。',
  guide: `${manual}ice_ug_sec_start_outlin_proc.html`,
  monitorGuide: `${manual}ice_ug_sec_solution_monitor_define.html`,
}

export const icepakSteps: IcepakStep[] = [
  {
    id: 'project', title: '新建项目', term: 'New project', view: 'model',
    instruction: '给案例命名，从 Icepak 自动创建的默认机箱开始。',
    menu: 'Welcome to Icepak → New → Create',
    checks: ['项目创建后，先在 Model manager 找到 Cabinet。', '下一步会把默认机箱改成案例尺寸，坐标使用 m。'],
    fields: [
      { id: 'projectName', label: '项目名称', term: 'Project name', initial: 'pcb-cabinet',
        input: { kind: 'text', maxLength: 60 }, help: '使用容易辨认的名称。这个名称也用来识别下方练习流程中的设置。' },
    ],
    action: '创建教学项目', source: `${manual}ice_ug_sec_start_create_proj.html`,
  },
  {
    id: 'geometry', title: '布置机箱与板组', term: 'Cabinet / PCB', view: 'model',
    instruction: '逐个添加固定案例对象，观察它们在机箱中的相对位置。',
    menu: 'Model → Cabinet；对象工具栏 → Block / PCB',
    checks: ['机箱的 X、Y、Z 尺寸分别为 0.20、0.10、0.20 m，起点为原点。', 'PCB 位于 X–Y 平面，首块板位于 Z = 0.125 m，沿 +Z 每隔 0.0125 m 排布一块。'],
    fields: [
      { id: 'cabinet', label: '应用案例机箱尺寸', term: 'Cabinet · Location', initial: '',
        input: { kind: 'check' }, help: 'Cabinet 划定计算区域。X、Y、Z 的顺序要和对象坐标一致。' },
      { id: 'block', label: '添加空心绝热块', term: 'Block · Hollow', initial: '',
        input: { kind: 'check' }, help: '这个块占去一部分空气域，形成 U 形流道。位置范围为 X 0.06–0.14 m、Y 0–0.10 m、Z 0–0.06 m。' },
      { id: 'boards', label: '放置四块电路板', term: 'PCB · Number in rack', initial: '',
        input: { kind: 'check' }, help: '第一块板的平面范围为 X 0.06–0.14 m、Y 0.015–0.06 m。板组沿法向排布，气流需要通过板间通道。' },
    ],
    action: '确认模型对象', source: modelSource,
  },
  {
    id: 'thermal', title: '设置 PCB 发热', term: 'Thermal specification', view: 'model',
    instruction: '给板组内每块 PCB 指定发热功率，并核对走线层参数。',
    menu: 'Printed circuit boards → Properties → Thermal specification',
    checks: ['官方示例对每块板设 1 W，发热施加在板的 Low 侧。', '示例的顶层、底层和内部走线层厚度均设为 0.035 mm，其余 PCB 属性沿用示例默认项。'],
    fields: [
      { id: 'power', label: '每块板发热功率', term: 'Total power', initial: '1',
        input: { kind: 'number', unit: 'W', step: 'any' }, help: '这里填单块 PCB 的功率。把整组功率填进来，会把发热重复施加到组内每一块板。' },
    ],
    action: '应用发热设置', source: modelSource,
  },
  {
    id: 'airflow', title: '设置风扇与格栅', term: 'Intake fan / Grille', view: 'model',
    instruction: '在机箱两侧配置进风与出风，核对送风方向。',
    menu: '对象工具栏 → Fan / Grille → Geometry / Properties',
    checks: ['进风扇位于 X = 0 的壁面，送风指向 +X。官方示例的风扇外半径为 0.035 m。', '出口格栅位于 X = 0.20 m 的壁面。速度损失系数采用 Approach 定义，方向选 Normal out。'],
    fields: [
      { id: 'flow', label: '进风质量流量', term: 'Fixed · Mass flow', initial: '0.001',
        input: { kind: 'number', unit: 'kg/s', step: 'any' }, help: '这个案例给定质量流量。实际风扇的工作流量也可以由风扇曲线与风道阻力共同决定。' },
      { id: 'grille', label: '应用出口格栅', term: 'Grille · Normal out', initial: '',
        input: { kind: 'check' }, help: '格栅为进风提供排出路径。原案例的出口横跨 Y 0.01–0.04 m、Z 0.10–0.18 m。' },
    ],
    action: '应用通风边界', source: modelSource,
  },
  {
    id: 'mesh', title: '划分并检查网格', term: 'Mesh control', view: 'mesh',
    instruction: '查看 Coarse 示意，再切换 Normal 对照板间网格。',
    menu: 'Model → Generate mesh → Mesh control',
    checks: ['在本机可用 Display → Cut plane 查看板间网格，重点看单元是否能分辨窄通道。', '官方案例先生成粗网格，再选 Normal 并启用三个方向的最大尺寸。正式分析还需比较网格变化对结果的影响。'],
    fields: [
      { id: 'meshPreset', label: '全局网格预设', term: 'Mesh parameters', initial: 'coarse',
        input: { kind: 'select', options: [{ value: 'coarse', label: 'Coarse · 粗网格' }, { value: 'normal', label: 'Normal · 加密示意' }] },
        help: '切换预设可以对照示意图。板间通道越难分辨，越需要在截面上检查局部网格。' },
      { id: 'meshChecked', label: '已检查板间截面', term: 'Display · Cut plane', initial: '',
        input: { kind: 'check' }, help: '沿穿过板组的截面检查通道。实机操作时还应看网格质量和局部尺寸过渡。' },
    ],
    action: '确认网格检查', source: `${manual}ice_ug_sec_start_gen_mesh.html`,
  },
  {
    id: 'solve', title: '设置求解与监控', term: 'Solution settings', view: 'model',
    instruction: '设置迭代上限并加入 PCB 温度监控，练习启动求解。',
    menu: 'Solve → Settings → Basic；Solve → Run solution',
    checks: ['官方示例按其给定工况使用层流。修改风量或几何后，在实机重新核对流态和模型。', '实机运行前保存项目。判断是否可读结果时，结合残差、温度监控和质量与能量平衡。'],
    fields: [
      { id: 'iterations', label: '迭代上限', term: 'Number of iterations', initial: '100',
        input: { kind: 'number', step: 1 }, help: '迭代上限决定一次求解最多迭代多少步。达到这个上限时，要核对残差和温度监控再判断是否继续。' },
      { id: 'monitor', label: '添加 PCB 温度监控', term: 'Points · Temperature', initial: '',
        input: { kind: 'check' }, help: '在 Model manager 中把 PCB 对象拖入 Points，可以建立对象监控点。温度监控曲线用于观察关心的位置是否趋于稳定。' },
    ],
    action: '演练启动求解', source: `${manual}ice_ug_sec_start_calc_soln.html`,
  },
  {
    id: 'results', title: '查看散热结果', term: 'Postprocessing', view: 'temperature',
    instruction: '切换两种结果视图，对照热量从电路板传给气流的过程。',
    menu: 'Post → Object face / Plane cut',
    checks: ['比较不同工况时，温度图应使用一致的色标和相同的对象范围。', '对照温度热点和板间气流，实机再用温度探针或报表核对具体数值。'],
    fields: [], action: '完成练习', source: `${manual}ice_ug_sec_start_exam_res.html`,
  },
]

export const icepakResultViews = [
  { id: 'temperature', title: 'PCB 温度云图', term: 'Object face · Temperature',
    help: '在板面上寻找高温区域，再看热点位于哪块板、靠近哪个通风通道。这里的色带只示意读图方法。' },
  { id: 'velocity', title: '截面速度矢量', term: 'Plane cut · Show vectors',
    help: '沿截面观察气流如何穿过板间通道。实机里可调整截面位置，区分掠过板组外侧的气流和真正经过板间的气流。' },
] satisfies { id: IcepakView; title: string; term: string; help: string }[]
