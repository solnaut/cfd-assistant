import raw from './simscape26/actions.json'
export type ActionKind='plot'|'fault'|'utility'
export const actions:Record<string,Partial<Record<ActionKind,string[]>>>=raw
export const actionTitles:Record<ActionKind,[string,string,string,string]>={
  plot:['Plots','绘图','Plot','绘图'],
  fault:['Faults','故障','Add fault','添加故障'],
  utility:['Utilities','实用工具','Open live script','打开实时脚本'],
}
export const actionNames:Record<string,string>={
  'Additional resistance':'附加电阻','Internal short':'内部短路','Displacement':'排量','Leakage':'泄漏','Shaft friction torque':'轴摩擦转矩',
  'Thermal Liquid Properties':'热液体属性','Two-Phase Fluid Properties (3D)':'两相流体属性（三维）','Two-Phase Fluid Properties (Contour)':'两相流体属性（等高线）',
  'Compressor map':'压缩机特性图','Volumetric efficiency':'容积效率','Turbine map':'涡轮特性图','Fan characteristics':'风机特性','Valve characteristics':'阀门特性',
  'Pump characteristics':'泵特性','4-quadrant diagram':'四象限图','Derived data sheet':'推导数据表'
}
export const actionHelp:Record<string,string>={
  plot:'原版用当前参数和物性模型生成特性图。本页可以按列查看参数表中的原始数值。横轴为行号，纵轴为选定列的值。核对物理量时需同时查看该表的断点向量。',
  fault:'在原版中，故障可用于研究泄漏、阀口失效或异常发热等情况。先确认影响的部件和触发条件。此处仅保存练习配置，不会写入故障文件或执行故障仿真。',
  utility:'原版通过实时脚本整理推导数据表。本页列出当前参数，便于核对填写的值、单位和数据来源，不运行 MATLAB 脚本。',
  config:'编译时参数在构建模型时确定。运行时参数允许在受支持的仿真工作流中调整，实际可调性取决于模块和仿真模式。',
}

