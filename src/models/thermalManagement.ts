import type { LessonPane, Topic } from './matlabLesson'

export type LabId = 'plate' | 'rc' | 'wall' | 'radiation' | 'liquid' | 'pump' | 'exchanger' | 'air' | 'cycle' | 'cell' | 'junction' | 'balance' | 'fit' | 'pi' | 'spread'
export type ThermalPage = LessonPane & { setup: string, lab: LabId }
export type ThermalSection = Topic & { source: string, product: string, path: string }
export type LabField = [key: string, label: string, unit: string, initial: number, min?: number, max?: number]
export type LabSpec = { title: string, formula: string, note: string, fields: LabField[] }
export type LabMetric = [label: string, value: number, unit: string]
export type LabOutput = { metrics: LabMetric[], temperatures?: number[], message?: string }
