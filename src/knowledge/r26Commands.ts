import { templates } from './studioMenus'
import { topicById } from './matlabLesson'

export type Command = {
  id: string, name:string, zh:string, help:string, tip:string, target:string, fields:string[]
}
export const commands: Record<string, Command> = {}
function command(id:string,name:string,zh:string,help:string,tip:string,target:string,fields='') {
  commands[id] = {id,name,zh,help,tip,target,fields:fields ? fields.split('|') : []}
}

// A leading @ links to an existing desktop action. The other entries describe dialog controls.
command('create','New','新建','选择要创建的模型类型。普通系统从空白模型开始，复用控制器可用子系统。','空白模型会重置本页的四块框图。恢复示例可重新接线。','menu','@new|@emptySubsystem|@modelTemplate|@subTemplate|@chartTemplate|@libTemplate|@architecture|@designApp|@project')
command('loadModel','Open','打开','从文件或最近记录打开模型。SLX 保存框图及模块参数。','本页提供内置 heating.slx 和本次保存的快照，不会覆盖电脑上的模型。','files','heating.slx')
command('saveModel','Save','保存','保存当前框图、连线和示例参数，便于修改后恢复。','本页快照保留到关闭工作台。原软件还可另存为新文件。','save')
command('printModel','Print','打印','打印当前模型图。预览时检查边界与分页。','选择横向适合较宽的信号链，纵向适合上下分层的图。','print','横向|纵向')
command('logging','Log Signals','记录信号','选中连线后记录该信号随时间的变化。','先选择要观察的信号，再运行并在数据检查器查看。本例可在信号表中按记录设置抽取上次结果。','toggle')
command('watch','Add Viewer','添加查看器','为选中的信号附加查看器，无需在主信号链上串接处理模块。','选择示波器查看连续温升；比较多次运行请进入数据检查器。','menu','@signalScope|@viewerManager|@inspector')
command('signalTable','Signal Table','信号表','集中查看信号名称、来源、数值类型和记录状态。','选择某行定位信号源，先核对量纲，再比较大小。','signal')
command('prepare','Prepare','准备','展开信号监测、输入与参数调整、仿真配置命令。','先设置输入和求解器，再决定要记录哪些信号。','gallery','@logging|@watch|@signalTable|@viewerManager|@logSettings|@visibility|@inputs|@signalEditor|@parameters|@multiple|@settings|@reference|@properties|@update')
command('viewerManager','Viewer Manager','查看器管理器','查找模型中已有的信号查看器和连接。','检查查看器对应的信号源。示波器只观察结果。','signal')
command('logSettings','Configure Logging','配置记录','设置记录哪些仿真数据以及如何保存。','保存时间和输出可用于核对温度峰值的时刻。','@settings:logging')
command('visibility','Normal Mode Visibility','普通模式可见性','选择模型引用内部需要观察的信号。','检查引用模型的仿真模式，当前示例只有顶层系统。','tree')
command('inputs','Connect Inputs','连接输入','将外部时间序列映射到根级输入端口。','输入要与端口的维度及采样时间相符。本例功率来自 Step。','mapping')
command('signalEditor','Signal Editor','信号编辑器','为模型组织不同的输入工况和时间序列。','改变阶跃时刻或功率，比较冷启动与持续加热。','editor')
command('parameters','Tune Parameters','调整参数','在一次运行前集中修改模型参数。','每次先改一个量，方便找出温升变化原因。','parameters')
command('multiple','Multiple Simulations','多个仿真','组织不同输入组合的运行任务。','比较功率时保持热阻不变。本页只显示最近的运行记录。','@manager')
command('mode','Simulation Mode','仿真模式','普通模式利于调试。加速模式通过生成仿真目标减少重复运算。','快速加速需要适用的编译环境。这里切换选项不生成代码。','choice','Normal|Accelerator|Rapid Accelerator')
command('fast','Fast Restart','快速重启','在多轮仿真之间复用编译结果。','原软件启用后不能随意改变结构和不可调参数。本页仅演示开关。','toggle')
command('back','Step Back','步退','回到上一个已保存的仿真状态，查看出错前的信号。','原软件需要先启用回退记录。在本例中沿采样序列回看。','step')
command('forward','Step Forward','步进','推进到下一个仿真时间点。','观察 t0 前后的温升，每次前进一个样本。','step')
command('stop','Stop','停止','结束当前仿真，保留已经生成的数据。','本页整段计算即时完成。逐步观察时点击可退出步进。','stop')
command('logic','Logic Analyzer','逻辑分析仪','按时间对照多路逻辑信号的跳变。','适合检查泵启停和阀命令的先后顺序。当前示例只有加热开关。','logic')
command('birds','Bird’s-Eye Scope','鸟瞰图','在俯视坐标系中查看车辆、目标及道路。','需要相应场景信号。加热模型没有位置和航向数据。','scene')
command('performance','Performance','性能','检查模型运行时间花在哪些求解或模块计算上。','先复现慢工况，再区分求解器耗时与模块执行耗时。','menu','@profile|@solverProfile|@performanceAdvisor')
command('diagnostics','Diagnostics','诊断','从错误、警告和回调信息定位模型问题。','优先看第一条诊断，再检查相关模块。','menu','@diagnose|@diagnosticsManager|@dockDiagnostics|@quantization|@recordCallbacks|@callbacks|@solverChecks|@editWarnings|@editChecks')
command('trace','Trace Signal','跟踪信号','从信号线向前找来源或向后找使用该信号的模块。','从温升输出往回看，依次是热惯性、热阻和加热功率。','menu','@traceSource|@traceDestination|@clearTrace')
command('comment','Comment','注释','暂时排除所选模块，帮助定位某段逻辑带来的影响。','注释掉模块可能导致端口缺失，旁路时必须确认输入输出兼容。','menu','@commentOut|@passThrough|@uncomment')
command('portValues','Port Values','端口值','显示仿真时端口的数值。','比较阶跃前后。温升是相对初始温度的变化量。','signal')
command('pauseTime','Pause Time','暂停时间','设置仿真暂停的时间点。','输入秒数后检查该时刻最近的样本。本例默认持续 100 s。','signal')
command('addBreak','Add Breakpoint','添加断点','对信号设置触发条件，达到指定值时暂停。','例如设置温升超过 20 K，定位首次超限。','signal')
command('breakList','Breakpoints','断点列表','核对已设置的暂停条件和首次触发时刻。','比较信号时注意条件使用温升还是绝对温度。','signal')
command('stepOver','Step Over','步过','执行当前模块并停在下一步，不展开内部调用。','本例没有嵌套子系统，用相邻样本演示。','step')
command('stepIn','Step In','步入','进入所选子系统内部逐步调试。','选择模型层次中的子系统检查内部连接。本例只有一层。','step')
command('stepOut','Step Out','步出','返回上一级执行环境。','适合检查子系统输出是否传到了外层。','step')
command('advisor','Model Advisor','模型顾问','根据选定规则检查模型配置和常见建模问题。','先确认模型能更新。本例只执行连线、输入和步长检查。','analysis')
command('searchModel','Find','查找','按模块名称搜索模型对象。','输入 Gain 可定位控制稳态温升的增益模块。','find')
command('compare','Compare','比较项','原软件可比较两个模型的结构与参数。','这里展示当前草稿和最近一次本地快照的参数差异。','compare')
command('environment','Environment','环境','访问模型相关的数据、路径和设置工具。','查看变量来源时先打开模型资源管理器。','menu','@explorer|@dataEditor|@settings|@properties')
command('dataEditor','Model Data Editor','模型数据编辑器','按表格集中查看信号、状态和参数。','用信号表检查输出类型，参数页可改功率与热阻。','data')
command('explorer','Model Explorer','模型资源管理器','左侧浏览层级，中间列出对象，右侧查看选中对象的属性。','选择 heating 下的 Gain，核对增益是否对应脚本中的热阻。','tree')
command('schedule','Schedule Editor','调度编辑器','查看任务之间的执行顺序与周期。','连续热模型与离散控制器混用时要检查采样周期。本例只显示一个时间网格。','schedule')
command('modelOptions','Model Settings Menu','模型设置菜单','区分顶层模型配置、模型属性和引用模型设置。','求解器与时间范围在模型设置中，作者和描述在模型属性中。','menu','@settings|@modelInfo|@reference')
command('modelInfo','Model Properties','模型属性','查看模型标识、回调、描述和外部数据。','本页回调只作文本展示，不执行任何输入代码。','properties')
command('reference','Reference Model Settings','引用模型设置','查看被当前模型引用的独立模型配置。','检查引用模型使用的求解器及输入接口是否匹配。','references')
command('moveIn','Move Into','移入','把所选对象移入目标子系统。','跨层移动时需要检查输入和输出端口。本页只预览层次。','hierarchy')
command('moveOut','Move Out','移出','把子系统内部对象放回上一级。','先查看父级信号的名称和连接，避免同名对象冲突。','hierarchy')
command('formatBrush','Format Painter','格式刷','将所选模块的显示格式应用到其他模块。','只改变显示，不改变参数或计算结果。','brush')
command('capture','Screenshot','屏幕截图','预览需要截取的模型区域。','可按当前系统或所选模块检查范围，本页不截取操作系统桌面。','print','当前系统|所选模块')
command('badges','Show Badges','显示标记','切换画布上的提示标记。','记录标记用于识别被监测的信号。','toggle')
command('arrange','Auto Arrange','自动排列','把模块按数据流方向排齐。','本例按从左至右等距布置，不修改连线。','arrange')
command('signalInfo','Signal Properties','信号属性','查看信号名称、记录状态与信号源。','信号名称应表达物理量。改名不会自动换算单位。','signal')
command('newScript','New Script','新建脚本','在编辑器中新建空白 .m 脚本。','输入 MATLAB 语句后可另存为文本脚本。网页不执行任意代码。','script')
command('newFile','New','新建','选择普通脚本、实时文档或其他开发文件。','普通脚本适合复算，实时脚本可把说明和输出排在一起。','menu','@newScript|@live|函数|类|@designer|@sim')
command('goto','Go To File','转至文件','按文件名搜索当前文件夹中的文件。','输入 heating，选择脚本或模型。','files','heating.m|heating.slx')
command('findFiles','Find Files','查找文件','按文件名定位工作目录中的项目。','本地练习仅检索示例文件。','files','heating.m|heating.slx')
command('import','Import Data','导入数据','预览列名与数据类型，再把表格导入工作区。','核对时间单位，检查缺失项和温度单位。此处使用示例数据。','data')
command('saveWorkspace','Save Workspace','保存工作区','将变量保存到数据文件，方便下次载入。','原软件保存 MAT 文件。此处预览变量清单，不写入本机。','parameters')
command('clean','Clean Data','清洗数据','检查缺失值、离群点与单位不一致等问题。','查看温升曲线时保留阶跃时刻，不要平滑掉真实的突变。','data')
command('newVariable','New Variable','新建变量','向工作区添加一个变量。','变量名以字母开头。本例仅支持有限数值标量。','variable')
command('openVariable','Open Variable','打开变量','在变量编辑器中按下标查看数据。','先运行 heating，检查 t 与 dT 的样本数量是否相同。','@variables')
command('favorites','Favorites','收藏夹','快速调用常用命令。','示例命令使用当前输入运行或读取最后一次结果。','menu','@run|@history|@command')
command('timer','Run and Time','运行并计时','运行示例并记录耗时。','耗时仅为本页解析计算时间，不代表本机 MATLAB 的运行速度。','timer')
command('clearConsole','Clear Commands','清除命令','清空命令行窗口中已经显示的内容。','相当于 clc。工作区中的变量仍然保留。','clear')
command('preferences','Settings','设置','查看桌面和编辑器显示选项。','可在本页切换编辑器行号和图窗网格。','preferences')
command('path','Set Path','设置路径','查看 MATLAB 查找函数时使用的目录。','同名文件可能遮蔽其他目录的函数。本页不会改变电脑的搜索路径。','files','MATLAB / Thermal')
command('addons','Add-Ons','附加功能','按产品查看可安装或管理的工具箱。','热网络通常使用 Simscape，流体设备可在 Simscape Fluids 中查找。此页不安装产品。','files','Simscape|Simscape Fluids|Simscape Battery|Simscape Electrical')
command('connect','Connect','连接','管理外部设备与在线服务入口。','原软件连接前应检查设备和权限。本页不建立外部连接。','files','设备|服务')
command('parallel','Parallel','并行','查看并行池和集群配置。','独立工况可并行执行。当前示例只做单次计算。','files','本地进程|线程池|集群配置')
command('help','Help','帮助','按命令或模块名称查使用方法。','可在右侧搜索中英文名称。','search')
command('support','Request Support','请求支持','查看技术支持所需的版本及环境信息。','原软件可联系技术支持，本页不发送数据。','files','MATLAB R2026a|Simulink')
command('feedback','Feedback','反馈','反馈软件使用中的问题。','本页只保留输入草稿，不向外发送。','draft')
command('learn','Learn MATLAB','学习 MATLAB','查看示例学习资源。','从脚本练习进入，再对照同一热过程的框图。','menu','@script|@live|@sim')

const components = [
  ['subsystem','Insert Subsystem','插入子系统','把关联模块封装到一个层次中，减少顶层连线。'],
  ['atomic','Atomic Subsystem','原子子系统','把一组模块视为一个执行单元，约束其执行顺序。'],
  ['variant','Variant Subsystem','可变子系统','按条件选择不同实现，例如切换风冷与液冷方案。'],
  ['subref','Subsystem Reference','子系统引用','在多个位置复用独立文件中的子系统。'],
  ['modelref','Model Reference','引用模型','以模型模块调用另一个模型，接口由根级端口定义。'],
  ['chart','Insert Chart','插入图','用状态图描述预热、冷却和故障之间的切换。'],
  ['area','Insert Area','插入区域','为画布上的模块增加视觉分区，不改变执行层次。'],
]
for(const [id,name,zh,help] of components) command(id,name,zh,help,'先指定组件名，再放到示例画布中。这里只演示布局，新增对象不接入固定的加热求解过程。','component')
for(const [id,name,zh,help] of [
  ['font','Font','字体','选择模块标签的字体。'],
  ['size','Font Size','字号','调整模块名的文字大小。'],
  ['bold','Bold','粗体','突出显示模块名。'],
  ['italic','Italic','斜体','改变模块名的字形。'],
  ['background','Background','背景','改变模块或画布的底色。'],
  ['foreground','Foreground','前景','设置文字和边框颜色。'],
  ['shadow','Shadow','阴影','增加块边缘的阴影。'],
]) command(id,name,zh,help,'在画布上预览效果。显示格式不改变功率、热阻和仿真结果。','style')

const apps = [
  ['lin','Linearization Manager','线性化管理器','管理模型中的线性化输入、输出和工作点。','输入扰动|输出测量|工作点'],
  ['linear','Model Linearizer','模型线性化器','在给定工作点附近用线性模型近似系统的小扰动响应。','工作点|分析点|线性化结果'],
  ['control','Control System Designer','控制系统设计器','用频率响应或根轨迹设计反馈补偿器。','被控对象|补偿器|响应'],
  ['estimate','Parameter Estimator','参数估计器','根据测量温升曲线辨识热阻与热容。','实验数据|待估参数|估计结果'],
  ['optimize','Response Optimizer','响应优化器','按超调和稳定时间等要求寻找参数组合。','设计变量|约束|优化结果'],
  ['ros','Robot Operating System','机器人操作系统 (ROS)','管理节点消息、通信和部署配置。','网络|消息|部署'],
  ['coder','Embedded Coder','Embedded Coder','为嵌入式目标配置代码生成。','硬件|接口|生成报告'],
  ['fixed','Fixed-Point Tool','定点工具','利用信号值域选择定点字长并检查溢出。','范围|数据类型|比较'],
  ['requirements','Requirements Manager','需求管理器','把系统需求与模型元素及验证用例关联。','需求集|链接|验证'],
  ['coverage','Coverage Analyzer','覆盖率分析器','检查测试实际执行过哪些逻辑分支。','工况|覆盖率指标|报告'],
  ['sltest','Simulink Test','Simulink Test','组织测试输入、基线与通过准则。','测试文件|用例|结果'],
  ['scaling','Variable Scaling Analyzer','变量缩放分析器','检查 Simscape 变量的量级与标称值。','变量|标称值|单位'],
  ['fluids','Flow Analyzer','潮流分析器','查看电力网络的稳态潮流和节点数据。','节点|功率|结果'],
  ['designApp','Design App','设计 App','围绕模型参数和信号设计交互式面板。','组件|绑定|布局'],
]
for(const [id,name,zh,help,fields] of apps) command(id,name,zh,help,'先选模型与输入，再检查输出或报告。这里只预览工作区，不启动外部产品或执行分析。','app',fields)
command('gallery','All Apps','全部 APP','按名称检索应用，选择后查看其工作区。','应用列表会随安装的产品和许可证变化。','gallery',[...apps.map(([id])=>'@'+id),'@tuner','@manager','@logic','@birds','@advisor','@schedule'].join('|'))
command('appNew','Design App','设计 App','创建与模型关联的操作面板。','在设计视图中配置控件和参数绑定。','@designApp')
command('signalView','Signal','信号','选中信号线后可查看记录、信号属性和查看器。','信号是模块间传递的数值，物理端口还需要满足守恒关系。','table')

for(const [id,name,zh,help] of templates) command(id,name,zh,help,'选择类型并填写名称。网页在临时窗口中预览，不建立本机文件。','template')
command('recorded','Logged Data','记录数据','查看当前信号按抽取和点数限制保留的样本。','教学页对上次运行结果进行抽取。单位跟随信号源，重命名不会改变单位。','signal')
command('signalScope','Scope','示波器','用时间曲线观察所选信号。','选择不同信号可对比功率阶跃和温升滞后。这里使用上次运行的样本。','signalScope')
command('traceSource','Trace to Source','跟踪到源','沿所选连线向上游查找输入来源。','蓝色路径表示上游。核对第一个改变信号的模块及其参数。','trace')
command('traceDestination','Trace to Destination','跟踪到目标','沿信号方向高亮下游的接收模块。','检查输出是否接入目标端口。断开的线不会传递信号。','trace')
command('clearTrace','Remove Trace','删除跟踪','退出跟踪模式并恢复画布。','清除高亮不会删除连线和信号记录。','trace')
command('profile','Simulink Profiler','Simulink 分析器','找出占用仿真时间较多的模块或执行阶段。','先查看摘要，再定位执行顺序。示例未计量本机耗时。','analysis')
command('solverProfile','Solver Profiler','求解器探查工具','检查步长、过零和求解器重置事件。','查看事件密集的时段，再检查不连续输入。输出网格与内部步长要分开看。','analysis')
command('performanceAdvisor','Performance Advisor','性能顾问','检查模型设置中影响仿真性能的选项。','先检查模型，再到报告查看本例连线与输入问题。','analysis')
command('quantization','Parameter Quantization Advisor','参数量化顾问','检查有限精度存储造成的参数误差。','先确认目标数据类型，再比较量化前后的值。','analysis')
command('diagnosticsManager','Suppressed Diagnostics Manager','隐藏诊断管理器','按标识与来源管理已隐藏的诊断。','隐藏消息不会消除产生问题的原因。','analysis')
command('dockDiagnostics','Docked Diagnostic Viewer','停靠的诊断查看器','在模型下方查看诊断结果。','检查当前连线和参数，按最先出现的问题修正。','dock')
command('recordCallbacks','Log Callbacks','记录回调','记录模型触发的回调事件。','这里仅演示开关，网页不会执行 MATLAB 脚本。','toggle')
command('callbacks','Callback Tracer','回调跟踪器','按模型和模块查看回调的执行位置。','查看初始化和停止回调的区别。示例没有用户回调。','analysis')
command('solverChecks','Simulink Diagnostics','Simulink 诊断','确定模型异常触发警告还是错误。','求解器、连接和数据有效性分别设置。','@settings:solverChecks')
command('editWarnings','Edit-Time Errors and Warnings','编辑时错误和警告','编辑时在画布显示未接通的端口。','打开后断开连线，观察红色的标记。','toggle')
command('editChecks','Edit-Time Checks','编辑时检查','在运行前检查模型结构。','先解决缺失的模块，再核对连线。','analysis')
command('commentOut','Comment Out','注释掉','暂时排除所选模块。','灰色斜线表示已排除。当前示例需要四个模块，请取消注释后运行。','comment')
command('passThrough','Comment Through','注释直通','使输入绕过选中模块直接到达输出。','本页仅预览中间模块的直通外观，直通可能改变量纲，不能用原模型计算。','comment')
command('uncomment','Uncomment','取消注释','恢复所选模块。','恢复后重新检查连接并运行。','comment')

commands.diagnose={...topicById.diagnose,target:'diagnostic',fields:[]}
command('signalContext','Signal','信号','对当前连线记录数据、查看属性或设置断点。','右击一条已连接的信号，选择信号属性可改名或设置抽取因子。','menu','@signalInfo|@logging|@watch|@addBreak|@breakList|@trace|@portValues')
command('blockContext','Block','模块','查看模块参数、暂时排除模块或修改外观。','双击模块也可编辑参数。选择示波器时双击打开结果窗口。','menu','@blockDialog|@properties|@comment|@formatBrush|@background|@foreground')
command('canvasContext','Diagram','框图','在当前模型中插入组件、整理显示或进入配置。','模型设置负责时间与求解器，模型属性记录回调和描述。','menu','@library|@subsystem|@area|@arrange|@modelOptions|@explorer')
command('blockDialog','Block Parameters','模块参数','修改所选模块的参数。','先核对名称和单位，再应用。取消会放弃尚未应用的数值。','blockDialog')
command('breakMenu','Breakpoint Options','断点选项','按信号设置条件断点，或管理模型的断点。','模型事件依赖实际求解器。本页只执行信号条件和暂停时间。','menu','@addBreak|@zeroCrossing|@finiteEvent|@solverEvent|@breakList|@enableBreaks|@clearBreaks')
command('zeroCrossing','Zero Crossing','过零','当求解器检测到过零事件时暂停。','过零依赖连续求解器的事件检测。教学页仅保存选项，不模拟事件。','toggle')
command('finiteEvent','NaN or Inf Value','NaN 或 Inf 值','遇到非有限值时暂停并定位来源。','检查分母、物性范围和初始条件。本例不会生成内部求解器事件。','toggle')
command('solverEvent','Solver Error','求解器错误','在求解器报告错误时检查当前状态。','本页仍在计算前检查输入与步长，仅展示该开关。','toggle')
command('enableBreaks','Enable or Disable All Breakpoints','启用或禁用所有断点','暂时屏蔽所有信号断点，或恢复它们。','禁用会保留条件。重新启用后下次运行生效。','manageBreaks')
command('clearBreaks','Clear All Breakpoints','清除所有断点','移除已设置的信号断点。','清除后需要手动重新设置，暂停时间独立设置。','manageBreaks')
export const commonSim = 'stopTime mode fast back simulate forward stop'
export const layouts:Record<string,[string,string][]> = {
  Home:[['File','newScript live newFile open goto findFiles'],['Variable','import saveWorkspace clean newVariable openVariable clear'],['Code','favorites timer clearConsole'],['SIMULINK','sim'],['Environment','layout path addons preferences connect parallel'],['Resources','help support feedback learn'],['Panels','workspace command save']],
  Simulation:[['File','create loadModel saveModel printModel'],['Library','library'],['Prepare','logging watch signalTable prepare'],['Simulate',commonSim],['Review Results','inspector logic birds manager scopeView']],
  Debug:[['Performance','performance'],['Diagnostics','diagnostics overlays'],['Tools','trace comment portValues labels'],['Breakpoints','pauseTime addBreak breakList breakMenu'],['Compile','update'],['Simulate',commonSim+' stepOver stepIn stepOut']],
  Modeling:[['Evaluate and Manage','advisor searchModel compare environment'],['Design','dataEditor explorer schedule'],['Setup','settings modelOptions'],['Components',components.map(a=>a[0]).join(' ')],['Move','moveIn moveOut'],['Compile','update'],['Simulate','stopTime mode fast simulate stop'],['Panels','properties']],
  Format:[['Copy and View','formatBrush capture badges'],['Layout','arrange'],['Font and Paragraph','font size bold italic'],['Style','background foreground shadow'],['Diagram','names signals']],
  'Simulink Apps':[['Environment','addons'],['File','appNew'],['APP',apps.slice(0,12).map(a=>a[0]).join(' ')+' gallery tuner manager']],
  Signal:[['Signal','signalInfo logging watch signalTable'],['Trace Signal','traceSource traceDestination clearTrace'],['Debug','portValues addBreak breakList'],['Style','foreground background shadow']],
}
export function ribbonGroups(app:string,tab:string):{group:string,items:Omit<Command,'target'|'fields'>[]}[] {
  const layout = layouts[app==='Simulink' && tab==='Apps'?'Simulink Apps':tab]
  if (layout) return layout.map(([group,keys])=>({group,items:keys.split(' ').map(k=>commands[k]??topicById[k])}))
  const items = Object.values(topicById).filter(t=>t.app===app && t.tab===tab && t.id!=='script')
  if(tab==='Editor') items.unshift(topicById.open,topicById.save)
  return [...new Set(items.map(t=>t.group))].map(group=>({group,items:items.filter(t=>t.group===group)}))
}

const smallGroups = new Set(['Tools','Style','Panels','Breakpoints','Font and Paragraph','Copy and View'])
const smallKeys = new Set(('goto findFiles newVariable openVariable clear timer clearConsole preferences connect parallel support feedback learn '+
  'loadModel saveModel printModel stopTime mode fast searchModel compare environment moveIn moveOut').split(' '))
export function compactTool(group:string,key:string) {
  return smallGroups.has(group)||smallKeys.has(key)
}

// Walk the same menu links that the toolbar renders. A command may have several entry points.
function indexStudioCommands(){
  const index=new Map<string,{command:Command,tab:string,trail:string[]}>()
  function visit(id:string,tab:string,trail:string[]){
    const command=commands[id]
    if(!command||index.has(id))return
    index.set(id,{command,tab,trail})
    for(const field of command.fields){
      if(field.startsWith('@'))visit(field.slice(1),tab,[...trail,command.zh])
    }
  }
  for(const tab of ['Simulation','Debug','Modeling','Format','Apps','Signal']){
    for(const group of ribbonGroups('Simulink',tab)){
      for(const item of group.items)visit(item.id,tab,[group.group])
    }
  }
  return [...index.values()]
}
export const studioIndex=indexStudioCommands()
