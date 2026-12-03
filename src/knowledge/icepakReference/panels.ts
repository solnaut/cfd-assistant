import { numberEditor, topic as t } from './terms'

export const assemblyPanel = t('assembly', 'Assemblies', '装配体面板', '把相关零件作为一个装配体管理，可以对这一组对象单独设置位置和网格。', {
  source: 'ice_ug_sec_parts_adding', menu: 'Model manager → 选中装配体 → Edit', visual: 'mesh', step: 'mesh', children: [
    t('info', 'Info', '装配体说明', '记录该装配体的名称和用途，便于区分组件版本。', { check: '项目中同名装配体或不同版本共存时，对照目录和对象范围。' }),
    t('definition', 'Definition', '装配体定义', '决定装配体的对象从哪里来，以及整体在模型中的位置。', { children: [
      t('external', 'External Assembly / Project definition', '引用外部装配体', '从项目或文件选择外部装配体定义。', { check: '变更源定义后，核对当前项目实际加载的版本和路径。' }),
      t('internal', 'Internal Assembly / Define using group', '用项目内对象创建', '可按所选对象或现有组定义装配体。', { check: '复核散热器、热界面和附近的热源是否按预期纳入。' }),
      t('offset', 'X/Y/Z offset / Move assembly', '整体位置', '按三轴给装配体坐标偏移。', { check: '移动后检查接口、通风间隙和热接触是否还对得上。' }),
    ] }),
    t('meshing', 'Meshing', '装配体独立网格', '决定这一组零件是否独立划网格，以及继承全局设置还是单独赋值。', { children: [
      t('separate', 'Mesh separately', '单独划分', '先为装配体生成局部网格，再通过接口同外部区域交换。', { check: '独立划分后检查接口覆盖及跨界面的流量和热量。' }),
      t('slack', 'Slack settings', '装配体网格余量', '分别控制六个方向的装配体外部网格余量。', { check: '用剖面检查分界是否切过狭缝、热接触或关键流动区域。' }),
      t('global', 'Use global mesh control settings / Copy global', '继承或复制全局控制', '继承会跟随全局设置，复制用于取得独立设置的起始值。', { check: '改全局参数前检查局部装配体实际采用哪一套。' }),
      t('reuse', 'Reuse mesh', '复用网格文件', '选取已有装配体网格。', { check: '几何、位置、作用区或接口变更后应重新核对复用条件。' }),
      t('levels', 'Multi-level settings', '装配体多级网格', '在受支持的网格类型下配置加密级别、缓冲层及尺寸函数。', { check: '对照体网格截面，而不是仅判断总单元数。' }),
    ] }),
  ],
})

export const packageTabs = [
  t('dimensions', 'Dimensions', '封装外形与模型类型', '决定封装轮廓、模型精细度及对称范围。后面可见的尺寸页会随封装类别变化。', { children: [
    t('type', 'Package type', '封装类别', '选择 BGA、QFN、Flip-Chip 等与真实器件匹配的几何。', { check: '先查封装图，再核对焊球、引脚或裸片位置。' }),
    t('model', 'Model type', '详细、紧凑及表征模型', 'Detailed 描述内部几何，CCM 用紧凑导热模型保留热路径，也可建立 JC 或 JB 表征工况。', { check: '目标为结温时，确认模型能提供对应节点和已验证热路径。' }),
    t('symmetry', 'Symmetry', '全模型、半模型或四分之一模型', '只在几何、功耗、散热边界都足够对称时缩减模型。', { check: '外部风扇偏置、器件功率不对称或材料不对称都可能破坏假设。' }),
    t('visibility', 'Component visibility', '封装内部部件可见性', '改变封装示意中显示的部件，便于核对堆叠关系。', { check: '用可见性辅助定位，不以任何单张视图判断求解体是否存在。' }),
  ] }),
  t('substrate', 'Substrate', '封装基板', '设置基板或相应载片结构的尺寸和材料，它们影响从芯片到板的热路径。', { source: 'ice_ug_sec_bga_inputs', check: '基板厚度、结构及等效导热率要对应器件的实际层叠。' }),
  t('solder', 'Solder', '焊接互连', '在支持的 BGA 类封装中定义焊球或对应连接结构，决定从封装至电路板的部分热路径。', { source: 'ice_ug_sec_bga_inputs', check: '核对焊球数、阵列或间距，并区分孔阵列与实际装球位置。' }),
  t('die-mold', 'Die/Mold', '芯片与模封', '按封装类型输入裸片、模封材料和相应几何。', { source: 'ice_ug_sec_bga_inputs', check: '发热应映射到真实芯片，复查导热材料和尺寸单位。' }),
]

export const preferencesPanel = t('preferences', 'Preferences', '界面偏好与建模默认项', 'Options 控制视图和编辑方式，Defaults 为模型相关设置提供默认值。', {
  source: 'ice_ug_sec_configure_job', menu: 'Edit → Preferences', children: [
    t('options', 'Options', '显示、交互与编辑', '调整当前使用的工作方式。', { children: [
      t('display', 'Display', '图形显示偏好', '管理视图显示要素和显示方式。', { source: 'ice_ug_sec_jobfil_disp_opt', check: '视图隐藏与模型对象停用要分别确认。' }),
      t('interaction', 'Interaction', '鼠标与吸附', '管理选取、观察及网格吸附。', { source: 'ice_ug_sec_interactive_editing', check: '开启吸附后复查实体坐标，尤其是小缝或贴合处。' }),
      t('editing', 'Editing', '对象编辑行为', '改变常用建模和编辑操作的偏好。', { source: 'ice_ug_sec_jobfil_edit_opt', check: '同一选项在独立 Classic 和 Workbench 集成环境中可能有差异。' }),
      t('printing', 'Printing', '打印与出图偏好', '设置图形窗口输出时使用的打印选项。', { source: 'ice_ug_sec_jobfil_print_opt', check: '核对导出图中的变量、单位、色标和输出范围。' }),
      t('misc', 'Misc', '其他偏好', '查询项目及辅助界面的其他运行选项。', { source: 'ice_ug_sec_jobfil_misc_eqn', check: '修改后确认是应用到当前项目还是作为后续项目的默认值。' }),
      t('libraries', 'Libraries', '材料和资源库路径', '告诉项目从哪些位置读取相关库。', { source: 'ice_ug_sec_edit_library_paths', check: '换机器打开项目时检查引用路径及材料是否一致。' }),
    ] }),
    t('defaults', 'Defaults', '模型相关的默认设置', '把经常采用的网格及求解选择写入默认值。', { check: '修改后查新对象采用了什么值，并回读需要保留的现有对象。', children: [
      t('meshing', 'Meshing', '网格默认项', '控制新建模型采用的部分初始网格设置。', { source: 'ice_ug_sec_jobfil_mesh_opt', check: '用本次模型的 Mesh control 回读实际设置。' }),
      t('solution', 'Solution', '求解默认项', '提供默认的求解配置。', { source: 'ice_ug_sec_jobfil_soln_opt', check: '用当前项目的求解设置核对实际生效值。' }),
    ] }),
    t('post', 'Postprocessing', '后处理偏好', '可设置后处理容差，软件会用它判断点与截面的位置关系。容差按网格单元尺度的比例输入。', { source: 'ice_ug_sec_jobfil_post_opt', check: '调整容差后重新核对取样位置，尤其是薄板或窄缝附近。' }),
    t('apply', 'This project / All projects', '应用范围', '项目内使用可选 This project。确需对后续项目统一设置时才选 All projects。', { check: '重新打开旧项目时，核对是否启用了从项目恢复偏好的选项。' }),
  ],
})

export const planarTabs = {
  plate: [
    t('geometry', 'Geometry', '薄板定位', '定义板所在平面、轮廓和位置。', { check: '结合坐标轴辨认板的高侧和低侧。' }),
    t('properties', 'Properties', '薄板传热模型', '选择薄板如何表示导热或热阻，再设置两侧的属性。', { children: [
      t('model', 'Thermal model', '模型类型', '典型选择包括导热厚板、空心厚板、导热薄板、绝热薄板或接触热阻。', { check: '薄而导热的实物也可能有显著面内热扩散。应按要解释的热路径选模型。' }),
      t('sides', 'Low side / High side', '板两侧设置', '可分别安排低侧及高侧的相关物理属性。', { source: 'ice_ug_sec_plates_inputs_low_high', check: '翻转对象后回查哪一侧贴着发热源、哪一侧面向空气。' }),
    ] }),
  ],
  enclosure: [
    t('geometry', 'Geometry', '围壳位置与形状', '选择围住目标空间的外形和范围。', { check: '先用剖面核对进出口与内部气体空间相连。' }),
    t('properties', 'Properties', '围壳壁厚与材料', '可以设置表面或实体材料，并选择 Open、Thin 或 Thick 的边界表达。', { check: '比较薄壳假设与实际壁厚热阻，并复核外部散热。', children: [
      t('thickness', 'Thickness', '围壳厚度', '在支持厚度的边界类型中输入实际壁厚。', { editor: numberEditor('mm', { min: 0 }) }),
      t('radiation', 'Radiation → Edit', '围壳辐射', '配置围壳的参与辐射表面。', { check: '核对内外表面和外部环境。' }),
    ] }),
  ],
  periodic: [
    t('geometry', 'Geometry', '成对周期面', '分别设置 Side0 与 Side1 的几何。', { check: '两个面的尺寸、对应位置和方向应与重复单元一致。' }),
    t('properties', 'Properties', '周期流动的驱动方式', '可设置周期传输及受支持的质量流量或压力梯度。', { children: [
      t('pressure', 'Pressure gradient', '轴向压力梯度', '按长度给出流动方向的压力变化率。', { check: '用 Pa/m 填梯度，并确认方向。总压差与梯度使用不同量纲。', editor: numberEditor('Pa/m') }),
      t('bulk', 'Bulk temperature', '整体流体温度', '提供流向周期问题所用的体平均热状态。', { check: '核对该选项的物理场以及热边界适用条件。' }),
    ] }),
  ],
}
