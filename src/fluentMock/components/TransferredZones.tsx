import type { FluentSimState } from '../state/fluentSimState'
import { transferredZones, type TransferredZone, type ZoneKind } from '../state/fluentTransferredZones'

interface Props {
  kind: ZoneKind
  mesh: FluentSimState['meshInfo']
  filter: string
  onOpen: (zone: TransferredZone, openerId: string) => void
}

export function TransferredZones({ kind, mesh, filter, onOpen }: Props) {
  const zones = transferredZones(mesh, kind)
  const noun = kind === 'boundary' ? '边界' : '体区'
  const query = filter.trim().toLowerCase()
  const visible = zones.filter(zone => [zone.name, zone.type].some(value => value.toLowerCase().includes(query)))
  return (
    <>
      <fieldset className="fluent-task-group">
        <legend>{mesh.source} · 交接{noun} ({zones.length})</legend>
        <div className="fluent-controls-stack">
          {!zones.length && <p className="fluent-inline-note">未提供{noun}清单，请回到网格工作台核对后重新交接。</p>}
          {zones.length > 0 && !visible.length && <p className="fluent-inline-note">没有匹配的交接{noun}。</p>}
          {visible.map(zone => {
            const openerId = 'task-' + zone.id
            return (
              <button
                type="button" key={zone.id} className="fluent-action-row"
                data-fluent-control={openerId} disabled={!zone.targetControlId}
                onClick={() => onOpen(zone, openerId)}
              >
                <span>{zone.name}</span>
                <small>{zone.type}</small>
                {!zone.targetControlId ? <small>仅查看</small>
                  : mesh.zoneSettings?.[zone.id] && <small>已应用</small>}
              </button>
            )
          })}
        </div>
      </fieldset>
      <p className="fluent-inline-note">独立课程示例：下方按类型练习，不修改上方交接区。</p>
    </>
  )
}
