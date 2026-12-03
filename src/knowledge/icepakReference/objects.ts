import { numberEditor, topic as t } from './terms'
import { packageTabs, planarTabs } from './panels'

const cabinet = t('cabinet', 'Cabinet', '计算域与机箱边界', '机箱包围计算区域，六个外表面分别承担边界条件。', {
  source: 'ice_ug_sec_resize_cabinet', menu: 'Model → Cabinet', step: 'geometry', visual: 'cabinet', children: [
    t('geometry', 'Geometry', '机箱坐标', '用两组对角坐标确定计算域范围。', { children: [
      t('location', 'Location', '最小与最大坐标', '分别填写 X、Y、Z 的起点和终点。', { use: '机箱案例采用 X 0–0.20 m、Y 0–0.10 m、Z 0–0.20 m。', check: '先确认长度单位，再逐轴检查终点大于起点，设备和外流区域都在预期边界内。' }),
    ] }),
    t('properties', 'Properties', '六个外表面设置', '每一侧由坐标轴和 Min 或 Max 标识。', { source: 'ice_ug_sec_model_chng_cab_wal', children: [
      t('wall-type', 'Wall type', '壁面类型', '可把某一整面边界设为默认壁面、Wall、Opening 或 Grille。', { check: '局部风口通常用贴在该面上的对象表达。检查整面设置和局部对象是否重复定义。', children: [
        t('default', 'Default', '默认绝热壁', '流体不穿透，边界热通量为零。', { use: '用于案例中不与外界换热的封闭壁面。', check: '真实外壳承担散热时，估计忽略机壳散热对板温的影响。' }),
        t('wall', 'Wall', '自定义壁面', '创建可进一步定义热条件的壁面对象。', { check: '检查选中的 Min/Max 面和热流方向。' }),
        t('opening', 'Opening', '开放边界', '把该侧指定为与外部连通的开口。', { check: '有局部逆流时，外界温度等入流参数会影响热结果。' }),
        t('grille', 'Grille', '格栅边界', '把该侧指定为带通风阻力的格栅。', { check: '核对压损系数基于迎面速度还是通孔速度。' }),
      ] }),
    ] }),
  ],
})

const fan = t('fan', 'Fans', '风扇', '为进风、排风或机箱内部循环提供驱动力。先确定装在哪里，再选用给定流量还是风扇曲线。', {
  source: 'ice_ug_sec_mdlfan_add_fan', menu: 'Model → Create object → Fan', step: 'airflow', visual: 'cabinet', children: [
    t('geometry', 'Geometry', '风扇几何', '定义风扇所在平面、中心和有效流通区域。', { children: [
      t('plane', 'Plane / Location', '平面与位置', '平面决定法向，中心坐标决定风扇是否与壁面同位。', { use: '案例进风扇位于 Y–Z 面，中心坐标为 (0, 0.045, 0.13) m。', check: '用法向视图核对风扇轮廓与壁面开口的重合关系。' }),
      t('radius', 'Radius / Int radius', '外半径与轮毂半径', '轮毂占去部分圆形过流面积。', { use: '案例外半径 0.035 m，轮毂半径 0.010 m。', check: '把资料中的直径换成半径。内半径应小于外半径。', editor: numberEditor('m', { min: 0, example: '0.035' }) }),
      t('housing', 'Case information', '三维风扇外壳', '三维风扇还需要壳体尺寸、高度及相对扇面的安装侧。', { check: '核对壳体是否伸进设计要求的一侧，以及是否与其他物体交叠。' }),
    ] }),
    t('properties', 'Properties', '风扇物理设置', '选择类型、流量模型及入口条件。', { children: [
      t('fan-type', 'Fan type', '安装类型', '进风和排风用于域边界，内部风扇用于推动域内气流。', { children: [
        t('intake', 'Intake', '进风扇', '从外部向域内送风。', { check: '安装面法向与箭头指向都要检查。', children: [
          t('normal', 'Normal', '法向进风', '使送风方向垂直于风扇所在平面。', { check: '实际送风有显著偏角时，应核对能否使用法向近似。' }),
          t('specified', 'Given / Specified', '指定送风方向', '用 X、Y、Z 向量确定方向，其长度不决定流量。', { use: '案例沿 +X，使用 (1, 0, 0)。', check: '检查分量所属坐标系与正负号。' }),
        ] }),
        t('exhaust', 'Exhaust', '排风扇', '按扇面法向把空气排出域外。', { check: '给补风留出路径，并核对进出质量流量。' }),
        t('internal', 'Internal', '内部风扇', '推动域内两侧的空气流动，使用 Positive 或 Negative 设定朝向。', { check: '若计算域是密闭的，内部风扇可以形成循环，域外净进气仍为零。' }),
      ] }),
      t('fan-flow', 'Fan flow', '风扇流量模型', '实测工作流量已知时可用 Fixed。需要预测风扇装进机箱后能送多少风时，用风扇曲线让压升与机箱流阻共同决定流量。', { visual: 'fan-curve', children: [
        t('fixed', 'Fixed', '给定流量', '已知工作流量时可直接施加。系统阻力变化时，设置值本身不会自动调整。', { source: 'ice_ug_sec_mdlfan_fixed_flow', visual: 'cabinet', children: [
          t('mass-flow', 'Mass flow', '质量流量', '单位时间通过扇面的空气质量。', { use: '机箱案例填写 0.001 kg/s。', check: '铭牌若给 CFM，先确认是体积流量。两者换算依赖空气密度。', editor: numberEditor('kg/s', { min: 0, example: '0.001' }) }),
          t('volume-flow', 'Volume flow', '体积流量', '单位时间通过扇面的空气体积。', { check: '核对资料对应的空气状态，特别是高海拔或温差较大的工况。', editor: numberEditor('m³/s', { min: 0 }) }),
        ] }),
        t('linear', 'Linear', '线性风扇曲线', '用零流量静压和零静压流量构造直线近似。', { source: 'ice_ug_sec_mdlfan_fancurve', check: '关键工作点离两端很远或曲线有明显拐点时，优先核对完整曲线。', children: [
          t('head', 'Head', '零流量静压升', '曲线在零流量处的静压升。', { check: '确认是静压且压力单位正确。', editor: numberEditor('Pa', { min: 0 }) }),
          t('flow-rate', 'Flow rate', '零静压流量', '曲线在静压升为零时的流量。', { check: '这个值通常不等于装进机箱后的实际流量。', editor: numberEditor('m³/s', { min: 0 }) }),
        ] }),
        t('non-linear', 'Non-linear', '非线性风扇曲线', '用多组数据点描述静压升随体积流量的变化。', { check: '使用与实际转速和空气条件匹配的厂家或试验数据。', children: [
          t('curve', 'Edit → Curve specification', '曲线数据编辑', '每行输入相互对应的体积流量与风扇静压升。', { source: 'ice_ug_sec_mdlfan_spec_curve', check: '核对列顺序与量纲，确认工作点在已知曲线覆盖范围内。', editor: { kind: 'curve', columns: ['体积流量 (m³/s)', '静压升 (Pa)'], minimumRows: 2, xMin: 0 } }),
          t('graph', 'Fan curve', '图形曲线窗口', '可用图形方式建立和检查曲线点。', { source: 'ice_ug_sec_fan_curve_window', check: '复查端点和拐点，避免图形读数误差改变工作点。' }),
          t('load-save', 'Load / Save', '导入或保存曲线', '读写独立曲线文件，便于在不同对象或工况中复用。', { check: '复用时保留曲线来历、转速和原始单位。' }),
        ] }),
      ] }),
      t('intake-settings', 'Intake settings', '进风温度与压力', '给定进风空气的总温及域外上游表压。', { check: '表压以参考压力为基准。入口与环境温度不同时，应显式记录取值。', children: [
        t('temperature', 'Total temperature', '入口总温', '确定进风携带的热状态。使用 Ambient 时跟随项目环境温度。', { editor: numberEditor('°C', { min: -273.15 }) }),
        t('pressure', 'Gauge pressure', '上游表压', '用于描述风扇外侧入口环境的压力。', { check: '常压环境的零表压可以对应约一个大气压的绝对压力。', editor: numberEditor('Pa') }),
      ] }),
      t('species', 'Species → Edit', '组分浓度', '启用组分输运后，可为相关边界指定组分浓度。', { source: 'ice_ug_sec_species_user_inputs', check: '核对质量分数基准及总和。' }),
    ] }),
    t('swirl', 'Swirl', '旋流', '通过旋流强度或名义转速描述轴向流之外的旋转运动。', { source: 'ice_ug_sec_fan_swirl', check: '没有可信数据时，先把旋流假设记录清楚，再做敏感性比较。', children: [
      t('magnitude', 'Magnitude', '旋流强度', '由给定强度描述切向运动。', { source: 'ice_ug_sec_mdlfan_swirlmag', check: '正负号应与旋向约定一致。' }),
      t('rpm', 'RPM', '名义转速', '记录标准风扇曲线对应的转速，并可用于旋流设置。', { source: 'ice_ug_sec_mdlfan_rpm', editor: numberEditor('rpm') }),
    ] }),
    t('options', 'Options', '失效、护网与变工况', '为常规风扇边界补充阻力、发热与运行变化。', { children: [
      t('failed', 'Failed', '停转风扇', '失效风扇可按阻力对象处理，气流仍可能穿过。', { children: [
        t('free-area', 'Free Area ratio', '通流面积比', '以可通流区域占总截面的比例定义阻力模型输入。', { editor: numberEditor('比例', { min: 0, max: 1 }), check: '面积比 0.6 表示 60%。仍需核对实机字段采用比例还是百分比。' }),
        t('loss-curve', 'Pressure Loss Curve', '停转压损曲线', '用停转时的速度与压降数据描述穿流阻力。', { check: '使用停转特性。运行时的增压曲线表达不同的物理量。' }),
      ] }),
      t('guard', 'Guard', '风扇护网', '三维风扇可在壳体另一端加入护网的阻力。', { check: '若几何中已建护网并给了阻力，检查是否重复。' }),
      t('hub-power', 'Hub power', '轮毂发热', '三维风扇的轮毂可接收电机传入的热功率。', { check: '核对填入的是传给轮毂的热量，避免把整机电功率重复计热。', editor: numberEditor('W', { min: 0 }) }),
      t('operating-rpm', 'Operating RPM', '运行转速', '与名义转速配合，根据实际转速调整风扇曲线。', { check: '使用厂家标称数据对应的名义转速。名义值为零时不会按该方式缩放。', editor: numberEditor('rpm', { min: 0 }) }),
      t('transient', 'Transient strength → Edit', '瞬态风扇强度', '在受支持的瞬态工况下，随时间改变风扇总压强度。', { check: '核对时间单位和启停时刻。CAD 形状风扇的该选项受限。' }),
    ] }),
    t('info', 'Info', '风扇资料', '记录厂家和型号，以便核对所使用的曲线、转速和外形尺寸。'),
  ],
})

const pcb = t('pcb', 'Printed circuit boards', '印制电路板', '可以从简化板组逐步增加走线、过孔、ECAD 层和功耗映射。', {
  source: 'ice_ug_sec_mdlpcb_addpcb', menu: 'Model → Create object → PCB', step: 'thermal', visual: 'pcb', children: [
    t('geometry', 'Geometry', '板面与 ECAD', '设置平面、轮廓和位置，再决定是否载入走线文件。', { children: [
      t('location', 'Plane / Location', '板平面与坐标', '平面决定板的法向，也决定板组堆叠方向。', { use: '案例第一块板位于 X–Y 平面，Z = 0.125 m。', check: '对照板的正反面和局部坐标。' }),
      t('ecad', 'Import ECAD file', '导入走线与过孔', '从受支持的 ODB++、EDB、ANF、BOOL 或 IPC2581 文件读入 ECAD 数据。', { check: '导入后用尺寸、层数及器件位置和源设计比对。格式与功能也可能受许可限制。', children: [
        t('trace-layers', 'Trace layers and vias', '层与过孔信息', '查看已导入的层厚和过孔。部分格式导入后可调整有关尺寸。', { source: 'ice_ug_sec_import_trace_icepak', check: '同时核对层顺序、单位、板厚与铜覆盖。' }),
        t('clear-ecad', 'Clear ECAD', '解除 ECAD 关联', '从当前 PCB 移除关联的导入数据。', { check: '切回简化板后重新确认材料、功率和导热路径。' }),
      ] }),
    ] }),
    t('properties', 'Properties', '板类型、数量与热设置', '板类型决定可用的层设置和发热描述。', { children: [
      t('type', 'Pcb type', '选择板类型', '板内导热、板层细节及发热边界由选用的建模方式决定。', { children: [
        t('compact', 'Compact', '等效板', '把多层板算作一块等效材料。铜层有助于热量沿板面铺开，穿过板厚则要经过不同层，两条方向的等效导热率可不同。', { check: '检查面内和板厚方向是否随板的安装方向正确设置。', children: [
          t('vias', 'Configure Vias', '等效过孔', '按过孔区域设置密度、孔径、镀层与填充材料。', { check: '区分孔数和单位面积孔数，复查镀层厚度与孔径单位。', children: [
            t('density', 'Number of vias/unit Area', '过孔面密度', '描述单位面积上的孔数。', { editor: numberEditor('1/m²', { min: 0 }) }),
            t('diameter', 'Via Diameter', '孔径', '用于描述单个过孔的尺寸。', { editor: numberEditor('mm', { min: 0 }) }),
            t('plating', 'Thickness of Electroplating', '孔壁镀层厚度', '金属镀层提供沿板厚方向的导热路径。', { editor: numberEditor('mm', { min: 0 }) }),
            t('materials', 'Plate material / Fill material', '镀层与填充材料', '分别描述孔壁和孔芯的导热材料。', { check: '空孔与导热填充孔的热路径差异可能很大。' }),
          ] }),
        ] }),
        t('detailed', 'Detailed', '详细板', '将走线层作为薄导热层表示，以区分各层设计。', { children: [
          t('thickness', 'Conserve effective thickness', '保持有效厚度', '把走线层占据的厚度计入基材有效厚度处理。', { check: '核对输入数据是总板厚还是纯基材厚度，避免重复计入金属层。' }),
          t('power-side', 'Upper/Lower / Total', '双面功率或总功率', '详细板可分别定义两侧功率，也可给整板总功率。', { check: '确认板法向和器件实际装配面，再核对整板能量输入。' }),
        ] }),
        t('hollow', 'Hollow', '空心板', '用板面的物理及热特征表示板，不解析板内实体温度。', { children: [
          t('side', 'Low / High side → Edit parameters', '两侧表面设置', '可分别输入表面材料、器件高度和该侧热条件。', { children: [
            t('power', 'Power', '指定该侧总功率', '输入该侧发热总量。', { editor: numberEditor('W') }),
            t('flux', 'Heat flux', '指定该侧热流密度', '输入每单位面积的发热量。', { editor: numberEditor('W/m²') }),
            t('component', 'Per component', '按器件计热', '按单个器件功率和器件总数或面密度设置。', { check: '总数和面密度使用不同量纲。复核该侧合计功率。' }),
          ] }),
        ] }),
        t('ecad', 'ECAD', 'ECAD 板', '导入 ECAD 后按数据确定各层的空间热属性。', { check: '复核导入坐标和板层映射，并核对发热是否与层号和器件坐标对齐。' }),
      ] }),
      t('rack', 'Rack specification', '板组排布', '数量确定重复板数，间距沿板法向确定各板位置。', { visual: 'cabinet', children: [
        t('count', 'Number in rack', '板数', '重复生成相同板。', { use: '案例用四块板。', check: '单板默认只需一块，增加板数后需重新核对总功耗。', editor: numberEditor('块', { min: 1, integer: true, example: '4' }) }),
        t('spacing', 'Rack spacing', '板间距', '正值沿板法向坐标的正向排布，负值沿反向。', { check: '多板时应有非零间距，并确认最外侧板仍在机箱内。', editor: numberEditor('m', { example: '0.0125' }) }),
      ] }),
      t('board', 'Board specification', '基材与功率', '设置基材厚度、材料及每块板的功率。', { children: [
        t('substrate', 'Substrate Thickness / Material', '基材厚度与材料', '基材与铜层共同影响平面内扩散和厚度方向热阻。', { check: '避免直接用纯铜热导率代表整块多层板。', editor: numberEditor('mm', { min: 0 }) }),
        t('power', 'Total power', '每块板总功率', '同一个功率设置作用于板组的每一块 PCB。', { use: '官方案例单板 1 W，四块板的输入功率合计 4 W。', check: '如果功耗按实体器件或 SIwave 功耗图输入，核对是否又在板级重复加热。', editor: numberEditor('W', { example: '1' }) }),
        t('powermap', 'SIwave spatial profiles → Edit', 'SIwave 功耗映射', '选择逐层功耗文件并核对功率分布。', { check: '比较导入功率和源文件合计值，检查层号、方向和偏移。' }),
      ] }),
      t('trace', 'Trace layer type', '走线层类型', 'Simple 汇总表层与内层，Detailed 可逐层定义。', { children: [
        t('simple', 'Simple', '简化铜层', '设置高侧、低侧和内部层的厚度、铜覆盖率及内层数量。', { use: '案例的三类走线层厚度均为 0.035 mm。', editor: numberEditor('mm', { min: 0, example: '0.035' }) }),
        t('detailed', 'Detailed → Add layer', '逐层定义', '为各层分别设置厚度、覆盖率和材料。', { check: '铜覆盖率是该层面积占比，复核 0–100% 的输入格式及总层厚。' }),
      ] }),
      t('radiation', 'Radiation → Edit', '板面的辐射参数', 'High side 与 Low side 可以分别定义。', { source: 'ice_ug_sec_rad_usr_inp_obj', check: '发射率应对应实际表面处理，还需检查全局辐射模型。', children: [
        t('low', 'Low side', '低坐标侧', '按板面法向识别低坐标方向的表面。', { check: '板转向后重新核对低侧对应的实体面。' }),
        t('high', 'High side', '高坐标侧', '按板面法向识别高坐标方向的表面。', { check: '双面涂层、遮挡或相邻温度不同，应按工况分别设置。' }),
      ] }),
    ] }),
  ],
})

const grille = t('grille', 'Grille', '格栅与阻力', '把通风网、穿孔板等结构的压降等效到一个面。', {
  source: 'ice_ug_mdlvent_addgril', menu: 'Model → Create object → Grille', step: 'airflow', visual: 'cabinet', children: [
    t('geometry', 'Geometry', '格栅形状与位置', '用平面、边界坐标和形状定义格栅的投影面积。', { use: '案例将矩形格栅布置在 X = 0.20 m。', check: '外部进排气格栅应贴合机箱相应边界。' }),
    t('properties', 'Properties', '压降与流动方向', '根据样本或试验数据选择压损表达方式。', { children: [
      t('flow-direction', 'Flow direction', '进排风方向', '该设置描述穿过格栅的流动方向。', { use: '机箱案例选 Normal out，作为法向出口。', check: '检查格栅法向和结果中的流量符号。' }),
      t('pressure-loss', 'Pressure loss specification', '压损描述方法', '可输入阻力系数或基于速度的压降曲线。', { children: [
        t('coefficient', 'Loss coefficient', '阻力系数', '在 Approach、Device 和 Automatic 中选择数据适用的定义。', { check: '部署在域边界的格栅应使用二次损失项。Classic 手册说明外边界上的线性项会被忽略。', children: [
          t('automatic', 'Automatic', '由通流面积比估计', '选择阻力结构类型，再提供开孔面积比。', { check: '只在结构与对应经验模型匹配时使用，优先对照厂家压损。', children: [
            t('resistance-type', 'Resistance type', '穿孔板或网栅类型', '可对照薄穿孔板、圆丝网及双层圆柱栅等类型。', { check: '按真实几何选择，不要仅因开孔率相同而互换。' }),
            t('free-area', 'Free area ratio', '通流面积占比', '总面积中可供穿流的部分比例。', { editor: numberEditor('比例', { min: 0, max: 1 }) }),
          ] }),
          t('approach', 'Approach', '以迎面速度为基准', '系数基于穿过整个投影面积的参考速度。', { use: '机箱案例选 Approach。', check: '资料如果按开孔内速度给系数，需要先核对基准。' }),
          t('device', 'Device', '以通孔速度为基准', '系数按实际通流速度定义，并需要对应的通流面积数据。', { check: '用试验的系数定义和开孔率核对输入。' }),
        ] }),
        t('curve', 'Loss curve → Edit', '压降曲线', '以速度–压降数据点描述阻力。', { check: '至少提供三对点，检查数据覆盖预期速度，并确认是压降而非风扇压升。', editor: { kind: 'curve', columns: ['速度 (m/s)', '压降 (Pa)'], minimumRows: 3, xMin: 0, yMin: 0 } }),
      ] }),
    ] }),
  ],
})

const block = t('block', 'Blocks', '体块与封装等效', '体块可以代表参与导热的固体、排除内部的空心体、独立流体区或热阻网络。', {
  source: 'ice_ug_sec_mdlblk_addblk', menu: 'Model → Create object → Block', step: 'geometry', children: [
    t('geometry', 'Geometry', '形状、位置和尺寸', '根据几何形状定义体块边界。', { check: '用剖面检查接触、重叠及意外小缝。' }),
    t('properties', 'Properties', '体块类型和热定义', '类型决定是否解析块内温度或流动。', { children: [
      t('type', 'Block type', '块体类型', '先确定内部是否参与计算，再定义材料或表面。', { source: 'ice_ug_sec_mdlblk_blktype', children: [
        t('solid', 'Solid', '实心导热体', '块内参与网格和导热求解，并可设置材料和发热。', { check: '检查热导率、接触条件及体热源覆盖体积。' }),
        t('hollow', 'Hollow', '空心占位块', '块内区域被排除，只处理表面条件。', { use: '机箱案例用它形成 U 形空气域，表面取绝热。', check: '若目标是研究实体内部温度，就需要能表示内部热路径的模型。' }),
        t('fluid', 'Fluid', '局部流体区', '可单独定义内部流体属性。', { check: '如果在某侧指定单独表面条件，可能引入零厚度壁面。复查连续流道。' }),
        t('network', 'Network', '封装热阻网络块', '用结点与热阻表达结到壳体、结到板的热路径。', { source: 'ice_ug_sec_block_inputs_network', check: '结点、连接面和额定热阻的数据必须对应同一封装模型。' }),
      ] }),
      t('thermal', 'Thermal specification', '块体发热与热条件', '按块类型选择可用的热条件。', { source: 'ice_ug_sec_block_thermal_spec', check: '区分总功率 W、面热流密度 W/m² 和体热源 W/m³，确认同一热源只施加一次。' }),
      t('surface', 'Surface specification', '各侧表面条件', '可为相应的表面指定材料、粗糙度或辐射设置。', { source: 'ice_ug_sec_mdlblk_blkspec', check: '结合面名和坐标高低核实设置落在哪一侧。' }),
    ] }),
  ],
})

export const objectTopics = [
  cabinet, block, pcb, fan, grille,
  t('opening', 'Openings', '开口', '开放开口描述外界交换，回流开口提供成对的送回风。', { source: 'ice_ug_sec_mdlopen_addopening', children: [
    t('geometry', 'Geometry → Type', '开口类型', '选 Free 或 Recirc，再指定对应轮廓和位置。', { children: [
      t('free', 'Free', '自由开口', '允许与外界交换。', { source: 'ice_ug_sec_openings_adding_free', check: '复核压力参考、温度及可能的回流。' }),
      t('recirc', 'Recirc', '回流开口', '分别配置供风与抽取部分。', { source: 'ice_ug_sec_mdlopen_io_recirc_open', check: '把供风和抽风的位置、方向及热状态成对检查。' }),
    ] }),
    t('properties', 'Properties', '开口边界参数', '开口类型决定可填写的压力、流量、方向和热条件。', { check: '防止同时指定相互冲突的流量与压力约束。', children: [
      t('free', 'Free inputs', '自由开口参数', '描述开口与域外相连的位置、流动和温度条件。', { source: 'ice_ug_sec_openings_adding_free', children: [
        t('velocity-pressure', 'Velocity/pressure', '速度或压力条件', '可按已知的静压或速度分量对照适用的设定。', { check: '指定速度时检查分量方向，给静压时核对压力基准和可能的局部逆流。' }),
        t('mass-flow', 'Mass flow', '质量流量边界', '已知质量流量时按进流或出流设置。', { check: '复核 In flow 或 Out flow 以及所有进出口总体守恒。', editor: numberEditor('kg/s', { min: 0 }) }),
        t('thermal', 'Temperature / External radiation temp', '外界热状态', '外界流体温度与辐射温度分别表达流入流体和辐射环境。', { check: '若采用环境值，回查 Defaults 中当前值。' }),
        t('turbulence', 'Turbulence → Edit', '边界湍流参数', '按照启用的湍流模型填写受支持的湍流输入。', { check: '区分强度与长度尺度组合和湍动能、耗散组合。估计值应记录依据。' }),
        t('reverse', 'No reverse flow', '禁止逆流', '按该开口设置控制不希望出现的反向流。', { check: '如果设备可能发生真实回流，应检查限制对结果的影响。' }),
      ] }),
      t('recirc', 'Recirc inputs', '回流开口参数', '成对设置 Supply 和 Extract，并描述送回风之间的热变化。', { source: 'ice_ug_sec_mdlopen_io_recirc_open', children: [
        t('balance', 'Supply / Extract', '供风和抽取', '两部分分别对应几何、位置和流向。', { check: '确保供风朝域内且抽风位于预期的回流位置。' }),
        t('thermal', 'Temperature change / Heat input/extract / Conductance', '回流热处理', '按已知温差、热量或传热能力设置送回风关系。', { check: '温差与绝对温度单位不同，吸热与放热方向需结合结果复查。' }),
        t('flow', 'Mass flow / Mass flux / Volumetric flow', '流量定义', '从总质量流量、单位面积质量流量或体积流量选择数据对应的量。', { check: '确认参考面积和空气密度，不能把不同量纲的数值直接互填。' }),
      ] }),
    ] }),
  ] }),
  t('source', 'Sources', '热源', '给模型加入器件的发热。先确定热量从哪个面或体积进入，再决定用总功率还是真实的分布。', { source: 'ice_ug_sec_mdlsourc_addsourc', visual: 'heat-path', children: [
    t('geometry', 'Geometry', '面源与体源的位置', '先按作用范围选二维面源或三维体源，再填入轮廓和位置。', { check: '检查发热区域是否和实际器件对齐。用面源等效时，核对热量注入哪一侧。' }),
    t('properties', 'Properties', '热源属性', '选择热功率描述，并配置当前热源支持的瞬态、辐射等条件。', { children: [
      t('thermal', 'Thermal specification', '热源输入方式', '先区分面源与体源，再选择输入量。', { source: 'ice_ug_sec_inputs_source', children: [
        t('power', 'Total power', '总功率', '在整个选定面或体积内分配指定瓦数。填 8 W 就表示这一个热源合计发热 8 W。', { editor: numberEditor('W') }),
        t('flux', 'Surface/volume flux', '面或体热源密度', '二维源按单位面积给热流，量纲是 W/m²。三维源按单位体积给发热，量纲是 W/m³。', { check: '用实际面积或体积反算总功率，尤其注意模型长度单位。' }),
        t('temperature-dependent', 'Temperature dependent → Edit', '温度相关功率', '可定义线性或分段线性关系。', { check: '核对温度适用区间和范围外的取值，避免超出器件表征范围。' }),
        t('joule', 'Joule heating → Edit', '焦耳热', '根据电流、电阻率、传导路径和温度参数定义发热。', { check: '长度方向应与实际载流路径一致。' }),
      ] }),
      t('transient', 'Transient → Edit', '功率随时间变化', '按项目启用的瞬态模式为热源定义时间变化。', { source: 'ice_ug_sec_transient_user_inputs', check: '核对启动与关闭时刻、每段功率及总持续时间。' }),
      t('radiation', 'Radiation → Edit', '热源面辐射', '按支持的热源面设置参与辐射的有关属性。', { source: 'ice_ug_sec_rad_usr_inp_obj', check: '同步核对全局辐射模型和外界辐射温度。' }),
    ] }),
  ] }),
  t('wall', 'Walls', '壁面', '壁面可约束流速并给出热边界。', { source: 'ice_ug_sec_mdlwall_addwall', children: [
    t('geometry', 'Geometry', '壁面位置与厚度', '确定受约束的面及适用的厚度描述。', { source: 'ice_ug_sec_wall_geom', check: '检查壁面遮挡是否会意外闭合原本的流道。' }),
    t('properties', 'Properties', '壁面流动与热边界', '设置壁面运动和换热条件。实际可用字段会随壁面类型变化。', { children: [
      t('symmetry', 'Symmetry', '对称边界', '用于物理及几何条件对称的切面。', { source: 'ice_ug_sec_mdlwall_symmwall', check: '进排风或发热不对称时，不能仅按外形对称就缩减模型。' }),
      t('stationary-moving', 'Stationary or Moving Wall', '静止壁面与移动壁面', '根据物理边界定义壁面速度及相关设置。', { source: 'ice_ug_sec_wall_adding_stat_move', check: '区分移动壁面与整体运动的固体区域，核对速度方向和参考系。' }),
      t('thermal', 'Thermal Boundary Conditions', '定温、定热通量和外部换热', '可给温度、指定热流，或描述壁面与外界的对流和辐射。', { source: 'ice_ug_sec_mdlwall_bc', children: [
        t('flux', 'Specified Heat Flux', '指定热流密度', '给定单位面积的热量输入或输出。', { source: 'ice_ug_sec_mdlwall_heat_flux', check: '根据设置的符号约定回查热量进出方向。', editor: numberEditor('W/m²') }),
        t('temperature', 'Specified Temperature', '固定壁温', '把壁面温度作为已知条件输入。', { source: 'ice_ug_sec_mdlwall_temp', check: '实测温度要对应同一个位置。如果壁温是要预测的结果，就不能同时把它当已知边界。', editor: numberEditor('°C', { min: -273.15 }) }),
        t('external', 'External Thermal Conditions', '外部对流与辐射', '用外界温度及换热参数描述边界对外热交换。', { source: 'ice_ug_sec_mdlwall_tc', check: '外部换热系数需有工况依据，并核对温度参考值。' }),
      ] }),
    ] }),
  ] }),
  t('plate', 'Plates', '薄板', '可用面对象表达薄层导热及两侧属性。', { source: 'ice_ug_sec_add_plat_mdl', check: '区分薄板实际厚度、被赋予的等效热阻以及相邻面的接触。', children: planarTabs.plate }),
  t('enclosure', 'Enclosures', '围壳', '用围壳描述由薄壁构成的空间边界。', { source: 'ice_ug_sec_mdlencl_addencl', check: '检查内部空间是否封闭、通风口是否真实连通。', children: planarTabs.enclosure }),
  t('periodic', 'Periodic boundaries', '周期边界', '用成对边界连接重复单元。', { source: 'ice_ug_sec_mdlperiod_add_pb', check: '两侧的几何、对齐方式和实际工况应支持周期假设。', children: planarTabs.periodic }),
  t('heat-sink', 'Heat sinks', '散热器', '可使用简化散热器或显式描述翅片几何。', { source: 'ice_ug_sec_mdlhsink_add_hsink', menu: 'Model → Create object → Heat sink', children: [
    t('geometry', 'Geometry', '散热器基面与高度', '确定基面、形状范围和高度。', { children: [
      t('plane', 'Base dimensions / Plane', '底面平面及范围', '选择基座所在坐标平面，然后指定起止坐标或起点和长度。', { check: '放置后检查是否贴合器件或导热界面。' }),
      t('height', 'Base height / Overall height', '基座与总高', '总高包含基座和翅片。', { check: '核对规格书提供的是翅高还是包含基座的总高。' }),
    ] }),
    t('properties', 'Properties', '模型类型与翅片方向', '按目标选择是否解析翅片细节，并核对底面内方向。', { children: [
      t('type', 'Type', '建模精细程度', 'Simple 用等效模型，Detailed 显式表示散热结构。', { children: [
        t('simplified', 'Simple', '简化散热器', '用等效模型描述散热能力和阻力。', { source: 'ice_ug_sec_mdlhsink_uinput', check: '确认关联或测得特性适用于翅片形状和流量范围。' }),
        t('detailed', 'Detailed', '详细散热器', '对基座和翅片进行几何描述。', { source: 'ice_ug_sec_inp_det_hsink', check: '检查翅片间网格、气流旁通和散热器底面的接触热阻。' }),
      ] }),
      t('direction', 'Flow direction', '平行基面的流动方向', '底面所在平面限制可选的两条坐标方向。', { check: '应根据翅片布置和实际主通道选择。' }),
    ] }),
    t('thermal', 'Flow/thermal', '流动与换热属性', '按工况设置辐射及相关属性。', { children: [
      t('radiation', 'Radiation → Edit', '辐射参数', '打开散热器的辐射参数设置。', { source: 'ice_ug_sec_rad_usr_inp_obj', check: '按表面处理确定发射率，并检查全局辐射模型。' }),
    ] }),
  ] }),
  t('resistance', 'Resistances', '三维阻力区域', '对难以逐个建孔的器件用等效体阻力表达。', { source: 'ice_ug_sec_mdlresis_add_resist', check: '分别校核主通流方向和横向阻力。压力损失和流量范围应与实测对应。', children: [
    t('geometry', 'Geometry', '阻力区域的形状与厚度', '用支持的体积几何限定阻力作用范围。', { check: '确认区域与实际填料或过滤组件范围一致。' }),
    t('properties', 'Properties', '三轴阻力设置', '按实际方向定义损失系数、幂律或压降曲线。', { children: [
      t('coefficient', 'Loss coefficient / Power law', '系数法或幂律法', '依据可用标定数据描述速度与压降的关系。', { check: '注意通孔速度、迎面速度与实际阻力厚度的定义。' }),
      t('curve', 'Loss curve → Edit', '各轴的阻力曲线', '用 X、Y、Z 三个方向的数据描述不同的通流阻力。', { check: '只有主方向的压降资料时，横向行为仍需要核对。' }),
    ] }),
  ] }),
  t('heat-exchanger', 'Heat exchangers', '换热器', '以压损和热交换关系描述换热器对气流的作用。', { source: 'ice_ug_sec_heatex_add_heatex', check: '分别核对压损、热量和参考流向，检查能量收支。', children: [
    t('geometry', 'Geometry', '换热器面的位置', '在空气通路上布置等效换热面。', { check: '确认气流经过换热区域，避免由模型意外形成旁通。' }),
    t('properties', 'Properties', '压力损失和换热输入', '压损是气流受到的阻力，换热输入表示气流获得或失去的热量。两者要分别准备数据。', { children: [
      t('loss', 'Loss coefficient', '给定压降特性', '支持常量或适用的多项式表达。', { check: '复查速度对应的系数和曲线适用范围。' }),
      t('thermal', 'Heat transfer', '热侧边界输入', '根据已知数据选择热流或换热系数与环境温度。', { check: '区分热流密度、换热系数及温差，热量方向通过报告复核。' }),
    ] }),
  ] }),
  t('blower', 'Blowers', '离心鼓风机', '用鼓风机对象描述叶轮或离心送风装置的流动作用。', { source: 'ice_ug_sec_mdlblow_add_blow', children: [
    t('info', 'Info', '厂家与型号', '记录与尺寸和曲线匹配的型号。'),
    t('geometry', 'Geometry', '入口、出口和壳体', '按单入口或双入口、对应壳体形式布置进出口。', { check: '核对轴向入口、实际出口方向和旋转方向。' }),
    t('properties', 'Properties', '曲线、出风角与发热', '设置鼓风机性能曲线及当前类型支持的出风角、转速和功率。', { check: '用厂家在对应转速和空气状态下测得的曲线，避免混用风扇总压和静压。', visual: 'fan-curve' }),
  ] }),
  t('network', 'Networks', '热网络', '通过节点和热阻连接功率及边界，适合封装和部件的等效模型。', { source: 'ice_ug_sec_network_editor_panel', visual: 'heat-path', children: [
    t('geometry', 'Geometry', '网络连接面的几何', '规定 Face 0、Face 1 对应的形状和空间位置。', { source: 'ice_ug_sec_network_procedure', check: '在模型中核对网络连接到哪一个实体面。' }),
    t('properties', 'Properties', '面属性和网络设置', '对照类型选择对应的表面材料和网络物理条件。', { source: 'ice_ug_sec_network_procedure', check: '避免把不同形态的物理面映射到同一个网络节点。' }),
    t('nodes', 'Nodes and Faces', '结点与外部面', '将内部热节点与求解域中可交换热量的面关联。', { source: 'ch10s06s02', check: '核对结点所代表的实体位置，避免将壳体面和板面接反。' }),
    t('links', 'Links', '热网络连边', '用连边指定节点之间的传热关系。', { source: 'ch10s06s03', check: '关注热阻的 K/W 单位、方向性和数据来源。' }),
  ] }),
  t('package', 'Packages', '电子封装', '可用详细结构、紧凑导热或热网络表达芯片封装。', { source: 'ice_ug_sec_mdlpkg_add_pkg', visual: 'heat-path', check: '根据所需的结温、壳温或板温选择模型，并核对供货方的热表征条件。', children: [
    ...packageTabs,
    t('bga', 'BGA Packages', '球栅阵列封装', '设置封装、芯片和焊球布置等表征数据。', { source: 'ice_ug_sec_bga_inputs', check: '核对厚度、焊球阵列和 PCB 连接路径。' }),
    t('lead-frame', 'Lead-Frame Packages', '引线框架封装', '通过封装、芯片与引线框架描述主要导热途径。', { source: 'ice_ug_sec_lframe_inputs', check: '确认引脚和散热焊盘在实际结构中的热连接。' }),
    t('die', 'Stacked Die Packages', '叠层芯片封装', '对照多个芯片及隔层的材料、厚度和功率。', { source: 'ice_ug_sec_package_stacked_die', check: '复查每颗芯片的识别、功耗和温度输出。' }),
    t('pop', 'Package on Package', '封装叠装', '按上下叠装层保存各自的热模型与连接。', { source: 'ice_ug_sec_package_on_package', check: '核对上下层气流暴露与互相传热路径。' }),
    t('delphi', 'Delphi Package Characterization', 'Delphi 热网络表征', '用若干热边界工况标定紧凑网络，再在其他工况下检查。', { source: 'ice_ug_sec_delphi_pkg', check: '核对标定与验证边界、输入功率以及节点温度统计。' }),
  ] }),
]
