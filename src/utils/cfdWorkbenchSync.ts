export interface BoundaryLayerSync {
  targetYPlus?: number
  firstLayerMm: number
  layers: number
  growthRate: number
  totalThicknessMm: number
}

export interface InletTurbulenceSync {
  velocity: number
  intensityPct: number
  hydraulicDiameterM?: number
  k: number
  omega: number
  viscosityRatio: number
}

export interface CfdWorkbenchSync {
  boundaryLayer?: BoundaryLayerSync
  inletTurbulence?: InletTurbulenceSync
}

export const CFD_WORKBENCH_SYNC_KEY = 'cfd-assistant.toolkit.workbench.v1'
export const CFD_WORKBENCH_SYNC_EVENT = 'cfd-assistant:toolkit-workbench-sync'

function record(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : undefined
}

function numeric(value: unknown, min = Number.MIN_VALUE): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min
}

function boundaryLayer(value: unknown): BoundaryLayerSync | undefined {
  const data = record(value)
  if (!data) return undefined
  const { targetYPlus, firstLayerMm, layers, growthRate, totalThicknessMm } = data
  if (!numeric(firstLayerMm) || !numeric(layers, 1) || !Number.isSafeInteger(layers) ||
      !numeric(growthRate, 1) || !numeric(totalThicknessMm, firstLayerMm)) return undefined
  return { targetYPlus: numeric(targetYPlus) ? targetYPlus : undefined, firstLayerMm, layers, growthRate, totalThicknessMm }
}

function inletTurbulence(value: unknown): InletTurbulenceSync | undefined {
  const data = record(value)
  if (!data) return undefined
  const { velocity, intensityPct, hydraulicDiameterM, k, omega, viscosityRatio } = data
  if (!numeric(velocity) || !numeric(intensityPct) || intensityPct > 100 || !numeric(k) ||
      !numeric(omega) || !numeric(viscosityRatio)) return undefined
  return { velocity, intensityPct, hydraulicDiameterM: numeric(hydraulicDiameterM) ? hydraulicDiameterM : undefined, k, omega, viscosityRatio }
}

export function readCfdWorkbenchSync(): CfdWorkbenchSync {
  try {
    const raw = window.sessionStorage.getItem(CFD_WORKBENCH_SYNC_KEY)
    const data = raw ? record(JSON.parse(raw)) : undefined
    const mesh = boundaryLayer(data?.boundaryLayer)
    const inlet = inletTurbulence(data?.inletTurbulence)
    return { ...(mesh ? { boundaryLayer: mesh } : {}), ...(inlet ? { inletTurbulence: inlet } : {}) }
  } catch {
    return {}
  }
}

/** Merge independent producers' values. Pass one complete group from each calculator. */
export function writeCfdWorkbenchSync(update: CfdWorkbenchSync): boolean {
  const mesh = boundaryLayer(update.boundaryLayer)
  const inlet = inletTurbulence(update.inletTurbulence)
  if ((update.boundaryLayer && !mesh) || (update.inletTurbulence && !inlet) || (!mesh && !inlet)) return false
  try {
    const value = { ...readCfdWorkbenchSync(), ...(mesh ? { boundaryLayer: mesh } : {}), ...(inlet ? { inletTurbulence: inlet } : {}) }
    window.sessionStorage.setItem(CFD_WORKBENCH_SYNC_KEY, JSON.stringify(value))
    window.dispatchEvent(new Event(CFD_WORKBENCH_SYNC_EVENT))
    return true
  } catch {
    return false
  }
}

export function clearCfdWorkbenchSync(group?: keyof CfdWorkbenchSync): boolean {
  try {
    if (group) {
      const value = readCfdWorkbenchSync()
      delete value[group]
      window.sessionStorage.setItem(CFD_WORKBENCH_SYNC_KEY, JSON.stringify(value))
    } else {
      window.sessionStorage.removeItem(CFD_WORKBENCH_SYNC_KEY)
    }
    window.dispatchEvent(new Event(CFD_WORKBENCH_SYNC_EVENT))
    return true
  } catch {
    return false
  }
}

export const simulationChecklist = {
  preRun: [
    { id: 'mesh', label: '核对网格单位、区域、连通性、非正体积及低质量单元' },
    { id: 'wall-resolution', label: '按湍流模型确认目标 y⁺、首层高度和边界层总厚度' },
    { id: 'boundaries', label: '核对入口、出口、壁面和接口条件及湍流输入' },
    { id: 'physics', label: '核对材料温区、能量、湍流及其他必要物理模型' },
    { id: 'monitors', label: '定义收敛判据、守恒报告、工程监测量和保存间隔' },
  ],
  postRun: [
    { id: 'residuals', label: '检查残差历史与工程监测量是否满足目标判据' },
    { id: 'balance', label: '按工况验收质量、能量和关键组分守恒' },
    { id: 'plausibility', label: '核对实际 y⁺、关键场量、反流与异常极值' },
    { id: 'sensitivity', label: '核对网格或时间步敏感性，以及可用验证数据' },
    { id: 'archive', label: '回读 case/data，归档版本、模型设置与结果' },
  ],
} as const

export interface SimulationChecklistInput {
  project: string
  caseName: string
  notes?: string
  checked?: Readonly<Record<string, boolean>>
  synced?: CfdWorkbenchSync
  parameterSource?: 'workbench' | 'example'
}

export function workbenchParameterRows(sync: CfdWorkbenchSync) {
  const { boundaryLayer: mesh, inletTurbulence: inlet } = sync
  return [
    ...(mesh ? [
      ...(mesh.targetYPlus === undefined ? [] : [{ label: '目标 y⁺', value: mesh.targetYPlus, unit: '' }]),
      { label: '首层完整厚度', value: mesh.firstLayerMm, unit: 'mm' },
      { label: '层数', value: mesh.layers, unit: '' },
      { label: '增长率', value: mesh.growthRate, unit: '' },
      { label: '总厚度', value: mesh.totalThicknessMm, unit: 'mm' },
    ] : []),
    ...(inlet ? [
      { label: '入口平均速度', value: inlet.velocity, unit: 'm/s' },
      { label: '湍流强度', value: inlet.intensityPct, unit: '%' },
      ...(inlet.hydraulicDiameterM === undefined ? [] : [{ label: '水力直径', value: inlet.hydraulicDiameterM, unit: 'm' }]),
      { label: '湍动能 k', value: inlet.k, unit: 'm²/s²' },
      { label: '比耗散率 ω', value: inlet.omega, unit: '1/s' },
      { label: '湍流黏度比', value: inlet.viscosityRatio, unit: '' },
    ] : []),
  ]
}

function checklistData(input: SimulationChecklistInput) {
  const items = (phase: keyof typeof simulationChecklist) =>
    simulationChecklist[phase].map(item => ({ ...item, checked: input.checked?.[item.id] === true }))
  return {
    project: input.project.trim(), caseName: input.caseName.trim(), notes: input.notes?.trim() ?? '',
    synced: input.synced ?? {}, parameterSource: input.parameterSource,
    preRun: items('preRun'), postRun: items('postRun'),
  }
}

export function buildSimulationChecklistJson(input: SimulationChecklistInput) {
  return JSON.stringify({ version: 1, ...checklistData(input) }, null, 2) + '\n'
}

export function buildSimulationChecklistMarkdown(input: SimulationChecklistInput) {
  const data = checklistData(input)
  const escape = (value: string) => value.replace(/[\\*_[\]#\x60|]/g, '\\$&').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  const singleLine = (value: string) => escape(value.replace(/\s+/g, ' ')) || '待填写'
  const items = (list: typeof data.preRun | typeof data.postRun) =>
    list.map(item => '- [' + (item.checked ? 'x' : ' ') + '] ' + item.label)
  const rows = workbenchParameterRows(data.synced)
  return [
    '# CFD 仿真核查单', '',
    '- 项目 · ' + singleLine(data.project), '- 算例 · ' + singleLine(data.caseName), '',
    '## 参数联动', '',
    ...(data.parameterSource === 'example' ? ['来源 · 示例参数', ''] : []),
    ...rows.map(row => '- ' + row.label + ' · ' + row.value + (row.unit ? ' ' + row.unit : '')),
    ...(rows.length ? [] : ['待填写']), '',
    '## 求解前', '', ...items(data.preRun), '',
    '## 求解后', '', ...items(data.postRun), '',
    '## 工况与验收备注', '', ...(data.notes ? data.notes.split(/\r?\n/).map(line => '> ' + escape(line)) : ['待填写']), '',
  ].join('\n')
}
