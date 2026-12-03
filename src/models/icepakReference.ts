export type IcepakEditor =
  | { kind: 'number'; unit?: string; min?: number; max?: number; integer?: boolean; example?: string }
  | { kind: 'curve'; columns: [string, string]; minimumRows: number; xMin?: number; yMin?: number }

export type IcepakVisual = 'cabinet' | 'pcb' | 'fan-curve' | 'mesh' | 'convergence' | 'temperature' | 'velocity' | 'heat-path'

export interface IcepakTopic {
  id: string
  term: string
  title: string
  meaning: string
  use?: string
  check?: string
  source?: string
  menu?: string
  step?: string
  children?: IcepakTopic[]
  editor?: IcepakEditor
  visual?: IcepakVisual
}

export interface IcepakTopicEntry {
  path: string
  trail: IcepakTopic[]
  topic: IcepakTopic
}
