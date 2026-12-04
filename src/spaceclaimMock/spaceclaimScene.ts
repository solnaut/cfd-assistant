import { getSpaceClaimDimensions } from '../calculators/spaceclaimGeometryEstimate'
import { type Face, type NodeId, type SpaceClaimLesson, type View } from '../models/spaceclaimLesson'

export type Point3 = [number, number, number]
export type Camera = { yaw: number; pitch: number; scale: number; x: number; y: number }
export type Surface = { points: Point3[]; color: string; body: NodeId; face?: Face; rim?: boolean; opacity?: number }

export const cameraViews: Record<View, Camera> = {
  Isometric: { yaw: -0.56, pitch: 0.38, scale: 1, x: 0, y: 0 },
  Trimetric: { yaw: -0.82, pitch: 0.58, scale: 1, x: 0, y: 0 },
  'Front (+X)': { yaw: -Math.PI / 2, pitch: 0, scale: 1, x: 0, y: 0 },
  'Top (+Z)': { yaw: 0, pitch: Math.PI / 2, scale: 1, x: 0, y: 0 },
  'Right (+Y)': { yaw: 0, pitch: 0, scale: 1, x: 0, y: 0 },
  'Section X-Z': { yaw: -0.13, pitch: 0.13, scale: 1, x: 0, y: 0 },
}

export const displayStyles = ['Shaded', 'Wireframe', 'Hidden Line Removed', 'Transparent'] as const
export type DisplayStyle = typeof displayStyles[number]

export function projectPoint([x, y, z]: Point3, camera: Camera, length: number, perspective: boolean): Point3 {
  const u = Math.cos(camera.yaw) * x - Math.sin(camera.yaw) * y
  const v = Math.sin(camera.yaw) * x + Math.cos(camera.yaw) * y
  const depth = Math.cos(camera.pitch) * v - Math.sin(camera.pitch) * z
  const height = Math.sin(camera.pitch) * v + Math.cos(camera.pitch) * z
  const scale = camera.scale * 435 / Math.max(length, 220) * (perspective ? 1 / Math.max(0.4, 1 + depth / 540) : 1)
  return [350 + u * scale + camera.x, 225 - height * scale + camera.y, depth]
}

function tint(hex: string, light: number) {
  const rgb = [1, 3, 5].map((start) => Math.min(255, Math.round(parseInt(hex.substring(start, start + 2), 16) * light)))
  return 'rgb(' + rgb.join(',') + ')'
}

function addTube(surfaces: Surface[], spec: {
  axis: 'x' | 'z'; start: number; end: number; radius: number; inside?: number; body: NodeId
  color: string; section?: boolean; offset?: Point3; startFace?: Face; endFace?: Face; opacity?: number
}) {
  const { axis, start, end, radius, inside = 0, body, color, section = false, offset = [0, 0, 0], opacity } = spec
  const point = (length: number, r: number, angle: number): Point3 => {
    const a = r * Math.cos(angle)
    const b = r * Math.sin(angle)
    return axis === 'x' ? [offset[0] + length, offset[1] + a, offset[2] + b] : [offset[0] + b, offset[1] + a, offset[2] + length]
  }
  const segments = section ? 15 : 32
  const angleAt = (n: number) => n * (section ? Math.PI : 2 * Math.PI) / segments - Math.PI / 2
  for (let i = 0; i < segments; i++) {
    const a = angleAt(i)
    const b = angleAt(i + 1)
    const sides = (r: number) => [point(start, r, a), point(end, r, a), point(end, r, b), point(start, r, b)]
    surfaces.push({ points: sides(radius), color: tint(color, 0.55 + 0.55 * (0.5 + 0.5 * Math.sin(a - 0.65))), body, opacity })
    if (inside) surfaces.push({ points: sides(inside), color: tint('#426481', 0.7 + 0.32 * Math.cos(a)), body, face: 'wall_manifold', opacity })
    for (const [position, face] of [[start, spec.startFace], [end, spec.endFace]] as const) {
      surfaces.push({ points: [point(position, radius, a), point(position, radius, b), point(position, inside, b), point(position, inside, a)],
        color: tint(color, 0.9 + Math.sin(a) * 0.13), body, face, rim: true, opacity })
    }
  }
  if (section && inside) {
    for (const angle of [angleAt(0), angleAt(segments)]) {
      surfaces.push({ points: [point(start, radius, angle), point(end, radius, angle), point(end, inside, angle), point(start, inside, angle)],
        color: '#c8a980', body, rim: true })
    }
  }
}

export function isNodeVisible(model: SpaceClaimLesson, node: NodeId) {
  if (!model.visibility.document || !model.layers['0 - Default'] || !model.visibility[node]) return false
  if (node === 'fluid') return model.fluidExtracted && model.layers.Fluid_Domain
  if (node === 'enclosure') return model.enclosureCreated && model.layers.Construction
  if (node === 'planes') return model.layers.Construction
  return model.layers.Solid_Walls
}

export function buildScene(model: SpaceClaimLesson, section: boolean, palette: string) {
  const { t_wall, R_fillet } = model.parameters
  const { length, main, branch, branchLength } = getSpaceClaimDimensions(model)
  const l = length / 2
  const end = main + branchLength
  const housing = palette === 'Copper' ? '#cb8963' : palette === 'Component' ? '#8a7fc4' : '#819cae'
  const surfaces: Surface[] = []
  if (isNodeVisible(model, 'housing')) {
    addTube(surfaces, { axis: 'x', start: -l + 9, end: l - 9, radius: main + t_wall, inside: main, body: 'housing', color: housing, section })
    addTube(surfaces, { axis: 'z', start: main * 0.48, end: end - 8, radius: branch + t_wall, inside: branch, body: 'housing', color: housing, section })
    for (const [start, finish, opening] of [[-l, -l + 10, 'inlet_main'], [l - 10, l, 'outlet']] as const) {
      addTube(surfaces, { axis: 'x', start, end: finish, radius: main + t_wall + 10, inside: main, body: 'housing',
        color: housing, section, startFace: opening === 'inlet_main' ? opening : undefined, endFace: opening === 'outlet' ? opening : undefined })
    }
    addTube(surfaces, { axis: 'z', start: end - 9, end, radius: branch + t_wall + 8, inside: branch,
      body: 'housing', color: housing, section, endFace: 'inlet_side' })
  }
  if (isNodeVisible(model, 'bonnet')) {
    const offset: Point3 = [l * 0.48, 0, 0]
    addTube(surfaces, { axis: 'z', start: main + t_wall - 5, end: main + t_wall + 11, radius: Math.min(main, l * 0.23), body: 'bonnet',
      color: palette === 'Component' ? '#c6805b' : '#54758a', offset, section })
    addTube(surfaces, { axis: 'z', start: main + t_wall + 10, end: main + t_wall + 25, radius: Math.min(main * 0.6, l * 0.15),
      body: 'bonnet', color: '#9aaeb4', offset, section })
    if (model.defects.smallRounds && R_fillet > 0) addTube(surfaces, { axis: 'z', start: main + t_wall + 10, end: main + t_wall + 10 + R_fillet,
      radius: Math.min(main * 0.6, l * 0.15) + R_fillet * 0.55, body: 'bonnet', color: '#86a4b5', offset, section })
  }
  if (isNodeVisible(model, 'bolts')) {
    for (const end of [-l, l - 3]) {
      for (let i = 0; i < 6; i++) {
        const angle = i * Math.PI / 3
        if (section && Math.cos(angle) < 0) continue
        const distance = main + t_wall + 5.5
        addTube(surfaces, { axis: 'x', start: end - 2, end: end + 5, radius: 2.5,
          body: 'bolts', color: palette === 'Component' ? '#d6ae54' : '#b3c8d2', offset: [0, Math.cos(angle) * distance, Math.sin(angle) * distance] })
      }
    }
  }
  if (isNodeVisible(model, 'fluid') || section && isNodeVisible(model, 'housing')) {
    addTube(surfaces, { axis: 'x', start: -l, end: l, radius: main * 0.97, body: 'fluid', color: '#36d9c2', startFace: 'inlet_main', endFace: 'outlet', opacity: section ? 0.7 : 0.54 })
    addTube(surfaces, { axis: 'z', start: 0, end, radius: branch * 0.97, body: 'fluid', color: '#45e5d0', endFace: 'inlet_side', opacity: section ? 0.7 : 0.54 })
  }
  return surfaces
}

export function enclosureSegments(model: SpaceClaimLesson): [Point3, Point3][] {
  const { enclosure: { halfLength: x, halfDepth: y, bottom, top } } = getSpaceClaimDimensions(model)
  const middle = (bottom + top) / 2
  if (model.enclosureShape === 'Cylinder') {
    const alongX = model.enclosureAlignment === 'Main Axis'
    const radius = alongX ? Math.hypot((top - bottom) / 2, y) : Math.hypot(x, y)
    const point = (index: number, high: boolean): Point3 => {
      const angle = index * Math.PI / 12
      return alongX ? [high ? x : -x, radius * Math.cos(angle), middle + radius * Math.sin(angle)]
        : [radius * Math.cos(angle), radius * Math.sin(angle), high ? top : bottom]
    }
    return Array.from({ length: 24 }, (_, i) => [
      [point(i, false), point(i + 1, false)], [point(i, true), point(i + 1, true)],
      ...(i % 6 === 0 ? [[point(i, false), point(i, true)]] : []),
    ] as [Point3, Point3][]).flat()
  }
  const corners: Point3[] = [[-x, -y, bottom], [x, -y, bottom], [x, y, bottom], [-x, y, bottom],
    [-x, -y, top], [x, -y, top], [x, y, top], [-x, y, top]]
  return [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].map(([a, b]) => [corners[a], corners[b]])
}

