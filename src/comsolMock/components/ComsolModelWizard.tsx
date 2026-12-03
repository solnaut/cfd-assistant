import { useState } from 'react'
import { dimensions, studies, type ComsolModel, type Study } from '../../models/comsolLesson'
import { couplingOptions, physicsGroups } from '../comsolDialogData'
import { wizardTabs } from '../comsolRibbonData'
import { ComsolIcon } from '../ComsolIcons'
import { ComsolTabs } from './ComsolTabs'

export function PhysicsPicker({ coupling, active, add, remove }: {
  coupling: boolean; active: string[]; add: (name: string) => void; remove?: (name: string) => void
}) {
  const groups = coupling ? { 'Multiphysics Couplings': couplingOptions.map(([name, variables]) => [name, variables] as const) } : physicsGroups
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState('')
  const entries = Object.entries(groups)
  const options = entries.flatMap(([, options]) => options)
  const visible = entries.map(([group, items]) => ({
    group, items: items.filter(([name, variables]) => (group + ' ' + name + ' ' + variables).toLowerCase().includes(query.trim().toLowerCase())),
  })).filter(({ items }) => items.length)
  const variables = options.find(([name]) => name === selected)?.[1]
  const required = couplingOptions.find(([name]) => name === selected)?.[2]
  return <div className="cs-physics-picker">
    <label className="cs-inline-field">Search <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search physics or variables" /></label>
    <div className="cs-picker-columns">
      <div className="cs-picker-tree">{visible.map(({ group, items }) => <details key={group} open><summary>{group}</summary>
        {items.map(([name]) => <button type="button" aria-pressed={name === selected} key={name} onClick={() => setSelected(name)}>{name}</button>)}
      </details>)}{!visible.length && <p>未找到匹配的接口。</p>}</div>
      <div className="cs-picker-detail">
        <strong>{selected || 'Dependent variables'}</strong>
        <p>{variables ? 'Dependent variables: ' + variables : '选择一个接口查看变量。'}</p>
        {required && <p>{required.join(' + ')}</p>}
        <button className="cs-primary" disabled={!selected || active.includes(selected)} onClick={() => add(selected)}>{remove ? 'Add' : 'Add to Component 1'}</button>
        <ul className="cs-active-list">{active.map((item) => <li key={item}>{item}{remove && <button aria-label={'Remove ' + item} onClick={() => remove(item)}>×</button>}</li>)}</ul>
      </div>
    </div>
  </div>
}

export function ComsolModelWizard({ initial, done, execute }: {
  initial?: string; done: (dimension: ComsolModel['dimension'], physics: string[], study: Study) => void; execute: (action: string, label: string) => void
}) {
  const [tab, setTab] = useState<string>(wizardTabs.find((name) => name === initial) ?? 'New')
  const [dimension, setDimension] = useState<ComsolModel['dimension']>('3D')
  const [physics, setPhysics] = useState<string[]>([])
  const [study, setStudy] = useState<Study>('Stationary')
  const i = wizardTabs.indexOf(tab as typeof wizardTabs[number])
  return <ComsolTabs label="Model Wizard steps" tabs={wizardTabs} current={tab} onChange={setTab}>
    {tab === 'New' && <div className="cs-choice-grid">
      <button onClick={() => setTab('Space Dimension')}><ComsolIcon name="model" size={31} />Model Wizard</button>
      <button onClick={() => execute('blank', 'Blank Model')}><ComsolIcon name="file" size={31} />Blank Model</button>
      <button onClick={() => execute('sample', 'Open Busbar Tutorial')}><ComsolIcon name="material" size={31} />Open Busbar Tutorial</button>
    </div>}
    {tab === 'Space Dimension' && <div className="cs-choice-grid">{dimensions.map((item) => <button key={item}
      aria-pressed={item === dimension} onClick={() => setDimension(item)}><ComsolIcon name="geometry" variant={item} size={25} />{item}</button>)}</div>}
    {tab === 'Select Physics' && <>
      <button type="button" onClick={() => setPhysics((list) => [...new Set([...list, 'Electric Currents', 'Heat Transfer in Solids', 'Joule Heating'])])}>Add Joule Heating preset</button>
      <PhysicsPicker coupling={false} active={physics} add={(name) => setPhysics((list) => [...list, name])} remove={(name) => setPhysics((list) => list.filter((item) => item !== name))} />
    </>}
    {tab === 'Select Study' && <div className="cs-choice-grid">{studies.map((item) => <button key={item} aria-pressed={item === study}
      onClick={() => setStudy(item)}><ComsolIcon name="study" variant={item} size={25} />{item}</button>)}</div>}
    {i > 0 && <div className="cs-dialog-actions">
      <button onClick={() => setTab(wizardTabs[i - 1])}>Back</button>
      {i < wizardTabs.length - 1 ? <button className="cs-primary" onClick={() => setTab(wizardTabs[i + 1])}>Next</button> :
        <button className="cs-primary" onClick={() => done(dimension, physics, study)}>Done</button>}
    </div>}
  </ComsolTabs>
}
