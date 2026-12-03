import { ribbon } from '../../comsolMock/comsolRibbonData'
import { comsolSlug, type ComsolReferenceEntry } from '../../models/comsolReference'

export const ribbonEntries: ComsolReferenceEntry[] = ribbon.flatMap((tab) => [
  { path: 'ribbon/' + comsolSlug(tab.title), title: tab.title, zh: tab.zh, summary: tab.groups.length ? '在此分类中使用 ' + tab.groups.map(({ title }) => title).join('、') + ' 命令组。' : '通过文件区管理、保存、恢复和导出教学模型。', en: 'Open the ' + tab.title + ' workspace tools.', target: 'ribbon:' + tab.title },
  ...tab.groups.flatMap(({ title, commands }) => commands.map((command) => ({
    path: 'ribbon/' + comsolSlug(tab.title) + '/' + comsolSlug(command.label),
    title: command.label, zh: command.zh, summary: command.note,
    en: command.label + ' · ' + tab.title + ' → ' + title, target: 'ribbon:' + tab.title,
  }))),
])
