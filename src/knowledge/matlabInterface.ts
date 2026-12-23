// Keep commands, filenames and signal names unchanged in either language.
export const labels: Record<string,string> = {
  Normal:'普通',Accelerator:'加速','Rapid Accelerator':'快速加速','Breakpoints List':'断点列表','Trace Signal':'跟踪信号',Resources:'资源',Panels:'面板',Prepare:'准备', Performance:'性能', Tools:'工具',Compile:'编译','Evaluate and Manage':'评估和管理', Components:'组件',Move:'移动',
  'Copy and View':'复制和查看','Font and Paragraph':'字体和段落',Style:'样式',Signal:'信号',Mass:'质量','Specific heat':'比热','Mass type':'质量类型',Area:'面积',Thickness:'厚度','Thermal resistance':'热阻',
  'Convection type':'对流类型','Heat transfer coefficient':'换热系数','Radiation coefficient':'辐射系数','Thermal conductivity':'导热系数',
  Home:'主页', Plots:'绘图', Apps:'APP', Editor:'编辑器', 'Live Editor':'实时编辑器', Insert:'插入',
  Variables:'变量', Publish:'发布', View:'视图', Figure:'图窗', Simulation:'仿真', Debug:'调试', Modeling:'建模', Format:'格式',
  File:'文件', Variable:'变量', Environment:'环境', New:'新建', 'Line Plots':'线图', 'My Apps':'我的应用程序',
  Navigate:'导航', Run:'运行', Code:'代码', Selection:'选择', Display:'显示', Axes:'坐标区', Annotate:'注释',
  Library:'库', Simulate:'仿真', 'Review Results':'查看结果', Diagnostics:'诊断', Overlays:'叠加信息', Setup:'设置',
  Design:'设计', Diagram:'框图', Analysis:'分析', Sources:'源', 'Math Operations':'数学运算', Continuous:'连续', Sinks:'接收器',
  Open:'打开', Save:'保存', Workspace:'工作区', 'Clear Workspace':'清空工作区', Layout:'布局', 'Command Window':'命令行窗口',
  'New Live Script':'新建实时脚本', Plot:'折线图', Stairs:'阶梯图', Scatter:'散点图', 'App Designer':'App 设计工具',
  'Signal Analyzer':'信号分析器', Find:'查找','Go To':'转到','Run Section':'运行节',Breakpoints:'断点',Task:'任务',Control:'控件',
  Text:'文本',Debugger:'调试器',Statistics:'统计信息','Line Numbers':'行号','Command History':'命令历史记录',
  Grid:'网格','Data Tips':'数据提示','Export Data':'导出数据',Annotations:'注释','Blank Model':'空白模型',
  'Restore Example':'恢复示例','Library Browser':'库浏览器','Stop Time':'停止时间','Open Scope':'打开示波器',
  'Data Inspector':'数据检查器','Diagnostic Viewer':'诊断查看器','Port Data Types':'端口数据类型','Information Overlays':'信息叠加',
  'Model Settings':'模型设置','Property Inspector':'属性检查器','Update Model':'更新模型','Block Names':'模块名称',
  'Signal Names':'信号名称','PID Tuner':'PID 调节器','Simulation Manager':'仿真管理器',Step:'阶跃',Gain:'增益','Transfer Fcn':'传递函数',Scope:'示波器',
  'Design View':'设计视图','Code View':'代码视图',Analyzer:'分析器',Measurements:'测量','Call Stack':'调用堆栈',
  Legend:'图例',Signals:'信号','Sample Time':'采样时间',Solver:'求解器','Data Import/Export':'数据导入/导出',
  'Math and Data Types':'数学和数据类型','Hardware Implementation':'硬件实现','Model Referencing':'模型引用',
  'Simulation Target':'仿真目标','Code Generation':'代码生成',Main:'主要参数','Signal Attributes':'信号属性',
  'Parameter Attributes':'参数属性',Multiplication:'乘法','State Attributes':'状态属性',Compare:'比较',Inspect:'检查',
  Results:'结果',Simulations:'仿真', Files:'文件',Name:'名称',Value:'值',Continue:'继续','Stop Debugging':'停止调试',
  Title:'标题','Configuration Parameters':'配置参数','Final value':'终值','Step time':'阶跃时间','Time constant':'时间常数',
  'Time step':'时间步长','Stop time':'停止时间','Search blocks':'搜索模块',Ready:'就绪',Paused:'已暂停',
  'Foundation Library':'基础库',Thermal:'热学','Thermal Elements':'热元件','Thermal Sensors':'热传感器',
  'Thermal Sources':'热源','Thermal Liquid':'热液体',Elements:'元件',Utilities:'实用工具','Moist Air':'湿空气',
  Fluids:'流体',Turbomachinery:'叶轮机械','Pumps & Motors':'泵和马达','Valves & Orifices':'阀和孔口',
  'Directional Control Valves':'方向控制阀','Heat Exchangers':'换热器','Thermal Liquid - Moist Air':'热液体与湿空气',
  Battery:'电池', Cells:'电芯',Discontinuities:'不连续环节',
}

export function desktopTabs(app: string, tab: string, id: string, figure: boolean) {
  if (app === 'Simulink') return ['Simulation','Debug','Modeling','Format','Apps']
  const common = ['Home','Plots','Apps']
  if (id === 'live' || tab === 'Live Editor' || tab === 'Insert') return [...common,'Live Editor','Insert','View']
  if (tab === 'Variables') return [...common,'Variables','View']
  if (figure || tab === 'Figure') return [...common,'Editor','Publish','View','Figure']
  return [...common,'Editor','Publish','View']
}
