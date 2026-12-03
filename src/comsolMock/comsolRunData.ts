import type { BusbarEstimate } from '../calculators/comsolBusbarEstimate'

export interface TeachingRun {
  phase: 'idle' | 'running' | 'complete' | 'stopped'
  progress: number
  estimate?: BusbarEstimate
  log: string[]
}
export const idleRun: TeachingRun = { phase: 'idle', progress: 0, log: [] }

export function estimateRows(estimate: BusbarEstimate, digits = 4) {
  const format = (value: number) => Number(value.toPrecision(digits)).toString()
  return [
    ['Minimum temperature', format(estimate.min), 'K'], ['Maximum temperature', format(estimate.max), 'K'],
    ['Terminal current', format(estimate.current), 'A'], ['Joule power', format(estimate.power), 'W'],
    ['Mesh elements', String(estimate.elements), ''], ['Degrees of freedom', String(estimate.dof), ''],
  ]
}
