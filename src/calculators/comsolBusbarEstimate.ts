import { baselineParameters, parameterInfo } from '../knowledge/comsolLesson'
import { meshPresets, parameterKeys, type ComsolModel, type Parameters } from '../models/comsolLesson'

export function validBusbarParameters(parameters: Parameters) {
  return parameterKeys.every((key) => {
    const { min, max } = parameterInfo[key]
    return Number.isFinite(parameters[key]) && parameters[key] >= min && parameters[key] <= max
  })
}

// Illustrative lumped resistance and linear cooling only. TODO: author review and case validation.
function thermalEstimate({ L, wbb, tbb, Vtot, htc, Tamb }: Parameters, radiationCooling: number, fluidCooling: number, conductivity: number) {
  const area = wbb * tbb * 1e-6
  const exposedArea = 2 * (L * wbb + L * tbb + wbb * tbb) * 1e-6
  const resistance = (L * 1e-3) / (conductivity * area) + 2.5e-4
  const current = Vtot / resistance
  const power = current * Vtot
  const cooling = htc + radiationCooling + fluidCooling
  const rise = power / (cooling * exposedArea)
  return { current, power, min: Tamb + 0.35 * rise, max: Tamb + rise }
}

export function estimateBusbar(model: ComsolModel) {
  const base = validBusbarParameters(model.parameters) ? model.parameters : baselineParameters
  function numberInput(key: string, fallback: number, min: number, max: number) {
    const input = model.settings[key]
    if (input === '' || (typeof input !== 'number' && typeof input !== 'string')) return fallback
    const value = Number(input)
    return Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback
  }
  const p = { ...base, Vtot: numberInput('potential.value', base.Vtot, 0, 0.1),
    htc: numberInput('heat-flux.h', base.htc, 2, 500), Tamb: numberInput('heat-flux.Tamb', base.Tamb, 250, 400) }
  const fluid = model.physics.includes('Laminar Flow')
  const conductivity = model.materials.includes('Copper') ? numberInput('mat-copper.property3', 5.8e7, 1, 1e10) : 3.5e7
  const radiationCooling = model.radiation ? 4 * numberInput('ambient-radiation.emissivity', 0.6, 0, 1) / 0.6 : 0
  const fluidCooling = fluid ? 10 * Math.sqrt(numberInput('inlet.velocity', 0.6, 0, 5) / 0.6) : 0
  const thermal = thermalEstimate(p, radiationCooling, fluidCooling, conductivity)
  const refinement = 4 - meshPresets.indexOf(model.size)
  const elements = Math.round(8200 * 1.65 ** refinement * Math.sqrt(p.L * p.wbb * p.tbb / 24000) * (fluid ? 2.2 : 1))
  const vertices = Math.round(elements * 0.24)
  const order = model.settings['ec.discretization'] === 'Linear Lagrange' ? 1 : model.settings['ec.discretization'] === 'Cubic Lagrange' ? 3 : 2
  const dof = vertices * (order === 1 ? 1 : order === 2 ? 5 : 12) * (fluid ? 6 : 2)
  const minQuality = Math.max(0.1, 0.32 + refinement * 0.035 - (fluid ? 0.06 : 0))
  const averageQuality = Math.min(0.95, minQuality + 0.44)
  const convergence = Array.from({ length: model.coupling === 'Segregated' ? 16 : 12 }, (_, i) => ({
    x: i + 1, y: -i * (model.linear === 'Direct' ? 0.62 : 0.48) + (i % 3) * 0.035,
  }))
  const sweepParameter = model.settings['sweep.parameter']
  const key: 'wbb' | 'htc' | 'Vtot' = sweepParameter === 'wbb' ? 'wbb' : sweepParameter === 'htc' ? 'htc' : 'Vtot'
  const limits = parameterInfo[key]
  const start = numberInput('sweep.start', p[key] * 0.5, limits.min, limits.max)
  const end = numberInput('sweep.end', p[key] * 1.5, limits.min, limits.max)
  const sweep = Array.from({ length: 7 }, (_, i) => {
    const x = Math.max(limits.min, Math.min(limits.max, start + (end - start) * i / 6))
    return { x, y: thermalEstimate({ ...p, [key]: x }, radiationCooling, fluidCooling, conductivity).max }
  })
  return { ...thermal, elements, vertices, dof, minQuality, averageQuality, convergence, sweep, sweepKey: key }
}

export type BusbarEstimate = ReturnType<typeof estimateBusbar>
