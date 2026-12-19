import { blocks, topicById } from '../knowledge/matlabLesson'

export type DiagramState = { present: boolean[], connected: boolean[] }
export function diagramState(filled: boolean): DiagramState {
  return { present: blocks.map(() => filled), connected: blocks.slice(1).map(() => filled) }
}

export function wiringError(state: DiagramState) {
  const missing = state.present.indexOf(false)
  if (missing >= 0) return '请从 Library Browser 添加 ' + topicById[blocks[missing]].name
  const gap = state.connected.indexOf(false)
  if (gap >= 0) return topicById[blocks[gap]].name + ' 与 ' + topicById[blocks[gap+1]].name + ' 尚未连接。'
  return ''
}
