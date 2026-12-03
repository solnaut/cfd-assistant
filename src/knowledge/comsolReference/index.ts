import { ribbonEntries } from './ribbon'
import { modelingEntries } from './modeling'
import { physicsEntries } from './physics'
import { studyResultEntries } from './studyResults'
import { comsolTroubleshooting } from './troubleshooting'

export { comsolTroubleshooting }
export const comsolReferenceEntries = [...ribbonEntries, ...modelingEntries, ...physicsEntries, ...studyResultEntries, ...comsolTroubleshooting]
export const comsolReferenceByPath = new Map(comsolReferenceEntries.map((entry) => [entry.path, entry]))
export const comsolReferenceLink = (path: string) => '/comsol-guide?topic=' + encodeURIComponent(path)
