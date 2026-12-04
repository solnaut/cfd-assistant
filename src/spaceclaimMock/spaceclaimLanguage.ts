import { translations } from '../knowledge/spaceclaimReference/catalog'
import { type Language } from '../models/spaceclaimLesson'

export function localize(language: Language, en: string, zh = translations[en]) {
  if (!zh || en === zh || language === 'en') return en
  return language === 'zh' ? zh : en + ' · ' + zh
}
