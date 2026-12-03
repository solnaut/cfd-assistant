import type { IcepakEditor } from '../models/icepakReference'
import type { Draft } from './icepakSimState'

export function defaultDraft(editor: IcepakEditor): Draft {
  return editor.kind === 'number' ? editor.example ?? '' : Array.from({ length:editor.minimumRows },() => ['',''])
}

function numberError(value: string, min?: number, max?: number, integer?: boolean) {
  const n = Number(value)
  if (!value.trim() || !Number.isFinite(n)) return '请输入有限数值。'
  if (integer && !Number.isSafeInteger(n)) return '请输入整数。'
  if (min !== undefined && n < min) return '数值须大于或等于 ' + min + '。'
  if (max !== undefined && n > max) return '数值须小于或等于 ' + max + '。'
  return ''
}

export function topicError(editor: IcepakEditor, value: Draft) {
  if (editor.kind === 'number' && typeof value === 'string') return numberError(value,editor.min,editor.max,editor.integer)
  if (editor.kind !== 'curve' || typeof value === 'string' || value.length < editor.minimumRows) return '请填写完整的练习数据。'
  const xRange = Number(value.at(-1)?.[0]) - Number(value[0][0])
  const y = value.map((row) => Number(row[1]))
  for (const [index,[x,y]] of value.entries()) {
    const message = numberError(x,editor.xMin) || numberError(y,editor.yMin)
    if (message) return '第 ' + (index+1) + ' 行有误。' + message
    if (index && Number(x) <= Number(value[index-1][0])) return '第 ' + (index+1) + ' 行的第一列须大于上一行。'
  }
  return Number.isFinite(xRange) && Number.isFinite(Math.max(...y)-Math.min(...y)) ? '' : '数据跨度超出图表范围。'
}
