import { menuManual, numberEditor, topic as t } from './terms'

export const problemSetup = t('problem', 'Problem setup', '问题设置', '在项目树指定求解的物理、工况和默认材料。', { source: 'ice_ug_sec_prog_params', menu: 'Model manager → Problem setup', children: [
  t('basic', 'Basic parameters', '全局物理参数', 'General setup、Defaults、Transient setup 和 Advanced 各负责不同层级的设置。', { children: [
    t('general', 'General setup', '物理模型', '勾选要解的变量，然后决定流态、浮力和辐射。', { children: [
      t('time', 'Time variation', '稳态与瞬态', '稳态描述边界稳定后的场，瞬态记录场随时间的变化。', { source: 'ice_ug_sec_time_variation', children: [
        t('steady', 'Steady-state', '稳态', '时间项不作为所求过程的一部分。', { check: '持续周期启停或需要升温曲线时，应检查稳态假设是否适用。' }),
        t('transient', 'Transient', '瞬态', '时间变化和初值会影响结果。', { check: '达到某一结束时刻只代表积分结束，还要检查时间步敏感性。' }),
      ] }),
      t('variables', 'Variables solved', '求解变量', 'Flow 负责速度和压力，Temperature 负责温度。需要共轭传热时同时考虑流动与固体、流体传热。', { source: 'ice_ug_sec_jobfil_soln_variabl', check: '自然对流中流量往往随温度改变，应保留相应耦合。' }),
      t('regime', 'Flow regime', '层流与湍流', '按特征雷诺数、几何、来流和自然对流强度判断。', { source: 'ice_ug_sec_flow_regime', children: [
        t('laminar', 'Laminar', '层流', '不引入湍流闭合，动量与热量扩散按物性处理。', { use: '官方机箱案例在其设定的工况下选层流。', check: '换风量、窄缝尺寸或温差后，应重新判断。' }),
        t('turbulent', 'Turbulent', '湍流', '选用湍流闭合来表达平均流动中的脉动输运。', { children: [
          t('zero', 'Zero equation', '零方程模型', '用局部流动和长度尺度估计湍流黏性，无需额外的湍流输运方程。', { check: '关键结果对回流、近壁换热或喷射流敏感时，要验证简化能否接受。' }),
          t('ke', 'Two equation / RNG / Realizable', 'k–ε 系列', '求解湍动能及耗散相关变量。软件还列有适用的 enhanced 选项。', { check: '查看所选模型和壁面处理的适配条件，并结合网格及实验数据。' }),
          t('sa', 'Spalart-Allmaras', 'Spalart–Allmaras', '使用一个额外输运方程求取与湍流黏性相关的变量。', { check: '确认模型可以描述所关注的流动机制，尤其是大尺度分离或强旋流。' }),
          t('sst', 'K-ω SST', 'SST 湍流模型', '近壁处理与外层输运采用混合形式，常用于关注近壁与分离的分析。', { check: '以近壁分辨率和结果对网格的响应检验适用性。' }),
          t('legacy', 'Zero equation (4.0)', '旧版兼容选项', '用于与较旧项目的设置保持兼容。', { check: '新建项目时应按当前验证需求选模型，复算历史项目时记录软件版本和设置。' }),
        ] }),
      ] }),
      t('gravity', 'Gravity vector', '重力与浮力', '重力和随温度变化的密度可驱动自然对流。', { check: '按模型坐标输入重力方向。静止温差工况中，暖空气的上升方向应与重力方向相反。', children: [
        t('boussinesq', 'Boussinesq', '布辛涅斯克近似', '主要在浮力项保留由温差造成的密度变化。', { check: '密度相对变化较大时，比较适合的变密度表达。' }),
        t('ideal-gas', 'Incompressible Ideal Gas', '不可压理想气体密度', '在低速近似下依据温度和操作压力评价密度。', { check: '绝对温度与压力基准必须一致。' }),
      ] }),
      t('radiation', 'Radiation', '辐射换热', '选择辐射模型后，还需定义参与交换的表面和表面属性。', { source: 'ice_ug_chp_radiation', children: [
        t('s2s', 'Surface-to-surface', '表面对表面', '用表面几何关系处理辐射交换，适合把中间介质视作不参与辐射的模型。', { source: 'ice_ug_sec_rad_modeling', check: '核对发射率、视角遮挡和环境辐射温度。' }),
        t('do', 'Discrete ordinates', '离散坐标法', '按离散方向求解辐射传递，可考虑参与介质。', { source: 'ice_ug_sec_do_modeling', check: '检查介质的辐射属性与角度离散敏感性。' }),
        t('ray', 'Ray tracing', '光线追踪', '用追踪射线的方法表示辐射交换。', { source: 'ice_ug_sec_ray_tracing', check: '按实际表面属性与求解选项复查遮挡。' }),
      ] }),
      t('species', 'Species transport', '组分输运', '计算所定义组分的空间分布。', { source: 'ice_ug_sec_species_user_inputs', check: '材料、传输变量、入口与初始组分应使用一致的物种定义。' }),
    ] }),
    t('defaults', 'Defaults', '环境与继承设置', '给项目提供环境条件和默认材料，显式赋值仍应在对象上核对。', { children: [
      t('ambient', 'Ambient conditions', '环境温度与压力', '常用于默认入口、环境辐射或参考状态。', { source: 'ice_ug_sec_ambient_values', check: '环境温度与环境辐射温度可以不同。区分表压与绝对压力。', children: [
        t('temperature', 'Temperature', '环境流体温度', '用于引用 Ambient 的热条件。', { editor: numberEditor('°C', { min: -273.15, example: '20' }) }),
        t('pressure', 'Gauge Pressure', '环境表压', '为采用环境条件的边界提供压力参考值。', { editor: numberEditor('Pa', { example: '0' }) }),
        t('radiant', 'Radiation temp', '环境辐射温度', '表示环境参与辐射交换的热状态。', { editor: numberEditor('°C', { min: -273.15, example: '20' }) }),
      ] }),
      t('materials', 'Default fluid / solid / surface', '流体、固体与表面默认材料', '对象明确选用 default 时使用相应类别的项目默认值。', { source: 'ice_ug_sec_default_fluid_solid_surface', check: '改默认材料后用对象材料汇总核对实际受影响的对象。' }),
    ] }),
    t('transient', 'Transient setup', '瞬态步进与保存', '设置积分起止、步长以及保存结果的时间位置。', { source: 'ice_ug_sec_transient_user_inputs', children: [
      t('time-step', 'Time step', '时间步长', '相邻求解时刻的时间间隔，影响瞬态分辨率和计算量。', { check: '要分辨风扇启停、发热脉冲和热过程的时间尺度。', editor: numberEditor('s', { min: 0 }) }),
      t('initial', 'Initial conditions', '初始温度与速度', '为瞬态求解给出模型的实际起始状态。', { source: 'ice_ug_sec_initial_conditions', check: '区别初值和边界值，设备未启动与运行中切换工况可能需要不同初值。' }),
      t('time-profile', 'Time/value curve', '时间曲线', '用时刻与参数值定义外加条件的变化。', { source: 'ice_ug_sec_transient_variation_curve_spec', check: '当前表格以功率为例。实机字段的数据量和单位随对象而变。', editor: { kind: 'curve', columns: ['时刻 (s)', '功率 (W)'], minimumRows: 2, xMin: 0 } }),
      t('output', 'Transient postprocessing', '查看不同结果时刻', '加载所关心时刻的场或绘制监控历史。', { source: 'ice_ug_sec_transient_post', check: '结果保存间隔太大时，短时峰值可能无法从保存场重现。' }),
    ] }),
    t('advanced', 'Advanced', '进阶全局参数', '按下列专题核对模型继承和进阶设置。', { children: [
      t('power-profile', 'Spatial power profile', '功率空间分布', '用空间位置关联功率数据。', { source: 'ice_ug_sec_power_profile', check: '导入数据后要核对单位、位置映射和集成总功率。' }),
    ] }),
  ] }),
  t('coordinate', 'Local coords', '局部坐标系', '用局部坐标定位和对齐部件。', { source: 'ice_ug_sec_model_creat_coordsys', check: '核对当前激活坐标系，再输入风向、位置和各向异性方向。' }),
] })

export const meshControl = t('mesh', 'Generate mesh', '网格控制面板', '先生成能包住模型的网格，再切开检查电路板、翅片和格栅周围有没有足够的单元。', {
  source: 'ice_ug_sec_start_gen_mesh', menu: 'Model → Generate mesh → Mesh control', step: 'mesh', visual: 'mesh', children: [
    t('settings', 'Settings', '网格总体设置', '选择网格类型和最大尺寸，先覆盖模型再针对敏感区域细化。', { source: 'ice_ug_sec_mesh_refine_global_hdm', children: [
      t('mesh-type', 'Mesh type', '网格类型', '选择适用的网格算法。', { children: [
        t('hd', 'Mesher-HD', '非结构六面体为主', '用非结构六面体为主的网格表达对象的几何。', { source: 'ice_ug_sec_mesh_hdm', check: '检查曲面、狭缝和斜面是否被网格合理表示。' }),
        t('hex', 'Hexa unstructured', '非结构六面体网格', '选用非结构的六面体划分，兼顾对象形状和尺寸过渡。', { source: 'ice_ug_sec_mesh_hex', check: '用代表性截面检查网格与几何符合程度。' }),
        t('cartesian', 'Hexa cartesian', '笛卡尔六面体网格', '使用按坐标方向组织的六面体网格。', { source: 'ice_ug_sec_jobfil_mesh_opt', check: '同时看坐标对齐的直壁、斜壁和小间隙处的几何误差。' }),
      ] }),
      t('global', 'Global', '全局预设与尺寸', '用粗网格确认模型，再通过网格参数约束各方向的尺寸。', { children: [
        t('presets', 'Mesh parameters', '粗网格与标准预设', '案例先选 Coarse 观察板间通道，再切换 Normal。', { check: '全局设为 Normal 后仍要看热点附近及板间流道，预设本身无法保证结果精度。' }),
        t('max', 'Max X/Y/Z size', '各轴最大尺寸', '限制对应方向允许的最大单元尺寸。', { check: '轴向尺寸限制应和翅片方向及薄通道厚度一致。', editor: numberEditor('m', { min: 0 }) }),
        t('gap', 'Min elems in gap', '狭缝最少单元', '控制网格对窄间隙的表示。', { check: '通过多张截面核对关键缝隙，不能仅看整个模型的总单元数。', editor: numberEditor('个', { min: 1, integer: true }) }),
        t('ratio', 'Max size ratio', '尺寸过渡限制', '控制邻近单元尺寸改变的程度。', { check: '检查局部加密区与粗区的过渡，同时注意单元总数的增长。', editor: numberEditor('比值', { min: 1 }) }),
      ] }),
      t('local', 'Local → Object params → Edit', '对象级网格控制', '在电路板、格栅、散热器等关键对象周围改变局部网格。', { source: 'ice_ug_sec_mesh_local_definitions', children: [
        t('pcb', 'PCB parameters', '电路板局部网格', '重点分辨板间流道和板厚附近温差。', { source: 'ice_ug_sec_mesh_pcb_param', check: '对照热点温度和通道流量随网格的变化。' }),
        t('heat-sink', 'Heat sink parameters', '散热器局部网格', '在紧密翅片和基座传热路径上设置局部控制。', { source: 'ice_ug_sec_mesh_hsink_param', check: '核对局部加密没有关闭有效的细缝。' }),
      ] }),
      t('multi-level', 'Multi-level', '多级局部加密', '从较粗的网格逐层细化关键区域，让板间窄缝能分辨，同时把外部大空间留给较大单元。', { children: [
        t('levels', 'Allow multi-level meshing / Max levels', '启用多级及最大级数', '允许使用多个尺寸层级，并限制可进入的最细层级。', { check: '级数增加会带来更多单元。应检查热点和板间流量是否仍随加密变化。' }),
        t('buffer', 'Buffer layers', '尺寸过渡缓冲层', '通过中间层把细网格连接到粗网格。', { check: '在剖面里检查网格从密到疏的过渡。' }),
        t('size-function', 'Proximity / Curvature size function', '邻近与曲率尺寸函数', '分别考虑相邻表面的距离及几何弯曲程度。', { check: '近邻面和弯曲边缘的网格要与实际几何相符。' }),
        t('regions', 'Edit size regions', '划定加密区域', '在指定空间范围内施加网格尺寸约束。', { check: '核对区域是否包住喷流、热源邻域或关键接触面。' }),
      ] }),
      t('assembly', 'Mesh assemblies separately', '装配体独立划分', '装配体可依据设置单独生成网格。', { source: 'ice_ug_sec_mesh_assy', check: '单独生成后检查非共形接口覆盖和跨界面的守恒。' }),
    ] }),
    t('options', 'Options', '网格附加控制', '按网格类型设置初层、O-grid 和单元数量等控制。', { source: 'ice_ug_sec_mesh_refine_global_hdm', children: [
      t('height', 'Init element height', '初始单元高度', '限制对象周围初层的厚度。', { check: '全局过小会使大量非关键区域一起加密。先考虑对象级设置。', editor: numberEditor('m', { min: 0 }) }),
      t('o-grid', 'O-grid options', 'O 型网格控制', '控制某些对象周围的环绕网格构造。', { check: '核对薄间隔和曲面周围的网格分布。' }),
      t('max-elements', 'Max elements', '网格数上限', '为可生成网格规模设置约束。', { check: '达到上限时复核网格是否成功完成，以及计算资源是否足够。', editor: numberEditor('个', { min: 1, integer: true }) }),
    ] }),
    t('misc', 'Misc', '间隙和切割网格选项', '设置是否允许自动调整最小间隙，以及支持的切割网格与二维多级划分选项。', { source: 'ice_ug_sec_mesh_refine_global_hdm', children: [
      t('min-gap', 'Allow min gap changes', '允许自动调整最小间隙设置', '让划分器在检测到更小间隙时按适用规则处理。', { check: '网格生成成功后也要用截面核对真正参与换热的细通道是否保留。' }),
      t('cut-cell', 'Enforce 3D cut cell meshing for all objects', '三维切割单元网格', '对适用的对象使用三维切割网格方式。', { check: '查看斜面上的贴合和小单元，记录网格数量及质量变化。' }),
      t('2d-level', 'Enable 2D Multi-Level Meshing', '二维多级网格', '在适用板状对象处细化网格，并按可用设置选择 Anisotropic 或 Isotropic。', { check: '面内和厚度方向可能需要不同的分辨率，应结合传热目标检查。' }),
    ] }),
    t('display', 'Display', '网格显示', '从表面与内部截面检查网格。显示开关不改变网格本身。', { source: 'ice_ug_sec_mesh_display', children: [
      t('surface', 'Surface / Wire', '表面线框', '检查对象表面离散、几何轮廓及对象交界。', { source: 'ice_ug_sec_mesh_display_objects', check: '配合所选对象与全局显示两种范围核对。' }),
      t('cut-plane', 'Cut plane', '内部剖切网格', '用剖面查看域内细缝和局部尺寸变化。', { source: 'ice_ug_sec_mesh_display_plane', children: [
        t('position', 'Set position', '剖切位置', '把截面移到板间、翅片根部或自由流通道等关心位置。', { check: '说明截面方向和位置。对比不同网格时使用同一张截面。' }),
        t('show', 'Display mesh', '开启网格显示', '在图形区显示当前选定的网格范围。', { check: '改设置后若仍显示旧网格，先确认新网格已经生成。' }),
      ] }),
    ] }),
    t('quality', 'Checking the Mesh', '网格质量检查', '生成后核对几何一致性、体积和偏斜。', { source: 'ice_ug_sec_mesh_check', children: [
      t('alignment', 'Face alignment', '面方向与对齐', '发现可能影响通量计算的网格面异常。', { source: 'ice_ug_sec_mesh_face_align', check: '回到异常位置确认是否来源于缝隙、几何交叠或尺寸突变。' }),
      t('volume', 'Element volume', '单元体积', '诊断不正常的体积与几何单元。', { source: 'ice_ug_sec_mesh_elem_vol', check: '零体积或负体积应先回到几何和网格修正。' }),
      t('skewness', 'Skewness', '偏斜检查', '评估单元形状偏离理想状态的程度。', { source: 'ice_ug_sec_mesh_skewness', check: '定位差单元并记录集中区域，不只检查全局极值。' }),
      t('sensitivity', 'Mesh refinement', '结果对网格的敏感性', '逐级加密后，在一致工况下比较热点、关键流量和压降。', { source: 'ice_ug_sec_mesh_guidelines', check: '验证阈值按项目目标定。通过几何网格质量检查只是必要条件。' }),
    ] }),
  ],
})

export const solveMenu = t('solve', 'Solve', '求解、监控与诊断', '在已有模型和网格上控制初始化、迭代、启动及输出。', { source: menuManual, menu: 'Solve', step: 'solve', children: [
  t('settings', 'Settings', '求解设置', '区分模型物理设置、数值方案、启动方式和收敛目标。', { children: [
    t('basic', 'Basic', '基础数值设定', '给迭代次数、收敛要求和初始化等设置。', { source: 'ice_ug_sec_solution_initialize', children: [
      t('iterations', 'Number of iterations', '迭代上限', '限制稳态运行的迭代步数。', { use: '案例初始选 100 作为练习设置。', check: '到达上限时仍需判断残差和工程监控量。', editor: numberEditor('步', { min: 1, integer: true, example: '100' }) }),
      t('convergence', 'Convergence criteria', '各方程残差判据', '残差反映每步迭代后离散方程还有多少没平衡。残差下降是一个信号，还要看最高温度、流量和能量收支。', { visual: 'convergence', check: '监控温度还在持续漂移时，应继续检查，不能仅凭某条残差达标就读结果。' }),
      t('initialize', 'Solution initialization', '初始化场', '新求解要提供合适的速度和温度起点。', { check: '若从已有结果接着求解，核对重启文件与当前网格、模型和变量匹配。' }),
    ] }),
    t('advanced', 'Advanced', '数值方法', '控制方程离散、更新步幅与线性方程求解。', { children: [
      t('discretization', 'Discretization scheme', '空间离散格式', '离散方式决定通量如何从网格与变量值估算。', { source: 'ice_ug_sec_solution_discretization', check: '比较格式与网格改变后的热点和压降。较平滑的结果也可能来自数值扩散。', children: [
        t('pressure', 'Pressure', '压力离散', '根据压力梯度、旋转或浮力等特征选择适用格式。', { children: [
          t('standard', 'Standard', '标准格式', 'Classic 手册列为默认压力格式。', { check: '保留基线作为不同压力格式的对照。' }),
          t('body-force', 'Body Force', '体力相关格式', '一种压力离散选择，用于有显著体力作用的适用流动。', { check: '通过改变格式前后的压差、速度与守恒量核对。' }),
          t('presto', 'PRESTO', '压力交错离散选项', '手册列出强旋流、强曲率或高瑞利数自然对流等适用情形。', { check: '把变化放在同一网格与物理模型下对照。' }),
          t('second', 'Second order', '二阶压力离散', '采用更高阶压力离散。', { check: '复查网格和监控曲线，确认改动是否改善关心的量。' }),
        ] }),
        t('transport', 'First order / Second order', '输运方程精度', '一阶格式常用来建立稳定起算场，二阶格式通常能减少数值扩散。', { check: '最终比较应记录用的是哪一套格式。二阶可能需要更多迭代。' }),
        t('secondary', 'Secondary gradient', '温度二次梯度', '对相应网格的温度离散引入二次梯度项。', { check: '高度偏斜的网格可能产生求解困难。应先确认网格和修正相关开关的适用性。' }),
      ] }),
      t('relaxation', 'Under-relaxation', '欠松弛', '控制一次迭代中使用多少新算出的更新量。', { source: 'ice_ug_sec_solution_under_relax', check: '减小更新量可能缓解振荡，也会延长迭代。持续异常时同时检查边界和差网格。' }),
      t('multigrid', 'Multigrid', '多重网格循环', '利用不同层级处理迭代误差。', { source: 'ice_ug_sec_solution_multigrid', check: '对比残差轨迹和每步计算时间，避免仅按迭代步数决定速度。' }),
      t('linear', 'Advanced linear solver', '线性求解控制', '给内部线性方程组求解设置误差或稳定性控制。', { source: 'ice_ug_sec_solution_linear_solver_advanced', check: '线性求解容差和外层物理解收敛判据作用不同。' }),
    ] }),
    t('parallel', 'Parallel', '串行及并行执行', '根据可用资源和许可证选择串行、并行或远端模式。', { menu: 'Solve → Settings → Parallel', check: '更改并行度后保留同一网格与判据，并记录运行日志。' }),
  ] }),
  t('run', 'Run solution', '启动求解', '分别检查求解标识、执行控制和需要保存的结果。', { source: 'ice_ug_sec_solution_solve_panel', menu: 'Solve → Run solution', children: [
    t('general', 'General setup', '求解组成及基本控制', '决定如何创建或继续求解，并检查启用的启动选项。', { children: [
      t('id', 'Solution ID', '求解结果标识', '项目可保存不同工况或不同尝试的结果。', { check: '命名应能辨认工况和网格。Classic 手册要求避开加号和空格。' }),
      t('solution-type', 'Solution type', '新算与重启', '新建解或读取先前的结果继续。', { children: [
        t('new', 'New', '新建求解', '按所设初始条件开始。', { check: '先保存项目并核对网格、边界以及监控设置。' }),
        t('restart', 'Restart', '从已有结果接续', '可按已有数据选择 Full data 或 Interpolated data。', { check: '完整数据和插值启动适用于不同的网格继承情形。记录载入的解和当前设置，重启后重新检查守恒。' }),
      ] }),
      t('sequential', 'Sequential solution of flow and energy equations', '流动与能量顺序求解', '改变方程更新的执行顺序。', { check: '解释温度与流量时保留对耦合强弱的判断。' }),
      t('coupled', 'Coupled pressure-velocity formulation → Options', '压力与速度耦合', '改变流动方程的压力–速度求解方式。', { check: '比较稳定性、内存和耗时，不以单一残差曲线决定物理正确性。', children: [
        t('pseudo', 'Pseudo transient', '伪瞬态', '引入数值上的推进来协助稳态迭代。', { check: '伪时间不能直接当作实际设备运行时间。' }),
        t('higher', 'High order term relaxation', '高阶项松弛', '调节适用高阶项对一次更新的影响。', { check: '配合离散格式使用，并核对是否改善目标量稳定性。' }),
      ] }),
      t('advanced-solver', 'Advanced solver setup', '高级数值设置入口', '可以进入更细的离散、松弛或线性求解设置。', { source: 'ice_ug_sec_solution_overview_setup' }),
    ] }),
    t('advanced', 'Advanced', '运行方式与监控入口', '控制求解如何执行、是否复用输入，以及要记录的求解信息。', { source: 'ice_ug_sec_solution_control_options', children: [
      t('execution', 'This computer / Another computer', '本地或远端执行', '选择本机执行或配置远端运行参数。', { check: '远端路径、软件版本、许可证和项目文件访问都应在提交前核对。' }),
      t('reuse', 'Reuse existing meshes / solver input files', '复用已有文件', '使用之前生成的网格或求解输入。', { check: '对几何、区域和边界的修改要反映在本次输入中。不得把复用文件当作已重新生成。' }),
      t('merge', 'Merge zones / NC interfaces', '区域及非共形接口合并', '让求解输入在适用情况下合并区域或接口。', { check: '检查合并是否影响报告、对象选择以及跨区传热核对。' }),
      t('monitor', 'Start monitor → Edit parameters', '监控参数', '选择显示的残差，并配合对象监控观察位置响应。', { source: 'ice_ug_sec_solution_monitor_define', children: [
        t('residual', 'Variable / Residuals', '方程残差', '可选压力、能量或速度分量等可用残差。', { check: 'Energy 残差衡量方程误差，物理温度监控应在 Points 中独立建点。' }),
        t('diagnostic', 'Show diagnostic output from solver', '诊断输出', '查看更详细的求解器消息。', { check: '先确定第一条有意义的异常，后续错误可能是连锁结果。' }),
      ] }),
    ] }),
    t('results', 'Results', '输出与重启保存', '选择报告、保存周期和后续求解所需数据。', { source: 'ice_ug_sec_solution_control_results', children: [
      t('overview', 'Write overview / report when finished', '结束后写报告', '求解结束时输出所配置的概览或报表。', { check: '先确认报告选中的对象、变量、统计量和单位。' }),
      t('workflow', 'Workflow data', '下游应用数据', '按后续环节选择适用的输出。', { check: '检查目标软件能否读到所需场、版本和范围。' }),
      t('autosave', 'Auto-save interval', '自动保存间隔', '控制运行中保存数据的频率。', { check: '保留恢复所需精度，同时评估磁盘空间和保存频率。' }),
      t('restart', 'Write interpolated / full restart data file', '保存重启数据', '为后续求解保留适合的重启文件。', { check: '写出后验证文件及元数据。显示结果的文件不必然含有所有重启变量。' }),
    ] }),
  ] }),
  t('patch', 'Patch temperatures', '指定局部初温', '为块或板设置局部起始温度。', { check: '应区分初始温度、持续定温边界和热源功率。' }),
  t('monitor', 'Solution monitor', '监控量与收敛', '残差看方程平衡到什么程度，温度或流量曲线看关心的结果是否稳定。两类量各回答一个问题。', { source: 'ice_ug_sec_solution_monitor_define', visual: 'convergence', children: [
    t('point', 'Points → Modify point', '点温度监控', '可以把 PCB 对象拖到 Points，建立对象监控并检查默认位置。', { check: '对象监控定义可能采用对象顶点值的平均。若需要物理测点，确认采样位置与范围。' }),
    t('surface', 'Surfaces → Modify surface', '面监控', '追踪选中表面的温度、热流或质量与体积流量。', { check: '关注正负号、统计方式和所有出入面的覆盖。' }),
    t('convergence', 'Judging convergence', '判断稳态是否可信', '在残差之外核对热量、流量平衡和关键曲线是否稳定。', { source: 'ice_ug_sec_judging_convergence', check: '曲线长期振荡时检查物理非稳态、边界设置、网格及离散。' }),
  ] }),
  t('trials', 'Define trials', '工况参数组合', '选择变量与试验组合来比较不同方案。', { source: 'ice_ug_sec_params_define_trials', check: '各工况报告使用统一的测点、指标和单位。' }),
  t('define-report', 'Define report', '提前定义求解报告', '设置求解时要记录的输出。', { source: 'ice_ug_sec_report_summary', check: '选明确对象、量纲和统计口径。' }),
  t('optimization', 'Run optimization', '设计优化', '通过优化工具探索约束下的设计变化。', { check: '先验证基线模型、输入范围和优化目标，避免无效方案只因未收敛而被接受。' }),
  t('rom', 'Create Krylov ROM', '建立降阶模型', '保留选定输入与输出间的动态特性。', { check: '核对创建时采用的端口和工作范围，并和全模型对比。' }),
  t('diagnostics', 'Diagnostics', '求解问题诊断', '根据消息、残差和异常点排查不收敛或启动失败。', { check: '检查项目和网格输入后再调整数值参数，一次只改可追踪的因素。' }),
] })
