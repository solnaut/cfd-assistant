export type Desktop = 'MATLAB' | 'Simulink'
export type Parameter = 'P' | 'K' | 'tau' | 't0' | 'stop' | 'dt'
export type Draft = Record<Parameter, string>
export type Parameters = Record<Parameter, number>
export type Solver = 'exact' | 'ode1'
export type ResponseRun = {
  params: Parameters
  solver: Solver
  app: Desktop
  t: number[]
  dT: number[]
}
export type LessonPane = {
  id: string
  parent: string
  group: string
  name: string
  zh: string
  help: string
  tip: string
}
export type Topic = {
  id: string
  app: Desktop
  tab: string
  group: string
  name: string
  zh: string
  help: string
  tip: string
}
