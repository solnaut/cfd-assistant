export type ReferenceTarget = `ribbon:${string}` | `dialog:${string}` | `node:${string}` | `bottom:${string}` | `manager:${string}`

export type SpaceClaimReference = {
  id: string
  title: string
  zh: string
  detail: string
  target: ReferenceTarget
  figure?: 'volume' | 'enclosure' | 'share' | 'repair'
  troubleshooting?: boolean
}
