import { defects, spaceclaimNodes, spaceclaimSteps } from '../spaceclaimLesson'
import { layerKeys, parameterDefinitions, viewKeys } from '../../models/spaceclaimLesson'
import { type SpaceClaimReference } from '../../models/spaceclaimReference'
import { bottomTabs, dialogTabs, managerTabs, ribbonGroups, ribbonTabs, selectionFilters, translations, type RibbonTab } from './catalog'
import { dialogNotes, preferenceFields, type PreferenceKey } from './dialogLessons'

export const topicSlug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
export const ribbonTopic = (tab: string, command: string) => 'ribbon-' + topicSlug(tab) + '-' + topicSlug(command)
const figures: Record<string, SpaceClaimReference['figure']> = {
  'Volume Extract': 'volume', Enclosure: 'enclosure', 'Share Topology': 'share', Share: 'share',
  'Review Shared Topology': 'share', 'Repair Diagnostics': 'repair', Stitch: 'repair', Rounds: 'repair',
}

const dockDetails: Record<string, string> = {
  Structure: '核对三通阀组部件，切换可见性并选择对象查看属性。',
  Layers: '分别切换壳体、流体域和构造几何的显示。',
  Selection: '按实体、面或边过滤选择并观察视图高亮。',
  Groups: '命名流体边界、体区域及驱动尺寸。',
  Views: '切换到预设方向，检查正视投影或纵向半剖。',
  Messages: '查看当前教学会话的操作反馈和验证结果。',
  'Check Geometry': '通过缺陷计数检查密闭性，并对预置缺陷运行修复。',
  'Share Topology': '检查教学流体域和壳体之间的共形配对。',
  'Script Editor': '编辑和回放受支持的 prep 指令，导出 Python 教学脚本。',
}

export const spaceclaimReference: SpaceClaimReference[] = [
  ...ribbonTabs.map((tab): SpaceClaimReference => ({
    id: 'ribbon-' + topicSlug(tab), title: tab, zh: translations[tab],
    detail: tab === 'File' ? '新建、保存、导出或恢复教学项目。'
      : '此页签包括 ' + ribbonGroups[tab].map(({ name }) => name).join('、') + ' 工具组。',
    target: `ribbon:${tab}`,
  })),
  ...ribbonTabs.flatMap((tab) => ribbonGroups[tab].flatMap(({ commands }) => commands.map(({ name, zh, detail }): SpaceClaimReference => ({
    id: ribbonTopic(tab, name), title: name, zh, detail, target: `ribbon:${tab}/${name}`, figure: figures[name],
  })))),
  ...Object.entries(dialogTabs).flatMap(([dialog, tabs]): SpaceClaimReference[] => [{
    id: topicSlug(dialog), title: dialog, zh: translations[dialog], detail: dialogNotes[tabs[0]] ?? '配置所选教学操作并核对其作用范围。',
    target: `dialog:${dialog}`, figure: figures[dialog],
  }, ...tabs.map((tab): SpaceClaimReference => ({
    id: topicSlug(dialog) + '-' + topicSlug(tab), title: tab, zh: translations[tab],
    detail: dialog === 'SpaceClaim Options' ? preferenceFields[tab as PreferenceKey].detail : dialogNotes[tab],
    target: `dialog:${dialog}/${tab}`, figure: figures[dialog],
  }))]),
  ...Object.entries(spaceclaimNodes).map(([id, node]): SpaceClaimReference => ({
    id: 'node-' + id, title: node.name, zh: node.zh, detail: node.detail, target: `node:${id}`,
  })),
  ...managerTabs.map((tab): SpaceClaimReference => ({
    id: topicSlug(tab), title: tab, zh: translations[tab], detail: dockDetails[tab], target: `manager:${tab}`,
  })),
  ...bottomTabs.map((tab): SpaceClaimReference => ({
    id: 'pane-' + topicSlug(tab), title: tab, zh: translations[tab], detail: dockDetails[tab], target: `bottom:${tab}`, figure: figures[tab],
  })),
  ...Object.entries(parameterDefinitions).map(([key, value]): SpaceClaimReference => ({
    id: 'parameter-' + topicSlug(key), title: key, zh: value.label,
    detail: '在 Driving Dimensions 调整此参数。教学输入范围为 ' + value.min + '–' + value.max + ' ' + value.unit + '。',
    target: `manager:Groups/${key}`,
  })),
  ...selectionFilters.map((filter, index): SpaceClaimReference => ({
    id: 'filter-' + topicSlug(filter), title: filter,
    zh: ['实体', '面', '边', '小圆角', '同轴面', '小面'][index],
    detail: ['高亮整个装配中当前可见的实体。', '高亮三通可选边界面。', '高亮曲面外轮廓及网格边。', '在未清除的小圆角附近显示标记。', '突出沿主管轴布置的两个端面。', '检查阀盖和螺栓上的小面。'][index],
    target: `manager:Selection/${filter}`,
  })),
  ...layerKeys.map((layer, index): SpaceClaimReference => ({
    id: 'layer-' + topicSlug(layer), title: layer, zh: ['默认层', '流体域层', '固体壁层', '构造层'][index],
    detail: ['切换装配整体的显示。', '切换已抽取流体域的显示。', '单独切换固体壳体、阀盖和螺栓。', '控制辅助平面、坐标轴和包围体的显示。'][index],
    target: `manager:Layers/${layer}`,
  })),
  ...viewKeys.map((view, index): SpaceClaimReference => ({
    id: 'view-' + topicSlug(view), title: view, zh: ['等轴测', '三轴测', '正视', '俯视', '右视', '纵向半剖'][index],
    detail: ['以近似等轴方向观察整个装配。', '用三轴方向区分支管与主管。', '从主管轴向检查端面。', '从上方检查支管与法兰。', '侧向核对三通投影。', '沿纵向切去遮挡内流通道的半侧。'][index],
    target: `manager:Views/${view}`,
  })),
  ...spaceclaimSteps.map((step): SpaceClaimReference => ({
    id: 'step-' + step.id, title: step.title, zh: step.zh, detail: step.instruction, target: step.target,
  })),
  ...Object.entries(defects).map(([key, entry]): SpaceClaimReference => ({
    id: 'fix-' + key.toLowerCase(), title: entry.label + ' detected', zh: entry.zh + '仍存在',
    detail: entry.advice, target: 'bottom:Check Geometry', troubleshooting: true, figure: 'repair',
  })),
  { id: 'leaking-volume', title: 'Fluid preview blocked', zh: '无法预览流体域', detail: '核对三处封盖和内部种子。几何若有缝隙或干涉，请先打开几何检查。', target: 'dialog:Volume Extract/Volume Preview', troubleshooting: true, figure: 'volume' },
  { id: 'no-shared-pairs', title: 'No conformal pairs', zh: '共享配对为空', detail: '检查流体体是否存在、壳体是否被抑制，以及是否已选 Share 或 Merge。', target: 'dialog:Share Topology/Validation', troubleshooting: true, figure: 'share' },
  { id: 'tight-enclosure', title: 'Enclosure touches housing', zh: '包围体接触壳体', detail: '确认包络范围包含需要参与外流的部件，并核对余量是否满足远场边界要求。', target: 'dialog:Enclosure/Interference & Output', troubleshooting: true, figure: 'enclosure' },
  { id: 'script-blocked', title: 'Script playback stopped', zh: '脚本中断', detail: '核对面板中报告的行号、参数范围和修复顺序。教学播放器仅支持 prep 指令。', target: 'bottom:Script Editor', troubleshooting: true },
]

export type ResolvedTarget =
  | { kind: 'dialog'; value: keyof typeof dialogTabs; sub?: string }
  | { kind: 'ribbon'; value: RibbonTab; sub?: string }
  | { kind: 'node' | 'bottom' | 'manager'; value: string; sub?: string }

export function resolveSpaceClaimTarget(target: string): ResolvedTarget | undefined {
  const separator = target.indexOf(':')
  const kind = target.slice(0, separator)
  const path = target.slice(separator + 1)
  const splitAt = path.indexOf('/')
  const value = splitAt === -1 ? path : path.slice(0, splitAt)
  const sub = splitAt === -1 ? undefined : path.slice(splitAt + 1)
  if (kind === 'dialog' && Object.hasOwn(dialogTabs, value)) {
    const key = value as keyof typeof dialogTabs
    if (!sub || (dialogTabs[key] as readonly string[]).includes(sub)) return { kind, value: key, sub }
  }
  if (kind === 'ribbon' && (ribbonTabs as readonly string[]).includes(value)) {
    const key = value as RibbonTab
    if (!sub || ribbonGroups[key].some(({ commands }) => commands.some(({ name }) => name === sub))) return { kind, value: key, sub }
  }
  if (kind === 'node' && !sub && Object.hasOwn(spaceclaimNodes, value)) return { kind, value }
  if (kind === 'bottom' && !sub && (bottomTabs as readonly string[]).includes(value)) return { kind, value }
  if (kind === 'manager' && (managerTabs as readonly string[]).includes(value)) {
    const managerTargets: Record<string, readonly string[]> = {
      Groups: Object.keys(parameterDefinitions), Layers: layerKeys, Selection: selectionFilters, Views: viewKeys,
    }
    if (!sub || managerTargets[value]?.includes(sub)) return { kind, value, sub }
  }
}

