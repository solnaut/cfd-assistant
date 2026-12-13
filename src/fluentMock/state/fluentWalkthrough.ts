import { walkthroughSteps } from '../fluentTeachingExtras'
import {
  createInitialFluentSimState, fluentSimReducer, formatViscousBadge,
  type FluentSimAction, type FluentSimState,
} from './fluentSimState'

interface Lesson {
  simState: FluentSimState
  result: 'pending' | 'calculated' | 'viewed'
}

interface Check {
  kind: 'blocked' | 'manual' | 'ready'
  why: string
  hint: string
  target?: string
  alternative?: { label: string; target: string }
}

export function createLesson(): Lesson {
  return { simState: createInitialFluentSimState(), result: 'pending' }
}

export function checkStep({ simState: s, result }: Lesson, step = s.walkthroughStep): Check {
  const { materials, methods, boundaries: { velocityInlet, wall } } = s
  switch (step) {
    case 0:
      return {
        kind: s.meshChecked ? 'ready' : 'blocked',
        why: '尺寸单位弄错，整段弯管的尺度都会错。',
        hint: s.meshChecked ? '已运行网格检查。对照几何尺寸读域范围，再看体积检查提示。'
          : '勾选域范围和负体积检查，点击 Run Check。这里只演示检查流程。',
        target: 'mesh-check-run',
      }
    case 1: {
      const pressure = s.solverType === 'pressure-based'
      const steady = s.timeFormulation === 'steady'
      return {
        kind: pressure && steady ? 'ready' : 'blocked',
        why: '本例练习低速稳态流动，关注稳定后的温度分布。',
        hint: !pressure ? '在 General 中选择 Pressure-Based。'
          : !steady ? '把 Time 切到 Steady。瞬态工况不必照搬本例。'
            : '当前为 Pressure-Based / Steady，符合本练习设定。',
        target: pressure && !steady ? 'general-steady' : 'general-pressure-based',
      }
    }
    case 2:
      return {
        kind: s.energyEnabled ? 'ready' : 'blocked',
        why: '要讨论加热壁面怎样改变出口温度，需要能量方程。',
        hint: s.energyEnabled ? 'Energy 已开启。现在入口和壁面的 Thermal 选项可用。'
          : '在 Energy 窗口勾选 Enable Energy，再检查 Thermal 选项。',
        target: 'energy-enable',
      }
    case 3: {
      const variant = s.viscousModel === 'k-omega-sst' ? s.kOmegaSubModel.toUpperCase()
        : s.viscousModel === 'k-epsilon' ? s.kEpsilonSubModel : ''
      return {
        kind: 'manual',
        why: '流态和近壁网格会影响黏性模型的选择。',
        hint: `当前为 ${formatViscousBadge(s.viscousModel)} ${variant}。对照流态核对模型；若用湍流模型，再检查近壁处理和 y+。`,
      }
    }
    case 4:
      return {
        kind: 'manual',
        why: '选中材料名称，不能替代对物性和单位的核对。',
        hint: `当前材料：${materials.selectedFluid}。对照工况检查密度、黏度、导热系数的单位和适用温度。`,
        target: 'fluid-density',
        alternative: { label: '选择材料', target: 'materials-assigned' },
      }
    case 5: {
      const matches = materials.fluids.includes(s.cellZoneMaterial) && s.cellZoneMaterial === materials.selectedFluid
      return {
        kind: matches ? 'ready' : 'blocked',
        why: '材料库里有这种流体，不代表流体区域已用它。',
        hint: matches ? `流体区域和上一步所选材料一致：${s.cellZoneMaterial}。`
          : `当前区域使用 ${s.cellZoneMaterial}。本例请将 Material Name 设为所选流体 ${materials.selectedFluid}。`,
        target: 'cell-zone-fluid-material',
        alternative: { label: '选择材料', target: 'materials-assigned' },
      }
    }
    case 6:
      return {
        kind: s.energyEnabled ? 'manual' : 'blocked',
        why: '入口决定流体带入的热量，壁面决定怎样与外界换热。',
        hint: s.energyEnabled
          ? `入口 ${velocityInlet.velocityMagnitude}、${velocityInlet.temperature}，壁面 ${wall.thermalCondition}。逐项核对单位和热边界类型。`
          : '请先重新开启 Energy，再分别核对入口和壁面的 Thermal 设置。',
        target: s.energyEnabled ? 'bc-velocity-inlet' : 'energy-enable',
        alternative: s.energyEnabled ? { label: '核对壁面', target: 'wall-thermal' } : undefined,
      }
    case 7:
      return {
        kind: 'manual',
        why: '耦合方法和离散格式是两项不同的选择。',
        hint: `当前耦合 ${methods.coupling}，动量 ${methods.momentum}，能量 ${methods.energyScheme}。对照本例核对三项。`,
      }
    case 8:
      return {
        kind: s.initialization.isInitialized ? 'ready' : 'blocked',
        why: '初始化提供迭代的起始场，不是最终解。',
        hint: s.initialization.isInitialized ? '已完成初始化，可以开始演示计算。'
          : '选择 Hybrid 或 Standard 后点击 Initialize。只选择方法不算初始化。',
      }
    default: {
      const initialized = s.initialization.isInitialized
      const ran = result !== 'pending' && s.runCalculation.hasCalculated && s.runCalculation.completedIterations > 0
      const resultViewed = result === 'viewed'
      return {
        kind: initialized && ran && resultViewed ? 'ready' : 'blocked',
        why: '残差和云图均为示例，非真实 CFD 结果，不能据此判断收敛。',
        hint: !initialized ? '先回到初始化，点击 Initialize。'
          : !ran ? '点击 Calculate，观察示例残差。'
            : !resultViewed ? '已执行演示计算。打开 Contours 或 Vectors，点击 Display，再看图例与单位。'
              : '已显示本轮示例结果。请核对图例中的物理量、单位和显示区域。',
        target: !initialized ? 'initialization-run-inline' : !ran ? 'run-calculate' : 'contours-display',
        alternative: initialized && ran ? { label: '查看矢量', target: 'vectors-display' } : undefined,
      }
    }
  }
}

// Invalidate only the confirmations that refer to settings the learner just changed.
function changed(step: number, a: FluentSimState, b: FluentSimState) {
  switch (step) {
    case 3: return a.viscousModel !== b.viscousModel || a.kOmegaSubModel !== b.kOmegaSubModel ||
      a.kEpsilonSubModel !== b.kEpsilonSubModel || a.nearWallTreatment !== b.nearWallTreatment
    case 4: return a.materials !== b.materials
    case 5: return a.cellZoneMaterial !== b.cellZoneMaterial
    case 6: return a.boundaries.velocityInlet !== b.boundaries.velocityInlet || a.boundaries.wall !== b.boundaries.wall
    case 7: return a.methods !== b.methods
    default: return false
  }
}

export function firstMissingStep(s: FluentSimState) {
  return walkthroughSteps.find(step => !s.completedWalkthroughSteps.includes(step.id))?.id
}

export function reduceLesson(lesson: Lesson, action: FluentSimAction): Lesson {
  const prev = lesson.simState
  if (action.type === 'MARK_WALKTHROUGH_STEP') {
    if (action.step !== prev.walkthroughStep || checkStep(lesson).kind === 'blocked') return lesson
    const missing = firstMissingStep(prev)
    if (action.step === walkthroughSteps.length - 1 && missing !== action.step) return lesson
  }
  const simState = fluentSimReducer(prev, action)
  if (simState === prev) return lesson
  // A preview before Calculate or a failed Display cannot count for the latest run.
  const newRun = action.type === 'RUN_CALCULATE' && prev.runCalculation !== simState.runCalculation
  const displayed = action.type === 'DISPLAY_RESULT' && (action.tab === 'contours' || action.tab === 'vectors')
    && prev.displayedResults[action.tab] !== simState.displayedResults[action.tab]
  const settingsChanged = prev.energyEnabled !== simState.energyEnabled ||
    prev.solverType !== simState.solverType || prev.timeFormulation !== simState.timeFormulation ||
    (prev.meshChecked && !simState.meshChecked) ||
    [3, 4, 5, 6, 7].some(step => changed(step, prev, simState))
  let result = lesson.result
  if (!simState.runCalculation.hasCalculated || settingsChanged) result = 'pending'
  else if (newRun) result = 'calculated'
  else if (displayed && result === 'calculated') result = 'viewed'
  const next = { simState, result }
  const confirmed = simState.completedWalkthroughSteps.filter(step =>
    !changed(step, prev, simState) && checkStep(next, step).kind !== 'blocked')
  if (confirmed.length === simState.completedWalkthroughSteps.length) return next
  return { ...next, simState: { ...simState, completedWalkthroughSteps: confirmed } }
}
