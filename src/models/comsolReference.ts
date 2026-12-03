export interface ComsolReferenceEntry {
  path: string
  title: string
  zh: string
  summary: string
  en: string
  target?: string
  figure?: 'coupling' | 'union' | 'solver' | 'heating' | 'layers' | 'sweep'
}

export function comsolSlug(label: string) {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}
