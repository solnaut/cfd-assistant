# MATLAB 与 Simulink 教学工作台复查

## 本机 R2026a 对照记录

2026 年 12 月 22 日以本机 MATLAB 26.1.0.3203278 中文版为参照。只观察原有窗口，另用独立进程打开临时空模型 TeachingUI26，切换五个常驻选项卡。临时模型没有保存或运行。没有复制原版图标或把界面截图放入网页。

### 可以按哪些路径复查

| 位置 | 操作 | 网页应有的反应 |
|---|---|---|
| MATLAB 主页 | 选择绘图、APP，再返回主页 | 只换工具条。打开脚本后才有编辑器 |
| Simulink 仿真 | 展开新建或准备 | 在画布上方打开菜单，选空白模型才重置框图 |
| 调试 | 诊断 → 诊断查看器 | 显示示例连接和参数检查结果 |
| 建模 | 模型资源管理器 | 三栏显示层次、对象、属性，选择 Gain 可查看属性 |
| 建模 | 模型设置菜单 → 模型设置 | 打开配置参数窗口，左侧选择求解器、诊断或数据导入与导出 |
| 格式 | 字体、字号、粗体、斜体、背景 | 在画布上查看样式变化 |
| APP | 全部 APP | 搜索应用，查看工作区预览 |
| 信号 | 选择连线旁的三角形 | 出现信号上下文页，可查看信号表。点击虚实线本身仍切换连接 |
| 库浏览器 | 搜索 Thermal Mass 后点选 | 在原画布上显示参数窗口，右栏解释用途、接线、字段与错误。应用后保存本次练习值，取消放弃未应用的改动 |
| 右侧查控件 | 搜索热阻预算 | 右侧显示相关知识，不替换原图 |
| 本站教学 | 热管理讲解、冷板算例 | 仅通过独立教学入口浏览专题和练习。专业知识按主题分为 15 讲 |

### 对照范围

- MATLAB 主页在本机查看过。绘图、APP、编辑器等按现有练习提供部分功能。开局保留左侧文件与工作区、右侧命令行窗口以及底部命令行入口。侧边说明可收起。参见 [MATLAB 桌面布局](https://www.mathworks.com/help/matlab/matlab_env/change-the-desktop-layout.html)。
- Simulink 以本机仿真、调试、建模、格式、APP 五页为主要依据。还看过选中连线时出现的信号页签、部分下拉菜单、展开的 APP 库、模型资源管理器。参见 [Simulink Editor](https://www.mathworks.com/help/simulink/slref/simulinkeditor.html)和[模型资源管理器](https://www.mathworks.com/help/simulink/slref/modelexplorer.html)。信号页内部命令按教学操作组织，未对其每个按钮实测。
- 本机原有配置参数窗口显示默认工具链未注册错误。未更改用户的 MATLAB 路径、工具链、已有模型或窗口。网页配置窗口按常用参数组织，未与本机正常配置窗口逐像素比对。
- 当前教学工具条 16 个页签场景有 158 个按钮位置，去重后 136 个命令。统计包括上下文和重复显示的运行按钮，不代表原版覆盖比例。表中后续的登记项沿用原教学目录口径，额外工具条命令另行登记。
- 下级菜单、支持服务和扩展应用有部分只能选择或预览。库参数不写回本机或接入求解器。四块加热模型、单独的热管理练习和组件外观预览各自独立。模型快照只保留在当前页面内。

### 本轮网页交互检查

在中文版构建产物中，依次返回 Simulink、选择下表中的页签、点击工具条控件。每次点击后检查右栏仍有说明，且工作区没有打开整页热管理讲解。此项检查只验证页面去向和说明区的存在，不能证明每个下拉选项与原软件一致。

| 仿真 | 调试 | 建模 | 格式 | APP | 信号 | 合计 |
|---|---|---|---|---|---|---|
| 21 | 21 | 25 | 13 | 17 | 6 | 103 |

运行 `npm.cmd run test -- src/tests/matlabR26.test.tsx` 可复查库浏览器。测试逐个搜索 26 个模块，核对弹窗名称、右栏用途、设置说明、操作提示及原画布是否保留。另用 Thermal Mass 检查先应用质量值、再更改并取消时是否保留已应用的值。

## 初版问题

- 原测试能证明 14 个一级标签能打开，并且工具按钮存在。没有逐页验证后续选项。
- 四个 Apps 入口只有右栏简介。Layout 只能整体折叠，Publish 立即下载文本，均缺少选择过程。
- 模型配置只展示三个入口，导入导出和诊断各只有一个按钮。模块共用两页，缺少增益参数属性、状态属性等说明。
- Scope 没有独立的测量页。Data Inspector 只有叠图，不能分开检查记录或判断是否适合逐点比较。

## 逐项核查表

| 工作区 | 入口或上下文 | 登记项 | 已覆盖的后续操作 | 仍有限制 |
|---|---|---:|---|---|
| MATLAB | Home | 8 | 练习文件、脚本下载、工作区、命令行、面板选择与恢复、Simulink、实时脚本预览 | 不读取本机目录，不创建 .mlx |
| MATLAB | Plots | 3 | 折线、阶梯、散点，切换图窗读样本 | 只画 t 和 dT |
| MATLAB | Apps | 2 | App Designer 设计与代码视图、回调和初始化，Signal Analyzer 时间信息与统计 | 只演示案例，不能生成应用或进行频域分析 |
| MATLAB | Editor | 7 | 查找和行号定位、运行节、普通与条件断点、调用栈 | 固定脚本，第 9 行单一断点，错误断点只讲解 |
| MATLAB | Live Editor | 2 | 代码和输出切换、绘图和平滑任务说明 | 平滑示例未执行 |
| MATLAB | Insert | 2 | 通过滑块或数值框改功率，查看热平衡方程 | 仅修改练习参数 |
| MATLAB | Variables | 2 | 分页查看向量及统计量 | 数据只读 |
| MATLAB | Publish | 1 | 输出设置与代码执行说明，下载最近记录 | 只导出 TXT，不运行原版发布引擎 |
| MATLAB | View | 2 | 切换行号和复用命令历史 | 仅本次练习 |
| MATLAB | Figure | 4 | 网格、数据提示、CSV、标题和图例 | 没有完整图形对象检查器 |
| Simulink | Simulation | 7 | 空白框图、本站恢复示例、模块库、运行、停止时间、示波器、数据检查器 | 只支持四模块固定串联 |
| Simulink | Debug | 3 | 连接和输入检查、类型、维度与采样时间标记 | 不调用原生编译器 |
| Simulink | Modeling | 3 | 八组配置、属性检查器、更新检查 | 只执行解析对照与 ode1，硬件及代码生成等只讲解 |
| Simulink | Format | 2 | 模块名和信号名显隐 | 不包含完整排版工具 |
| Simulink | Apps | 2 | PID 整定流程和结果说明、仿真记录和详情 | 无闭环整定、参数写回和并行任务 |
| Simulink | 模块库与画布 | 4 | Step、Gain、Transfer Fcn、Scope 分模块查看参数与端口 | 高级属性仅供理解，不能任意增减模型阶数 |
| 本站教学 | 分析与验证 | 4 | 热设计、数据辨识、温度场、验证与优化 | 不运行 MATLAB 脚本或有限元求解器 |
| 本站教学 | 系统建模 | 9 | 冷板案例、物理网络、热网络、风冷、液冷、热泵与空调、电池、电驱与电子、温度控制 | 用简化模型复算，不加载原生模型或调用 Simscape |

## 热管理专题

打开本站的“热管理讲解”或“冷板算例”。“专业知识”按能量守恒、热阻与热容、传热、流动、部件和控制组织成 15 讲，每讲包含直观解释、数字例子和可验证的操作。

### 从原软件查找

1. 在 Simulink 进入 Simulation → Library Browser，按英文名搜索。本站按库路径列出 26 个与热管理相关的模块。点选后查看模块窗口，右侧给出原理、接线和文档链接。安装的产品不同，能看到的库也会不同。
2. 例如 [Thermal Mass](https://www.mathworks.com/help/simscape/ref/thermalmass.html) 在 Simscape → Foundation Library → Thermal → Thermal Elements。[Pipe (TL)](https://www.mathworks.com/help/simscape/ref/pipetl.html) 在 Simscape → Foundation Library → Thermal Liquid → Elements。[Centrifugal Pump (TL)](https://www.mathworks.com/help/hydro/ref/centrifugalpumptl.html) 在 Simscape → Fluids → Thermal Liquid → Pumps & Motors。
3. 26 个模块按用途列出部分参数或端口。热网络 10 项区分参数默认值和端口方向，另外 16 项使用教学示例值。模块文档默认值与右侧简化练习的输入各自独立。库浏览器中这 26 个模块用于定位与讲解，当前可搭接的框图仍限于四个信号模块。

### 接线容易混淆的地方

| 元件 | 方向或定义 | 快速核对 |
|---|---|---|
| [受控温度源](https://www.mathworks.com/help/simscape/ref/controlledtemperaturesource.html) | S = TB − TA | A 接 0 K 参考点，S 输入 298.15 K，B 端为 25 °C |
| [温度传感器](https://www.mathworks.com/help/simscape/ref/temperaturesensor.html) | Difference 输出 TA − TB | A 为 40 °C、B 为 25 °C，读数为 15 K |
| [受控热流源](https://www.mathworks.com/help/simscape/ref/controlledheatflowratesource.html) | 正热流从 A 到 B | 给物体加热，物体接 B |
| [热流率传感器](https://www.mathworks.com/help/simscape/ref/heatflowratesensor.html) | 串联，A 到 B 为正 | 负值表示热流与规定方向相反 |

### 专题清单

共 13 个专题、33 组选项、91 条子项。每条提供原理、设置与检查、常见误区和关联练习。15 个可改参数的练习由不同子项共用，计算范围以练习标题、公式和假设为准。英文名称中既有原软件模块名，也有教学概念。

| 专题 | 子项数 | 重点检查 |
|---|---:|---|
| 热设计 | 9 | 区分损耗、面热流和体热源，检查占空比、热阻预算、热惯性、相变储热、热管和热电制冷 |
| 辨识与数据 | 6 | 对齐测量时间，确定阶跃起点和稳态温升，区分单阶与多阶热路 |
| 温度场 | 6 | 设置材料、热边界和网格，提取温度并核对 CFD 数据传递 |
| 验证与优化 | 5 | 检查能量残差、热点、测量偏差、参数扫描和故障工况 |
| 冷板案例 | 4 | 沿发热、流体、热点、泵耗逐步核算，同一组输入跨步骤保留 |
| 物理网络 | 7 | 区分物理连接和信号，检查转换、初始条件、求解器与记录 |
| 热网络 | 10 | 确认热源方向、热容、导热、对流、辐射与传感器接法 |
| 风冷 | 5 | 区分风机标称风量与系统工作点，检查风道、自然对流、散热器和换热器 |
| 液冷 | 9 | 检查介质、边界、泵管阀、冷板、并联分流和板式换热器 |
| 热泵与空调 | 8 | 识别循环部件、两相工质与湿空气，区分循环和系统能效 |
| 电池热管理 | 8 | 区分欧姆热、极化热和熵热，检查组包、界面、预热、限功率与热失控模型边界 |
| 电驱与电子 | 7 | 核对开关损耗、热阻网络、封装散热、电机损耗图、水套和辅件 |
| 温度控制 | 7 | 检查反馈符号、执行器饱和、积分限制、传感器延迟和模式切换 |

### 两个可复算的检查点

- **冷板算例**。默认 96 串 4 并，整包 100 A，各支路均流，每个单体内阻 2 mΩ。每个单体产生 1.25 W 欧姆热，整包共 480 W。假设全部传给冷却液，质量流量 0.1 kg/s，比热 4000 J/(kg·K)，入口 25 °C，故出口为 26.2 °C。用平均液温 25.6 °C 和整包等效热阻 0.03 K/W 估计热点为 40 °C。液体密度取 1000 kg/m³，回路压降 50 kPa，总效率 0.5，泵输入为 10 W。改变流量时需重新核对压降和热阻，热点估算无法给出局部温度分布。
- **温度控制 → 反馈 → PID Controller**。本练习只用 PI，以温度减目标温度为误差，输出正值表示制冷。每秒采样，执行器限幅并采用条件积分。默认目标 45 °C，维持目标需 50 W 制冷。峰值约 47.5751 °C，600 s 末值约 45.0782 °C，延长至 1000 s 后仍高约 0.00086 K。稳态能力充足不能保证峰值满足要求。将制冷上限改为 20 W，检查能力不足提示。

相关原理与原软件操作可参阅 MathWorks 的[热液体建模](https://www.mathworks.com/help/simscape/ug/thermal-liquid-modeling-workflow.html)、[电池热管理](https://www.mathworks.com/help/simscape-battery/thermal-management-system.html)、[整车热管理](https://www.mathworks.com/help/hydro/ug/sscfluids_ev_thermal_management.html)和 [PID 控制器](https://www.mathworks.com/help/simulink/slref/pidcontroller.html)。上述数字来自本站教学输入。

## 解释与计算核对

- 单热容、恒定环境温度、恒定热阻和热容、初始温升为零。热阻 K 的单位为 K/W，热容 C 的单位为 J/K，时间常数 tau = K·C。单独改变 K 并保持 tau 不变，也改变了对应的 C。
- Step 输出功率，Gain 输出目标稳态温升，Transfer Fcn 的分母为 [tau 1]，Scope 读取实际温升。脚本中的 u 表示加热时长。参考 [Step](https://www.mathworks.com/help/simulink/slref/step.html)、[Gain](https://www.mathworks.com/help/simulink/slref/gain.html) 和 [Transfer Fcn](https://www.mathworks.com/help/simulink/slref/transferfcn.html)。
- 默认输入下，5 s 开始加热，25 s 时温升约 25.2848 K，100 s 时约 39.6539 K，稳态极限为 40 K。读末值时须看时间范围。
- [ode1](https://www.mathworks.com/help/simulink/ug/fixed-step-solvers-in-simulink.html) 按前向 Euler 更新。教学页要求步长不超过时间常数以保持单调，并要求终点及阶跃落在采样点上。解析对照由网页直接计算。这里的输入限制和解析选项只适用于本案例。
- [数据检查器](https://www.mathworks.com/help/simulink/ug/how-the-simulation-data-inspector-tool-compares-time-series-data.html) 在原软件中支持同步与插值。教学页只比较同网格记录，采用绝对温差容差。两次记录均可来自同一种计算方法，通过容差并不验证物理模型。

## 复核入口

- [桌面布局](https://www.mathworks.com/help/matlab/matlab_env/change-the-desktop-layout.html)、[断点](https://www.mathworks.com/help/matlab/matlab_prog/set-breakpoints.html)、[实时任务](https://www.mathworks.com/help/matlab/matlab_prog/add-live-editor-tasks-to-a-live-script.html)、[发布选项](https://www.mathworks.com/help/matlab/matlab_prog/specifying-output-settings-for-publishing.html)。
- [应用回调](https://www.mathworks.com/help/matlab/creating_guis/write-callbacks-for-gui-in-app-designer.html)、[信号时间信息](https://www.mathworks.com/help/signal/ug/edit-time-information-in-the-signal-analyzer-app.html)、[PID Tuner](https://www.mathworks.com/help/slcontrol/ug/designing-controllers-with-the-pid-tuner.html)、[仿真管理器](https://www.mathworks.com/help/simulink/slref/simulationmanager.html)。
- [示波器](https://www.mathworks.com/help/simulink/slref/scope.html)、[信号属性](https://www.mathworks.com/help/simulink/ug/displaying-signal-properties.html)、[导入与记录](https://www.mathworks.com/help/simulink/gui/data-import-export-pane.html)、[连通性诊断](https://www.mathworks.com/help/simulink/gui/diagnostics-pane-connectivity.html)。

在仓库根目录执行 `npm.cmd run test -- src/tests/matlab` 复查登记项、工具跳转、逐级点选、说明、搜索目标、数值和操作状态。测试对象是网页教学版，未用已授权的 MathWorks 桌面软件做逐像素比对或原生运行验证。
