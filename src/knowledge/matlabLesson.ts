import { thermalTopics } from './thermalManagement'
import type { Desktop, Draft, Parameter, Topic } from '../models/matlabLesson'

export const initialDraft: Draft = { P: '50', K: '0.8', tau: '20', t0: '5', stop: '100', dt: '0.5' }

export const fields: Record<Parameter, [string, string, string]> = {
  P: ['Final value', 'W', '加热功率。阶跃前为 0，之后恒为 P。'],
  K: ['Gain', 'K/W', '静态热阻。功率每增加 1 W，稳态温升增量等于热阻乘以 1 W。'],
  tau: ['Time constant', 's', '时间常数。阶跃后经过一个 tau，解析温升达到最终值的约 63.2%。'],
  t0: ['Step time', 's', '从此时开始加热，前段温升为零。'],
  stop: ['Stop Time', 's', '记录到此时。曲线末值不一定等于稳态值。'],
  dt: ['Time step', 's', '解析模式只改变采样间距，Euler 模式也改变积分精度。'],
}

export const parameters = Object.keys(fields) as Parameter[]
export const blocks = ['step', 'gain', 'transfer', 'scope'] as const
export const blockFields: Record<string, Parameter[]> = {
  step: ['t0', 'P'], gain: ['K'], transfer: ['tau'], scope: [], settings: ['stop', 'dt'],
}

type Entry = [id: string, name: string, zh: string, help: string, tip: string]
function group(app: Desktop, tab: string, group: string, ...items: Entry[]): Topic[] {
  return items.map(([id, name, zh, help, tip]) => ({ id, app, tab, group, name, zh, help, tip }))
}

export const topics = [
  ...thermalTopics,
  ...group('MATLAB', 'Home', 'File',
    ['open', 'Open', '打开文件', 'Files 中的 heating.m 是本例脚本，heating.slx 对应同一组参数的教学框图。', '选择文件切换视图。这里只显示练习文件，不读取本机目录。'],
    ['save', 'Save', '保存脚本', '把当前参数与温升计算过程下载为 heating.m。', '在 MATLAB 中运行前检查同名变量。脚本使用基础数组运算，无需控制系统工具箱。']),
  ...group('MATLAB', 'Home', 'Variable',
    ['workspace', 'Workspace', '工作区', '这里列出脚本最近一次写入的变量。标量只有一个值，t 和 dT 是等长的行向量。', '点变量名查数值。编辑脚本后要再次运行，才会改变工作区。'],
    ['clear', 'Clear Workspace', '清空变量', '清除工作区中的变量。编辑器中的代码与已画好的图仍保留。', 'clc 只清命令窗口，两者作用不同。再次运行脚本可重建变量。']),
  ...group('MATLAB', 'Home', 'Simulink',
    ['sim', 'Simulink', '打开框图', '同一物理过程也可以按信号的传递顺序搭建。', '从 Step 开始依次检查输入功率、静态增益、热惯性和温升输出。']),
  ...group('MATLAB', 'Home', 'Environment',
    ['layout', 'Layout', '桌面布局', '在 Layout Options 中分别选择文件、工作区和命令窗口。', 'Two Column 恢复本例的双栏布局。窄屏时面板按上下顺序排列。'],
    ['command', 'Command Window', '命令窗口', '左侧文件区的 heating.m 是加热脚本，点开后可以改功率、运行并看温升。heating.slx 用框图展示同一个过程。下方工作区会列出运行生成的变量。', '在 >> 后输入 heating 并回车，再输入 dT(end) 读取最后一个温升值。dT(1) 表示第一个样本。这里只识别示例命令。']),
  ...group('MATLAB', 'Home', 'New',
    ['live', 'New Live Script', '实时脚本', '实时脚本可把代码、格式化文字与输出放在一起。这里用加热案例预览编辑过程。', '打开 Live Editor 和 Insert 了解任务和控件。此处不创建 .mlx 文件。']),
  ...group('MATLAB', 'Plots', 'Line Plots',
    ['plot', 'Plot', '二维折线图', 'plot(t,dT) 按对应下标配对时间与温升，用直线连接样本。', '横轴为经过时间，纵轴为相对初温的变化量。拖动读数游标检查任一样本。'],
    ['stairs', 'Stairs', '阶梯图', '每个采样值保持到下一个采样点，便于看清离散采样间距。', '外观呈阶梯来自绘图方式，热过程本身仍是连续的。'],
    ['scatter', 'Scatter', '散点图', '仅标记实际采样点，不连接相邻样本。', '增大 dt 后重新运行，观察同样时间范围内点数的变化。']),
  ...group('MATLAB', 'Apps', 'My Apps',
    ['designer', 'App Designer', '应用设计器', 'Design View 布置输入框、按钮与坐标区。Code View 给控件添加回调。', '例如把 P 和 tau 绑定到数值框，在运行按钮的回调中更新曲线。这里可切换设计与代码视图，查看示例回调。'],
    ['analyzer', 'Signal Analyzer', '信号分析器', '导入信号后可以按时间浏览、测量与比较。真实应用需要 Signal Processing Toolbox。', '导入向量时应提供采样率 1/dt 或时间向量，否则横轴可能是样本序号。此处用工作区数据演示时域分析。']),
  ...group('MATLAB', 'Editor', 'File',
    ['script', 'heating.m', '脚本编辑器', '加热器打开后，每个时刻物体比环境热多少？先把整个物体看成温度相同的一块材料，初温等于环境温度，环境、热阻和热容保持不变。点代码行可查看它在算什么。', '先点 Run 看曲线。默认功率 50 W、热阻 0.8 K/W，最终比环境高 40 °C。把 tau 从 20 改成 40 再运行，曲线爬升变慢，最终温升不变。']),
  ...group('MATLAB', 'Editor', 'Navigate',
    ['find', 'Find', '查找代码', '按变量名、函数名或注释检索当前脚本，点击匹配项跳到对应行。', '搜索 tau 可以同时找到参数定义和指数计算。'],
    ['go', 'Go To', '转到行', '按行号定位到脚本中的指定语句。', '第 9 行生成采样时间，第 11 行计算每个时刻的温升。']),
  ...group('MATLAB', 'Editor', 'Run',
    ['run', 'Run', '运行脚本', '按顺序定义参数、求温升、绘制曲线。这里用浏览器计算固定脚本的解析响应，末值回显是教学附加信息。', '默认稳态温升为 50 × 0.8 = 40 K。只运行到 100 s，末值会略低于 40 K。'],
    ['section', 'Run Section', '运行当前节', '双百分号划分代码节。先点一行，再运行该节。第二节使用工作区中已有的参数。', '改了参数要先运行第一节。如果只运行第二节，工作区会沿用上一次的参数。'],
    ['break', 'Breakpoints', '断点', '在求解温升前暂停，可先核对工作区的输入变量。', '点此切换普通断点。需要按功率条件暂停时打开 Debugger。Continue 使用暂停时的输入。']),
  ...group('MATLAB', 'Live Editor', 'Code',
    ['liveCode', 'Code', '实时编辑器', '代码区执行计算，文字区解释目的和假设。输出可以与对应的代码段一起阅读。', '本例预览当前脚本。修改数值请返回 Editor，Run 会计算固定脚本。'],
    ['tasks', 'Task', '交互任务', '任务把常见操作封装成可调面板，生成对应的 MATLAB 代码。', '检查所选输入、输出变量和执行顺序。可用任务依赖安装的产品。']),
  ...group('MATLAB', 'Insert', 'Live Editor',
    ['controls', 'Control', '交互控件', '滑块或数值框可以把用户输入传给实时脚本。', '本例控件同步修改输入草稿。点击 Run 后才更新工作区。'],
    ['text', 'Text', '文字和公式', '在计算段前写出变量含义、单位和初始条件，便于复算。', '公式排版用于说明原理，不会自动成为可执行语句。']),
  ...group('MATLAB', 'Editor', 'Debug',
    ['debugger','Debugger','调试器','本例在第 9 行生成时间向量之前检查断点，可先核对六个输入变量。','普通断点每次暂停，条件断点只在指定条件成立时暂停。停止调试不会撤销已执行的赋值。']),
  ...group('MATLAB', 'Variables', 'Selection',
    ['variables', 'Variables', '变量查看器', '把工作区向量按样本展开，逐项核对时间 t、有效加热时间 u 和温升 dT。', '变量保留上次计算的值。t 是从零开始的物理时间，数组下标从 1 开始。'],
    ['stats', 'Statistics', '统计量', '统计每个向量的样本数、最小值、最大值和算术平均值。', 'mean(dT) 给每个样本相同权重，包含阶跃前的零值。它与稳态温升含义不同。']),
  ...group('MATLAB', 'Publish', 'Publish',
    ['report', 'Publish', '发布计算记录', '将脚本、输入条件和输出汇总，方便他人复算。', '先核对当前脚本与上次运行结果。原版默认可发布 HTML，本例导出上次运行的纯文本记录。']),
  ...group('MATLAB', 'View', 'Display',
    ['numbers', 'Line Numbers', '行号', '行号帮助定位代码和错误位置。', '切换行号显示不影响计算。'],
    ['history', 'Command History', '命令历史', '按录入顺序查看本次练习使用过的命令。', '点选一条放回命令行，确认后按回车执行。']),
  ...group('MATLAB', 'Figure', 'Axes',
    ['grid', 'Grid', '网格线', '辅助线用于对齐时间和温升刻度。', '它只改变坐标区显示，与数值步长无关。'],
    ['data', 'Data Tips', '数据提示', '读取曲线上某个样本的横纵坐标。', '在 t0 + tau 处验证一阶响应。若无对应样本，选取能整除 tau、t0 和 stop 的 dt，并确认 stop ≥ t0 + tau。'],
    ['csv', 'Export Data', '导出数据', '把图中当前工况的时间与温升保存为 CSV。', '首列单位 s，第二列单位 K。文件保存已运行的结果，不包含未运行的修改。']),
  ...group('MATLAB', 'Figure', 'Annotate',
    ['annotate','Annotations','图形标注','选择标题和图例的显示方式，保留坐标单位。','标注只影响当前教学图窗，不写回脚本。']),
  ...group('Simulink', 'Simulation', 'File',
    ['new', 'Blank Model', '空白模型', '从空白画布开始，按信号方向添加模块。', '此操作清空教学框图，保留参数。可用 Restore Example 恢复连接。'],
    ['restore', 'Restore Example', '恢复示例', '重新放置四个模块，按功率、稳态温升、动态温升的顺序接线。', '恢复框图保留当前参数。']),
  ...group('Simulink', 'Simulation', 'Library',
    ['library', 'Library Browser', '模块库', '在搜索框里输入 Thermal Mass 或“热质量”，可以找到储存热量的元件。找冷却管路可以搜 Pipe (TL)。TL 表示热液体，MA 表示湿空气。', '前四个模块可以加入加热框图，点击连线可接通或断开。下方按库路径列出其他模块，点选可查看原软件位置、接线和相关练习。']),
  ...group('Simulink', 'Simulation', 'Simulate',
    ['simulate', 'Run', '运行仿真', '沿信号线计算温升，Scope 显示结果。本例支持解析对照与定步长前向 Euler。', '先检查连线和 Stop Time。切换求解方式后再运行，可比较两次结果。'],
    ['stopTime', 'Stop Time', '停止时间', '仿真从 0 s 开始，到指定时刻结束。', '终点必须晚于阶跃时刻。本例采样网格须包含阶跃时刻与终点。']),
  ...group('Simulink', 'Simulation', 'Review Results',
    ['scopeView', 'Open Scope', '示波器窗口', 'Scope 选项卡控制显示，Measurements 用于读取样本和统计量。', '曲线上的 40 K 代表比初始温度高 40 °C。若初温 25 °C，物体此时为 65 °C。本例只记录温升信号，示波器显示最后一次成功仿真的结果。'],
    ['inspector', 'Data Inspector', '仿真数据检查器', '叠加最近两次运行结果，查看相同时间尺度下的温升差异。', '一次只改一个参数，或比较同组参数下的 MATLAB 解析解和 Euler 仿真。']),
  ...group('Simulink', 'Debug', 'Diagnostics',
    ['diagnose', 'Diagnostic Viewer', '诊断查看器', '检查缺少的模块、未接通的端口以及输入参数。', '先处理第一处错误，再重新检查，下游报错可能随之消失。'],
    ['labels', 'Port Data Types', '端口数据类型', '本模型各信号均为实数标量，按双精度浮点数计算。', 'double 表示存储类型，不能说明信号的物理单位。']),
  ...group('Simulink', 'Debug', 'Overlays',
    ['overlays','Information Overlays','信号信息叠加','显示信号维度、类型或采样时间标记，帮助排查连接错误。','本例只有连续标量信号。连续信号也可以由固定步长求解器积分。']),
  ...group('Simulink', 'Modeling', 'Setup',
    ['settings', 'Model Settings', '模型配置参数', 'Solver 管理时间范围与积分步长。Data Import/Export 管理外部输入、状态及输出记录。', '解析对照是本教学页的参考计算。ode1 用当前斜率预测下一步，步长越大通常误差越大。']),
  ...group('Simulink', 'Modeling', 'Design',
    ['properties', 'Property Inspector', '属性检查器', '点选画布模块，检查器会跟随显示该模块的参数。', 'Main 设置数值，Signal Attributes 查看端口信息。这里的修改与脚本输入同步。'],
    ['update', 'Update Model', '更新模型', '运行前检查模型是否具备可计算的连接关系与参数。', '教学检查只覆盖本例的串联拓扑与数值约束，不调用 Simulink 编译器。']),
  ...group('Simulink', 'Format', 'Diagram',
    ['names', 'Block Names', '模块名', '显示或隐藏模块下方的名称。', '图标很相似时保留名称，便于核对模块。'],
    ['signals', 'Signal Names', '信号名', '显示功率、目标温升和实际温升。', 'Gain 后是当前功率对应的稳态温升，Transfer Fcn 后才是考虑热惯性的温升。']),
  ...group('Simulink', 'Apps', 'Analysis',
    ['tuner', 'PID Tuner', 'PID 调节器', '通过被控对象的动态特性整定控制器，通常需要 Simulink Control Design。', '本例只有开环阶跃响应。闭环控温还需要设定值、误差计算、控制器和反馈。本例可查阅整定流程，不会计算或写入 PID 参数。'],
    ['manager', 'Simulation Manager', '仿真管理器', '用于跟踪多次仿真的执行进度和诊断信息。', '扫描热阻时可为各次运行保留独立参数和结果。此处展示最近两次成功运行中的框图记录，不调度并行作业。']),
  ...group('Simulink', 'Block', 'Sources',
    ['step', 'Step', '阶跃输入', 'Step time 之前输出 Initial value（本例固定 0 W），到达该时刻后输出 Final value。', '将默认的 50 W 改成 100 W，保持热阻不变，稳态温升将翻倍。']),
  ...group('Simulink', 'Block', 'Math Operations',
    ['gain', 'Gain', '增益', '输入功率乘以热阻 K，得到对应的稳态温升。模块本身不引入延迟。', '单位换算为 W × K/W = K。这里变量 K 代表热阻，单位中的 K 代表开尔文。']),
  ...group('Simulink', 'Block', 'Continuous',
    ['transfer', 'Transfer Fcn', '传递函数', '分子系数 [1]，分母系数 [tau 1]，按 s 的降幂排列，表示 1/(tau·s + 1)。', '初始状态为零。增大 tau 会减慢响应，直流增益仍为 1。不要把分母写成 [1 tau]。']),
  ...group('Simulink', 'Block', 'Sinks',
    ['scope', 'Scope', '示波器', '沿时间轴显示模块输入端的温升，观察上升过程和末值。', 'Scope 只观察信号，不反馈控制加热功率。修改参数后需重新运行。']),
]

export const topicById = Object.fromEntries(topics.map(topic => [topic.id, topic]))

export const lesson = [
  ['script', '打开 heating.m，核对功率与热阻。'],
  ['run', '运行脚本，读取末值与稳态值。'],
  ['command', '输入 dT(end) 检查最后一个样本。'],
  ['step', '切换到框图，检查阶跃开始时刻。'],
  ['gain', '把增益与脚本中的热阻对应起来。'],
  ['transfer', '查看分母中时间常数的位置。'],
  ['settings', '选择 ode1，保持其他参数不变。'],
  ['simulate', '运行框图，查看 Scope 输出。'],
  ['inspector', '比较解析解与离散近似的差异。'],
]

export const lines: { code: string, key?: Parameter, id: string, note: string }[] = [
  { code: '%% 输入参数', id: 'section', note: '第一节给六个标量赋值。分号抑制命令窗口回显。' },
  ...parameters.map(key => ({ code: key + ' = ', key, id: key === 'K' ? 'gain' : key === 'tau' ? 'transfer' : key === 'P' || key === 't0' ? 'step' : 'settings', note: fields[key][2] })),
  { code: '%% 计算与绘图', id: 'section', note: '第二节读取已有变量，计算解析响应。' },
  { code: 't = 0:dt:stop;', id: 'settings', note: '冒号从 0 开始按 dt 生成时间向量。本例要求 stop 是 dt 的整数倍。' },
  { code: 'u = max(t - t0, 0);', id: 'step', note: '逐点取较大值。加热前经过的有效时间为零，避免指数项向负时间外推。这里的 u 是加热时长，单位 s，并非功率信号。' },
  { code: 'dT = K*P*(1 - exp(-u/tau));', id: 'transfer', note: '指数项从 1 衰减到 0，温升从 0 逐渐接近 K×P。exp 对向量逐项计算。' },
  { code: 'plot(t,dT); grid on', id: 'plot', note: '按时间顺序连接样本并显示网格。' },
  { code: "xlabel('Time (s)'); ylabel('ΔT (K)');", id: 'scope', note: '标记横轴时间与纵轴温升。温升为相对值，不能直接当作绝对温度。' },
]

export function scriptText(draft: Draft) {
  return lines.map(({ key, code }) => key ? code + draft[key] + ';  % ' + fields[key][1] : code).join('\n')
}
