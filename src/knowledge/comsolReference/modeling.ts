import { baseNodes } from '../../comsolMock/comsolModelTree'
import { parameterInfo } from '../comsolLesson'
import type { ComsolReferenceEntry } from '../../models/comsolReference'

export const modelingEntries: ComsolReferenceEntry[] = [
  ...baseNodes.map(({ id, label, zh, note, kind }) => ({
    path: 'model/' + id, title: label, zh, summary: note, en: label + ' · ' + kind + ' settings',
    target: 'node:' + id,
  })),
  ...Object.entries(parameterInfo).map(([title, field]) => ({
    path: 'parameters/' + title, title, zh: field.title, summary: '在参数表中用 ' + field.unit + ' 输入 ' + field.title + '，查看关联设置及结果状态。',
    en: title + ' is entered in ' + field.unit + ' in the global parameter table.', target: 'node:parameters',
  })),
  { path: 'geometry/union-vs-assembly', title: 'Form Union vs Form Assembly', zh: '联合体与装配体', summary: '联合体通过共享拓扑建立连续界面。装配体保留各个对象的边界，需要用边界对组织跨界面传递。', en: 'Union creates shared topology. Assembly retains separate topologies for pair-based connections.', target: 'node:union', figure: 'union' },
  { path: 'mesh/wall-layers', title: 'Boundary-layer topology', zh: '边界层拓扑', summary: '贴壁薄层的首层厚度和增长率共同控制法向分辨率。用剖面检查层是否突然终止。', en: 'First-layer height and growth determine wall-normal resolution. Look for premature layer collapse in a cut view.', target: 'node:layers', figure: 'layers' },
]
