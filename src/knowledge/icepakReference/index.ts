import type { IcepakTopic, IcepakTopicEntry } from '../../models/icepakReference'
import { icepakTopicRoots } from './menus'
import { icepakManual, menuManual } from './terms'

function collect(nodes: IcepakTopic[], ancestors: IcepakTopic[] = []): IcepakTopicEntry[] {
  return nodes.flatMap((topic) => {
    const trail = [...ancestors, topic]
    const path = trail.map(({ id }) => id).join('/')
    return [{ path, trail, topic }, ...collect(topic.children ?? [], trail)]
  })
}

export const icepakReferenceEntries = collect(icepakTopicRoots)
const entriesByPath = new Map(icepakReferenceEntries.map((entry) => [entry.path, entry]))

export { icepakTopicRoots }

export function getIcepakTopic(path: string) {
  const correctedPath = path
    .replace(/^model\/create\/source\/thermal(?=\/|$)/, 'model/create/source/properties/thermal')
    .replace(/^model\/create\/wall\/(symmetry|stationary-moving|thermal)(?=\/|$)/, 'model/create/wall/properties/$1')
    .replace(/^model\/mesh\/settings\/local\/multi-level$/, 'model/mesh/settings/multi-level')
  return entriesByPath.get(correctedPath)
}

export function icepakTopicSource(trail: IcepakTopic[]) {
  return `${icepakManual}${trail.findLast((node) => node.source)?.source ?? menuManual}.html`
}

export function icepakReferenceLink(topic: string, step?: string) {
  const params = new URLSearchParams({ topic })
  if (step) params.set('step', step)
  return `/icepak-guide?${params}`
}

export const icepakLessonTopics: Record<string, string> = {
  project: 'file/new',
  geometry: 'model/create/cabinet',
  thermal: 'model/create/pcb/properties/board/power',
  airflow: 'model/create/fan/properties/fan-flow',
  mesh: 'model/mesh',
  solve: 'solve/run',
  results: 'post',
}
