import { defects, initialDefectCounts, spaceclaimNodes, spaceclaimSteps } from '../knowledge/spaceclaimLesson'
import {
  defectKeys, faceKeys, layerKeys, nodeKeys, parameterDefinitions, topologyModes,
  type Face, type Parameter, type Parameters, type SpaceClaimLesson,
} from '../models/spaceclaimLesson'
import { estimateSpaceClaimGeometry } from '../calculators/spaceclaimGeometryEstimate'

export const lessonStorageKey = 'cfd-spaceclaim-lesson'
export const scriptHeader = '# valve_manifold.scdoc — CFD Assistant teaching script\n# prep is the teaching playback recorder.\n'

export function initialLesson(): SpaceClaimLesson {
  return {
    parameters: Object.fromEntries(Object.entries(parameterDefinitions).map(([name, definition]) => [name, definition.value])) as Parameters,
    defects: { ...initialDefectCounts },
    fluidExtracted: false,
    enclosureCreated: false,
    enclosureShape: 'Box',
    enclosureAlignment: 'World',
    enclosureScope: 'Assembly',
    shareTopology: 'None',
    housingSuppressed: false,
    names: { document: spaceclaimNodes.document.name, housing: spaceclaimNodes.housing.name, bonnet: spaceclaimNodes.bonnet.name,
      bolts: spaceclaimNodes.bolts.name, fluid: spaceclaimNodes.fluid.name, enclosure: spaceclaimNodes.enclosure.name, planes: spaceclaimNodes.planes.name },
    visibility: { document: true, housing: true, bonnet: true, bolts: true, fluid: true, enclosure: true, planes: false },
    layers: { '0 - Default': true, Fluid_Domain: true, Solid_Walls: true, Construction: true },
    namedSelections: faceKeys.map((name) => ({ name, face: name, custom: false })),
    completed: [],
    script: scriptHeader,
  }
}

function object(value: unknown): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error('应为 JSON 对象。')
  return value as Record<string, unknown>
}

function record<K extends string, T>(keys: readonly K[], value: unknown, check: (v: unknown, key: K) => v is T) {
  const source = object(value)
  return Object.fromEntries(keys.map((key) => {
    if (!check(source[key], key)) throw new Error('无效字段 ' + key)
    return [key, source[key]]
  })) as Record<K, T>
}

function choice<T extends string>(allowed: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && allowed.includes(value as T)
}

export function validParameter(key: Parameter, value: unknown): value is number {
  const { min, max } = parameterDefinitions[key]
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max
}

export function spaceclaimJson(model: SpaceClaimLesson) {
  return JSON.stringify({ format: 'cfd-spaceclaim-lesson', version: 1, model }, null, 2)
}

export function parseSpaceClaimLesson(raw: string): SpaceClaimLesson {
  const data = object(JSON.parse(raw))
  if (data.format !== 'cfd-spaceclaim-lesson' || data.version !== 1) throw new Error('版本或文件类型不受支持。')
  const model = object(data.model)
  const bool = (value: unknown): value is boolean => typeof value === 'boolean'
  if (!bool(model.fluidExtracted) || !bool(model.enclosureCreated) || !bool(model.housingSuppressed)
    || !choice(topologyModes, model.shareTopology) || !choice(['Box', 'Cylinder'], model.enclosureShape)
    || !choice(['World', 'Main Axis'], model.enclosureAlignment) || !choice(['Assembly', 'Main Housing'], model.enclosureScope)
    || typeof model.script !== 'string' || !Array.isArray(model.completed) || !Array.isArray(model.namedSelections)) {
    throw new Error('几何状态缺失或无效。')
  }
  const completed = model.completed.map((id: unknown) => {
    if (typeof id !== 'string' || !spaceclaimSteps.some((step) => step.id === id)) throw new Error('无效的步骤。')
    return id
  })
  const namedSelections = model.namedSelections.map((item: unknown) => {
    const { name, face, custom } = object(item)
    if (typeof name !== 'string' || !validSelectionName(name) || !choice(faceKeys, face) || !bool(custom)
      || (!custom && name !== face)) throw new Error('无效的命名选择。')
    return { name, face, custom }
  })
  if (new Set(namedSelections.map(({ name }) => name)).size !== namedSelections.length
    || faceKeys.some((face) => !namedSelections.some((item) => item.name === face && !item.custom))) throw new Error('命名选择重名或缺少默认区域。')
  return {
    parameters: record(Object.keys(parameterDefinitions) as Parameter[], model.parameters, (value, key): value is number => validParameter(key, value)),
    defects: record(defectKeys, model.defects, (value, key): value is number =>
      typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= initialDefectCounts[key]),
    fluidExtracted: model.fluidExtracted,
    enclosureCreated: model.enclosureCreated,
    enclosureShape: model.enclosureShape, enclosureAlignment: model.enclosureAlignment, enclosureScope: model.enclosureScope,
    shareTopology: model.shareTopology,
    housingSuppressed: model.housingSuppressed,
    names: record(nodeKeys, model.names, (value): value is string => typeof value === 'string' && Boolean(value.trim())),
    visibility: record(nodeKeys, model.visibility, bool),
    layers: record(layerKeys, model.layers, bool),
    namedSelections, completed: [...new Set(completed)], script: model.script,
  }
}

export function validSelectionName(name: string) {
  return /^[A-Za-z_][\w-]{0,47}$/.test(name)
}

export const caps: Face[] = ['inlet_main', 'inlet_side', 'outlet']

export function scriptLine(method: string, ...args: (string | number)[]) {
  return 'prep.' + method + '(' + args.map((arg) => JSON.stringify(arg)).join(', ') + ')'
}

export function playTeachingScript(model: SpaceClaimLesson) {
  let next = model
  for (const [index, raw] of model.script.split('\n').entries()) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const match = /^prep\.(\w+)\((.*)\)$/.exec(line)
    try {
      if (!match) throw new Error('只支持 prep 教学指令。')
      const args: unknown[] = JSON.parse('[' + match[2] + ']')
      const [first, second, third, fourth] = args
      if (match[1] === 'repair' && args.length === 1 && choice(defectKeys, first)) {
        next = { ...next, defects: { ...next.defects, [first]: 0 } }
      } else if (match[1] === 'set_parameter' && args.length === 2
        && typeof first === 'string' && Object.hasOwn(parameterDefinitions, first) && validParameter(first as Parameter, second)) {
        next = { ...next, parameters: { ...next.parameters, [first]: second } }
      } else if (match[1] === 'extract_volume' && args.length === 0 && estimateSpaceClaimGeometry(next).watertight) {
        next = { ...next, fluidExtracted: true }
      } else if (match[1] === 'enclosure' && args.length === 4 && choice(['Box', 'Cylinder'], first)
        && choice(['World', 'Main Axis'], second) && choice(['Assembly', 'Main Housing'], third) && validParameter('Cushion', fourth)) {
        next = { ...next, enclosureCreated: true, enclosureShape: first, enclosureAlignment: second, enclosureScope: third, parameters: { ...next.parameters, Cushion: fourth } }
      } else if (match[1] === 'share_topology' && args.length === 1 && choice(topologyModes, first)) {
        next = { ...next, shareTopology: first }
      } else {
        throw new Error('参数、指令或几何前置条件无效。')
      }
    } catch (error) {
      throw new Error('第 ' + (index + 1) + ' 行 · ' + (error instanceof Error ? error.message : String(error)), { cause: error })
    }
  }
  return next
}

export const repairTools: Record<string, keyof typeof defects> = {
  Stitch: 'gaps', Gaps: 'gaps', 'Missing Faces': 'gaps', 'Extra Edges': 'extraEdges',
  'Merge Faces': 'extraEdges', 'Fix Short Edges': 'extraEdges', Rounds: 'smallRounds', Interference: 'interferences',
}

