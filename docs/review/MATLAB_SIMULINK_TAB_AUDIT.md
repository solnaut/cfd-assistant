# MATLAB 与 Simulink 教学工作台复查

## 2026 年 12 月 23 日 · Simscape 热管理库

在 Simulink → 仿真 → 库浏览器中搜索模块。点击名称后，参数窗口在原画布上打开。点字段或端口，右栏显示解释。切换中英文不会改变参数标识。专题仍从独立教学入口进入。

在本机 R2026a 的独立临时模型里，依次打开了本站目录对应的 200 个原版模块参数窗口。按库路径、模块名和库标识匹配，核对窗口内容与初始分组。35 个窗口额外检查了绘图、故障或实用工具入口。没有打开用户工程或运行热仿真。详见[模块对照明细](./SIMSCAPE_R2026A_MODULES.md)。

195 个物理模块和 3 个实用工具共收录 5,578 条参数定义，含各模式的备选项和不同模块重复使用的字段。3 个实用工具收录求解器配置的 28 项、Simulink-PS 转换器的 6 项和 PS-Simulink 转换器的 3 项，未将内部掩码变量全部当作可见控件。另读取 PID Controller 的 165 项和 Relay 的 11 项对话框参数，这些参数中有些仅在特定状态下使用。原教学案例的开启点 40、关闭点 35 和离散 PI 设置仍可用于练习，打开窗口时使用本机模块默认值。

### 参数窗口与属性窗口

- 左键点模块名打开参数。物理模块可在“设置”和“描述”之间切换。点击参数左边的箭头可查看可配置性。原版中允许修改配置时机的 4,487 项提供编译时和运行时选择。
- 勾选自动应用后，下拉框和复选框更改立即保存。编辑数值后可按回车或转到参数区内的另一控件。取消只撤销未应用的改动。关闭自动应用后用“确定”或“应用”统一保存。
- 右键点模块名，选择“属性”。常规页可以设置标记、描述和优先级。模块注解页用右箭头插入标记。回调页按事件分别保存文本，不执行代码。
- 切换“显示全部字段”可查找当前模式下隐藏的字段。带星号的行及其单位选择器不可编辑。搜索框、端口说明和练习值保存按钮是本站附加操作。

| 在库内搜索 | 操作与核对要点 |
|---|---|
| [Thermal Mass](https://www.mathworks.com/help/simscape/ref/thermalmass.html) | 质量类型改为可变，检查 Mdot、Tin 和最小质量。展开初始目标设置初始质量与温度，标称值单独设置 |
| Pipe (TL) | [基础库](https://www.mathworks.com/help/simscape/ref/pipetl.html)和 [Fluids 库](https://www.mathworks.com/help/hydro/ref/pipetl.html)分别保存练习值。后者切换到矩形截面可输入宽、高 |
| Parallel Channels | 默认 4 条冷却流道。将 Battery Connectivity 改为双面，核对第二面热节点参数与 Side2 端口 |
| Battery Equivalent Circuit | 选择集总热容后检查 H 端口。切换到沿高度分布的热模型后检查 HDist |
| [Heat Exchanger (TL-MA)](https://www.mathworks.com/help/hydro/ref/heatexchangertlma.html) | 打开壁面热容，检查质量和比热容。分别选择液体侧和湿空气侧的流道、压降和传热模型，切换初始湿度的指定方式 |
| Condenser Evaporator (2P-MA) | 将两相侧的初始状态从温度切换为干度，检查温度输入隐藏、干度输入出现 |
| [Solver Configuration](https://www.mathworks.com/help/simscape/ref/solverconfiguration.html) | 勾选“使用局部求解器”，选择“分区”，再将存储方法改为“穷举”，此时出现分区内存预算。展开 Multibody，单独切换其中的局部求解器，检查两处采样时间互相独立 |
| Solver Configuration 的线程设置 | 选择后向欧拉，取消“在运行时求解不定方程”，勾选固定成本迭代，检查函数计算最大线程数。线性代数改为稀疏后，在另一行填写线程数的指数 |
| Simulink-PS Converter | 单位和输入处理两组初始展开。先选输入和前两个导数，核对附加端口。改为对输入滤波并计算导数，核对滤波阶数和以秒为单位的时间常数 |
| PS-Simulink Converter | 检查向量格式、输出信号单位和仿射转换。温度测量要区分绝对温度与温差 |
| Check Valve (2P) | 在建模选项中切换液态和气态，核对两套阀门参数化选项。建模选项用于描述阀门的设计工况 |
| Thermal Liquid Settings (TL) | 展开密度分组，点击输入框旁的省略号，检查二维表。需要恢复时选择“恢复默认值” |
| PID Controller | 从连续时间切换到离散时间，检查采样时间。转至饱和页，启用输出限制后检查上下限和抗积分饱和方式 |
| Relay | 初始开启点与关闭点均为 eps。可练习上限 40、下限 35，再反过来输入检查错误提示 |

### 证据与限制

求解器和两个转换器的字段、初值与中英文标签对照本机 nesl_utility 库和语言资源。求解器依赖关系同时参考 [MathWorks 求解器配置说明](https://www.mathworks.com/help/simscape/ref/solverconfiguration.html)。不同版本的分区方法选项存在差异，此处保留本机 R2026a 中有中英文界面标签的稳健仿真和快速仿真。未在原版逐项运行所有求解器组合。

运行 `npm.cmd run test -- src/tests/localR26Audit.test.ts src/tests/installedThermal.test.tsx` 可复查字段显示、端口、配置时机和应用与取消行为。回放数据来自独立模型中对 195 个物理模块的 4,720 组实际配置。逐组比对字段显示状态，含初始目标。相同观察值用于整理显示规则和回放检查，回放验证了这些已采集配置的转换结果。5,541 个物理模块参数中，有 5,538 个在至少一种被测配置中出现过。未观察到显示的三项为电池等效电路中的 CurrentDirectionality，以及湿空气四通三位换向阀中的 C_const_PT 和 B_crit_const_PT。原版电池源文件把前一项列为内部参数，后两项的触发方式尚未验证。没有穷举全部组合，也没有将没有观察过的组合计为通过。

本机从 27 个模块提取 115 个长表默认表达式，只按文本读取。可在项目根目录用 `python -X utf8 scripts/read-simscape-tables.py D:/software/matlab` 刷新。本机表格保存在 Git 忽略的 `tables-*.local` 文件，供本机根路径构建使用。Pages、原生安装包及 CI 构建不带本机表格。实测本机根路径构建能找到 115 项完整表达式，使用 /cfd-assistant/ 作为基路径另行构建时找到了 0 项。未载入的长表用省略号表示。

在 1366 × 805 的中文生产构建中逐个触发 200 个目录按钮，核对窗口名称、右侧讲解、原画布保留、弹窗与右栏边界以及页面横向溢出，200 个入口均通过。另对 200 个入口逐个打开属性窗口，切换常规、模块注解和回调页。核对本机 115 个长表字段都已载入。该项检查没有遍历每个窗口内所有参数组合。

**对照边界**　范围是本站目录中的 200 个模块。窗口大小、字体、额外教学控件和部分字段分组有差异，部分字段保留英文。模块参数界面的端口联动只覆盖已实现的场景。绘图页只能预览可解析的数值矩阵列，专业曲线、三维物性图和实时脚本未接入原版引擎。故障配置和控制器参数只保留在当前网页练习中。数值与单位分别保存，不执行物理求解、自动整定或写回本机模型。未逐像素验证整套 MATLAB 和 Simulink 的所有选项卡、子对话框和第三方工具箱。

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
- 当前教学工具条 16 个页签场景有 166 个按钮位置，含重复出现的命令。统计包括上下文和重复显示的运行按钮，不代表原版覆盖比例。表中后续的登记项沿用原教学目录口径，额外工具条命令另行登记。
- 下级菜单、支持服务和扩展应用有部分只能选择或预览。库参数不写回本机或接入求解器。四块加热模型、单独的热管理练习和组件外观预览各自独立。模型快照只保留在当前页面内。

### 2026 年 12 月 23 日的下级窗口复查

| 操作 | 核对结果 |
|---|---|
| 仿真 → 准备 → 信号编辑器 | 编辑阶跃时间与功率。应用会校验时间网格，取消会保留原参数 |
| 调试 → 性能 → 求解器探查工具 | 可切换步长、过零、求解器重置。实际求解器事件和 CPU 时间没有采集 |
| 调试 → 诊断 → 诊断查看器 | 可筛选来源和消息，检查四块模型的连接和输入 |
| 建模 → 模型资源管理器 → 编辑 → 模型属性 | 选择回调、描述、外部数据。回调仅作文本预览 |
| 建模 → 模型设置 | 应用后继续修改，取消、右上角关闭或 Esc 恢复到最后一次应用的值。直接从工具条运行使用当前输入 |
| 格式 → 格式刷 | 先选一个模块，调整样式，点格式刷再点目标模块。相邻模块的样式保持不变 |
| APP → 全部 APP → 参数估计器 | 选测量信号和待估参数，结果页展示输入。没有调用外部产品执行估计 |
| 双击 Gain 或右击模块 → 模块参数 | 增益及信号、参数、乘法设置可分开查看。仅主参数接入本例计算 |
| 右击信号 → 信号属性 | 按信号保存名称、记录选项、抽取、点数、测试点和说明。记录页对上次完整结果做抽取 |
| 右击空白处 → 模型设置菜单 | 可进入模型设置、模型属性和引用模型设置 |
| 查控件 → 求解器探查工具 | 在其他选项卡也能找到调试菜单的子项，查看路径并打开窗口 |

用默认示例对照断点。在目标温升 K·P 上设 ≥ 20 K，首次命中为 5 s。清除该断点，改在实际温升 ΔT 上设同一条件，首次命中为 19 s。前者随输入阶跃跳变，后者随热惯性逐渐上升。网页先完成整段计算，再定位首次命中的输出采样点。原程序支持的时间步内部暂停与求解器事件未在网页实现，详见 [MathWorks 断点列表](https://www.mathworks.com/help/simulink/slref/breakpointslist.html)。

### 本轮网页交互检查

在 1366 × 805 中文界面和 1920 × 1080 英文界面各执行一次下表检查。依次返回 Simulink、选择页签、点击工具条控件。检查工具条是否超宽，每次点击后核对主页面没有横向溢出、右栏仍有说明、弹窗没有遮挡右栏，且工作区没有打开整页热管理讲解。此项检查只验证页面去向和说明区的存在，不能证明每个下拉选项与原软件一致。

| 仿真 | 调试 | 建模 | 格式 | APP | 信号 | 合计 |
|---|---|---|---|---|---|---|
| 21 | 22 | 25 | 13 | 17 | 13 | 111 |

在 1366 × 805 中文界面另行点击下列 12 个菜单的 81 个选项，检查操作后说明区可见、页面无横向溢出、子窗口不覆盖说明区。重复入口按位置计数。

| 页签 | 菜单与选项数 |
|---|---|
| 仿真 | 新建 9、准备 14、添加查看器 3、仿真模式 3 |
| 调试 | 诊断 9、性能 3、跟踪信号 3、注释 3、断点选项 7 |
| 建模 | 环境 4、模型设置菜单 3 |
| APP | 全部 APP 20 |

运行 `npm.cmd run test -- src/tests/simulinkStudio.test.tsx` 可复查信号取值、记录与断点、右键入口、双击、格式复制、配置回滚及多级查找。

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

1. 在 Simulink 进入 Simulation → Library Browser，按英文名搜索。本站按库路径列出模块。点选后查看模块窗口与右侧说明。安装的产品不同，能看到的库也会不同。
2. 例如 [Thermal Mass](https://www.mathworks.com/help/simscape/ref/thermalmass.html) 在 Simscape → Foundation Library → Thermal → Thermal Elements。[Pipe (TL)](https://www.mathworks.com/help/simscape/ref/pipetl.html) 在 Simscape → Foundation Library → Thermal Liquid → Elements。[Centrifugal Pump (TL)](https://www.mathworks.com/help/hydro/ref/centrifugalpumptl.html) 在 Simscape → Fluids → Thermal Liquid → Pumps & Motors。
3. 原有 26 个模块的教学说明与新参数窗口配套使用。库内练习值与右侧简化练习的输入各自独立。当前可搭接的框图仍限于四个信号模块。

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

在仓库根目录执行 `npm.cmd run test -- src/tests/matlab` 复查登记项、工具跳转、逐级点选、说明、搜索目标、数值和操作状态。这条命令检查网页交互。原版窗口与字段核对见文首的本机记录。未做整个桌面的逐像素比对或热模型求解验证。
