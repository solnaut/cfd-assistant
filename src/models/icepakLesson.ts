export type IcepakView = 'model' | 'mesh' | 'temperature' | 'velocity'

export interface IcepakField {
  id: string
  label: string
  term: string
  help: string
  initial: string
  input:
    | { kind: 'text'; maxLength: number }
    | { kind: 'number'; unit?: string; step: number | 'any' }
    | { kind: 'check' }
    | { kind: 'select'; options: { value: string; label: string }[] }
}

export interface IcepakStep {
  id: string
  title: string
  term: string
  instruction: string
  menu: string
  checks: string[]
  fields: IcepakField[]
  action: string
  source: string
  view: IcepakView
}
