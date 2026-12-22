// Selected documented field names. Outside Thermal, initial values are worked examples.
const pipe: [string,string,string][] = [
  ['Pipe length','1 m','沿管路中心线的有效长度。加长管道通常会增加阻力和储液量。'],
  ['Cross-sectional area','0.001 m²','流体实际通过的截面积，用来把体积流量换算成平均流速。'],
  ['Hydraulic diameter','0.0357 m','水力直径等于四倍截面积除以湿周。圆管可直接使用内径。'],
  ['A / B','流体端口','分别连接管段的两端，压差与阻力共同决定流量。'],
  ['H','热端口','管壁与外部热网络连接的位置，用来指定壁温或热流。'],
]
const shaft: [string,string,string][] = [
  ['Reference shaft speed','3000 rpm','性能曲线对应的基准转速，实际转速由机械端口决定。'],
  ['A / B','入口和出口','按标称工况从 A 进、B 出，检查压升和流量的方向。'],
  ['R / C','转轴和机壳','连接机械旋转网络，提供转矩和转速约束。'],
]
const sides: [string,string,string][] = [
  ['A1 / B1','第一侧','连接第一条回路。用同一侧进出口的焓差与质量流量核算换热量。'],
  ['A2 / B2','第二侧','连接另一条回路。两侧隔壁换热，各自保持质量守恒。'],
]
export const thermalPorts: Record<string,[string,string,string][]> = {
  'Thermal Reference': [
    ['H','0 K','热参考端固定在绝对零度。建立室温边界还需要温度源。'],
  ],
  'Controlled Heat Flow Rate Source': [
    ['S','W','功率控制信号。用 Simulink-PS Converter 把功率信号送入 S。'],
    ['A → B','正热流方向','输入 +50 W 时从 A 向 B 传热 50 W。要给物体加热，将物体接 B。'],
  ],
  'Controlled Temperature Source': [
    ['S','K','规定 TB − TA。A 接参考点时，S 为 298.15 K 就得到 25 °C 的 B 端。'],
    ['A / B','热端口','要模拟周围空气，通过对流模块连接 B 与物体。直接接到物体会固定物体温度。'],
  ],
  'Thermal Mass': [
    ['Mass type','Constant','质量类型。固定质量适合没有物质进出的物体。'],
    ['Mass','1 kg','整个节点代表的质量。更大的质量能储存更多热量。'],
    ['Specific heat','447 J/(kg·K)','单位质量升高 1 K 所需的能量。默认组合的热容为 447 J/K。'],
    ['M','热端口','流入为正。用初始目标设置起始温度，避免把初温误当成恒温约束。'],
  ],
  'Thermal Resistance': [
    ['Thermal resistance','1 K/W','填整段热阻。例如传过 2 W 时，这个默认热阻两端相差 2 K。'],
    ['A / B','热端口','A 温度更高时热量流向 B。单独的热阻不储热。'],
  ],
  'Conductive Heat Transfer': [
    ['Conductivity type','Constant','导热系数保持不变。若材料随温度明显变化，要采用相应的物性数据。'],
    ['Wall geometry','Planar','平板用厚度和横截面积。圆管径向传热应改选 Cylindrical。'],
    ['Area','0.0001 m²','垂直于传热方向的截面积。'],
    ['Thickness','0.1 m','沿传热方向量出的厚度。'],
    ['Thermal conductivity','401 W/(m·K)','导热系数。其余条件不变时，导热系数越大，给定热流所需的温差越小。'],
  ],
  'Convective Heat Transfer': [
    ['Convection type','Constant','对流系数固定。改为 Variable 时，通过 K 端输入随时间变化的系数。'],
    ['Area','0.0001 m²','流体实际接触的换热面积。'],
    ['Heat transfer coefficient','20 W/(m²·K)','对流换热系数 h，取值要与流速及工况相符。'],
    ['A / B','热端口','例如 A 接壁面，B 接流体。两端温差驱动换热。'],
  ],
  'Radiative Heat Transfer': [
    ['Area','0.0001 m²','参与辐射换热的面积。'],
    ['Radiation coefficient','4×10⁻⁸ W/(m²·K⁴)','这是有单位的综合系数。下面的简化练习输入无量纲发射率，两者不能直接照抄。'],
  ],
  'Temperature Sensor': [
    ['Measurement reference','Difference','默认输出 TA − TB。在热端接 A、冷端接 B 时为正。改为 Absolute 可读取 A 端绝对温度。'],
    ['T','K','测量信号经 PS-Simulink Converter 送到 Scope。绝对温度从 K 转 °C 要减 273.15，温差无需减。'],
  ],
  'Heat Flow Rate Sensor': [
    ['A / B','串联接入','断开要测量的热路径，分别接到 A 和 B。不能与被测热阻并联。'],
    ['H','W','从 A 到 B 为正，负读数表示热量正往相反方向传递。'],
  ],
  'Pipe (TL)': [...pipe,['Initial liquid temperature','298.15 K','仿真开始时管内液体的温度。入口温度可以与初温不同。']],
  'Pipe (MA)': pipe,
  'Thermal Liquid Settings (TL)': [
    ['Atmospheric temperature','298.15 K','物性设置中的大气温度，不会将整条回路强制成这个温度。'],
    ['Atmospheric pressure','101325 Pa','确定参考大气压力。查物性表时区分绝对压力和表压。'],
    ['A','热液体端口','与对应的液体网络相连。物性应覆盖仿真的压力、温度范围。'],
  ],
  'Reservoir (TL)': [
    ['Reservoir pressure','101325 Pa','储液边界的压力，按所选压力定义填写。'],
    ['Reservoir temperature','298.15 K','流体从储液器流入管道时使用的温度。'],
    ['A','流体端口','接回路边界。反向流动时进入储液器的流体来自管路。'],
  ],
  'Flow Rate Source (TL)': [
    ['Mass flow rate','0.1 kg/s','按质量流量控制时，每秒输送多少千克流体。'],
    ['Volumetric flow rate','0.0001 m³/s','按体积流量控制时使用。两种流量设定二选一。'],
    ['A / B','热液体端口','正流量由 A 到 B。流量源强制规定流量，不代表实际泵在该点有足够扬程。'],
  ],
  'Centrifugal Pump (TL)': [
    ['Nominal capacity','0.001 m³/s','额定工作点的体积流量，不等于零压差时的最大流量。'],
    ['Nominal head','5 m','额定工况下泵给单位重量液体增加的机械能，以液柱高度表示。'],
    ...shaft,
  ],
  '3-Way Directional Valve (TL)': [
    ['Maximum orifice area','0.0001 m²','完全打开时的节流口面积。面积越小，同一流量下所需的压差通常越大。'],
    ['Leakage area','1e-10 m²','阀口关闭时的有效面积。应根据阀的泄漏特性确定。'],
    ['S','阀芯位移','控制阀芯的位置，正负方向对应的通路取决于阀口配置。'],
    ['P / A / T','三个流体端口','根据正负位移的开启通路接到主路和旁路，不能把 S 当成流体口。'],
  ],
  'Fan (MA)': [
    ['Nominal volumetric flow rate','0.1 m³/s','额定工况的有效风量。散热器阻力变化会改变风机实际工作点。'],
    ['Nominal static pressure gain','150 Pa','风机在额定点提供的静压升，用来克服风道阻力。'],
    ...shaft,
  ],
  'Plate Heat Exchanger (TL-TL)': [
    ['Number of plates','20','换热板片数量，影响总换热面积和并联流道数。'],
    ['Plate length','0.3 m','单片的有效长度。加长板片会同时影响换热与压降。'],
    ['Plate width','0.1 m','单片宽度，与长度共同决定板片投影面积。'],...sides,
  ],
  'Heat Exchanger (TL-MA)': [
    ['Wall thermal resistance','0.001 K/W','换热壁从液侧到空气侧的导热热阻。'],
    ['Wall mass','2 kg','启用壁面储热后，壁面质量与比热共同决定热惯性。'],
    ['Wall specific heat','900 J/(kg·K)','每千克壁材升高 1 K 需要的热量。'],...sides,
  ],
  'Solver Configuration': [
    ['Use local solver','Off','启用后可为本物理网络单独选择求解器与时间步长。'],
    ['Sample time','0.001 s','启用局部求解时使用，减小步长后应检查峰温是否仍然变化。'],
    ['Start simulation from steady state','Off','打开时尝试从稳态出发。研究冷启动时注意保留初始温差。'],
    ['Port_1','物理网络','接到同一个物理网络中，不能接普通 Simulink 信号。'],
  ],
  'Simulink-PS Converter': [
    ['Input signal unit','W','发热功率用 W。若输入的是温度，应选择对应温度单位。'],
    ['Apply affine conversion','Off','绝对摄氏温度转换到 K 要考虑零点偏移，温差不加 273.15。'],
    ['PS','物理信号输出','把带单位的控制量送往受控源的信号端。'],
  ],
  'PS-Simulink Converter': [
    ['Output signal unit','K','指定传给示波器的数值采用什么单位。'],
    ['Apply affine conversions','Off','绝对温度从 K 转为摄氏度时使用带偏置的转换。'],
    ['PS','物理信号输入','接传感器输出。转换后的普通信号可接示波器。'],
  ],
  'Battery Equivalent Circuit': [
    ['Battery capacity','50 A·h','满电可提供的额定电荷量。电流乘放电时间得到电量，不能直接当作能量。'],
    ['+ / −','电气端口','按端子极性接入负载。用充放电方向核对电流符号。'],
  ],
  'PID Controller': [
    ['Controller','PI','比例项响应当前温差，积分项对过去的偏差累积。'],
    ['Time domain','Discrete-time','离散控制器按采样时刻更新输出。'],
    ['Sample time (-1 for inherited)','1 s','控制器多久更新一次。与热模型求解步长区分开。'],
    ['Port_1','误差输入','控制制冷量时使正温差增加冷却，检查反馈方向。'],
  ],
  'Relay': [
    ['Switch on point','40','温度上升越过此点时打开。示例假定输入数值为摄氏温度。'],
    ['Switch off point','35','降温越过下限后关闭。上下限之差用于抑制频繁切换。'],
    ['Output when on','1','触发时的输出值，可用于向风机控制器发送启用信号。'],
    ['Output when off','0','关闭时的输出值。实际执行器还需要定义对应的转速或功率。'],
  ],
}
