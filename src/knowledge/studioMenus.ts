export const signalDescriptions = [
  'Step 输出加热功率 P。阶跃前为零，阶跃时切换到设定功率，单位为 W。',
  'Gain 将功率乘以热阻 K，得到持续加热最终可能达到的温升。这里的 K 是参数名，单位为 K/W。',
  'Transfer Fcn 输出当前温升。即使功率已经跳变，热容也会让温升逐渐接近目标。温升 1 K 对应温差 1 ℃。'
]
export const signalTips = {
  log:'记录信号会保留沿时间变化的样本。抽取因子为 2 时从首点开始每两个样本保留一个。限制点数只保留末尾的记录，填 0 表示本例不限制。',
  point:'测试点用于保留需要观察的信号。它和把数据记录到工作区是两个独立选项。',
  condition:'先选信号再设比较条件。用 ≥ 检查首次达到阈值的样本。若两个样本之间跨过了目标，等于条件可能始终不成立。',
  pause:'本例按采样点回放。运行后定位到最早命中的样本。实际求解器还可在时间步内暂停，本页没有模拟求解器内部事件。',
  samples:'端口值是当前样本处的读数。功率与目标温升同时跳变，实际温升会滞后。拖动时间滑块可对照三个读数。'
}
export const groupsByMenu:Record<string, [string,string,string][]> = {
  prepare:[
    ['Signal Monitoring','信号监测','logging watch signalTable viewerManager logSettings visibility'],
    ['Inputs and Parameter Tuning','输入和参数调整','inputs signalEditor parameters multiple'],
    ['Simulation Setup','仿真配置','settings reference properties update'],
  ],
  gallery:[
    ['Control Systems','控制系统','lin linear control tuner estimate optimize'],
    ['Signal Processing and Wireless','信号处理和无线通信','logic'],
    ['Code Generation','代码生成','coder fixed'],
    ['Verification, Validation, and Test','模型验证、确认和测试','requirements coverage sltest advisor'],
    ['Simulation','仿真','manager schedule birds ros'],
    ['Simscape','Simscape','scaling fluids'],
    ['Simulink Compiler','Simulink Compiler','designApp'],
  ],
}
export const analysisWindows:Record<string,[string,string,string,string][]> = {
  profile:[
    ['Summary','摘要','仿真时间范围','先运行模型，确认开始和停止时间。网页仅提供样本数量，没有采集本机 CPU 用时。'],
    ['Execution','执行','模块调用顺序','本例依次由 Step 提供功率、Gain 计算目标、Transfer Fcn 更新温升，最后由 Scope 显示。'],
  ],
  solverProfile:[
    ['Step Size','步长','时间序列','这里显示输出网格。变步长求解器的内部步长可能不同，不能从导出曲线直接判断它的开销。'],
    ['Zero Crossings','过零','过零事件','求解器会定位某些不连续事件。本例未记录内部过零事件。'],
    ['Solver Resets','求解器重置','重置事件','阶跃输入可能引起求解器重置。示例没有求解器重置日志。'],
  ],
  performanceAdvisor:[
    ['Checks','检查','求解器与步长','步长过大时，快速变化可能看不清。先在同一物理模型下缩小步长，对比温升差异。'],
    ['Report','报告','检查结果','网页只提供本例输入和连线检查。真实耗时与优化收益应在同一台电脑上实测。'],
  ],
  quantization:[
    ['Parameters','参数','参数量化','用有限位宽表示热阻等参数会产生舍入误差。这里是 double 数据，没有定点目标。'],
    ['Results','结果','量化误差','比较转换前后的参数，并检查稳态温升是否偏移。未配置定点转换时没有误差记录。'],
  ],
  callbacks:[
    ['Model','模型','模型回调','InitFcn 用于初始化，StartFcn 在开始仿真时调用，StopFcn 在仿真停止时调用。这里只显示回调名称。'],
    ['Block','模块','模块回调','模块回调可以在打开模块或编辑参数时运行。示例不执行脚本。'],
  ],
  diagnosticsManager:[
    ['Suppressed Diagnostics','已隐藏的诊断','诊断 ID','隐藏诊断只会影响消息显示。修改模型后要重新检查问题是否已消除。'],
    ['Source','来源','模块路径','按来源查找隐藏的消息。本例没有隐藏记录。'],
  ],
}
export const templates:[string,string,string,string][]=[
  ['emptySubsystem','Blank Subsystem','空白子系统','把一组输入输出明确的模块单独保存，方便多个模型复用。'],
  ['modelTemplate','Model…','模型…','根据模板创建系统，先确认要使用普通信号还是物理网络。'],
  ['subTemplate','Subsystem…','子系统…','将内部算法和顶层连接分开，便于单独验证。'],
  ['chartTemplate','Chart…','状态图…','用状态和转移表示泵启停等离散逻辑。'],
  ['libTemplate','Library…','库…','集中维护可重复使用的模块，供模型建立库链接。'],
  ['architecture','Architecture…','架构…','在架构层先确定组件边界、端口和连接。'],
  ['project','Project','工程','将启动任务、路径和相关文件组织为一个工程。'],
]

export const explorerMenus:[string,string,string[]][]=[
  ['File','文件',['loadModel','saveModel','printModel']],
  ['Edit','编辑',['searchModel','modelInfo']],
  ['View','视图',['dataEditor','properties','signalTable']],
  ['Tools','工具',['settings','advisor','compare']],
  ['Add','添加',['subsystem','modelref','chart']],
  ['Help','帮助',['help']],
]

export const applicationFields:Record<string,[string,string,string]>={
  lin:['输入扰动点','测量端口','工作点时间 (s)'],
  linear:['工作点时间 (s)','输入与输出','线性模型'],
  control:['被控对象','补偿器结构','响应类型'],
  estimate:['测量信号','待估参数','残差'],
  optimize:['设计变量','约束信号','优化状态'],
  ros:['域 ID','消息方向','设备地址'],
  coder:['处理器','接口类型','代码报告'],
  fixed:['输入范围','目标字长 (bit)','误差比较'],
  requirements:['需求 ID','关联模块','验证状态'],
  coverage:['测试输入','度量类型','覆盖率'],
  sltest:['测试文件名','测试输入','判定结果'],
  scaling:['物理量','标称值','显示单位'],
  fluids:['节点名','额定功率 (W)','潮流解'],
  designApp:['组件','绑定参数','面板名称'],
}
export const fieldOptions:Record<string,string[]>={
  '输入扰动点':['Step','Gain'],'测量端口':['Gain','Transfer Fcn'],'被控对象':['Transfer Fcn','Gain'],
  '输入与输出':['P → ΔT','K·P → ΔT'],'补偿器结构':['P','PI','PID'],'响应类型':['Step','Bode'],
  '测量信号':['ΔT','P'],'待估参数':['K','tau'],'设计变量':['P','K','tau'],'约束信号':['ΔT','K·P'],
  '消息方向':['Subscribe','Publish'],'处理器':['Generic','ARM'],'接口类型':['C','C++'],
  '目标字长 (bit)':['8','16','32'],'关联模块':['Step','Gain','Transfer Fcn','Scope'],'度量类型':['Decision','Condition','MCDC'],
  '物理量':['温度','功率'],'组件':['Slider','Knob','Gauge'],'绑定参数':['P','K','tau'],
}
export const outputFields=new Set(['线性模型','残差','优化状态','代码报告','误差比较','验证状态','覆盖率','判定结果','潮流解'])

export const stripTips:Record<string,[string,string]>={
  Simulation:['从模型到运行结果','先在库浏览器选模块，再用准备菜单检查输入和记录。停止时间是仿真时钟的终点。运行后用示波器读温升，比较两次结果用数据检查器。'],
  Debug:['找出信号从哪里开始异常','从有问题的输出向上游跟踪。阈值已知时添加信号断点，时间已知时设置暂停时间。端口值可用来核对同一时刻的三个量。'],
  Modeling:['检查结构、数据和求解方式','找一个模块用查找，检查变量来源用模型资源管理器，修改步长用模型设置。改完先更新模型，核对连线和输入。'],
  Format:['调整所选对象的外观','先点选模块，再设置字体、颜色和阴影。要复制样式，选好源模块后点格式刷，再点目标模块。改变样式不会修改热阻或功率。'],
  Apps:['选用专门的分析工具','展开全部 APP，按任务选工具。有实测温升、需要反推热阻时可看参数估计器。已有被控对象、需要设计反馈时可看控制系统设计器。扩展工具提供界面练习。'],
  Signal:['检查选中连线','从左向右读信号。属性窗口管理名称、记录和测试点，跟踪命令标出上游或下游。要看某个时刻的读数，可在运行后打开端口值。'],
}
