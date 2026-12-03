import { icepakMenus } from '../knowledge/icepakReference/menus'

export type Command = { label: string; path: string; icon?: string; shortcut?: string; children?: Command[]; alternate?: Command }
type Tool = [icon: string, label: string, path: string, alternate?: string]

function tools(groups: Tool[][]): Command[][] {
  return groups.map((group) => group.map(([icon, label, path, alternate]) => ({
    icon, label, path, alternate: alternate ? { label: alternate, path: path + '-move' } : undefined,
  })))
}

export const topTools = tools([
  [['new','New project','file/new'], ['open','Open project','file/open'], ['save','Save project','file/save'], ['print','Print screen','file/print'], ['image','Create image file','file/image']],
  [['undo','Undo','edit/undo'], ['redo','Redo','edit/redo']],
  [['home','Home position','orient/home'], ['zoom','Zoom in','orient/zoom'], ['fit','Scale to fit','orient/fit'], ['rotate','Rotate about screen normal','orient/rotate'], ['single','One viewing window','windows/one'], ['four','Four viewing windows','windows/four'], ['names','Display object names','view/display/names']],
  [['axis-x','Orient negative X','orient/-X'], ['axis-y','Orient positive Y','orient/+Y'], ['axis-z','Orient negative Z','orient/-Z'], ['iso','Isometric view','orient/isometric'], ['reverse','Reverse orientation','orient/reverse']],
  [['limits','Power and temperature limits','model/limits'], ['mesh','Generate mesh','model/mesh'], ['radiate','Radiation','model/radiation'], ['check','Check model','model/check'], ['run','Run solution','solve/run'], ['optimize','Run optimization','solve/optimization']],
  [['face','Object face','post/object-face'], ['cut','Plane cut','post/plane-cut'], ['iso-surface','Isosurface','post/isosurface'], ['point','Point','post/point'], ['probe','Surface probe','post/surface-probe'], ['variation','Variation plot','post/variation'], ['history','History plot','post/history'], ['trials','Trials plot','post/trials'], ['transient','Transient settings','post/transient'], ['load','Load solution ID','post/load'], ['report','Summary report','report/summary'], ['values','Power and temperature values','post/limits']],
])

export const objectTypes = [
  ['assembly','assemblies'], ['network','networks'], ['heat-exchanger','heat exchangers'],
  ['opening','openings'], ['periodic','periodic boundaries'], ['grille','grille'],
  ['source','sources'], ['pcb','printed circuit boards'], ['enclosure','enclosures'],
  ['plate','plates'], ['wall','walls'], ['block','blocks'], ['fan','fans'],
  ['blower','blowers'], ['resistance','resistances'], ['heat-sink','heat sinks'],
  ['package','packages'], ['materials','materials'],
] as const

export function objectPath(type: string) {
  return type === 'assembly' || type === 'materials' ? 'model/' + type : 'model/create/' + type
}

export const sideTools = tools([
  objectTypes.map(([icon, label]) => [icon, 'Create ' + label, objectPath(icon)]),
  [['edit','Edit object','model/edit'], ['delete','Delete object','model/delete'], ['move','Move object','model/move'], ['copy','Copy object','model/copy']],
  [['align-face','Align and morph faces','model/align-faces','Align faces - move only'],
   ['align-edge','Align and morph edges','model/align-edges','Align edges - move only'],
   ['align-vertex','Align and morph vertices','model/align-vertices','Align vertices - move only'],
   ['align-center','Align object centers','model/align-centers'], ['face-center','Align face centers','model/align-face-centers'],
   ['morph-face','Morph faces','model/morph-faces'], ['morph-edge','Morph edges','model/morph-edges']],
])

const shortcuts: Record<string, string> = {
  'file/new': 'Ctrl+N', 'file/open': 'Ctrl+O', 'file/save': 'Ctrl+S', 'edit/undo': 'Ctrl+Z',
  'edit/redo': 'Ctrl+Y', 'orient/home': 'Home', 'model/delete': 'Delete',
}

export const shortcutCommands = [...topTools.flat(), ...sideTools.flat()].filter(({ path }) => shortcuts[path])
  .map((command) => ({ ...command, shortcut: shortcuts[command.path] }))

const command = (label: string, path: string, children?: Command[]): Command => ({ label, path, children, shortcut: shortcuts[path] })
const orientations = (sign: string) => ['X','Y','Z'].map((axis) => command('Orient ' + sign + axis, 'orient/' + sign + axis))
const extraDisplay = [
  command('Rulers', 'view/display/rulers'), command('Teaching label', 'view/display/brand'),
  command('Display mesh', 'view/display/mesh'),
]

function menuChildren(path: string, topics: typeof icepakMenus): Command[] {
  return topics.map((topic) => {
    const child = path + '/' + topic.id
    if (child === 'orient/positive') return command(topic.term, child, orientations('+'))
    if (child === 'orient/negative') return command(topic.term, child, orientations('-'))
    if (child === 'view/visible') return command(topic.term, child,
      [['cabinet','Cabinet'], ...objectTypes].map(([id, label]) => command(label, 'view/visible/' + id)))
    const items = topic.children ? menuChildren(child, topic.children) : undefined
    if (child === 'view/display') return command(topic.term, child, [...(items ?? []).filter((item) => item.path !== 'view/display/mesh'), ...extraDisplay])
    return command(topic.term, child, items)
  })
}

export const menus = icepakMenus.map((topic) => {
  const items = menuChildren(topic.id, topic.children ?? [])
  if (topic.id === 'windows') items.push(...topTools[2].slice(4, 6))
  if (topic.id === 'model') items.push(...sideTools.slice(1).flat())
  if (topic.id === 'post') items.splice(4, 0, command('Surface probe', 'post/surface-probe'))
  return command(topic.term, topic.id, items)
})

export const menuSeparators = new Set(['file/save','file/import','file/print','file/quit','edit/find','edit/preferences','view/shading','view/visible','orient/save','model/mesh','model/materials','solve/monitor','help/shortcuts'])
