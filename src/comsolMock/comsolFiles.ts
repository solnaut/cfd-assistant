import { validBusbarParameters } from '../calculators/comsolBusbarEstimate'
import { newComsolModel } from '../knowledge/comsolLesson'
import { dimensions, meshPresets, studies, type ComsolModel } from '../models/comsolLesson'
import { baseNodes } from './comsolModelTree'

const storageKey = 'cfd-assistant-comsol-teaching-v1'
const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value)
const strings = (value: unknown): value is string[] => Array.isArray(value) && value.length < 150 && value.every((item) => typeof item === 'string' && item.length < 160)

export function parseComsolModel(text: string): ComsolModel | undefined {
  try {
    const data: unknown = JSON.parse(text)
    if (!object(data) || data.format !== storageKey || !object(data.model)) return undefined
    const model = data.model as unknown as ComsolModel
    const baseline = newComsolModel(model.sample)
    if (!['busbar', 'channel', 'blank'].includes(model.sample) || typeof model.name !== 'string' || model.name.length > 160
      || !dimensions.includes(model.dimension) || !meshPresets.includes(model.size) || !studies.includes(model.study)
      || !['Physics-controlled', 'User-controlled'].includes(model.meshMode) || !['Fully Coupled', 'Segregated'].includes(model.coupling)
      || !['Direct', 'Iterative'].includes(model.linear) || !object(model.parameters) || !validBusbarParameters(model.parameters)
      || !strings(model.components) || !model.components.every((value) => dimensions.includes(value))
      || !strings(model.physics) || !strings(model.couplings) || !strings(model.materials) || !strings(model.deleted)
      || ![model.sweep, model.radiation, model.geometryBuilt, model.meshBuilt].every((value) => typeof value === 'boolean')
      || !Array.isArray(model.features) || model.features.length > 150 || !object(model.settings)) return undefined
    const ids = new Set<string>(baseNodes.map(({ id }) => id))
    for (const feature of model.features) {
      if (!object(feature) || !strings([feature.id, feature.parent, feature.label]) || !feature.id || ids.has(feature.id) || !ids.has(feature.parent)) return undefined
      ids.add(feature.id)
    }
    if (!Object.entries(model.settings).every(([key, value]) => key.length <= 160 && (typeof value === 'boolean'
      || (typeof value === 'string' && value.length <= 10000) || Number.isFinite(value)))) return undefined
    return { ...baseline, ...model, meshBuilt: model.meshBuilt && model.geometryBuilt }
  } catch { return undefined }
}

export const comsolJson = (model: ComsolModel, pretty = true) => JSON.stringify({ format: storageKey, model }, undefined, pretty ? 2 : undefined)
export function saveComsolModel(model: ComsolModel) { localStorage.setItem(storageKey, comsolJson(model)) }
export function restoreComsolModel() { return parseComsolModel(localStorage.getItem(storageKey) ?? '') }

export function downloadComsol(name: string, data: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = Array.from(name.replace(/[<>:"/\\|?*]/g, '_'), (character) =>
    character.charCodeAt(0) < 32 ? '_' : character).join('').slice(0, 160)
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
