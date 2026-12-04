import { useState, type ReactNode } from 'react'
import { estimateSpaceClaimGeometry } from '../calculators/spaceclaimGeometryEstimate'
import { defects, spaceclaimNodes } from '../knowledge/spaceclaimLesson'
import { bottomTabs, managerTabs, propertiesTabs, selectionFilters, type SelectionFilter } from '../knowledge/spaceclaimReference/catalog'
import { defectKeys, faceKeys, layerKeys, nodeKeys, parameterDefinitions, topologyModes, viewKeys,
  type Face, type Language, type NodeId, type Parameter, type SpaceClaimLesson, type Topology, type View } from '../models/spaceclaimLesson'
import { SpaceClaimIcon } from './SpaceClaimIcons'
import { SpaceClaimTabs } from './SpaceClaimTabs'
import { localize } from './spaceclaimLanguage'
import { isNodeVisible } from './spaceclaimScene'
import { validParameter, validSelectionName } from './spaceclaimState'

export type Metrics = ReturnType<typeof estimateSpaceClaimGeometry>
export type ChangeLesson = (change: (model: SpaceClaimLesson) => SpaceClaimLesson, message?: string, script?: string | string[]) => void

export function ParameterInput({ name, model, onChange, language }: {
  name: Parameter; model: SpaceClaimLesson; onChange: (key: Parameter, value: number) => void; language: Language
}) {
  const { label, unit, min, max } = parameterDefinitions[name]
  const [draft, setDraft] = useState<string | null>(null)
  return <label className="sc-field" title={label} data-sc-target={name}>
    <span>{localize(language, name, label)} <small>{unit}</small></span>
    <input type="number" aria-label={name} min={min} max={max} step="any"
      value={draft ?? model.parameters[name]} onFocus={(event) => setDraft(event.currentTarget.value)}
      onChange={(event) => {
        if (event.currentTarget === document.activeElement) setDraft(event.currentTarget.value)
        if (validParameter(name, event.currentTarget.valueAsNumber)) {
          event.currentTarget.setCustomValidity('')
          onChange(name, event.currentTarget.valueAsNumber)
        } else {
          event.currentTarget.setCustomValidity('请输入 ' + min + '–' + max + ' ' + unit)
        }
      }} onBlur={(event) => {
        setDraft(null)
        event.currentTarget.setCustomValidity('')
      }} onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur() }} />
  </label>
}

export function TopologyField({ model, onChange }: { model: SpaceClaimLesson; onChange: (value: Topology) => void }) {
  return <label className="sc-field"><span>Share Topology</span>
    <select value={model.shareTopology} onChange={(event) => onChange(event.currentTarget.value as Topology)}>
      {topologyModes.map((mode) => <option key={mode}>{mode}</option>)}
    </select>
  </label>
}

export function GeometryHealth({ model, metrics, language }: { model: SpaceClaimLesson; metrics: Metrics; language: Language }) {
  return <>
    <table className="sc-table"><thead><tr><th>{localize(language, 'Geometry check', '检查项')}</th><th>{localize(language, 'Count', '数量')}</th></tr></thead>
      <tbody>{defectKeys.map((key) => <tr key={key}><th scope="row">{localize(language, defects[key].label, defects[key].zh)}</th>
        <td data-testid={'defect-' + key} className={model.defects[key] ? 'sc-warn' : 'sc-pass'}>{model.defects[key]}</td></tr>)}</tbody>
    </table>
    <p className="sc-check-status">{localize(language, 'Watertight', '几何密闭')} · {metrics.watertight ? '✓' : '—'} / {localize(language, 'Fluid domain', '流体域')} · {model.fluidExtracted && metrics.watertight ? '✓' : '—'}</p>
  </>
}

export function SharedPairs({ metrics }: { metrics: Metrics }) {
  return <table className="sc-table"><thead><tr><th scope="col">Pair / 配对</th><th scope="col">Conformal faces</th><th scope="col">Shared edges</th></tr></thead>
    <tbody><tr><th scope="row">Main Housing ↔ Internal Fluid Volume</th>
      <td data-testid="conformal-faces">{metrics.conformalFaces}</td><td data-testid="conformal-edges">{metrics.conformalEdges}</td></tr></tbody></table>
}

export function SpaceClaimManager({ current, setTab, language, model, node, selectNode, filter, selectFilter, chooseFace, view, selectView,
  change, onParameter, pick, targetFocus }: {
  current: string; setTab: (tab: string) => void; language: Language; model: SpaceClaimLesson; node: NodeId; selectNode: (node: NodeId) => void
  filter: SelectionFilter | ''; selectFilter: (value: SelectionFilter) => void; chooseFace: (face: Face) => void
  view: View; selectView: (view: View) => void; change: ChangeLesson; onParameter: (key: Parameter, value: number) => void
  pick: Face | ''; targetFocus: string
}) {
  const [query, setQuery] = useState('')
  const [groupName, setGroupName] = useState('')
  const [groupFace, setGroupFace] = useState<Face>('inlet_main')
  const [groupError, setGroupError] = useState('')
  const translatedNode = (key: NodeId) => localize(language, model.names[key],
    model.names[key] === spaceclaimNodes[key].name ? spaceclaimNodes[key].zh : undefined)
  const visibleNodes = nodeKeys.filter((key) => (key !== 'fluid' || model.fluidExtracted)
    && (key !== 'enclosure' || model.enclosureCreated) && (model.names[key] + ' ' + spaceclaimNodes[key].zh).toLowerCase().includes(query.trim().toLowerCase()))
  const renderTab = (tab: string) => localize(language, tab)
  const suppression = <label className="sc-check"><input type="checkbox" checked={model.housingSuppressed}
    onChange={(event) => { const checked = event.currentTarget.checked; change((old) => ({ ...old, housingSuppressed: checked }), 'Suppress for Physics · ' + checked) }} />Suppress for Physics</label>
  const layerColors = ['#879baf', '#39cfba', '#d69a64', '#a287c3']
  const filterLabels = ['实体', '面', '边', '小圆角', '同轴面', '小面']
  const viewLabels = ['等轴测', '三轴测', '正视', '俯视', '右视', '纵向半剖']

  return <section className="sc-panel sc-manager" aria-label="CAD managers">
    <SpaceClaimTabs label="Manager tabs" tabs={managerTabs} current={current} onChange={setTab} renderTab={renderTab}>
      {current === 'Structure' && <>
        <input className="sc-search" type="search" placeholder={localize(language, 'Filter assembly…', '筛选装配…')} aria-label="Filter structure" value={query} onChange={(event) => setQuery(event.target.value)} />
        <ul className="sc-tree" aria-label="Assembly structure">
          {visibleNodes.map((key) => <li key={key} data-node={key} className={(key === 'document' ? 'sc-root-node' : '') + (node === key ? ' sc-selected' : '')}>
            <input type="checkbox" aria-label={'Visibility · ' + model.names[key]} checked={model.visibility[key]} onChange={(event) => {
              const checked = event.currentTarget.checked
              change((old) => ({ ...old, visibility: { ...old.visibility, [key]: checked } }))
            }} />
            <button type="button" aria-label={model.names[key]} aria-pressed={node === key} onClick={() => selectNode(key)}>
              <SpaceClaimIcon name={key} /><span>{translatedNode(key)}</span></button>
          </li>)}
        </ul>
        {!visibleNodes.length && <p>未找到匹配的实体。</p>}
        {node === 'housing' && suppression}
        <div className="sc-tree-footer"><span>Share Topology</span><strong>{model.shareTopology}</strong></div>
      </>}
      {current === 'Layers' && <ul className="sc-list">
        {layerKeys.map((layer, index) => <li key={layer} data-sc-target={layer} className={targetFocus === layer ? 'sc-selected' : undefined}>
          <label className="sc-check"><input type="checkbox" checked={model.layers[layer]} onChange={(event) => {
            const checked = event.currentTarget.checked
            change((old) => ({ ...old, layers: { ...old.layers, [layer]: checked } }))
          }} /><i className="sc-swatch" style={{ background: layerColors[index] }} />{layer}</label>
        </li>)}
      </ul>}
      {current === 'Selection' && <div className="sc-choice-grid">{selectionFilters.map((value, index) =>
        <button key={value} type="button" aria-label={value} aria-pressed={value === filter} onClick={() => selectFilter(value)}>
          {localize(language, value, filterLabels[index])}</button>)}</div>}
      {current === 'Groups' && <>
        <ul className="sc-list sc-group-list">{model.namedSelections.map(({ name, face, custom }) => <li key={name}>
          <button type="button" aria-pressed={pick === face} onClick={() => chooseFace(face)}>{name}</button>
          {custom && <button aria-label={'Delete ' + name} type="button" onClick={() => change(
            (old) => ({ ...old, namedSelections: old.namedSelections.filter((item) => item.name !== name) }), 'Deleted · ' + name,
          )}>×</button>}
        </li>)}</ul>
        <form className="sc-group-form" onSubmit={(event) => {
          event.preventDefault()
          const name = groupName.trim()
          if (!validSelectionName(name) || model.namedSelections.some((item) => item.name === name)) {
            setGroupError('请输入唯一的字母、数字、下划线或连字符名称。')
            return
          }
          change((old) => ({ ...old, namedSelections: [...old.namedSelections, { name, face: groupFace, custom: true }] }), 'Named selection · ' + name)
          setGroupName('')
          setGroupError('')
        }}>
          <input aria-label="Named selection name" placeholder="boundary_name" value={groupName} onChange={(event) => setGroupName(event.target.value)} />
          <select aria-label="Named selection face" value={groupFace} onChange={(event) => setGroupFace(event.target.value as Face)}>
            {faceKeys.map((key) => <option key={key}>{key}</option>)}</select>
          <button type="submit">Add Named Selection</button>
          {groupError && <p role="alert">{groupError}</p>}
        </form>
        <h3>Driving Dimensions</h3>
        {(Object.keys(parameterDefinitions) as Parameter[]).map((name) => <div key={name} className={targetFocus === name ? 'sc-selected' : undefined}>
          <ParameterInput name={name} model={model} onChange={onParameter} language={language} /></div>)}
      </>}
      {current === 'Views' && <div className="sc-choice-grid">{viewKeys.map((value, index) =>
        <button key={value} type="button" aria-label={value} aria-pressed={value === view} onClick={() => selectView(value)}>
          {localize(language, value, viewLabels[index])}</button>)}</div>}
    </SpaceClaimTabs>
  </section>
}

export function SpaceClaimProperties({ tab, setTab, language, model, metrics, node, change, options, topology, precision }: {
  tab: string; setTab: (tab: string) => void; language: Language; model: SpaceClaimLesson; metrics: Metrics; node: NodeId
  change: ChangeLesson; options: ReactNode; topology: (value: Topology) => void; precision: number
}) {
  const volume = node === 'enclosure' ? metrics.enclosureVolume : node === 'fluid' ? metrics.fluidVolume
    : node === 'document' || node === 'housing' ? metrics.housingVolume : null
  const area = node === 'document' || node === 'housing' || node === 'fluid' ? metrics.wettedArea : null
  const entityRole = node === 'fluid' ? 'Fluid Volume' : node === 'enclosure' ? 'External Fluid Domain' : node === 'planes' ? 'Reference Datum' : node === 'document' ? 'Root Component' : 'Solid Body'
  const faceCount = node === 'housing' ? 28 : node === 'fluid' ? 9 : node === 'bonnet' ? 14 : node === 'bolts' ? 72 : node === 'enclosure' ? 6 : node === 'planes' ? 1 : 42
  return <section className="sc-panel sc-property" aria-label="Object and tool properties">
    <SpaceClaimTabs label="Properties tabs" tabs={propertiesTabs} current={tab} onChange={setTab} renderTab={(name) => localize(language, name)}>
      {tab === 'Options' ? options : <div className="sc-prop-groups">
        <div className="sc-prop-group-bar">▾ {localize(language, 'General', '常规')}</div>
        <label className="sc-field"><span>Name</span><input aria-label="Object name" key={node + model.names[node]} defaultValue={model.names[node]} onBlur={(event) => {
          const value = event.currentTarget.value.trim()
          if (value && value !== model.names[node]) change((old) => ({ ...old, names: { ...old.names, [node]: value } }))
          else event.currentTarget.value = model.names[node]
        }} onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur() }} /></label>
        <div className="sc-prop-group-bar">▾ {localize(language, 'Analysis (CFD)', '仿真分析属性')}</div>
        <TopologyField model={model} onChange={topology} />
        {node === 'housing' && <label className="sc-check"><input type="checkbox" checked={model.housingSuppressed} onChange={(event) => {
          const checked = event.currentTarget.checked
          change((old) => ({ ...old, housingSuppressed: checked }), 'Suppress for Physics · ' + checked)
        }} />Suppress for Physics</label>}
        <div className="sc-prop-group-bar">▾ {localize(language, 'Geometry & Display', '几何与显示')}</div>
        <dl className="sc-metric-list">
          <div><dt>Domain Role</dt><dd>{entityRole}</dd></div>
          <div><dt>Material</dt><dd>{node === 'fluid' || node === 'enclosure' ? 'Fluid (Water / Air)' : node === 'planes' ? '—' : 'Steel (teaching)'}</dd></div>
          <div><dt>Volume</dt><dd>{volume === null ? '—' : volume.toFixed(precision) + ' cm³'}</dd></div>
          <div><dt>Surface Area</dt><dd>{area === null ? '—' : area.toFixed(precision) + ' cm² · wetted'}</dd></div>
          <div><dt>Topology Faces</dt><dd>{faceCount} faces</dd></div>
          <div><dt>Visibility</dt><dd>{isNodeVisible(model, node) ? 'Visible' : 'Hidden'}</dd></div>
        </dl>
      </div>}
    </SpaceClaimTabs>
  </section>
}

export function SpaceClaimBottom({ tab, setTab, model, metrics, messages, language, onRepair, onCheck, topology, scriptChange, play, exportScript }: {
  tab: string; setTab: (tab: string) => void; model: SpaceClaimLesson; metrics: Metrics; messages: string[]; language: Language
  onRepair: () => void; onCheck: () => void; topology: (value: Topology) => void; scriptChange: (value: string) => void
  play: () => void; exportScript: () => void
}) {
  return <section className="sc-panel sc-bottom" aria-label="Geometry and script dock">
    <SpaceClaimTabs label="Bottom tabs" tabs={bottomTabs} current={tab} onChange={setTab} renderTab={(name) => localize(language, name)}>
      {tab === 'Messages' && <ol className="sc-messages" aria-live="polite">{messages.slice().reverse().map((message, index) => <li key={index}>{message}</li>)}</ol>}
      {tab === 'Check Geometry' && <>
        <GeometryHealth model={model} metrics={metrics} language={language} />
        <div className="sc-actions"><button type="button" onClick={onRepair}>Auto-Repair</button><button type="button" onClick={onCheck}>Re-Check</button></div>
      </>}
      {tab === 'Share Topology' && <><TopologyField model={model} onChange={topology} /><SharedPairs metrics={metrics} /></>}
      {tab === 'Script Editor' && <>
        <label className="sc-script">spaceclaim_prep.py<textarea name="spaceclaim_prep.py" spellCheck={false} value={model.script}
          onChange={(event) => scriptChange(event.currentTarget.value)} /></label>
        <div className="sc-actions"><button type="button" onClick={play}>Run Script</button><button type="button" onClick={exportScript}>Export .py</button></div>
      </>}
    </SpaceClaimTabs>
  </section>
}

