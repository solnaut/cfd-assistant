import type {InstalledBlock} from '../models/installedThermal'
import {domainName,local} from './installedThermal'
import {thermalPorts} from './thermalPorts'

const useCases:Record<string,[string,string]>={
  'Parallel Channels':['冷却液在分配管处分流，通过并联支路带走电池热量。支路数和水力直径一起决定单路流速。','先选单面或双面，再在接口组设置热节点位置。设计组里的通道数与板面划分数是两件事。比较流道方案时同时记录峰值温度、温差和压降。'],
  'U-shaped Channels':['冷却液沿折返通道流动，沿程吸热。入口区与下游区域的冷却能力可能不同。','先核对热节点在哪一面，再检查隔板、流道尺寸和温度初值。与并联方案比较时，统一入口条件并记录所需压差。'],
  'Edge Cooling':['通过边缘流道带走板内热量。热量先在板材中扩散，才到达冷却液。','检查边缘朝向、板厚和导热系数。边缘较冷并不能说明电池中间的温度也低。'],
  'Array of Thermal Nodes Connector':['把热节点阵列与热网络的连接对应起来。','先核对阵列的尺寸和节点次序，防止把不同空间位置的温度对应到同一个节点。'],
  'Thermal Liquid Properties (TL)':['从预定义介质中选择冷却液。水和乙二醇水溶液的黏度、密度、比热不同，同一泵速下流量也可能变化。','先选流体，再确认浓度采用质量分数还是体积分数。接入所在液路，检查物性有效范围，避免重复指定同一网络的介质。'],
  'Temperature Control Valve (TL)':['阀门根据感温点的温度改变通流面积，可用于暖机旁路和散热器回路。','先核对升温时开启还是关闭，再设动作温度和过渡范围。检查感温位置、流量变化和实际温升之间的延迟。'],
  'Cooling Tower (TL-MA)':['同时考虑液体、湿空气之间的热量与水分交换。','分别核对水侧与空气侧的入口状态。检查湿度和损失水量，不能只比较干球温度。'],
  'Flow Rate Sensor (TL)':['测量流经管路的流量。质量流量与体积流量的关系还取决于密度。','串入目标支路，先认清 A 到 B 的正方向。物理信号经 PS-Simulink Converter 接到示波器。'],
  'Pressure & Temperature Sensor (TL)':['读取液路测点压力和温度，或比较两个测点。','先确认测量模式。如果要算冷板压降，按入口减出口核对测点顺序，检查输出单位。'],
  'Heat Exchanger (TL-TL)':['在两个独立液路之间经壁面传热，流体不会在换热器内直接混合。','区分 A1、B1 和 A2、B2。先设置流动布置，再分别检查两侧压降与热量变化。'],
  'Temperature Source':['给两热端之间指定温差。配合热参考点可形成已知温度边界。','要模拟有限换热能力的环境，在温度源与物体之间加入对流换热模块。'],
  'Heat Flow Rate Source':['向热网络施加给定热流率。功率决定每秒输入的能量，温度由储热和散热共同决定。','先核对正方向和 W 单位，再看热容与散热支路。持续加热且没有散热路径时温度会持续上升。'],
}
export function intro(b:InstalledBlock):[string,string]{
  if(b.name==='Pipe (TL)'&&b.id.startsWith('fluids.'))return ['Fluids 库的管道支持分段和多种截面。与基础库的同名模块分开设置。','A、B 连接液路，H 连接外部热网络。先选截面，再填对应的尺寸。比较分段数时保持管长和入口条件相同。']
  if(useCases[b.name])return useCases[b.name]
  const domains=[...new Set(b.ports.map(p=>domainName[p[1]]))].join('、')
  const family=b.path.split(' / ').at(-1)
  const action=family==='Sensors'?'读取网络中的状态或流量。先核对被测量和正方向，再选择输出单位。':
    family==='Sources'?'给网络施加指定的边界条件。先区分恒定输入和受控输入，避免重复规定同一个状态。':
    b.path.includes('Heat Exchangers')?'关注两侧介质的换热与压力损失。先核对介质和流向，再比较进出口温差。':
    b.path.includes('Valves & Orifices')?'改变流动阻力来分配流量。阀口开度与流量的关系还取决于压差。':
    b.path.includes('Two-Phase Fluid')?'先检查压力和相态。相变时温度变化很小也可能伴随显著的焓变。':
    b.path.includes('Moist Air')?'需要核对空气的压力、温度和湿度。出现冷凝时还要考虑水分变化。':
    '先核对端口所在的物理域，再确认参数的量纲和初始状态。'
  return [b.zh+'。'+action,'当前模块包含'+domains+'。点击端口或参数，在此查看对应作用和单位。']
}
const fields:Record<string,string>={
  EquationFormulation:'时间模式按时间推进网络状态。频率-时间模式适用于支持该方式的交流系统。只看冷板升温时通常使用时间模式。',
  IndexReductionMethod:'存在相互约束的状态时，指定怎样把高指数微分代数方程转为便于求解的形式。它不改变管道分段数。',
  DoDC:'勾选后，求解器会尝试从当前边界条件对应的稳态开始。研究冷启动升温时要检查这是否符合实验初始状态。',
  ConsistencyAbsTol:'状态接近零时，绝对容差提供误差尺度。它约束初始状态的一致性计算，不能当成温度传感器精度。',
  ConsistencyRelTol:'相对容差随状态的量级起作用。和绝对容差、容差因子一起控制求解器寻找一致状态时的精度。',
  ConsistencyTolFactor:'把所选的绝对、相对容差一起缩放。减小这个因子会使一致性计算更严格，也可能增加求解难度。',
  LocalSolverSampleTime:'本网络每隔多少秒更新一次。设为 0.001 表示间隔 1 毫秒。可缩短间隔后比较温度峰值和阀门切换时间。',
  PartitionMethod:'分区求解器把网络拆成较小的方程组。选择稳健或快速方案后，先检查同一输入下的结果，再比较耗时。',
  PartitionStorageMethod:'按需模式在仿真中遇到相应状态时计算并缓存。穷举模式提前处理可能的模式组合，会显示分区内存预算。',
  PartitionMemoryBudget:'穷举存储可使用的内存预算，单位 kB。切换元件较多时，可能的分区组合会增多。',
  ResolveIndetEquations:'理想元件并联时，方程有时不能唯一确定各支路流量或电流。该选项允许求解器在运行时对这类方程做正则化处理。',
  DoFixedCost:'限制运行时一致性计算的迭代工作量。适合检查固定计算预算下的表现，设置后仍要核对收敛和输出误差。',
  MaxNonlinIter:'瞬态初始化时允许进行的非线性迭代次数。次数太少可能使方程残差偏大，增加次数会增加计算量。',
  MaxModeIter:'切换元件改变工作模式时，用于寻找一致模式的迭代次数。在固定成本模式下关闭局部求解器才能看到此项。',
  ComputeImpulses:'处理状态突变时的冲激效应。勾选后可设置冲激迭代次数。它不会给热网络添加脉冲热源。',
  ImpulseIterations:'为计算冲激分配的迭代次数。可以比较切换前后状态是否随次数增加而趋于稳定。',
  FunctionEvalNumThread:'同时参与函数计算的最大线程数。小网络中线程协调也需要时间，可用同一模型实测耗时。',
  LinearAlgebra:'满矩阵存储全部元素，稀疏方式利用大量零元素减少工作量。自动模式由求解器选择。',
  LinearAlgebraNumThread:'填写指数 n，线程数按 2 的 n 次方计算。例如填 0 代表 1 个线程，填 2 代表 4 个线程。',
  DelaysMemoryBudget:'给延迟运算保存历史数据分配的内存预算，单位 kB。它不改变管道中流体的实际停留时间。',
  AutomaticFiltering:'在一维物理网络与三维多体系统连接处按需要加入滤波。此项与温度传感器自身的响应时间分开设置。',
  FilteringTimeConstant:'连接处滤波时间常数，单位秒。调大会使信号更平滑，也可能让快速变化的响应更晚到达。',
  MultibodyUseLocalSolver:'只给相连的 Multibody 多体系统启用局部求解器。液冷回路本身的局部求解器在上方单独设置。',
  MultibodyLocalSolverChoice:'选择多体系统的显式积分公式。比较不同阶数时保持采样时间相同，检查机械运动和传给其他网络的信号。',
  MultibodyLocalSolverSampleTime:'多体系统两次更新之间的时间，单位秒。这个设置不改变冷却液网络的局部采样时间。',
  VectorFormat:'选择保留物理信号的向量形状，或将向量输出为一维数组。接到其他模块前要核对其要求的信号维度。',
  UdotUserProvided:'除输入值外还可提供一阶或前两阶时间导数。每增加一个导数，就要连接一个对应的 Simulink 输入端口。',
  SimscapeFilterOrder:'一阶滤波可提供一阶导数，二阶滤波还可以提供二阶导数。根据所接网络需要的导数阶数选择。',
  InputFilterTimeConstant:'指定输入滤波的时间尺度，单位秒。较大的值会使阶跃更平滑，也会推迟执行器接收到指令的时间。',
  UseLocalSolver:'开启后，这个物理网络用独立的求解器和采样时间计算。全局求解器设置仍会影响模型的其他部分。',
  LocalSolverChoice:'局部求解方法会影响稳定性和数值耗散。用同一个功率阶跃比较峰温和响应时间，再判断所选方法是否合适。',
  ConsistencyTolSource:'决定初始状态一致性检查使用模型容差还是本网络的局部容差。选择局部设置后，可以分别修改绝对和相对容差。',
  FilteringAndDerivatives:'提供信号模式可以增加导数输入端口。若只有原信号，可用滤波计算导数，但会引入滞后。分段常量信号可选零导数。',
  AffineConversion:'摄氏度和开尔文的绝对温度换算需要考虑零点偏移，温差换算不加这个偏移。先判断传感器给出绝对温度还是温差。',
  Unit:'填写与物理量一致的单位。功率用 W，绝对温度可用 K。单位 1 表示无量纲，inherit 表示继承物理信号单位。',
  mass_type:'固定质量用 Mass 设置总质量。变质量时通过 Mdot 指定质量变化率，通过 Tin 指定流入物质温度，初始质量在初始目标中设置。',
  mass_min:'变质量模式下允许的最小质量，防止质量接近零。它与初始质量是两个独立的值。',
  num_ports:'调整图形上可接线的端口数量。热质量的两个端口共享同一温度，并不会变成两个独立热容。',
  thermal_type:'常量直接填写系数。可变模式通过物理信号 K 给出系数。若提供查表模式，温度与导热系数必须逐点对应。',
  wall_geometry:'平板用面积和厚度描述导热路径。圆筒径向导热需要内径、外径和轴向长度，外径应大于内径。',
  plateConnectivity:'单面只有 Side1。双面再连接 Side2，分别设置两面节点的位置和尺寸。两面共用冷板中的流道。',
  plateDimX:'冷板沿 X 方向的分区数量。它决定空间离散程度，不是板的实际长度。',
  plateDimY:'冷板沿 Y 方向的分区数量。增加分区后要对比峰温变化，检查空间分辨率是否足够。',
  plateTh:'板材厚度。改变厚度既会改变导热路径，也会改变板材储存热量的能力。',
  plateThCond:'板材导热系数。导热系数越大，同样热流下沿材料的温差通常越小。',
  plateDen:'单位体积板材的质量。与比热容和板材体积一起决定板的热容。',
  plateCp:'单位质量的板材升高一度需要多少能量。比热容越大，同样的净加热功率下升温越慢。',
  plateTemp_ini:'开始计算时冷却板和冷却液的温度。它只给出起点，入口温度还要在液路边界中设置。',
  nChannels:'并联流道的数量。总流量给定时，增加支路通常会降低单路流量。各支路能否均匀分配还要检查分配管压降。',
  nPartitions:'分隔流道的隔板数量。修改后核对折返路径、有效通流面积和流动阻力。',
  channelDia:'单条流道的水力直径，用于描述摩擦与换热尺度。非圆截面要按流通面积和湿周确定。',
  distributorDia:'分配管的直径。分配管压差相对支路压差过大时，可能造成各支路流量不均。',
  roughnessPipe:'流道和分配管内壁的绝对粗糙度。与水力直径比较得到相对粗糙度。',
  Re_lam:'模块判定层流区的雷诺数上界，需要小于湍流区的下界。这里的阈值属于模型选项。',
  Re_tur:'进入湍流区的雷诺数下界。上下界之间是过渡区，不宜把这个数当成所有管道的通用临界值。',
  Nu_lam:'层流换热使用的努塞尔数。它受截面和壁面边界条件影响，要核对恒温壁或恒热流条件。',
  length_add:'把弯头或接头的局部阻力折算为等效长度。若已经独立建模，避免重复计入。',
  T0:'管内介质在起始时刻的温度，与持续流入的冷却液温度分开设置。',
  p0:'初始压力。先核对压力基准和单位，尤其要避免把 MPa 数值直接填入 Pa。',
  dynamic_compressibility:'决定是否考虑压力随流体储量变化的动态过程。启用后需要检查压力初值。',
  inertia:'考虑流体在管内加速所需的压差。泵快速启停时要特别留意流量瞬态。',
  source_type:'恒定模式直接填流量。受控模式显示物理信号输入端，由外部信号给定流量。',
  flow_type:'质量流量用 kg/s，体积流量用 m³/s 等单位。密度随温度变化时，二者不会保持固定比例。',
  flow_arrangement:'顺流时两股流体沿相同方向通过，逆流时方向相反。布置会改变沿程温差和可传递的热量。',
  wall_thermal_mass:'启用后换热壁会储存热量，两侧瞬时热流可以不同。壁面质量和比热共同决定热惯性。',
  R_wall:'热量穿过两侧流体之间的壁面时产生温降。相同热流率下，壁面热阻越大，所需的壁面温差越大。',
  mass_wall:'参与储热的壁面质量。乘以材料比热容就是壁面热容。其他条件相同时，热容越大，壁温变化越慢。',
  cp_wall:'每千克壁材升温 1 K 所需的热量。这里使用壁材的比热容，冷却液的物性在液路中单独指定。',
  cross_flow_arrangement:'判断每一侧的流体能否在垂直于流向的方向上混合。例如分隔的独立管道会限制横向混合。两种介质仍由壁面隔开。',
  plate_thermal_mass:'启用后板片参与储热。应核对板厚、密度和比热，观察启动阶段的温度滞后。',
  plate_thermal_resistance:'计入热量穿过板片时的温降。板厚及导热系数决定材料对传热的阻碍。',
  pump_parameterization:'额定点模式只需要少量设计参数。已有厂家曲线时，可按单个参考转速或多个转速输入表格。',
  ThermalModel:'恒温模式使用指定温度。集总热容模式通过 H 口散热。高度分布模式用多个热节点表示电芯沿高度的温差。',
  BatteryThermalMass:'整个电芯温升 1 K 需要的能量，单位 J/K。若手上是比热容，需要结合电芯质量。',
  fluid_list:'先选择水、乙二醇水溶液或其他介质。换液后要重新检查防冻范围、压降和泵工作点。',
  temperature_measure:'差值模式输出 A 温度减去 B 温度。绝对模式测量 A 端温度，B 端随之隐藏。',
}
const exchangerFields:Record<string,string>={
  flow_geometry:'流体走管内时填管长、管数和截面，横掠管束时填管排和间距。通用模式用等效流通面积、换热面积和容积描述这一侧。',
  tube_num:'同时通流的管数。相同总流量、相同管径且均匀分流时，管数越多，每根管内的流速越低。',
  tube_diameter:'单管内部的通流直径。固定总流量和管数时，缩小内径会提高管内流速，压降通常随之增大。',
  tube_heat_perimeter:'沿截面边界实际参与换热的长度。若只有部分管壁接触热源，这段长度可能小于流体接触的全部湿周。',
  tube_wetted_perimeter:'截面上与流体接触的固体边界总长。计算水力直径时同时使用流通面积和湿周。',
  tube_pressure_loss_spec:'有试验压降数据时可按对应流速和密度换算损失系数。按管内流动关联式计算时，还需要说明管壁粗糙度和弯头等局部阻力。',
  tube_length_add:'把弯头等部件造成的压降折算为直管长度。它增加计算阻力用的长度，不会增加实际换热面积。',
  bank_arrangement:'沿流向看，相邻管排的管中心可以对齐或错开。排列影响绕流和压降，选择时对照管束图纸。',
  fin_area:'填写这一侧所有翅片的换热表面积。与不含翅片的基底面积分别填写，避免重复计算。',
  fin_efficiency:'翅片根部和末端往往有温差。效率表示实际散热量与整片都保持根部温度时散热量的比值。',
  fouling_factor:'沉积物会在换热表面增加热阻。这里按面积给定，注意与整个换热壁的总热阻区分。',
  humidity_spec:'选择已有的湿度数据。比湿以湿空气总质量为基准，含湿比以干空气质量为基准。相对湿度还取决于温度。',
  energy_spec:'选择与压力配合使用的初始状态量。处于饱和两相区时，仅有压力和饱和温度不能确定汽液比例，可用干度描述蒸气质量占比。',
}
const portTips:Record<string,string>={
  Mdot:'质量变化率输入，正值表示增加质量。',Tin:'流入质量的温度，只有质量增加时才影响储热。',
  Side1:'冷板第一面的热节点阵列，检查电池热节点的数量、位置和次序。',
  Side2:'冷板第二面的热节点阵列，与第一面分开连接。',
  fluid_in:'冷却液入口，检查流量方向和入口温度。',fluid_out:'冷却液出口，可接传感器测温升和压降。',
  HDist:'按电芯高度排列的热端口阵列，外部热网络应与分段数对应。',
  K:'导热或对流系数的物理信号输入。注意两个系数的单位不同。',
}
export function explain(b:InstalledBlock,key:string,port?:string){
  const rows=thermalPorts[b.name]??[]
  if(port){
    const tip=rows.find(r=>r[0].split(' / ').includes(key))?.[2]
    return tip??portTips[key]??(port==='input'?'物理信号从此进入模块。普通信号要先转换并指定单位。':port==='output'?'通过 PS-Simulink Converter 接到示波器，检查输出量和单位。':domainName[port]+'。连接同物理域的端口，检查流向和参考点。')
  }
  const p=b.params.find(p=>p[0]===key)
  if(!p)return ''
  const known=rows.find(r=>r[0]===p[1])?.[2]
  if(fields[key]||known)return fields[key]??known
  const exchangerTip=exchangerFields[key.replace(/_(TL|MA|2P|G|1|2)$/,'')]
  if(b.path.includes('Heat Exchangers')&&exchangerTip)return exchangerTip
  if(/ThermalNodes[12]/.test(key))return '设置电池接触面的热节点分布。数量、每个节点的几何尺寸和位置需要一一对应，检查节点是否落在有效板面上。'
  if(key.includes('TLU')||p[3].includes('['))return '这是向量或表格参数。点输入框旁的 … 查看内容。分号分行，逗号或空格分列。先核对自变量的顺序、单位和每一维长度，再检查工作点是否落在表格范围内。'
  if(p[3]==='…')return '这里需要一组数据。网页省略了长表，请在本机模块中核对表格尺寸、单位和插值范围。'
  const choice=p[5].find(c=>c[0]===p[3])
  if(choice)return '选择“'+local(p[1],p[2])+'”所用的模式。默认选项为 '+local(choice[1],choice[2])+'。切换后核对相关输入和端口。'
  return local(p[1],p[2])+' 的本机初始值为 '+p[3]+' '+p[4]+'。修改前先核对单位，网页中的数值与单位分别保存。'
}
