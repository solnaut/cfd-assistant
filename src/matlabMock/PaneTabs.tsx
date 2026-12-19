import { useLabel } from './language'
import { blocks } from '../knowledge/matlabLesson'
import { panes } from '../knowledge/matlabPanes'
import type { LessonPane } from '../models/matlabLesson'

export type PaneProps = { pane: LessonPane, choose: (id: string) => void }

export function PaneTabs({ pane, choose }: PaneProps) {
  const label = useLabel()
  const prefix = blocks.some(b => b === pane.parent) ? '模块' : ''
  const options = panes.filter(p => p.parent === pane.parent)
  const groups = [...new Set(options.map(p => p.group))]
  const children = options.filter(p => p.group === pane.group)
  return <div className="ml-subtabs" data-pane={pane.id}>
    <div className="ml-tabs" role="group" aria-label={prefix + '选项页'}>
      {groups.map(g => <button key={g} aria-pressed={g === pane.group}
        onClick={() => choose(options.find(p => p.group === g)!.id)}>{label(g)}</button>)}
    </div>
    {(children.length > 1 || groups.length === 1) && <div className="ml-tabs" role="group" aria-label={prefix + '子选项'}>
      {children.map(p => <button key={p.id} aria-pressed={p.id === pane.id} onClick={() => choose(p.id)} title={p.name}>{label(p.name,p.zh)}</button>)}
    </div>}
  </div>
}
