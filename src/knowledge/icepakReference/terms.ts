import type { IcepakTopic } from '../../models/icepakReference'

export const icepakManual = 'https://ansyshelp.ansys.com/public/Views/Secured/corp/v242/en/ice_ug/'
export const menuManual = 'ice_ug_sec_gui_menus'

export function topic(
  id: string,
  term: string,
  title: string,
  meaning: string,
  details: Omit<IcepakTopic, 'id' | 'term' | 'title' | 'meaning'> = {},
): IcepakTopic {
  return { id, term, title, meaning, ...details }
}

export function numberEditor(unit: string, limits: { min?: number; max?: number; integer?: boolean; example?: string } = {}) {
  return { kind: 'number' as const, unit, ...limits }
}
