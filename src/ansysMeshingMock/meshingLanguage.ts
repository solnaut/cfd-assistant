import type { Language } from '../models/ansysMeshingLesson'

export const label = (language:Language,en:string,zh:string=en) => en===zh || language==='en' ? en : language==='zh' ? zh : en+' · '+zh
