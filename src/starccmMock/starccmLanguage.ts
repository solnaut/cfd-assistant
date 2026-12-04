import type { Language, TextPair } from '../models/starccmLesson'

export function label(language: Language, pair: TextPair): string {
  if (language === 'en') return pair[0]
  if (language === 'zh') return pair[1]
  return pair[0] === pair[1] ? pair[0] : pair[0] + ' / ' + pair[1]
}
