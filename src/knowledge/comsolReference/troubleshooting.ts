import type { ComsolReferenceEntry } from '../../models/comsolReference'

export const comsolTroubleshooting: ComsolReferenceEntry[] = [
  { path: 'troubleshooting/singular-matrix', title: 'Singular matrix', zh: '矩阵奇异', summary: '先找未约束的自由度。母排的电流场须有电势参考，也要检查是否存在与电极断开的导电域。', en: 'Check floating electrical regions, missing ground references and unconstrained degrees of freedom.', target: 'node:ground' },
  { path: 'troubleshooting/no-convergence', title: 'Failed to find a solution', zh: '稳态未收敛', summary: '检查非线性残差在哪一组升高。先运行可收敛的较轻工况，再用其解作为起点逐步加载。', en: 'Identify the growing residual and try continuation from a converged lower-load solution.', target: 'node:stationary-solver' },
  { path: 'troubleshooting/initial-values', title: 'Failed to find consistent initial values', zh: '初始值不一致', summary: '比较初值与入口、约束、接触条件。必要时用稳态解作瞬态初场或给载荷设置连续过渡。', en: 'Align initial values with constraints or initialize the transient from a stationary solution.', target: 'node:dependent' },
  { path: 'troubleshooting/mesh-failed', title: 'Failed to generate mesh', zh: '网格生成失败', summary: '定位出错的几何实体，检查短边、薄缝和刃状面。逐段构建网格以区分拓扑问题与尺寸问题。', en: 'Locate the offending entity and inspect small edges, sliver faces and gaps before changing mesh size.', target: 'node:mesh' },
  { path: 'troubleshooting/undefined-variable', title: 'Undefined variable', zh: '变量未定义', summary: '核对变量名、组件前缀和数据集。选择域若不在物理场作用范围内，也可能没有该变量。', en: 'Check component scope, dataset, variable spelling and domain coverage.', target: 'node:datasets' },
  { path: 'troubleshooting/linear-memory', title: 'Out of memory during factorization', zh: '矩阵分解内存不足', summary: '看自由度和可用内存。迭代求解是否合适取决于预条件效果和问题类型，须对照残差与结果。', en: 'Inspect degree count and memory use. Evaluate iterative convergence with a suitable preconditioner.', target: 'node:linear' },
]
