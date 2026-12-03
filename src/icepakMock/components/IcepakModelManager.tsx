import { useState } from 'react'
import { IcepakIcon } from '../IcepakIcons'
import { objectPath } from '../icepakMenuData'
import type { Dialog, SceneObject, SimState } from '../icepakSimState'

const setup = [
  ['Basic parameters','problem/basic'], ['Title/notes','problem/title'], ['Parameters and trials','problem/trials'], ['Local coords','problem/coordinate'],
]
const solution = [
  ['Basic settings','solve/settings/basic'], ['Advanced settings','solve/settings/advanced'], ['Parallel settings','solve/settings/parallel'],
]
const library = [['Materials','materials'],['Fans','fan'],['Packages','package'],['Heat sinks','heat-sink'],['Blowers','blower'],['Assemblies','assembly']]
const overlayRows = [
  ['objectFace','Object face','post/object-face'], ['planeCut','Plane cut','post/plane-cut'], ['isosurface','Isosurface','post/isosurface'],
  ['pointProbe','Point','post/point'], ['surfaceProbe','Surface probe','post/surface-probe'], ['minMax','Min/max locations','post/min-max'],
]
type Row = { name: string; icon: string; dialog: Dialog; object?: SceneObject }

export function IcepakModelManager({ state, open, select, changeObject }: {
  state: SimState
  open: (dialog: Dialog) => void
  select: (name: string) => void
  changeObject: (name: string, status: SceneObject['status']) => void
}) {
  const [tab,setTab] = useState('Project')
  const [collapsed,setCollapsed] = useState<string[]>(['Trash','Inactive','Groups','Surfaces'])
  const rows = (entries: string[][], icon = 'report'): Row[] =>
    entries.map(([name,path]) => ({ name,icon,dialog:{ path,label:name } }))
  const objects = (status: SceneObject['status']): Row[] => state.project.objects.filter((object) => object.status === status)
    .map((object) => ({ name:object.name,icon:object.type === 'cabinet' ? 'enclosure' : object.type,
      dialog:{ path:objectPath(object.type),object:object.name },object }))
  const roots: Array<[string,string,Row[]]> = [
    ['Problem setup','folder',rows(setup)], ['Solution settings','folder',rows(solution)],
    ['Groups','groups',rows(state.project.objects.filter((item) => item.type === 'assembly' && item.status === 'active').map((item) => [item.name,objectPath(item.type)]),'assembly')],
    ['Post-processing','post-tree',rows(overlayRows.filter(([key]) => state.overlays.some((overlay) => overlay === key)).map(([,name,path]) => [name,path]),'face')],
    ['Points','folder',rows(state.project.lesson.monitor ? [['PCB temperature monitor','solve/monitor/point']] : [],'point')],
    ['Surfaces','folder',rows(state.overlays.includes('surfaceProbe') ? [['Surface probe','post/surface-probe']] : [],'probe')],
    ['Trash','trash',objects('trash')], ['Inactive','inactive',objects('inactive')],
    ['Model','model-tree',[...objects('active'), ...rows([['Materials','model/materials'],['Assemblies','model/assembly']],'folder')]],
  ]
  function renderRoot([name,icon,children]: [string,string,Row[]]) {
    const expanded = !collapsed.includes(name)
    return <li key={name}>
      <button className="ip-tree-root" type="button" aria-expanded={expanded}
        onClick={() => setCollapsed(expanded ? [...collapsed,name] : collapsed.filter((item) => item !== name))}>
        <span className="ip-tree-toggle" aria-hidden="true">{expanded ? '−' : '+'}</span><IcepakIcon name={icon} />{name}
      </button>
      {expanded && <ul className="ip-tree-children">
        {children.map((row) => <li key={row.name} className="ip-tree-item">
          <button type="button" className="ip-tree-entry" aria-current={row.name === state.selected ? 'true' : undefined}
            onClick={() => { if (row.object) select(row.name); if (!row.object || row.object.status === 'active') open(row.dialog) }}>
            <IcepakIcon name={row.icon} />{row.name}
          </button>
          {row.object && row.object.type !== 'cabinet' && row.name === state.selected && (
            <button type="button" className="ip-tree-action" onClick={() => changeObject(row.name,row.object?.status === 'active' ? 'inactive' : 'active')}>
              {row.object.status === 'active' ? 'Deactivate' : row.object.status === 'trash' ? 'Restore' : 'Reactivate'}
            </button>
          )}
          {tab === 'Library' && <button type="button" className="ip-tree-action" aria-label={'Instantiate ' + row.name}
            onClick={() => open({ ...row.dialog,create:true })}>+</button>}
        </li>)}
      </ul>}
    </li>
  }

  return <aside className="ip-manager" aria-label="Model Manager">
    <div className="ip-tabs" role="tablist" aria-label="Model Manager tabs">
      {['Project','Library'].map((name) => <button key={name} type="button" role="tab" aria-selected={tab === name} onClick={() => setTab(name)}>{name}</button>)}
    </div>
    <ul className="ip-tree" role="tabpanel" aria-label={tab}>
      {tab === 'Project' ? roots.map(renderRoot) : renderRoot(['Main library','folder',
        library.map(([name,type]) => ({ name,icon:type,dialog:{ path:objectPath(type) } }))])}
    </ul>
  </aside>
}
