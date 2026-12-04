import { coldPlate } from '../knowledge/starccmLesson'
import { residualIds } from '../models/starccmLesson'
import type { ConvergencePoint, MeshSettings, ReportId, StarCcmCase } from '../models/starccmLesson'

const mm = 0.001
const coolantProperties = {
  Water: { density: 997, viscosity: 0.00089, cp: 4180 },
  'Water-Glycol': { density: 1035, viscosity: 0.0021, cp: 3650 },
} as const

export function firstPrismLayer(mesh: MeshSettings): number {
  if (!mesh.prismEnabled || mesh.prismLayers < 1) return 0
  if (mesh.prismStretching === 1) return mesh.prismThickness / mesh.prismLayers
  return mesh.prismThickness * (mesh.prismStretching - 1) / (mesh.prismStretching ** mesh.prismLayers - 1)
}

export function estimateStarCcm(model: StarCcmCase) {
  const { mesh, boundaries, fluid } = model
  const { density, viscosity, cp } = coolantProperties[fluid.material]
  const { length, width, thickness, channelWidth, channelHeight, channelLength, heatArea, aluminumConductivity } = coldPlate
  const hydraulicDiameter = 2 * channelWidth * channelHeight / (channelWidth + channelHeight) * mm
  const velocity = boundaries.flowRate / (density * channelWidth * channelHeight * mm ** 2)
  const reynolds = density * velocity * hydraulicDiameter / viscosity
  // TODO Engineering use requires verified roughness, bend coefficients, and a thermal resistance fit.
  const laminarFriction = 64 / Math.max(1, reynolds)
  const turbulentFriction = 0.3164 / Math.max(1, reynolds) ** 0.25
  const blend = Math.min(1, Math.max(0, (reynolds - 2300) / 1700))
  const friction = fluid.viscousRegime === 'Laminar' ? laminarFriction
    : laminarFriction + blend * (turbulentFriction - laminarFriction)
  const dynamicPressure = density * velocity ** 2 / 2
  const pressureDrop = (friction * channelLength * mm / hydraulicDiameter + 5.5) * dynamicPressure
  const thermalActive = model.assigned && model.interfaceEnabled && fluid.energy && model.solid.energy
  const maxTemperature = thermalActive
    ? boundaries.inletTemperature + boundaries.heatLoad * (
      1 / (boundaries.flowRate * cp) + 1 / (heatArea * (970 + 660 * Math.sqrt(velocity)))
      + 0.004 / (heatArea * aluminumConductivity)
    )
    : boundaries.inletTemperature

  const isTrimmed = mesh.mesher === 'Trimmed'
  const channelSurface = 2 * (channelWidth + channelHeight) * channelLength
  const exteriorSurface = 2 * (length * width + length * thickness + width * thickness)
  // Mesh and quality values are proportional teaching estimates for this one geometry.
  const surfaceCells = Math.round((exteriorSurface + channelSurface) / mesh.baseSize ** 2 * (mesh.surfaceRemesher ? 1.9 : 1.15))
  const coreCells = length * width * thickness / mesh.baseSize ** 3 * (isTrimmed ? 2.8 : 1.95)
  const prismCells = mesh.prismEnabled ? channelSurface / mesh.baseSize ** 2 * mesh.prismLayers : 0
  const firstLayer = firstPrismLayer(mesh)
  const lastLayer = firstLayer * mesh.prismStretching ** Math.max(0, mesh.prismLayers - 1)
  const thicknessRatio = mesh.prismEnabled ? 2 * mesh.prismThickness / channelHeight : 0
  const transition = mesh.prismEnabled ? mesh.baseSize / lastLayer : 0
  const conflict = Math.min(1, Math.max(0, (thicknessRatio - 0.35) * 0.9 + (mesh.prismEnabled ? mesh.prismStretching - 1.35 : 0)))
  return {
    surfaceCells,
    volumeCells: Math.round(coreCells + prismCells),
    firstLayer,
    lastLayer,
    totalThickness: mesh.prismEnabled ? mesh.prismThickness : 0,
    yPlus: density * velocity * Math.sqrt(friction / 8) * firstLayer * mm / (2 * viscosity),
    thicknessRatio,
    transition,
    skewnessAngle: (isTrimmed ? 38 : 31) + 43 * conflict + (mesh.surfaceRemesher ? 0 : 8),
    cellQuality: Math.max(0.04, (isTrimmed ? 0.74 : 0.81) - 0.58 * conflict - (mesh.surfaceRemesher ? 0 : 0.12)),
    velocity,
    reynolds,
    pressureDrop,
    maxTemperature,
    cp,
    thermalActive,
  }
}

export function heatBalance(load: number, removed: number): number {
  return load === 0 ? 0 : 100 * Math.abs(load - removed) / Math.abs(load)
}

export function convergencePoint(model: StarCcmCase, iteration: number, estimate = estimateStarCcm(model)): ConvergencePoint {
  const rise = (tau: number) => 1 - Math.exp(-iteration / tau)
  const isCoupled = model.fluid.flow === 'Coupled Flow'
  const slowdown = (isCoupled ? 0.78 : 1) * (model.mesh.mesher === 'Trimmed' ? 1.13 : 1)
  const pressureDrop = estimate.pressureDrop * rise(20 * slowdown) *
    (1 + 0.07 * Math.sin(iteration / 9) * Math.exp(-iteration / 41))
  const maxTemperature = model.boundaries.inletTemperature +
    (estimate.maxTemperature - model.boundaries.inletTemperature) * rise(33 * slowdown)
  const heatRemoved = estimate.thermalActive ? model.boundaries.heatLoad * 0.997 * rise(29 * slowdown) : 0
  const residuals: ConvergencePoint['residuals'] = {}
  for (const [index, id] of residualIds.entries()) {
    if (id === 'Energy' && !model.fluid.energy && !model.solid.energy) continue
    if ((id === 'Tke' || id === 'Tdr') && model.fluid.viscousRegime === 'Laminar') continue
    const floor = id === 'Continuity' ? 2e-5 : 10 ** (-5.1 - index * 0.32)
    const decay = iteration / ((22 + index * 3) * slowdown)
    residuals[id] = Math.max(floor, 10 ** (-0.23 - index * 0.29 - decay + 0.18 * Math.sin(iteration / 8 + index)))
  }
  return { iteration, residuals, pressureDrop, maxTemperature, heatRemoved, heatBalance: heatBalance(model.boundaries.heatLoad, heatRemoved) }
}

export function convergenceHistory(model: StarCcmCase): ConvergencePoint[] {
  const estimate = estimateStarCcm(model)
  return Array.from({ length: model.iteration }, (_, index) => convergencePoint(model, index + 1, estimate))
}

export const reportUnits: Record<ReportId, string> = { pressureDrop: 'Pa', maxTemperature: '°C', heatBalance: '%' }

export function stoppingReason(model: StarCcmCase, iteration: number): StarCcmCase['stopReason'] {
  const { maxSteps, asymptotic, monitor, window, tolerance } = model.stopping
  if (iteration >= maxSteps) return 'maximum'
  if (!asymptotic || !model.reports.enabled[monitor] || !model.reports.monitored[monitor] ||
    iteration <= window || iteration - window + 1 < model.monitorStart[monitor]) return null
  const estimate = estimateStarCcm(model)
  // Skip the start-up plateau before comparing a full window (with report units).
  const points = Array.from({ length: window }, (_, index) =>
    convergencePoint(model, iteration - index, estimate)[monitor])
  return Math.max(...points) - Math.min(...points) <= tolerance ? 'asymptotic' : null
}
