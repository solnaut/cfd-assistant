import type { FluentMeshingState } from './meshingState'
import type { MeshingLocalSizingItem } from './meshingTypes'

const sizingKeys = ['minSize', 'maxSize', 'growthRate', 'curvatureNormalAngle', 'cellsPerGap'] as const

export function serializeSizeField({ surfaceMesh, dialogSettings, localSizings }: FluentMeshingState) {
  const sizing = Object.fromEntries(sizingKeys.map((key) => [key, surfaceMesh[key]]))
  const { scope, autoCompute } = dialogSettings
  return JSON.stringify({ version: 1, sizing, options: { scope, autoCompute }, localSizings }, null, 2)
}

export function exportSizeField(state: FluentMeshingState) {
  const link = document.createElement('a')
  link.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(serializeSizeField(state))
  link.download = 'teaching-size-field.sf'
  link.click()
}

function isLocalSizing(value: unknown): value is MeshingLocalSizingItem {
  if (!value || typeof value !== 'object') return false
  const { id, name, sizingType, targetSize, growthRate, scope } = value as Record<string, unknown>
  return typeof sizingType === 'string' && ['boi', 'face', 'edge', 'curvature', 'proximity'].includes(sizingType) &&
    [id, name, targetSize, growthRate, scope].every((part) => typeof part === 'string' && part.trim().length > 0)
}

export function importSizeField(contents: string) {
  const data = JSON.parse(contents)
  if (data?.version !== 1) return null
  const { sizing, options, localSizings } = data
  if (!sizing || !options || typeof options.autoCompute !== 'boolean') return null
  const { scope, autoCompute } = options
  if (scope !== 'all' && scope !== 'fluid' && scope !== 'solid') return null
  const entries = sizingKeys.map((key) => [key, sizing[key]] as const)
  if (!entries.every(([, value]) => typeof value === 'string' && Number.isFinite(Number(value)) && Number(value) > 0)) return null
  if (Number(sizing.minSize) > Number(sizing.maxSize)) return null
  if (!Array.isArray(localSizings) || !localSizings.every(isLocalSizing) ||
    new Set(localSizings.map(({ id }) => id)).size !== localSizings.length) return null
  return { sizing: Object.fromEntries(entries), options: { scope, autoCompute }, localSizings } as {
    sizing: Pick<FluentMeshingState['surfaceMesh'], typeof sizingKeys[number]>
    options: Pick<FluentMeshingState['dialogSettings'], 'scope' | 'autoCompute'>
    localSizings: MeshingLocalSizingItem[]
  }
}
