import { icepakSteps } from '../knowledge/icepakLesson'
import type { IcepakField } from '../models/icepakLesson'

export type Coordinates = [number, number, number]
export type SceneObject = { name: string; type: string; origin: Coordinates; size: Coordinates; status: 'active' | 'trash' | 'inactive' }
export type Draft = string | [string,string][]
export type Settings = Record<string, Draft>
export type Overlay = 'objectFace' | 'planeCut' | 'isosurface' | 'pointProbe' | 'surfaceProbe' | 'minMax'
export type Project = { name: string; objects: SceneObject[]; settings: Settings; lesson: Record<string,string>; completed: number }
type Camera = { orientation: string; zoom: number; spin: number; yaw: number; pitch: number; four: boolean }
export type DisplayKey = 'names' | 'axes' | 'grid' | 'rulers' | 'brand' | 'mesh' | 'manager' | 'console'
export type Dialog = {
  path: string; label?: string; object?: string; create?: boolean; subdialog?: boolean
  draft?: Settings; onUpdate?: (fields: Settings) => void
}
type Log = { message: string; detail: boolean }

const lesson = Object.fromEntries(icepakSteps.flatMap(({ fields }) => fields.map(({ id, initial }) => [id, initial])))
export const cabinet: SceneObject = { name: 'Cabinet', type: 'cabinet', origin: [0,0,0], size: [.20,.10,.20], status: 'active' }
const block: SceneObject = { name: 'block.1', type: 'block', origin: [.06,0,0], size: [.08,.10,.06], status: 'active' }
const pcb: SceneObject = { name: 'pcb.1', type: 'pcb', origin: [.06,.015,.125], size: [.08,.045,.002], status: 'active' }
const fan: SceneObject = { name: 'fan.1', type: 'fan', origin: [0,.024,.07], size: [.005,.052,.072], status: 'active' }
const grille: SceneObject = { name: 'grille.1', type: 'grille', origin: [.196,.01,.10], size: [.004,.03,.08], status: 'active' }

export function makeProject(name = 'pcb-cabinet', sample = false): Project {
  return { name, objects: sample ? [cabinet,block,pcb,fan,grille] : [cabinet], settings: {}, lesson: { ...lesson, projectName: name }, completed: 0 }
}

export function getDemoObject(type: string, names: string[]) {
  const defaults = [cabinet,block,pcb,fan,grille].find((item) => item.type === type)
  let index = 1
  while (names.includes(type + '.' + index)) index += 1
  return { ...(defaults ?? { type, origin: [.08,.03,.08], size: [.025,.025,.025], status: 'active' }), name: type + '.' + index } as SceneObject
}

const home: Camera = { orientation: 'Iso', zoom: 1, spin: 0, yaw: 0, pitch: 0, four: false }
export const defaultDisplay: Record<DisplayKey, boolean> = { names:false, axes:true, grid:true, rulers:false, brand:true, mesh:false, manager:true, console:true }
export const overlayPaths: Record<string, Overlay> = {
  'post/object-face':'objectFace', 'post/plane-cut':'planeCut', 'post/isosurface':'isosurface', 'post/point':'pointProbe',
  'post/surface-probe':'surfaceProbe', 'post/min-max':'minMax',
}

export function initialState() {
  return {
    project: makeProject(), past: [] as Project[], future: [] as Project[],
    welcome: true, selected: 'Cabinet', dialogs: [] as Dialog[], camera: home,
    display: defaultDisplay, hidden: [] as string[], shading: 'solid-wire', snap:false,
    overlays: [] as Overlay[], meshReady: false, meshPreset: 'coarse', meshStyle: 'Surface', cutAxis: 'Z', cutPosition: 50,
    run: { tick: 0, running: false }, verbose: false, logEnabled: true,
    logs: [{ message: 'Icepak teaching workbench ready.', detail: false }] as Log[],
  }
}

export type SimState = ReturnType<typeof initialState>
export type Action =
  | { type: 'reset' | 'dismiss' | 'close' | 'clearDialogs' | 'undo' | 'redo' | 'mesh' | 'start' | 'stop' | 'tick' | 'snap' | 'clearLog' }
  | { type: 'open'; dialog: Dialog }
  | { type: 'select' | 'shade' | 'orient' | 'visibility'; value: string }
  | { type: 'message'; value: string; detail?: boolean }
  | { type: 'rotate'; yaw: number; pitch: number }
  | { type: 'display'; key: DisplayKey }
  | { type: 'logging'; key: 'verbose' | 'logEnabled'; value: boolean }
  | { type: 'overlay'; key: Overlay }
  | { type: 'project'; project: Project }
  | { type: 'commit'; project: Project; stage?: number }
  | { type: 'invalidate'; stage: number }
  | { type: 'lesson'; index: number; values: Record<string,string> }
  | { type: 'preview'; key: 'meshPreset' | 'meshStyle' | 'cutAxis' | 'cutPosition'; value: string }

function log(state: SimState, message: string, detail = false) {
  return state.logEnabled ? [...state.logs.slice(-299), { message, detail }] : state.logs
}

function invalidate(state: SimState, stage: number) {
  if (stage > 5) return state
  return {
    ...state, overlays: [], run: { tick: 0, running: false },
    meshReady: stage >= 5 && state.meshReady,
    display: stage >= 4 ? state.display : { ...state.display, mesh: false },
  }
}

function commit(state: SimState, project: Project, stage = 0) {
  return { ...invalidate(state, stage), project, welcome: false, past: [...state.past.slice(-39), state.project], future: [] }
}

export function stepIndexForPath(path: string) {
  if (path.startsWith('solve/')) return 5
  if (path.startsWith('view/') || path.startsWith('edit/') || path.startsWith('help/')) return 7
  if (path.startsWith('post/') || path.startsWith('report/')) return 6
  if (path.startsWith('model/mesh')) return 4
  if (path.startsWith('model/create/fan') || path.startsWith('model/create/grille')) return 3
  if (path.startsWith('model/create/pcb/properties')) return 2
  if (path.startsWith('model/')) return 1
  return 0
}

function lessonProject(project: Project, index: number, values: Record<string,string>): Project {
  const objects = [...project.objects]
  const added = index === 1 ? [block,pcb] : index === 3 ? [fan,grille] : []
  for (const object of added) {
    const existing = objects.findIndex(({ name }) => name === object.name)
    if (existing < 0) objects.push(object)
    else objects[existing] = { ...objects[existing], status:'active' }
  }
  const settings = { ...project.settings }
  if (index === 2) settings['pcb.1:model/create/pcb/properties:power'] = values.power
  if (index === 3) settings['fan.1:model/create/fan/properties:flow'] = values.flow
  if (index === 5) settings['solve/run/general:iterations'] = values.iterations
  return {
    ...project, name: index === 0 ? values.projectName.trim() : project.name, objects, settings,
    lesson: { ...project.lesson, ...values }, completed: Math.max(project.completed, index + 1),
  }
}

export function validateLesson(field: IcepakField, value: string) {
  if (field.input.kind === 'check') return value ? '' : '请完成这一项。'
  if (field.input.kind === 'text') return value.trim() ? '' : '请填写项目名称。'
  if (field.input.kind !== 'number') return ''
  const numeric = Number(value)
  if (field.input.step === 1) return Number.isSafeInteger(numeric) && numeric > 0 ? '' : '请输入正整数。'
  return Number.isFinite(numeric) && numeric > 0 ? '' : '请输入大于 0 的有限数值。'
}

export function simReducer(state: SimState, action: Action): SimState {
  switch (action.type) {
    case 'reset': return { ...initialState(), welcome:false }
    case 'dismiss': return { ...state, welcome:false }
    case 'open': return { ...state, welcome:false, dialogs:[...state.dialogs, action.dialog] }
    case 'close': return { ...state, dialogs:state.dialogs.slice(0,-1) }
    case 'clearDialogs': return { ...state, dialogs:[] }
    case 'snap': return { ...state,snap:!state.snap }
    case 'select': return { ...state, selected:action.value }
    case 'undo':
    case 'redo': {
      const undo = action.type === 'undo'
      const stack = undo ? state.past : state.future
      const project = stack.at(-1)
      if (!project) return state
      return { ...invalidate(state, 0), project:{ ...project, completed:Math.min(project.completed,4) },
        past:undo ? stack.slice(0,-1) : [...state.past,state.project],
        future:undo ? [...state.future,state.project] : stack.slice(0,-1) }
    }
    case 'project': return { ...initialState(), project:action.project, welcome:false,
      logs:log(state,'Opened teaching project: ' + action.project.name) }
    case 'commit': return commit(state, { ...action.project, completed:Math.min(action.project.completed,action.stage ?? 0) }, action.stage)
    case 'invalidate': return { ...invalidate(state,action.stage),project:{ ...state.project,completed:Math.min(state.project.completed,action.stage) } }
    case 'lesson': {
      const next = commit(state,lessonProject(state.project,action.index,action.values),action.index)
      if (action.index === 4) return { ...next, meshReady:true, meshPreset:action.values.meshPreset,
        display:{ ...next.display,mesh:true }, logs:log(state,'Teaching mesh reviewed.') }
      if (action.index === 5) return { ...next, run:{ tick:0,running:true },
        logs:log(state,'Started synthetic solution monitor.') }
      return next
    }
    case 'mesh': return { ...invalidate(state, 4), meshReady:true, project:{ ...state.project,completed:Math.min(state.project.completed,5) },
      display:{ ...state.display,mesh:true }, logs:log(state,'Teaching mesh generated.') }
    case 'start': return { ...state, run:{ tick:0,running:true }, overlays:[], logs:log(state,'Started synthetic solution monitor.') }
    case 'stop': return { ...state, run:{ ...state.run,running:false }, logs:log(state,'Teaching monitor stopped.') }
    case 'tick': {
      if (!state.run.running) return state
      const tick = state.run.tick + 1
      return { ...state, run:{ tick,running:tick < 12 },
        logs:log(state,tick === 12 ? 'Synthetic run complete. Review the monitor and results.' : 'Teaching monitor sample ' + tick, tick < 12) }
    }
    case 'clearLog': return { ...state, logs:[] }
    case 'message': return { ...state, logs:log(state,action.value,action.detail) }
    case 'logging': return { ...state, [action.key]:action.value }
    case 'overlay': return { ...state, overlays:state.overlays.includes(action.key) ? state.overlays.filter((key) => key !== action.key) : [...state.overlays,action.key] }
    case 'display': return { ...state, display:{ ...state.display,[action.key]:!state.display[action.key] } }
    case 'visibility': return { ...state, hidden:state.hidden.includes(action.value) ? state.hidden.filter((item) => item !== action.value) : [...state.hidden,action.value] }
    case 'shade': return { ...state, shading:action.value }
    case 'preview': return { ...state, [action.key]:action.key === 'cutPosition' ? Number(action.value) : action.value }
    case 'rotate': return { ...state, camera:{ ...state.camera,yaw:state.camera.yaw + action.yaw,
      pitch:Math.max(-75,Math.min(75,state.camera.pitch + action.pitch)) } }
    case 'orient': {
      const camera = { ...state.camera }
      const value = action.value
      if (value === 'zoom') camera.zoom = Math.min(4,camera.zoom * 1.2)
      else if (value === 'out') camera.zoom = Math.max(.35,camera.zoom / 1.2)
      else if (value === 'fit') camera.zoom = 1
      else if (value === 'rotate') camera.spin = (camera.spin + 15) % 360
      else if (value === 'reverse') camera.yaw = (camera.yaw + 180) % 360
      else if (value === 'four' || value === 'one') camera.four = value === 'four'
      else return { ...state, camera:{ ...home, four:camera.four, orientation:value === 'home' || value === 'isometric' ? 'Iso' : value } }
      return { ...state, camera }
    }
  }
}

export function readProject(raw: string | null): Project | undefined {
  if (!raw) return
  try {
    const data: unknown = JSON.parse(raw)
    if (!data || typeof data !== 'object' || !('name' in data) || typeof data.name !== 'string' || !data.name.trim()) return
    if (!('objects' in data) || !Array.isArray(data.objects)) return
    const objects: SceneObject[] = []
    for (const item of data.objects) {
      if (!item || typeof item.name !== 'string' || typeof item.type !== 'string' || objects.some(({name}) => name === item.name)) return
      const vectors = [item.origin,item.size].every((vec) => Array.isArray(vec) && vec.length === 3 && vec.every(Number.isFinite))
      if (!vectors || item.size.some((value: number) => value <= 0) || !['active','trash','inactive'].includes(item.status)) return
      objects.push({ name:item.name,type:item.type,origin:item.origin,size:item.size,status:item.status })
    }
    if (!objects.some(({ type,status }) => type === 'cabinet' && status === 'active')) return
    const clean = makeProject(data.name)
    if ('settings' in data && data.settings && typeof data.settings === 'object') {
      clean.settings = Object.fromEntries(Object.entries(data.settings).filter(([,value]) =>
        typeof value === 'string' || (Array.isArray(value) && value.every((row) => Array.isArray(row) && row.length === 2 && row.every((cell) => typeof cell === 'string')))))
    }
    if ('lesson' in data && data.lesson && typeof data.lesson === 'object') {
      const saved = data.lesson as Record<string,unknown>
      for (const key of Object.keys(clean.lesson)) if (typeof saved[key] === 'string') clean.lesson[key] = saved[key]
    }
    if ('completed' in data && typeof data.completed === 'number' && Number.isInteger(data.completed)) clean.completed = Math.max(0, Math.min(4,data.completed))
    return { ...clean, objects }
  } catch {
    return undefined
  }
}
