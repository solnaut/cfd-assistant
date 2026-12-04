import { defectKeys, type SpaceClaimLesson } from '../models/spaceclaimLesson'

// TODO: author review and ACIS kernel benchmark validation
export function getSpaceClaimDimensions(model: SpaceClaimLesson) {
  const { D_inlet, D_branch, L_main, t_wall, Cushion } = model.parameters
  const main = D_inlet / 2
  const branch = D_branch / 2
  const branchLength = L_main * 0.34
  const outerMain = main + t_wall
  const outerBranch = branch + t_wall
  const cushionScale = 1 + Cushion / 100
  const bonnetExtension = model.enclosureScope === 'Assembly' ? 26 : 0
  const enclosure = {
    halfLength: L_main / 2 * cushionScale,
    halfDepth: (Math.max(outerMain, outerBranch) + (model.enclosureScope === 'Assembly' ? 9 : 0)) * cushionScale,
    bottom: -outerMain * cushionScale,
    top: (outerMain + branchLength + bonnetExtension) * cushionScale,
  }
  return { length: L_main, main, branch, branchLength, outerMain, outerBranch, enclosure }
}

export function estimateSpaceClaimGeometry(model: SpaceClaimLesson) {
  const { length, main, branch, branchLength, outerMain, outerBranch, enclosure } = getSpaceClaimDimensions(model)
  // Approximate the branch from the main pipe wall to its end. The curved joint and hardware are omitted.
  const cylinder = (radius: number, length: number) => Math.PI * radius ** 2 * length
  const fluidVolume = cylinder(main, length) + cylinder(branch, branchLength)
  const outerVolume = cylinder(outerMain, length) + cylinder(outerBranch, branchLength)
  const wettedArea = 2 * Math.PI * (main * length + branch * branchLength) - Math.PI * branch ** 2
  const height = enclosure.top - enclosure.bottom
  const depth = 2 * enclosure.halfDepth
  const enclosureLength = 2 * enclosure.halfLength
  const enclosureVolume = model.enclosureShape === 'Box'
    ? enclosureLength * height * depth
    : model.enclosureAlignment === 'Main Axis'
      ? cylinder(Math.hypot(height, depth) / 2, enclosureLength)
      : cylinder(Math.hypot(enclosureLength, depth) / 2, height)
  const warnings = defectKeys.filter((key) => model.defects[key] > 0)
  const watertight = model.defects.gaps === 0 && model.defects.interferences === 0
  const conformalFaces = model.fluidExtracted && watertight && !model.housingSuppressed
    ? model.shareTopology === 'Share' ? 3 : model.shareTopology === 'Merge' ? 1 : 0
    : 0
  return {
    fluidVolume: fluidVolume / 1000,
    wettedArea: wettedArea / 100,
    hydraulicDiameter: 4 * Math.PI * main ** 2 / (2 * Math.PI * main),
    housingVolume: (outerVolume - fluidVolume) / 1000,
    enclosureVolume: enclosureVolume / 1000,
    warnings,
    watertight,
    conformalFaces,
    conformalEdges: conformalFaces * 2,
    readiness: 10 + (4 - warnings.length) * 15 + (model.fluidExtracted || model.enclosureCreated ? 20 : 0) + (model.housingSuppressed || conformalFaces ? 10 : 0),
  }
}
