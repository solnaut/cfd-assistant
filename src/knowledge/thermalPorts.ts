// Selected fields from the Foundation Library Thermal blocks. Values are independent of the worked exercises.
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
}
