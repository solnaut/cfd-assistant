import {
  getCalculatorFormulaEntries,
  getFormulaVariables,
} from '../calculators/formulas'
import {
  calculatorCatalog,
  calculatorCategories,
} from '../calculators/registry'
import { fluentExplanationById } from '../fluentMock/fluentExplanations'
import { labelIn } from '../fluentMock/fluentLanguage'
import { fluentMockLayout } from '../fluentMock/fluentLayoutData'
import { troubleshootingCases } from '../fluentMock/fluentTeachingExtras'
import { meshingControlCatalog } from '../fluentMock/meshing/meshingData'
import {
  meshingExplanations,
  meshingTroubleshootingCases,
} from '../fluentMock/meshing/meshingExplanations'
import { solutionTuiCatalog } from '../fluentMock/state/fluentTuiCommands'
import { energyTopics, getEnergyCourse } from '../knowledge/energyPower'
import { energyTopicBriefs } from '../knowledge/energyPower/topicBriefs'
import { diagnosisPaths } from '../knowledge/cfdPractice'
import { comsolSteps } from '../knowledge/comsolLesson'
import { comsolReferenceEntries, comsolReferenceLink } from '../knowledge/comsolReference'
import { icepakCase, icepakResultViews, icepakSteps } from '../knowledge/icepakLesson'
import { icepakReferenceEntries, icepakReferenceLink } from '../knowledge/icepakReference'
import { ansysMeshingSteps } from '../knowledge/ansysMeshingLesson'
import { ansysMeshingReference } from '../knowledge/ansysMeshingReference'
import { spaceclaimSteps } from '../knowledge/spaceclaimLesson'
import { spaceclaimReference } from '../knowledge/spaceclaimReference'
import { cfdPostSteps } from '../knowledge/cfdPostLesson'
import { cfdPostReference } from '../knowledge/cfdPostReference'
import { panes } from '../knowledge/matlabPanes'
import { topics, topicById } from '../knowledge/matlabLesson'
import { tecplotSteps } from '../knowledge/tecplotLesson'
import { tecplotReference } from '../knowledge/tecplotReference'
import { starCcmSteps } from '../knowledge/starccmLesson'
import { starccmReference } from '../knowledge/starccmReference'
import { thermalLabs } from '../knowledge/thermalLabs'

export type GlobalSearchCategory =
  | 'all'
  | 'knowledge'
  | 'solution'
  | 'meshing'
  | 'icepak'
  | 'comsol'
  | 'spaceclaim'
  | 'ansys-meshing'
  | 'starccm'
  | 'cfd-post'
  | 'tecplot'
  | 'matlab'
  | 'toolkit'
  | 'calculator'
  | 'formula'
  | 'troubleshoot'
  | 'tui'

export interface GlobalSearchAction {
  kind:
    | 'solution-locate'
    | 'solution-troubleshoot'
    | 'solution-tui'
    | 'meshing-task'
    | 'meshing-troubleshoot'
    | 'meshing-tui'
    | 'formula-query'
  value: string
}

export interface GlobalSearchItem {
  id: string
  category: Exclude<GlobalSearchCategory, 'all'>
  title: string
  subtitle?: string
  location: string
  summary: string
  to: string
  action?: GlobalSearchAction
  keywords: string[]
}

export interface GlobalSearchHit {
  item: GlobalSearchItem
  score: number
}

export const OPEN_GLOBAL_SEARCH_EVENT = 'cfd-open-global-search'
export const WORKBENCH_LOCATE_EVENT = 'cfd-workbench-locate'
export const MESHING_LOCATE_EVENT = 'cfd-meshing-locate'
export const FORMULA_SEARCH_EVENT = 'cfd-formula-search'

export const DEFAULT_SEARCH_SUGGESTIONS = [
  'y+',
  '压焓图',
  '卡诺循环',
  'k-omega SST',
  'Poly-Hexcore',
  '发散',
  'CFD-Post',
  'CEL',
  'Tecplot',
  'STAR-CCM+',
  '多孔介质',
  '物性拟合',
  'UDF',
  'Share Topology',
  'Inflation',
] as const

export const GLOBAL_SEARCH_CATEGORY_LABELS: Record<GlobalSearchCategory, string> = {
  all: '全部',
  knowledge: '热流体工程图解',
  solution: 'Fluent 求解器',
  meshing: 'Fluent Meshing',
  icepak: 'Icepak 电子散热',
  comsol: 'COMSOL 多物理场',
  spaceclaim: 'SpaceClaim 几何',
  'ansys-meshing': 'Ansys Meshing',
  starccm: 'STAR-CCM+',
  'cfd-post': 'CFD-Post 后处理',
  tecplot: 'Tecplot 360',
  matlab: 'MATLAB & Simulink',
  toolkit: '工程工具箱',
  calculator: '参数计算',
  formula: 'CFD 公式',
  troubleshoot: '报错排查',
  tui: 'TUI 命令',
}

const meshingTuiCatalog: ReadonlyArray<{ command: string; description: string }> = [
  { command: '/workflow/status', description: '查看 Meshing 工作流完成进度与正交质量摘要' },
  { command: '/mesh/surface-mesh', description: '生成表面网格并刷新面网格质量统计' },
  { command: '/mesh/volume-mesh', description: '生成 Poly-Hexcore / 多面体 / 四面体体网格' },
  { command: '/mesh/check-quality', description: '检查面偏斜率、体最小正交质量与最大长宽比' },
  { command: '/mesh/improve', description: '光顺优化体网格以抬升最小正交质量' },
]

const categoryById = new Map(calculatorCategories.map((c) => [c.id, c]))

let cachedIndex: GlobalSearchItem[] | null = null

export function getGlobalSearchIndex(): GlobalSearchItem[] {
  if (cachedIndex) return cachedIndex

  const items: GlobalSearchItem[] = []
  const seenIds = new Set<string>()

  function pushUnique(item: GlobalSearchItem) {
    if (seenIds.has(item.id)) return
    seenIds.add(item.id)
    items.push(item)
  }

  pushUnique({ id: 'tool:unit-converter', category: 'calculator', title: '工程单位换算器', location: '参数计算',
    summary: '压力基准、冷量、黏度及理想气体工况流量。', to: '/unit-converter', keywords: ['表压', '绝压', 'USRT', '单位转换', '标况'].map((word) => word.toLowerCase()) })
  pushUnique({ id: 'tool:cfd-selection', category: 'solution', title: 'CFD 模型与求解器选型向导', location: 'CFD 实战向导',
    summary: '按工况查看 Fluent 设置候选与验证要点。', to: '/cfd-practice', keywords: ['模型选型', '求解器推荐', '物理模型'] })
  pushUnique({ id: 'icepak:guide', category: 'icepak', title: 'Icepak 电子散热工作台', location: '学习工作台',
    summary: icepakCase.summary, to: '/icepak-guide', keywords: ['classic icepak', '电子冷却', '机箱散热', 'pcb'] })
  pushUnique({ id: 'comsol:guide', category: 'comsol', title: 'COMSOL 多物理场工作台', location: '学习工作台',
    summary: '铜母排焦耳热案例。练习几何、网格、耦合、求解与结果评价。', to: '/comsol-guide', keywords: ['comsol', 'busbar', '焦耳热', '母排'] })
  pushUnique({ id: 'matlab:guide', category: 'matlab', title: 'MATLAB & Simulink 建模工作台', location: '学习工作台',
    summary: '一阶加热与热管理专题，涵盖热网络、液冷、热泵和电池。', to: '/matlab-guide', keywords: ['matlab', 'simulink', '温升'] })
  for (const topic of topics) {
    pushUnique({ id: 'matlab:' + topic.id, category: 'matlab', title: topic.name, subtitle: topic.zh,
      location: topic.tab === '热管理讲解' ? '本站教学 → 热管理讲解' : topic.app + ' → ' + topic.tab, summary: topic.help, to: '/matlab-guide?topic=' + topic.id,
      keywords: [topic.app.toLowerCase(), topic.tip.toLowerCase()] })
  }
  for (const pane of panes) {
    const topic = topicById[pane.parent]
    pushUnique({ id: 'matlab:pane:' + pane.id, category: 'matlab', title: pane.name, subtitle: pane.zh,
      location: ['setup' in pane ? '本站教学' : topic.app,topic.tab,topic.name,pane.group].join(' → '), summary: pane.help,
      to: '/matlab-guide?topic=' + topic.id + '&pane=' + pane.id, keywords: [pane.tip.toLowerCase(), ...('setup' in pane ? [String(pane.setup).toLowerCase(), '热管理', 'simscape'] : [])] })
  }
  pushUnique({ id: 'starccm:guide', category: 'starccm', title: 'STAR-CCM+ 仿真工作台', location: '学习工作台',
    summary: '电池液冷板共轭传热案例。练习仿真树、Parts/Regions、自动化网格、连续体与停止判据。', to: '/starccm-guide',
    keywords: ['star-ccm+', 'starccm', 'simcenter', '电池液冷板', '共轭传热', 'polyhedral', 'trimmed'] })
  pushUnique({ id: 'cfd-post:guide', category: 'cfd-post', title: 'CFD-Post 后处理工作台', location: '学习工作台',
    summary: '三通阀组热流后处理。练习切片流线、CEL 表达式、函数计算、双工况对比与 600 DPI 出图。', to: '/cfd-post',
    keywords: ['cfd-post', 'cfdpost', '后处理', 'cel', 'massflowave', 'case comparison'] })
  pushUnique({ id: 'tecplot:guide', category: 'tecplot', title: 'Tecplot 360 后处理工作台', location: '学习工作台',
    summary: '翼型与圆柱绕流科研绘图。练习图层、科研色带、派生方程、多帧排版、数值积分与宏脚本。', to: '/tecplot-guide',
    keywords: ['tecplot', 'tecplot 360', 'szplt', 'specify equations', '科研出图', '600 dpi', 'macro'] })
  pushUnique({ id: 'toolkit:properties', category: 'toolkit', title: '常用流体/固体物性库与 Fluent 拟合', location: 'CFD 工程工具箱',
    summary: '10 种标准材料随温度插值与 Piecewise-Linear / Polynomial 多项式拟合系数导出。', to: '/cfd-toolkit?tab=properties',
    keywords: ['物性库', '物性拟合', 'piecewise-linear', 'polynomial', '空气', '水', '导热系数', '黏度', 'fluent'] })
  pushUnique({ id: 'toolkit:diagnostics', category: 'toolkit', title: '残差 / .out 曲线与 Check Mesh 本地诊断', location: 'CFD 工程工具箱',
    summary: '本地浏览器解析 Fluent 监控日志、残差收敛趋势与 Check Mesh 网格质量风险。', to: '/cfd-toolkit?tab=diagnostics',
    keywords: ['残差诊断', '.out', 'check mesh', '正交质量', '长宽比', '负体积', '收敛判断'] })
  pushUnique({ id: 'toolkit:codegen', category: 'toolkit', title: 'Fluent .jou 脚本 / Named Expressions / UDF 生成器', location: 'CFD 工程工具箱',
    summary: '可视化生成 Fluent TUI 批处理脚本、命名表达式与 DEFINE_PROFILE/PROPERTY/SOURCE UDF 模板。', to: '/cfd-toolkit?tab=codegen',
    keywords: ['journal', '.jou', 'udf', 'define_profile', 'define_property', 'define_source', 'named expressions', '批处理'] })
  pushUnique({ id: 'toolkit:checklist', category: 'toolkit', title: 'CFD 仿真核查单与跨模块参数联动', location: 'CFD 工程工具箱',
    summary: '汇集计算器同步的边界层与入口湍流参数，导出 Markdown/JSON 算前算后核查单。', to: '/cfd-toolkit?tab=checklist',
    keywords: ['核查单', 'checklist', '参数联动', '报告导出', 'markdown'] })
  for (const step of cfdPostSteps) {
    pushUnique({ id: 'cfd-post:step:' + step.id, category: 'cfd-post', title: step.title[1], subtitle: step.title[0], location: 'CFD-Post → 后处理流程',
      summary: step.instruction[1], to: '/cfd-post?step=' + encodeURIComponent(step.id),
      keywords: ['cfd-post', 'cfdpost', step.id, step.title[0], step.title[1], step.instruction[0]].map((word) => word.toLowerCase()) })
  }
  for (const entry of cfdPostReference) {
    pushUnique({ id: 'cfd-post:ref:' + entry.id, category: entry.kind === 'troubleshooting' ? 'troubleshoot' : 'cfd-post',
      title: entry.title[1], subtitle: entry.title[0],
      location: entry.kind === 'troubleshooting' ? 'CFD-Post → 报错排查' : 'CFD-Post → 功能参考',
      summary: entry.body[1], to: '/cfd-post?topic=' + encodeURIComponent(entry.id),
      keywords: ['cfd-post', entry.id, entry.title[0], entry.title[1], entry.body[0]].map((word) => word.toLowerCase()) })
  }
  for (const step of tecplotSteps) {
    pushUnique({ id: 'tecplot:step:' + step.id, category: 'tecplot', title: step.title, subtitle: step.en, location: 'Tecplot 360 → 绘图流程',
      summary: step.objective, to: '/tecplot-guide?step=' + encodeURIComponent(step.id),
      keywords: ['tecplot', step.id, step.en, step.title, step.objectiveEn].map((word) => word.toLowerCase()) })
  }
  for (const entry of tecplotReference) {
    pushUnique({ id: 'tecplot:ref:' + entry.id, category: entry.category === 'Troubleshooting' ? 'troubleshoot' : 'tecplot',
      title: entry.title, subtitle: entry.en,
      location: entry.category === 'Troubleshooting' ? 'Tecplot 360 → 报错排查' : 'Tecplot 360 → ' + entry.category,
      summary: entry.description, to: '/tecplot-guide?topic=' + encodeURIComponent(entry.id),
      keywords: ['tecplot', entry.id, entry.en, entry.title, entry.path].map((word) => word.toLowerCase()) })
  }
  for (const step of starCcmSteps) {
    pushUnique({ id: 'starccm:step:' + step.id, category: 'starccm', title: step.title[1], subtitle: step.title[0], location: 'STAR-CCM+ → 液冷板教学',
      summary: step.instruction[1], to: '/starccm-guide?step=' + encodeURIComponent(step.id),
      keywords: ['star-ccm+', 'starccm', step.id, step.title[0], step.title[1], step.node].map((word) => word.toLowerCase()) })
  }
  for (const entry of starccmReference) {
    pushUnique({ id: 'starccm:ref:' + entry.id, category: entry.kind === 'troubleshooting' ? 'troubleshoot' : 'starccm',
      title: entry.name[1], subtitle: entry.name[0],
      location: entry.kind === 'troubleshooting' ? 'STAR-CCM+ → 报错排查' : 'STAR-CCM+ → 仿真树参考',
      summary: entry.summary[1], to: '/starccm-guide?topic=' + encodeURIComponent(entry.id),
      keywords: ['star-ccm+', 'starccm', entry.id, entry.node, entry.name[0], entry.name[1]].map((word) => word.toLowerCase()) })
  }
  for (const step of spaceclaimSteps) {
    pushUnique({ id: 'spaceclaim:step:' + step.id, category: 'spaceclaim', title: step.zh, subtitle: step.title, location: 'SpaceClaim → 阀组教学',
      summary: step.instruction, to: '/spaceclaim-guide?step=' + encodeURIComponent(step.id), keywords: ['spaceclaim', '阀组', step.title.toLowerCase()] })
  }
  for (const entry of spaceclaimReference) {
    pushUnique({ id: 'spaceclaim:ref:' + entry.id, category: 'spaceclaim', title: entry.zh, subtitle: entry.title,
      location: entry.troubleshooting ? 'SpaceClaim → 报错排查' : 'SpaceClaim → 功能参考', summary: entry.detail,
      to: '/spaceclaim-guide?topic=' + encodeURIComponent(entry.id), keywords: [entry.title, entry.id, entry.detail, 'spaceclaim'].map((word) => word.toLowerCase()) })
  }
  for (const step of ansysMeshingSteps) {
    pushUnique({ id: 'ansys-meshing:step:' + step.id, category: 'ansys-meshing', title: step.title, subtitle: step.en, location: 'Ansys Meshing → 阀组教学',
      summary: step.instruction, to: '/ansys-meshing?step=' + encodeURIComponent(step.id), keywords: ['ansys meshing', '阀组', step.en.toLowerCase()] })
  }
  for (const entry of ansysMeshingReference) {
    pushUnique({ id: 'ansys-meshing:ref:' + entry.id, category: 'ansys-meshing', title: entry.zh, subtitle: entry.title,
      location: entry.troubleshooting ? 'Ansys Meshing → 报错排查' : 'Ansys Meshing → 功能参考', summary: entry.detail,
      to: '/ansys-meshing?topic=' + encodeURIComponent(entry.id), keywords: [entry.title, entry.id, entry.detail, entry.en, 'ansys meshing'].map((word) => word.toLowerCase()) })
  }
  for (const step of comsolSteps) {
    pushUnique({ id: 'comsol:step:' + step.id, category: 'comsol', title: step.title, subtitle: step.en, location: 'COMSOL → 母排教学',
      summary: step.instruction, to: '/comsol-guide?step=' + step.id, keywords: [step.en.toLowerCase(), 'busbar', '母排'] })
  }
  for (const entry of comsolReferenceEntries) {
    const troubleshooting = entry.path.startsWith('troubleshooting/')
    pushUnique({ id: 'comsol:ref:' + entry.path, category: 'comsol', title: entry.zh, subtitle: entry.title,
      location: troubleshooting ? 'COMSOL → 报错排查' : 'COMSOL → 功能参考', summary: entry.summary,
      to: comsolReferenceLink(entry.path), keywords: [entry.title.toLowerCase(), entry.path, entry.en.toLowerCase(), entry.zh] })
  }
  for (const step of icepakSteps) {
    const resultKeywords = step.id === 'results' ? icepakResultViews.flatMap(({ title, term }) => [title, term]) : []
    pushUnique({ id: `icepak:${step.id}`, category: 'icepak', title: step.title, subtitle: step.term, location: 'Icepak 电子散热',
      summary: step.instruction, to: `/icepak-guide?step=${step.id}`,
      keywords: [step.menu, ...resultKeywords, ...step.fields.flatMap(({ label, term }) => [label, term])].map((word) => word.toLowerCase()) })
  }
  for (const { path, topic, trail } of icepakReferenceEntries) {
    const context = trail.map(({ term }) => term).join(' → ')
    pushUnique({ id: `icepak:ref:${path}`, category: 'icepak', title: topic.title, subtitle: topic.term,
      location: `Icepak → ${context}`, summary: topic.meaning, to: icepakReferenceLink(path),
      keywords: [...trail.flatMap(({ title, term }) => [title, term]), topic.menu ?? ''].map((word) => word.toLowerCase()) })
  }
  for (const path of diagnosisPaths) {
    pushUnique({ id: `practice:${path.id}`, category: 'troubleshoot', title: path.label, location: 'CFD 实战向导',
      summary: path.steps[0].detail, to: `/cfd-practice?mode=diagnosis&symptom=${path.id}`,
      keywords: path.steps.flatMap(({ title, detail }) => [title, detail]).map((word) => word.toLowerCase()) })
  }
  for (const lab of thermalLabs) {
    pushUnique({ id: `lab:${lab.id}`, category: 'knowledge', title: lab.title + '实验', location: '热工交互实验室',
      summary: lab.description, to: `/thermal-lab?experiment=${lab.id}`, keywords: lab.keywords.map((word) => word.toLowerCase()) })
  }

  for (const calc of calculatorCatalog) {
    if (calc.availability !== 'available') continue
    const cat = categoryById.get(calc.categoryId)
    const ioTokens = [
      ...calc.inputs.flatMap((i) => [i.label, i.quantity, i.helperText ?? '']),
      ...calc.outputs.flatMap((o) => [o.label, o.quantity]),
    ]
    pushUnique({
      id: `calc:${calc.id}`,
      category: 'calculator',
      title: calc.name,
      subtitle: calc.shortName !== calc.name ? calc.shortName : undefined,
      location: `参数计算 → ${cat?.name ?? calc.categoryId}`,
      summary: calc.summary,
      to: `/calculators/${calc.categoryId}/${calc.id}`,
      keywords: [calc.id, calc.shortName, calc.name, cat?.name ?? '', cat?.eyebrow ?? '', ...ioTokens]
        .filter(Boolean)
        .map((t) => t.toLowerCase()),
    })

    for (const formula of getCalculatorFormulaEntries(calc)) {
      const vars = getFormulaVariables(calc, formula)
      const formulaId = formula.id ?? formula.title
      pushUnique({
        id: `formula:${calc.id}:${formulaId}`,
        category: 'formula',
        title: formula.title,
        subtitle: calc.shortName,
        location: `CFD 公式库 → ${cat?.name ?? calc.categoryId}`,
        summary: formula.description ?? formula.plainText,
        to: `/formulas?q=${encodeURIComponent(formula.title)}`,
        action: { kind: 'formula-query', value: formula.title },
        keywords: [
          formula.title,
          formula.plainText,
          formula.latex,
          formula.description ?? '',
          calc.name,
          calc.shortName,
          cat?.name ?? '',
          ...vars.flatMap((v) => [v.symbol, v.displaySymbol ?? '', v.name]),
        ]
          .filter(Boolean)
          .map((t) => t.toLowerCase()),
      })
    }
  }

  for (const topic of energyTopics) {
    const course = getEnergyCourse(topic.courseId)
    pushUnique({
      id: `knowledge:${topic.id}`,
      category: 'knowledge',
      title: topic.title,
      subtitle: topic.englishTitle,
      location: `热流体工程图解 → ${course?.name ?? topic.courseId} (${topic.chapter})`,
      summary: energyTopicBriefs[topic.id]?.takeaway ?? topic.summary,
      to: `/knowledge/${topic.courseId}/${topic.id}`,
      keywords: [
        '能源动力知识',
        topic.summary,
        topic.id,
        topic.title,
        topic.englishTitle,
        topic.chapter,
        topic.moduleGroup ?? '',
        course?.name ?? '',
        course?.englishName ?? '',
        ...topic.keyPoints,
        ...(topic.formulas ?? []).flatMap((f) => [f.title, f.meaning, f.latex]),
        topic.workedExample?.title ?? '',
        topic.workedExample?.scenario ?? '',
        ...topic.keywords,
      ]
        .filter(Boolean)
        .map((t) => t.toLowerCase()),
    })
  }

  const dialogTitleById = new Map(fluentMockLayout.dialogs.map((d) => [d.id, d.title]))
  const allSolutionControls = [
    ...fluentMockLayout.allControls,
    ...fluentMockLayout.dialogs.flatMap((d) => d.controls),
  ]

  for (const control of allSolutionControls) {
    if (!control.enabled || control.id === fluentMockLayout.quickSearchControl.id) continue
    const zh = labelIn('zh', control.label)
    const ownerDialogTitle = control.parentId ? dialogTitleById.get(control.parentId) : undefined
    const expl = fluentExplanationById.get(control.explanationId)
    const displayEn = control.label
    const displayZh = zh !== control.label ? zh : control.labelZh
    pushUnique({
      id: `solution:${control.id}`,
      category: 'solution',
      title: displayEn,
      subtitle: displayZh !== displayEn ? displayZh : undefined,
      location: `Fluent Solution → ${ownerDialogTitle ? `${ownerDialogTitle} (${control.module})` : control.module}`,
      summary: expl?.whatItIs || `${control.group} · ${control.region}`,
      to: `/fluent-guide?locate=${encodeURIComponent(control.id)}`,
      action: { kind: 'solution-locate', value: control.id },
      keywords: [
        control.id,
        control.label,
        control.labelZh,
        zh,
        control.module,
        control.group,
        ownerDialogTitle ?? '',
        labelIn('zh', ownerDialogTitle ?? ''),
        expl?.title ?? '',
        expl?.whatItIs ?? '',
        expl?.location ?? '',
        ...(control.optionDisplay === 'choices' ? control.options ?? [] : []),
      ]
        .filter(Boolean)
        .map((t) => t.toLowerCase()),
    })
  }

  for (const item of meshingControlCatalog) {
    const expl = meshingExplanations[item.explanationId]
    const taskTarget = item.dialogId ?? item.taskId ?? 'wm-import-geometry'
    pushUnique({
      id: `meshing:${item.id}`,
      category: 'meshing',
      title: item.label,
      subtitle: item.labelZh !== item.label ? item.labelZh : undefined,
      location: `Fluent Meshing → ${item.location}`,
      summary: expl?.whatItIs ?? item.location,
      to: `/fluent-meshing?task=${encodeURIComponent(taskTarget)}`,
      action: { kind: 'meshing-task', value: taskTarget },
      keywords: [
        item.id,
        item.label,
        item.labelZh,
        labelIn('zh', item.label),
        item.location,
        expl?.title ?? '',
        expl?.whatItIs ?? '',
      ]
        .filter(Boolean)
        .map((t) => t.toLowerCase()),
    })
  }

  for (const t of troubleshootingCases) {
    pushUnique({
      id: `trouble:solution:${t.id}`,
      category: 'troubleshoot',
      title: t.symptom,
      subtitle: 'Solution 收敛与报错排查',
      location: 'Fluent Solution → 报错排查',
      summary: [...t.likelyCauses, ...t.fixes].join(' '),
      to: `/fluent-guide?panel=troubleshoot&case=${encodeURIComponent(t.id)}`,
      action: { kind: 'solution-troubleshoot', value: t.id },
      keywords: [
        t.id,
        t.symptom,
        ...t.likelyCauses,
        ...t.fixes,
        ...t.targetControls.map((c) => c.label),
      ]
        .filter(Boolean)
        .map((s) => s.toLowerCase()),
    })
  }

  for (const t of meshingTroubleshootingCases) {
    pushUnique({
      id: `trouble:meshing:${t.id}`,
      category: 'troubleshoot',
      title: t.symptom,
      subtitle: 'Meshing 网格报错排查',
      location: 'Fluent Meshing → 报错排查',
      summary: [...t.likelyCauses, ...t.fixes].join(' '),
      to: `/fluent-meshing?panel=troubleshoot&case=${encodeURIComponent(t.id)}`,
      action: { kind: 'meshing-troubleshoot', value: t.id },
      keywords: [
        t.id,
        t.symptom,
        ...t.likelyCauses,
        ...t.fixes,
        ...t.targetControls.map((c) => c.label),
      ]
        .filter(Boolean)
        .map((s) => s.toLowerCase()),
    })
  }

  for (const tui of solutionTuiCatalog) {
    pushUnique({
      id: `tui:solution:${tui.command}`,
      category: 'tui',
      title: tui.command,
      subtitle: 'Solution TUI',
      location: 'Fluent Solution → Console TUI',
      summary: tui.description,
      to: `/fluent-guide?tui=${encodeURIComponent(tui.command)}`,
      action: { kind: 'solution-tui', value: tui.command },
      keywords: [tui.command, tui.description, 'tui', 'console', '命令'].map((s) => s.toLowerCase()),
    })
  }

  for (const tui of meshingTuiCatalog) {
    pushUnique({
      id: `tui:meshing:${tui.command}`,
      category: 'tui',
      title: tui.command,
      subtitle: 'Meshing TUI',
      location: 'Fluent Meshing → Console TUI',
      summary: tui.description,
      to: `/fluent-meshing?tui=${encodeURIComponent(tui.command)}`,
      action: { kind: 'meshing-tui', value: tui.command },
      keywords: [tui.command, tui.description, 'tui', 'meshing', '命令'].map((s) => s.toLowerCase()),
    })
  }

  cachedIndex = items
  return items
}

export function scoreSearchItem(item: GlobalSearchItem, tokens: string[]): number {
  const titleLower = item.title.toLowerCase()
  const subtitleLower = (item.subtitle ?? '').toLowerCase()
  const locationLower = item.location.toLowerCase()
  const summaryLower = item.summary.toLowerCase()

  let score = 0
  for (const token of tokens) {
    let tokenBest = 0
    if (titleLower === token || subtitleLower === token) {
      tokenBest = 120
    } else if (titleLower.startsWith(token) || subtitleLower.startsWith(token)) {
      tokenBest = 80
    } else if (titleLower.includes(token)) {
      tokenBest = 50
    } else if (subtitleLower.includes(token)) {
      tokenBest = 40
    } else if (item.keywords.some((k) => k === token || k.startsWith(token))) {
      tokenBest = 32
    } else if (item.keywords.some((k) => k.includes(token))) {
      tokenBest = 22
    } else if (locationLower.includes(token)) {
      tokenBest = 18
    } else if (summaryLower.includes(token)) {
      tokenBest = 10
    }

    if (tokenBest === 0) return 0
    score += tokenBest
  }

  return score
}

export function searchGlobalIndex(
  query: string,
  category: GlobalSearchCategory = 'all',
  limit = 30,
): GlobalSearchHit[] {
  const tokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)

  if (tokens.length === 0) return []

  const hits: GlobalSearchHit[] = []
  for (const item of getGlobalSearchIndex()) {
    if (category !== 'all' && item.category !== category) continue
    const score = scoreSearchItem(item, tokens)
    if (score > 0) hits.push({ item, score })
  }

  hits.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return a.item.title.length - b.item.title.length
  })

  return hits.slice(0, limit)
}

export function countByCategory(query: string): Record<GlobalSearchCategory, number> {
  const counts: Record<GlobalSearchCategory, number> = {
    all: 0,
    knowledge: 0,
    solution: 0,
    meshing: 0,
    icepak: 0,
    comsol: 0,
    spaceclaim: 0,
    'ansys-meshing': 0,
    starccm: 0,
    'cfd-post': 0,
    tecplot: 0,
    matlab: 0,
    toolkit: 0,
    calculator: 0,
    formula: 0,
    troubleshoot: 0,
    tui: 0,
  }

  const tokens = query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)

  if (tokens.length === 0) return counts

  for (const item of getGlobalSearchIndex()) {
    if (scoreSearchItem(item, tokens) > 0) {
      counts.all += 1
      counts[item.category] += 1
    }
  }

  return counts
}
