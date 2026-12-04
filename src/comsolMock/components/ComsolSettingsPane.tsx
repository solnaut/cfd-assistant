import { useState, type ReactNode } from 'react'
import { comsolEntities, comsolMaterialProperties, parameterInfo } from '../../knowledge/comsolLesson'
import { meshPresets, parameterKeys, studies, type ComsolModel, type Parameter } from '../../models/comsolLesson'
import { comsolSlug } from '../../models/comsolReference'
import { fields, plotFields, shareFields, solverFields } from '../comsolDialogData'
import { plotTabs, shareTabs, solverTabs } from '../comsolRibbonData'
import { ComsolIcon } from '../ComsolIcons'
import type { ComsolNode } from '../comsolModelTree'
import { ComsolFields, type FieldBinding } from './ComsolFields'
import { ComsolTabs } from './ComsolTabs'

export function ComsolSection({ name, children, open = true }: { name: string; children: ReactNode; open?: boolean }) {
  return <details open={open}><summary>{name}</summary><div>{children}</div></details>
}

export function SolverSettings({ tab, model, binding, update }: { tab: string; model: ComsolModel; binding: FieldBinding; update: (patch: Partial<ComsolModel>) => void }) {
  return <>
    {tab === solverTabs[1] && <label className="cs-inline-field">Coupling scheme <select value={model.coupling} onChange={(event) => update({ coupling: event.target.value as ComsolModel['coupling'] })}><option>Fully Coupled</option><option>Segregated</option></select></label>}
    {tab === solverTabs[2] && <label className="cs-inline-field">Linear solver <select value={model.linear} onChange={(event) => update({ linear: event.target.value as ComsolModel['linear'] })}><option>Direct</option><option>Iterative</option></select></label>}
    <ComsolFields specs={solverFields[solverTabs.indexOf(tab as typeof solverTabs[number])] ?? solverFields[0]} binding={binding} prefix="solver" />
  </>
}

export function MaterialContents({ name, binding }: { name: string; binding?: FieldBinding }) {
  const values = comsolMaterialProperties[name]
  const specs = [['Density', 'kg/m³'], ['Heat capacity', 'J/(kg·K)'], ['Thermal conductivity', 'W/(m·K)'], ['Electrical conductivity', 'S/m']]
  return <><small>教学物性 · TODO 工程数据核验</small><table className="cs-table"><thead><tr><th>Property</th><th>Value</th><th>Unit</th></tr></thead>
    <tbody>{specs.map(([property, unit], i) => <tr key={property}><td>{values && <span className="cs-check">✓ </span>}{property}</td><td>
      {binding ? <input aria-label={property} type="number" step="any" value={String(binding.get('property' + i, values?.[i] ?? 0))}
        onChange={(event) => binding.set('property' + i, event.target.value === '' ? '' : event.target.valueAsNumber)} /> : values?.[i] ?? '—'}
    </td><td>{unit}</td></tr>)}</tbody>
  </table></>
}

const featureFields: Record<string, ReturnType<typeof fields>> = {
  inputs: fields(['temperature', 'Default temperature (K)', 293.15], ['pressure', 'Reference pressure (Pa)', 101325]),
  probe: fields(['expression', 'Probe expression', 'T'], ['x', 'x (mm)', 35], ['y', 'y (mm)', 0], ['z', 'z (mm)', 3]),
  view: fields(['grid', 'Show grid', true], ['projection', 'Projection', 'Orthographic', ['Orthographic', 'Perspective preview']]),
  geometry: fields(['lengthUnit', 'Length unit', 'mm', ['mm', 'cm', 'm']], ['angleUnit', 'Angular unit', 'deg', ['deg', 'rad']]),
  union: fields(['method', 'Action', 'Form Union', ['Form Union', 'Form Assembly']], ['interior', 'Keep interior boundaries', true], ['pairs', 'Create identity pairs', true]),
  wp1: fields(['plane', 'Plane type', 'XY', ['XY', 'YZ', 'ZX']], ['offset', 'Offset (mm)', 0]),
  wp2: fields(['plane', 'Plane type', 'YZ', ['XY', 'YZ', 'ZX']], ['offset', 'Offset (mm)', 96]),
  ext1: fields(['distance', 'Distance (mm)', 50], ['reverse', 'Reverse direction', false]),
  ext2: fields(['distance', 'Distance (mm)', 10], ['reverse', 'Reverse direction', false]),
  potential: fields(['value', 'Electric potential', 'Vtot']),
  ground: fields(['value', 'Ground potential (V)', 0]),
  'initial-ec': fields(['value', 'Initial electric potential (V)', 0]),
  'initial-ht': fields(['value', 'Initial temperature', 'Tamb']),
  'initial-spf': fields(['velocity', 'Initial velocity (m/s)', 0], ['pressure', 'Initial pressure (Pa)', 0]),
  'heat-flux': fields(['mode', 'Flux type', 'Convective heat flux', ['Convective heat flux', 'General inward heat flux']], ['h', 'Heat transfer coefficient', 'htc'], ['Tamb', 'External temperature', 'Tamb']),
  'ambient-radiation': fields(['emissivity', 'Surface emissivity', 0.6], ['ambient', 'Ambient temperature', 'Tamb']),
  'fluid-properties': fields(['rho', 'Density', 'From material'], ['mu', 'Dynamic viscosity', 'From material']),
  inlet: fields(['velocity', 'Inlet velocity (m/s)', 0.6], ['direction', 'Direction', 'Normal', ['Normal', 'Components']]),
  outlet: fields(['pressure', 'Outlet pressure (Pa)', 0], ['backflow', 'Suppress backflow', true]),
  wall: fields(['constraint', 'Wall condition', 'No slip', ['No slip', 'Slip']]),
  emh: fields(['source', 'Electric currents interface', 'ec'], ['destination', 'Heat transfer interface', 'ht'], ['feedback', 'Temperature feedback', true]),
  nitf: fields(['source', 'Fluid flow interface', 'spf'], ['destination', 'Heat transfer interface', 'ht'], ['buoyancy', 'Include buoyancy', false]),
  layers: fields(['count', 'Number of layers', 5], ['stretch', 'Layer stretching factor', 1.2], ['first', 'First layer thickness (mm)', 0.5]),
  sweep: fields(['parameter', 'Parameter name', 'Vtot', ['Vtot', 'wbb', 'htc']], ['start', 'Range start', 0.01], ['end', 'Range end', 0.03]),
  'cut-plane': fields(['plane', 'Plane', 'XZ', ['XY', 'YZ', 'XZ']], ['offset', 'Offset (mm)', 0]),
  'cut-line': fields(['start', 'Start point (mm)', '0,0,0'], ['end', 'End point (mm)', '96,0,0']),
  maximum: fields(['expression', 'Expression', 'T'], ['unit', 'Unit', 'K']),
  integration: fields(['expression', 'Expression', 'ht.nteflux'], ['unit', 'Unit', 'W']),
  evaluation: fields(['expression', 'Expression', 'I'], ['unit', 'Unit', 'A']),
}

const equations: Record<string, string> = {
  ec: '∇·J = 0,   J = −σ∇V',
  ht: 'ρCₚ(∂T/∂t + u·∇T) = ∇·(k∇T) + Q',
  spf: '∇·u = 0,   ρD u/Dt = −∇p + μ∇²u',
  emh: 'Q = J·E',
  nitf: 'Q̇adv = ρCₚ u·∇T',
}

export function ComsolSettingsPane({ node, model, more, binding, update, editParameter, execute, tabOverride, selection, choose }: {
  node: ComsolNode; model: ComsolModel; more: boolean; binding: FieldBinding; update: (patch: Partial<ComsolModel>) => void;
  editParameter: (key: Parameter, value: number) => void; execute: (action: string, label: string) => void;
  tabOverride: string; selection: string; choose: (id: string) => void
}) {
  const [tabChoice, setTabChoice] = useState(tabOverride)
  const { id, kind } = node
  const tabs = kind === 'solver' ? solverTabs : kind === 'plot' ? plotTabs : kind === 'share' ? shareTabs : undefined
  const tab = tabs?.find((name) => name === tabChoice) ?? (id === 'linear' ? solverTabs[2] : id === 'coupled' ? solverTabs[1] : id === 'reports' ? shareTabs[3] : tabs?.[0])
  const action = kind === 'geometry' ? ['geometry', 'Build All Objects'] : kind === 'mesh' ? ['mesh', 'Build All'] :
    kind === 'study' || kind === 'solver' ? ['compute', 'Compute'] : kind === 'plot' ? ['plot-selected', 'Plot'] :
      kind === 'data' ? ['evaluate', 'Evaluate'] : kind === 'share' ? ['share:' + tab, 'Open ' + tab] :
        kind === 'material' ? ['material', 'Browse Materials'] : id === 'model' ? ['wizard', 'Model Wizard'] : undefined
  const equation = equations[id] ?? equations[node.parent]
  const name = model.materials.find((material) => node.id === 'mat-' + comsolSlug(material))
  const extras = featureFields[id] ?? (model.features.some((feature) => feature.id === id)
    ? kind === 'geometry' ? fields(['size', 'Size / radius (mm)', 20], ['height', 'Height (mm)', 12], ['offset', 'x offset (mm)', 0])
      : fields(['expression', 'Expression', kind === 'plot' ? 'T' : '1'], ['active', 'Active', true]) : undefined)

  return <section className="cs-panel cs-settings" aria-label="Settings">
    <div className="cs-panel-heading"><h2>Settings</h2><ComsolIcon name={kind} size={18} /></div>
    <div className="cs-settings-scroll" data-settings-node={id}>
      <h3>{node.label}</h3>
      <div className="cs-settings-actions">{action && <button type="button" onClick={() => execute(...action as [string, string])}>{action[0] === 'compute' && <ComsolIcon name="compute" size={17} />}{action[1]}</button>}
        {kind === 'mesh' && <button onClick={() => execute('statistics', 'Mesh Statistics')}>Statistics</button>}
        {kind === 'solver' && <button onClick={() => execute('solver:' + tab, 'Solver Settings')}>Open Solver Settings</button>}
        {id === 'multiphysics' && <button onClick={() => execute('multiphysics', 'Add Multiphysics')}>Add Multiphysics</button>}
      </div>
      <ComsolSection name="Label"><ComsolFields binding={binding} prefix={id} specs={fields(['label', 'Node label', node.label])} /></ComsolSection>
      {id === 'model' && <>
        <ComsolSection name="Unit System">
          <ComsolFields binding={binding} prefix="root" specs={fields(
            ['unitSystem', 'Unit system', 'SI', ['SI', 'CGS', 'Engineering', 'None']],
            ['angleUnit', 'Angular unit', 'rad', ['rad', 'deg']],
          )} />
        </ComsolSection>
        <ComsolSection name="Model Overview">
          <dl className="cs-stat-list">
            <div><dt>Space Dimension</dt><dd>{model.dimension}</dd></div>
            <div><dt>Physics Interfaces</dt><dd>{model.physics.length} active</dd></div>
            <div><dt>Multiphysics Couplings</dt><dd>{model.couplings.length} active</dd></div>
            <div><dt>Active Study</dt><dd>{model.study}</dd></div>
            <div><dt>Mesh Status</dt><dd>{model.meshBuilt ? 'Built (' + model.size + ')' : 'Pending Build'}</dd></div>
          </dl>
        </ComsolSection>
        <ComsolSection name="Presentation & Metadata" open={false}>
          <ComsolFields binding={binding} prefix="root" specs={fields(
            ['version', 'Teaching Edition', 'COMSOL 6.3'],
            ['description', 'Description', 'Copper busbar electro-thermal Joule heating benchmark'],
          )} />
        </ComsolSection>
      </>}
      {id === 'parameters' && <ComsolSection name="Parameter Table">
        <table className="cs-table"><thead><tr><th>Name</th><th>Value</th><th>Unit</th></tr></thead><tbody>
          {parameterKeys.map((key) => {
            const spec = parameterInfo[key]
            const value = model.parameters[key]
            return <tr key={key}><th scope="row">{key}</th><td><input type="number" aria-label={key} min={spec.min} max={spec.max} step={spec.step}
              title={spec.title} value={Number.isFinite(value) ? value : ''} onChange={(event) => editParameter(key, event.target.valueAsNumber)} /></td><td>{spec.unit}</td></tr>
          })}
        </tbody></table>
      </ComsolSection>}
      {['geometry', 'material', 'physics', 'mesh', 'data', 'plot'].includes(kind) && <ComsolSection name="Geometric Entity Selection" open={kind === 'physics'}>
        <label className="cs-inline-field">Entity <select value={String(binding.get(id + '.entity', selection))} onChange={(event) => { binding.set(id + '.entity', event.target.value); choose(event.target.value) }}>
          <option value="">Automatic</option>{comsolEntities.filter((entity) => entity.id !== 'air' || model.physics.includes('Laminar Flow')).map((entity) => <option key={entity.id} value={entity.id}>{entity.title}</option>)}
        </select></label>
      </ComsolSection>}
      {equation && <ComsolSection name="Equation"><div className="cs-equation">{equation}</div><small>方程示意 · TODO 适用条件核验</small></ComsolSection>}
      {name && <ComsolSection name="Material Contents"><MaterialContents name={name}
        binding={{ get: (key, fallback) => binding.get(id + '.' + key, fallback), set: (key, value) => binding.set(id + '.' + key, value) }} /></ComsolSection>}
      {kind === 'mesh' && <ComsolSection name="Element Size"><label className="cs-inline-field">Preset <select aria-label="Element size preset" value={model.size}
        onChange={(event) => update({ size: event.target.value as ComsolModel['size'], meshBuilt: false })}>{meshPresets.map((preset) => <option key={preset}>{preset}</option>)}</select></label>
        <label className="cs-inline-field">Sequence <select value={model.meshMode} onChange={(event) => update({ meshMode: event.target.value as ComsolModel['meshMode'], meshBuilt: false })}>
          <option>Physics-controlled</option><option>User-controlled</option></select></label>
      </ComsolSection>}
      {kind === 'study' && <ComsolSection name="Study Settings">
        <label className="cs-inline-field">Study type <select value={model.study} onChange={(event) => update({ study: event.target.value as ComsolModel['study'], sweep: event.target.value === 'Parametric Sweep' || model.sweep })}>
          {studies.map((study) => <option key={study}>{study}</option>)}</select></label>
        <label><input type="checkbox" checked={model.sweep} onChange={(event) => update({ sweep: event.target.checked })} /> Parametric Sweep</label>
      </ComsolSection>}
      {kind === 'physics' && id === 'ambient-radiation' && <button type="button" onClick={() => update({ radiation: false })}>Disable Radiation</button>}
      {extras && <ComsolSection name={kind === 'geometry' ? 'Geometry Settings' : 'Feature Settings'}><ComsolFields binding={binding} prefix={id} specs={extras} /></ComsolSection>}
      {tabs && tab && <ComsolSection name={kind === 'solver' ? 'Solver Settings' : kind === 'plot' ? 'Plot Settings' : 'Export / Report Settings'}>
        <ComsolTabs label={kind + ' settings'} tabs={tabs} current={tab} onChange={setTabChoice}>
          {kind === 'solver' ? <SolverSettings tab={tab} model={model} binding={binding} update={update} /> :
            <ComsolFields prefix={kind === 'share' ? 'share' : id} binding={binding}
              specs={kind === 'share' ? shareFields[shareTabs.indexOf(tab as typeof shareTabs[number])] : plotFields[plotTabs.indexOf(tab as typeof plotTabs[number])]} />}
        </ComsolTabs>
      </ComsolSection>}
      {more && <>
        <ComsolSection name="Discretization"><ComsolFields binding={binding} prefix={id} specs={fields(['discretization', 'Shape functions', 'Quadratic Lagrange', ['Linear Lagrange', 'Quadratic Lagrange', 'Cubic Lagrange']])} /></ComsolSection>
        <ComsolSection name="Equation View"><p className="cs-equation">{equation ?? 'F(u) = 0'}</p><ComsolFields binding={binding} prefix={id} specs={fields(['weak', 'Show weak form', false], ['dependent', 'Dependent-variable display', 'Component scope'])} /></ComsolSection>
        <ComsolSection name="Stabilization"><ComsolFields binding={binding} prefix={id} specs={fields(['streamline', 'Streamline diffusion', true], ['crosswind', 'Crosswind diffusion', false])} /></ComsolSection>
        <ComsolSection name="Constraint Settings"><ComsolFields binding={binding} prefix={id} specs={fields(['constraint', 'Constraint method', 'Automatic', ['Automatic', 'Pointwise', 'Weak']])} /></ComsolSection>
      </>}
      <p className="cs-node-note">{node.note}</p>
    </div>
  </section>
}
