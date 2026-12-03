import type { IcepakTopic } from '../../models/icepakReference'
import { meshControl, problemSetup, solveMenu } from './analysis'
import { objectTopics } from './objects'
import { assemblyPanel, preferencesPanel } from './panels'
import { numberEditor, topic as t } from './terms'

function commands(rows: [id: string, term: string, title: string, meaning: string, check?: string][]) {
  return rows.map(([id, term, title, meaning, check]) => t(id, term, title, meaning, { check }))
}

const file = t('file', 'File', '项目文件', '建立、打开、备份、交换与归档项目。', { children: [
  t('new', 'New project', '新建项目', '在指定位置建立项目。', { step: 'project', source: 'ice_ug_sec_start_create_proj', check: '独立版从 Welcome 或 File 新建。Workbench 内嵌模式的文件入口有所不同。' }),
  ...commands([
    ['open', 'Open project', '打开现有项目', '选择项目目录和版本。', '打开后核对版本、材料、对象状态和解的标识。'],
    ['merge', 'Merge project', '合并项目', '把另一个项目的内容合入当前模型。', '检查对象命名、位置、材料及参数有无冲突。'],
    ['reload', 'Reload main version', '重读主版本', '从项目内重新打开原始主版本。', '先确认是否有未保存的当前版本修改。'],
    ['save', 'Save project', '保存项目', '保存模型和已应用的项目设置。', '要恢复某次迭代，还应核实对应网格和重启数据。'],
    ['save-as', 'Save project as', '另存项目', '为当前模型创建以新名称识别的项目。', '核对新旧路径和结果的继承范围。'],
  ]),
  t('import', 'Import', '导入几何与工程数据', '先确认数据来源和格式，再核对坐标、单位与组件映射。', { source: 'ice_ug_chp_import_files', children: [
    t('idf', 'IDF', '电路板机械交换', '通常用于板轮廓、器件外形和定位。', { source: 'ice_ug_sec_import_ecad', check: '核对板原点、单位、顶底侧与器件高度。' }),
    t('idx', 'IDX', 'ECAD/MCAD 交换', '按交换数据更新机械布局及对象。', { source: 'ice_ug_sec_import_idx', check: '复查对象添加、移动或删除对流道和热接触的影响。' }),
    t('ecxml', 'Electronics Cooling XML', '电子散热交换模板', '将支持的电子散热定义转换为项目对象。', { source: 'ice_ug_sec_import_ecxml_icepak', check: '导入后查看对象和材料是否与源数据一致。' }),
    t('jedec', 'JEDEC PTD / JEP30', '封装描述数据', '从受支持的 JEDEC 文件读取封装与器件信息。', { source: 'ice_ug_sec_import_jedec_jep_icepak', check: '确认数据模型是否适合所需的结温和热路径。' }),
    t('other', 'Spreadsheet / Powermap', '表格与功耗图', '把器件、网络或空间功率数据映射到模型。', { source: 'ice_ug_sec_import_others', check: '核对列定义、原点、峰值位置和总功率。' }),
  ] }),
  t('export', 'Export', '导出数据', '按下游软件选择所需文件和数据范围。', { source: 'ice_ug_sec_import_export', children: commands([
    ['aedt', 'Ansys Electronics Desktop Script', '导出 AEDT 脚本', '用于把受支持的 Classic 设置迁往 AEDT。', '转换后复查对象、单位、物理设置及未映射项。'],
    ['csv', 'CSV/Excel', '导出表格', '把受支持的项目数据写为可检查表格。', '写明单位，核对行和对象一一对应。'],
    ['cfd-post', 'CFD Post/Mechanical data', '导出场数据', '为后处理或下游力热分析保留所需场。', '加载后核查场、区域和单位，尤其是时间步和网格是否对应。'],
  ]) }),
  ...commands([
    ['em-mapping', 'EM Mapping', '电磁功耗映射', '把电磁损耗关联到热模型区域。', '核对源损耗、映射功耗和空间位置。'],
    ['unpack', 'Unpack project', '解包项目', '从归档中恢复项目文件。', '在独立位置验证归档能解包及打开。'],
    ['pack', 'Pack project', '打包项目', '将所选项目内容归入 .tzr 压缩档。', '交付前核对所需结果和外部依赖是否被包含。'],
    ['cleanup', 'Cleanup', '整理项目数据', '按类型移除或压缩网格、结果及临时数据。', '先确认尚需的原始文件、重启能力和证据已保留。'],
    ['print', 'Print screen', '打印当前图形视图', '按当前可见对象和视角生成打印内容。', '截面方向、单位和色标应清晰可见。'],
    ['image', 'Create image file', '保存图像', '从当前图形视图保存图像文件。', '核对图例、变量及显示范围，尤其是不同工况间的对照。'],
    ['shell', 'Shell window', '系统命令窗口', '供实机操作的人打开系统命令窗口。'],
    ['quit', 'Quit', '退出 Icepak', '关闭当前 Icepak 会话。', '检查是否有未保存的改动或正在运行的求解。'],
  ]),
] })

const edit = t('edit', 'Edit', '模型编辑与定位', '定位、整理和修改模型对象。', { children: [
  ...commands([
    ['undo', 'Undo', '撤销模型操作', '退回最近的可撤销模型改动。', '用对象和属性回读确认当前状态。'],
    ['redo', 'Redo', '重做撤销操作', '重新应用被撤销且仍可重做的改动。'],
  ]),
  t('find', 'Find', '在树中定位对象', '用于从较大模型中查找某个对象。', { children: commands([
    ['name', 'Find object name', '搜索对象名', '使用项目树内的对象名称定位。'],
    ['next', 'Next', '下一个匹配项', '有多个相近命名时可逐个核对。'],
    ['tree', 'Find in tree', '树中匹配', '定位结果后检查对象及其所属装配。'],
  ]) }),
  ...commands([
    ['show-clipboard', 'Show clipboard', '查看剪贴板', '检查临时保存的对象或材料。'],
    ['clear-clipboard', 'Clear clipboard', '清空剪贴板', '释放剪贴板引用，操作前核实需要复用的内容。'],
    ['snap', 'Snap to grid', '吸附到网格', '按显示与建模网格定位对象。', '小间隙模型应检查吸附后的实际坐标，避免位置被无意改变。'],
    ['annotations', 'Annotations', '视图标注', '在图形窗口添加文本、箭头等视图注释。', '要用变量名、截面方向和单位标明图形内容。'],
  ]),
  preferencesPanel,
] })

const view = t('view', 'View', '图形显示与测量', '核对对象、尺寸及可见范围。视图设置不会直接替代模型设置。', { children: [
  ...commands([
    ['summary', 'Summary (HTML)', '模型摘要', '在浏览器打开模型摘要。', '检查几何、材料和热边界是否和计划一致。'],
    ['location', 'Location', '读取坐标', '检查拾取点在当前坐标系下的位置。'],
    ['distance', 'Distance', '检查距离', '量取两点距离。', '确认测量点确实落在目标表面。'],
    ['angle', 'Angle', '检查角度', '核对倾角及相对朝向。'],
    ['box', 'Bounding box', '外包范围', '查看模型或对象占据的空间尺寸。'],
    ['traces', 'Traces', '查看走线', '检查 PCB 中可显示的走线信息。'],
    ['markers', 'Markers', '定位标记', '用 Add、Position 与 Clear 添加、定位或清除标记。'],
    ['rubber', 'Rubber bands', '辅助显示', '显示用于视图或交互定位的辅助连线。'],
    ['toolbars', 'Edit toolbars', '调整工具栏', '管理常用的界面入口。'],
  ]),
  t('shading', 'Default shading', '着色和线框', '按观察目的选择线框、填充或叠加显示。', { children: commands([
    ['wire', 'Wire', '线框', '便于检查内部或相交的对象边界。'],
    ['solid', 'Solid', '实体填充', '便于看清表面朝向和遮挡关系。'],
    ['solid-wire', 'Solid/wire', '实体与线框', '同时查看填充表面和几何轮廓。'],
    ['hidden', 'Hidden line', '隐藏遮挡线', '清理视觉中被遮挡的线条。'],
    ['selected', 'Selected solid', '选择对象着色', '突出选中的对象，便于定位设置影响的范围。'],
  ]) }),
  t('display', 'Display', '显示要素', '辅助图层能帮助读模型，开关只影响相应图形显示。', { children: commands([
    ['names', 'Object names', '对象名称', '可按选择范围显示名称，便于对应项目树。'],
    ['axes', 'Coord axes / Origin marker', '坐标轴和原点', '用于核对物体的位置、法向及重力方向。'],
    ['grid', 'Visible grid / Rulers', '可视网格与标尺', '用于定位、量级和单位检查。'],
    ['notes', 'Project title / Current date / Logo', '图形页面信息', '控制视图中识别项目和页面的附加标记。'],
    ['construction', 'Construction lines / points', '构造线和构造点', '显示辅助几何定位的参考。'],
    ['mesh', 'Mesh', '网格可见性', '控制图形区是否显示当前网格。'],
    ['mouse', 'Mouse position / Depthcue', '指针位置与深度效果', '辅助定位鼠标和查看前后关系。'],
    ['console', 'Tcl console', 'Tcl 控制台', '查看 Icepak 的 Tcl 交互入口。'],
  ]) }),
  ...commands([
    ['visible', 'Visible', '按对象类型显示', '可切换 Cabinet、Assemblies、PCB、风扇等类型的可见性。', '显示隐藏与对象停用是不同状态，核对 Model manager。'],
    ['manager', 'Model manager', '项目对象树', '显示或隐藏项目树。'],
    ['lights', 'Lights / Advanced lighting', '灯光与反射显示', '管理可视化灯光、反射和光泽参数。', '图形光照设置不会等同于热辐射边界。'],
  ]),
] })

const orient = t('orient', 'Orient', '视角定位', '用基准视角和保存视图重复检查同一位置。', { children: commands([
  ['home', 'Home position', '恢复基准视角', '回到基准观察方向或位置。'],
  ['isometric', 'Isometric', '等轴测视图', '同时观察三轴关系和部件空间位置。'],
  ['positive', 'Orient positive X, Y, Z', '沿正轴观察', '用轴向视角核对坐标平面、开口和流向。'],
  ['negative', 'Orient negative X, Y, Z', '沿负轴观察', '从对侧检查挡住的对象。'],
  ['zoom', 'Zoom in', '放大局部', '检查狭缝、连接和接触。'],
  ['fit', 'Scale to fit', '缩放至适合窗口', '重新调整视图使模型可整体观察。'],
  ['reverse', 'Reverse orientation', '反向观察', '沿同一视轴从反向观察模型。'],
  ['nearest', 'Nearest axis', '对齐最近的坐标轴', '快速获得近似正交的视图。'],
  ['save', 'Save user view', '保存用户视角', '记录结果比较和截图所需的视角。'],
  ['clear', 'Clear user views', '清除保存视角', '移除不再需要的用户视图。'],
  ['write', 'Write user views to file', '导出视角', '保存观察视角供下次或其他项目使用。'],
  ['read', 'Read user views from file', '读取视角', '载入既有视图以保持对照位置一致。'],
]) })

const macros = t('macros', 'Macros', '宏与工程专题', '使用针对特定对象和工作流的模板与辅助操作。', { source: 'ice_ug_chp_macros', children: [
  t('geometry', 'Geometry', '几何构造', '使用已有宏建立形状、设备或重复结构。', { children: commands([
    ['approximation', 'Approximation', '几何近似', '包含圆柱、多边形、半球及薄围壳的近似构造。', '比较被近似几何的有效通流面积、主要表面积和关键间隙。'],
    ['data-center', 'Data Center Components', '数据中心部件', '可对照 CRAC、PDU、机柜和地板砖模板。', '核对送回风边界、热负荷、旁通和回流。'],
    ['heat-sink', 'Heat sink', '散热器宏', '用于建立板翅、针翅、径向或折叠等结构。', '检查翅片厚度、方向、实体连接和是否适合网格。'],
    ['pcb', 'PCB', '电路板宏', '提供刚性支撑、详细板及等效过孔等构造。', '核对需解析的铜层、孔和接触路径。'],
    ['rotate', 'Rotate', '转动几何对象', '根据对象类型执行对应的转动。', '复查坐标、重力以及各向异性的主方向。'],
    ['other', 'Other', '其他几何模板', '可对照机箱、热管网络、封装和多边形检查等入口。'],
  ]) }),
  t('modeling', 'Modeling', '工程建模', '使用专用宏建立特定模型和表征工况。', { children: commands([
    ['wind-tunnel', 'Heatsink Wind Tunnel', '散热器风洞', '用于对照特定来流下的散热器特性。', '记录流量、来流温度和压降取样位置。'],
    ['packages', 'IC Packages', '封装热表征', '包括 JEDEC 测试环境、Delphi 网络及结到板或壳的提取。', '不同测试边界给出的结温和表征值不能直接混用。'],
    ['siwave', 'Siwave Icepak Coupling', '电热耦合', '把电气损耗传给热模型，按工作流更新温度。', '确认功率映射、材料温度依赖和迭代判断依据。'],
    ['tec', 'Thermoelectric Cooler', '热电制冷', '按热电模块模型表达热量和电功。', '同时检查冷端吸热、热端放热及热端散热能力。'],
    ['power', 'Transient Temperature Dependent Power', '瞬态温度依赖发热', '按宏要求用温度和时间建立变化的功耗。', '确认设备的控制响应、输入范围和正反馈风险。'],
    ['solar', 'Solar Flux Calculator', '太阳辐射负荷', '按适用的几何和外界工况估计太阳辐照输入。', '检查地点、时刻、方向以及表面吸收属性。'],
    ['other', 'Other modeling macros', '其他专业宏', '功率矩阵、多芯片、温控器、与功率相关的功率等专题可按手册查阅。'],
  ]) }),
  t('post', 'Post Processing', '后处理批量操作', '可对照自动后处理、CSV 报告及接续应用的导出。', { children: commands([
    ['auto', 'Automatic Postprocessing', '自动后处理', '用相同流程生成可对比的后处理输出。'],
    ['csv', 'Export CSV Reports', '导出 CSV 报告', '把报告导出为可分析的数据表。', '检查列名、单位和工况对应关系。'],
    ['ensight', 'Ensight Export', '导出 EnSight 数据', '为下游可视化提供支持的结果。'],
    ['max', 'Report Max Values', '提取最大值', '按支持的变量获取极值。', '注明极值属于哪些实体、时刻和单位。'],
    ['workbench', 'Temperature Field to Ansys WB', '向 Workbench 传温度', '传递温度结果供下游分析。', '验证映射覆盖与边界温度。'],
  ]) }),
  t('productivity', 'Productivity', '模型效率与验证', '包括案例检查、装配交叉检查、网格设置比较和发散排查。', { children: commands([
    ['validation', 'Validation', '几何与对象检查', '检查装配交叠、源面位置、未纳入的对象和几何错位。', '查看错误定位，通过剖面复核实际几何关系。'],
    ['mesh', 'Mesh Settings Comparison', '网格参数比较', '对照装配或工况之间的网格设置。'],
    ['divergence', 'Debug Divergence', '发散位置排查', '帮助定位异常的区域。', '分别检查该处的网格、材料与边界，不依赖一次自动检查得出结论。'],
    ['cleanup', 'Cleanup Object Names', '整理对象名称', '为项目维护提供名称整理。', '确认报告与参数仍能对应原对象。'],
    ['constants', 'Dimensionless Parameter Calculator', '无量纲量估算', '辅助算出用于流动换热判断的无量纲量。', '选择与实际问题对应的特征尺度、速度和物性。'],
  ]) }),
] })

const model = t('model', 'Model', '建模、材料与网格', '从项目对象到网格，按部件物理功能定义模型。', { children: [
  t('create', 'Create object', '创建与编辑对象', '选择一个对象类别，进入该对象的几何、属性和下一级设置。', { source: 'ice_ug_sec_model_obj_creat', children: objectTopics }),
  meshControl,
  assemblyPanel,
  t('radiation', 'Radiation form factors', '辐射视角关系', '管理采用视角系数的表面辐射关系。', { source: 'ice_ug_sec_rad_usr_inp_form_fact', check: '复查相互可见性、遮挡和发射率，避免漏掉参与换热的面。' }),
  t('priorities', 'Edit priorities', '重叠对象优先级', '确定对象有重叠时的网格处理顺序。', { check: '对关键相交位置显示截面，并核对材料区域和被保留的流道。' }),
  t('cutouts', 'Edit cutouts', '开孔与切除范围', '管理几何切除以形成部件间的通道或孔。', { check: '以几何和网格剖面确认预期孔道是真正连通的。' }),
  t('materials', 'Materials / Create material library', '材料与物性', '核对默认材料、材料库和对象的显式赋值。', { source: 'ice_ug_sec_material_properties', children: [
    t('fluid', 'Fluid', '流体材料', '密度、黏度、比热及导热率关系到流动和散热。', { check: '核对温度范围、压力和数据来源，避免混合不同工况的物性。' }),
    t('solid', 'Solid', '固体材料', '热导率影响温度梯度和热路径，密度和比热影响瞬态热容。', { check: '各向异性导热要核对热导率的主方向和坐标。' }),
    t('surface', 'Surface', '表面材料', '影响辐射及相应表面作用。', { check: '确认所用发射率来自实际表面处理。' }),
    t('temperature', 'Temperature-dependent functions', '温度相关物性', '把物性按温度区间描述。', { source: 'ice_ug_sec_model_prop_temp_depend', check: '数据覆盖求解温度范围，核对超出曲线后的处理方式。' }),
  ] }),
  t('limits', 'Power and temperature limits', '批量功率与温度限值', '配置对象功耗和审查温度限值。', { check: '区分额定结温、壳温与板温限制，温度对象和判据必须对应。' }),
  t('check', 'Check model', '模型检查', '检查位置、尺寸及模型几何定义。', { source: 'ice_ug_sec_check_tolerance', check: '先处理明确冲突，并用截面确认检查没有遗漏计算所需的连通路径。' }),
  ...commands([
    ['show-material', 'Show objects by material', '按材料检查对象', '按所选材料突出对象，便于找默认或错配。'],
    ['show-property', 'Show objects by property', '按属性检查对象', '按功率、热通量等属性检查受影响对象。', '核对属性单位和汇总或着色的范围。'],
    ['show-type', 'Show object by type', '按类型筛选', '按对象类型检查已建立的物理对象。'],
    ['show-metal', 'Show metal fractions', '查看金属体积分布', '用于检查走线或等效金属比例的空间分布。', '复核当前显示的成分、层和表示方法。'],
  ]),
] })

const post = t('post', 'Post', '结果可视化与探查', '用不同视图回答板温、气流路径和局部热点的问题。', { step: 'results', children: [
  t('object-face', 'Object face (node / facet)', '对象表面结果', '在物体自己的表面看温度或其它量。要找电路板的热点，先选板面。要看空气经过哪里，再用 Plane cut 切入流道。', { source: 'ice_ug_sec_post_face', visual: 'temperature', children: [
    t('object', 'Object / Selected faces', '对象和表面', '选择板、散热器或其他要显示的表面。', { check: '选中的高低侧和对象名称应与要解释的热路径一致。' }),
    t('contours', 'Show Contours → Parameters', '云图参数子面板', '配置变量、着色方式、色阶和范围。', { source: 'ice_ug_sec_post_contour', children: [
      t('variable', 'Variable', '云图变量', '对象温度可显示热点，其他场需按目标选择。', { check: '比较时变量、单位及显示位置应一致。' }),
      t('bands', 'Solid fill / Banded / Line', '填色分带与等值线', '用色带或线表达不同结果区间。', { check: '色带过少会掩盖局部差异，过细可能让噪声显得突出。' }),
      t('levels', 'Color levels / Calculated', '温标与显示范围', '可以使用选定对象或共同色标来设定颜色范围。', { check: '对照两种散热方案时用统一范围，避免独立自动缩放带来的误读。' }),
    ] }),
  ] }),
  t('plane-cut', 'Plane cut', '截面结果', '像把机箱切开一层，可在这张截面上看温度或速度。箭头示意气流方向，取样高度决定能否看见板间的流动。', { source: 'ice_ug_sec_post_plane_cut', visual: 'velocity', children: [
    t('position', 'Set position', '截面方向与位置', '选择穿过热点、板间隙或回流区的平面。', { check: '截面离开通道后得到的图像不能代表真实板间流动。' }),
    t('vectors', 'Show vectors', '显示速度矢量', '用箭头表示方向及按设定比例显示大小。', { check: '核对矢量投影、比例与色标。同一气流可能含截面外分量。' }),
  ] }),
  t('isosurface', 'Isosurface', '等值面', '显示某个变量达到指定值的位置。', { source: 'ice_ug_sec_post_isosurface', check: '等值应在解的变量范围内。结果多处不连通时需结合截面定位。', children: [
    t('temperature', 'Variable: Temperature / Value(s)', '指定温度等值', '用一个指定温度定位满足该温度的空间区域。', { editor: numberEditor('°C', { min: -273.15, example: '28' }) }),
  ] }),
  t('point', 'Point / Surface probe', '点探针与面探针', '分别在模型点或后处理对象上读取局部变量。', { source: 'ice_ug_sec_post_point', check: '记录坐标、对应物体和时刻，靠近界面时应区分取在固体还是流体。' }),
  ...commands([
    ['min-max', 'Min/max locations', '极值位置', '定位最热、最冷或其他变量的极值。', '极值随查找区域而变，核实对象选择与底层网格。'],
    ['convergence', 'Convergence plot', '收敛历史', '观察求解器残差随迭代变化。', '结合温度、流量和压降等工程量。'],
    ['variation', 'Variation plot', '沿线变化', '提取某一变量沿指定线段的变化。', '记录两端坐标，核对线是否跨过不想统计的材料。'],
    ['variation-3d', '3D Variation plot', '沿线随时间变化', '查看瞬态数据在位置与时刻上的联动变化。'],
    ['history', 'History plot', '时间历程', '查看变量随物理时间的演变。', '峰值可能出现在保存时刻之间，核对输出间隔。'],
    ['trials', 'Trials plot', '多工况对比', '在多个设定工况间比较指标。', '相同测点、截面或区域才适合直接对照。'],
    ['network', 'Network temperature plot', '网络节点温度', '查看热网络内部结点的迭代或时间历程。'],
    ['transient', 'Transient settings', '后处理时刻', '在已保存的瞬态结果间切换。'],
    ['load', 'Load solution ID', '加载结果标识', '为当前视图切换到选定的求解结果。', '核对网格、工况和时刻，特别是多个版本共存时。'],
    ['units', 'Postprocessing units', '后处理单位', '改变显示和输出采用的单位。', '绝对温度、温差、表压和绝压必须明确。'],
    ['post-objects', 'Load / Save post objects', '加载或保存后处理对象', '保存并复用截面、探针等显示对象。', '在不同几何上复用时检查其坐标和区域是否仍有效。'],
    ['rescale', 'Rescale vectors', '调整矢量显示比例', '改变矢量可视长度。', '比较不同场时统一比例。'],
    ['zoom', 'Create zoom-in model', '局部细化模型', '为重点区域建立适用的局部模型。', '核对局部边界从何处提取以及对局部解的影响。'],
    ['limits', 'Power and temperature values', '功率与温度限值回查', '按设定限值检查求解结果。'],
    ['workflow', 'Workflow data', '后处理工作流数据', '写出适合下游工具的相关字段。'],
    ['powermap', 'Display powermap property', '显示功耗图属性', '查看导入功耗图的空间分布。', '功率图与温度图的变量意义不同，检查层和数据范围。'],
  ]),
] })

const report = t('report', 'Report', '定量报告与守恒核对', '为工程结论明确统计量、对象、范围和单位。', { source: 'ice_ug_sec_report_overview', children: [
  ...commands([
    ['html', 'HTML report', '生成 HTML 报告', '组装选定图形和数值，便于查看或存档。', '附上项目、解标识、时刻和设置范围。'],
    ['overview', 'Solution overview', '求解结果概览', '查看当前解及报告项目的概况。'],
    ['summary', 'Summary report', '摘要报表', '提取预定义的关键对象或变量统计。', '核对区域、变量、统计方法与单位。'],
    ['point', 'Point report', '点数据报告', '在指定点输出所选变量。', '记录位置和数据中的单位。'],
  ]),
  t('full', 'Full report', '完整报表', '从选定对象、侧面和变量生成可核查的结果。', { source: 'ice_ug_sec_report_full', children: [
    t('variable', 'Variable', '报告变量', '按需求选择温度、质量流量、热流等。', { check: '质量流量与体积流量不能混算，热流应说明正方向。' }),
    t('region', 'Report region / Select sides', '对象与表面范围', '选择要汇总的对象及表面。', { check: '做净质量平衡时覆盖所有进口和出口，重复面只能算一次。' }),
    t('output', 'Write to window / file', '输出目标', '显示当前报告或写为文件。', { check: '追踪方案时把报告和解标识一起归档。' }),
  ] }),
  ...commands([
    ['network', 'Network block values', '网络块结果', '提取内部节点值并核对封装热流路径。'],
    ['fan', 'Fan operating points', '风扇工作点', '核对实际流量和风扇压升。', '对照曲线有效范围、工况转速和系统阻力。'],
    ['em', 'EM heat losses', '电磁损耗报告', '核对映射到求解模型的热功率。'],
    ['solar', 'Solar loads', '太阳负荷报告', '核查输入到模型的太阳辐照负荷。'],
    ['optimization', 'Show optimization/param results', '参数与优化结果', '对照试验与优化过程的指标。', '仅将通过工程检查和收敛核验的方案纳入比较。'],
    ['autotherm', 'Write Autotherm file', '导出 AutoTherm', '用于与支持的外部工具交换数据。'],
  ]),
] })

const windows = t('windows', 'Windows', '图形和监控窗口', '切换当前打开的模型图形或求解相关窗口。', { source: 'ice_ug_sec_gui_graphic_windows', check: '多个解或监控窗口并存时，核对当前窗格对应的解标识与变量。' })

const help = t('help', 'Help', '版本与资料', '先核实版本，再对照同版手册定位入口。', { children: commands([
  ['manual', 'Help', '打开在线帮助', '查找 Classic 对应版本的操作说明。'],
  ['web', 'Icepak on the Web', 'Icepak 产品资料', '查询 Ansys 的产品页面。'],
  ['portal', 'Customer Portal', '支持入口', '访问官方支持与客户资料。'],
  ['shortcuts', 'List shortcuts', '查看快捷键', '在消息窗口查看当前版本支持的快捷键。'],
  ['about', 'About Ansys Icepak', '关于与版本确认', '对照界面版本和安装形态。', 'Classic 独立版与 AEDT 版的配置入口有差异。'],
]) })

export const icepakMenus: IcepakTopic[] = [file, edit, view, orient, macros, model, solveMenu, post, report, windows, help]
export const icepakTopicRoots = [...icepakMenus, problemSetup]
