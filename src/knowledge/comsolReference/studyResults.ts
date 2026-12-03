import { bottomTabs, builderTabs, fileTabs, materialTabs, plotTabs, preferenceTabs, shareTabs, solverTabs, statisticsTabs, wizardTabs } from '../../comsolMock/comsolRibbonData'
import { comsolSlug, type ComsolReferenceEntry } from '../../models/comsolReference'

const panels = (owner: string, tabs: readonly string[], target: string, explanations: string[]): ComsolReferenceEntry[] => tabs.map((title, i) => ({
  path: owner + '/' + comsolSlug(title), title, zh: explanations[i].split('。')[0],
  summary: explanations[i], en: title + ' · ' + owner.replaceAll('-', ' '), target: target + ':' + title,
}))

export const studyResultEntries: ComsolReferenceEntry[] = [
  ...panels('file', fileTabs, 'file', ['创建模型。选择空白工程或分步配置。', '打开模型。可载入案例、浏览器记录和教学 JSON。', '保存与导出。保留参数和特征序列供以后练习。', '示例模型。比较母排和带流道的预置案例。', '导入文件。可预览所选文件的教学用途。', '偏好设置。调整显示、计算日志和输出默认值。', '快捷键。查看常用操作的键盘入口。', '关于工作台。了解估算与原生模型的边界。']),
  ...panels('output', bottomTabs, 'bottom', ['操作消息。用最近操作确认模型状态。', '运行进度。查看已完成比例或停止当前任务。', '求解日志。依次读出组装、自由度和线性算法。', '收敛曲线。检查每一步的对数相对误差。', '派生值表。查看温度、电流、功率与单位。', '选择列表。在三维视口交叉定位当前几何实体。']),
  ...panels('preferences', preferenceTabs, 'dialog:preferences', ['一般设置。调整默认单位及启动行为。', '用户界面。控制间距和工具提示。', '图形和绘图窗口。选择色表和场景照明。', '文件。设置导出名称与 JSON 缩进。', '多核与集群。配置示意日志中的执行模式与线程。', '结果。调整派生值精度和自动绘图。', '几何。设置内部边界保留和修复容差默认值。', '网格。配置默认单元尺寸与构建后视图。', '安全。管理教学文件导入和覆盖确认行为。', '更新。查看对应发布渠道的本地说明。']),
  ...panels('material-browser', materialTabs, 'dialog:material', ['内置材料。用基础材料组快速配给模型。', '交直流材料。对比材料的电导率。', '传热材料。对比导热率与热容。', '液体与气体。查看流体密度和热物性输入。', '半导体与 MEMS。检查硅和铝的物性。', '用户材料。启动自定义物性条目。']),
  ...panels('mesh-statistics', statisticsTabs, 'dialog:statistics', ['统计摘要。检查单元、顶点和体积比。', '质量直方图。切换质量度量并比较分布。', '域统计。查看各几何域的单元分配。']),
  ...panels('solver', solverTabs, 'dialog:solver', ['一般求解设置。检查容差、迭代上限和缩放。', '非线性耦合。选择依变量联立还是分组。', '线性求解。选择分解法、迭代法和预条件。', '时间步进。设置离散算法及输出时间点。', '日志与输出。设置日志详细程度和数据保留。']),
  ...panels('application-builder', builderTabs, 'dialog:builder', ['表单编辑。修改输入和执行按钮的标题。', '方法编辑。查看或编辑应用操作文本。', '主窗口。预览应用标题及输出区。', '声明。设置应用变量与初值。']),
  ...panels('export-report', shareTabs, 'dialog:share', ['数据输出。选择结果表、参数扫描或收敛数据。', '图像输出。设定文件名和 SVG 背景。', '动画。调整帧数并预览序列。', '报告。控制参数单位和结果摘要。']),
  ...panels('plot', plotTabs, 'settings-tab', ['绘图数据。选择解或采样数据集。', '表达式。改变绘制量、单位或级别数。', '着色与样式。设置色表、透明度和图例。', '绘图选择。限制绘图使用的几何域。']),
  ...panels('wizard', wizardTabs, 'dialog:wizard', ['新建起点。选择自定义建模或现成案例。', '空间维度。选择几何自由度及轴对称方式。', '选择物理场。按模块、接口或变量查找。', '选择研究。把物理场交给合适的求解步骤。']),
  { path: 'study/coupled-and-linear', title: 'Coupled and linear solver roles', zh: '非线性分组与线性求解', summary: '全耦合与分离求解控制变量分组。直接与迭代求解控制每组线性系统采用的算法。两个决策处在不同层次。', en: 'Variable grouping and the linear solve algorithm are independent choices at different levels.', target: 'node:stationary-solver', figure: 'solver' },
  { path: 'results/parameter-sweep-trend', title: 'Parametric sweep trend', zh: '参数扫描趋势', summary: '读取横轴参数和单位，比较各工况的最高温度。固定电阻的教学估算中，功率随施加电压的平方增长。', en: 'Check sweep axis units. With fixed resistance in this estimate, temperature rise follows a quadratic voltage dependence.', target: 'node:sweep-plot', figure: 'sweep' },
]
