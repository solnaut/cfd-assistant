import { useState, type Dispatch, type ReactNode } from 'react'
import { exportSizeField, importSizeField } from './meshingSizeField'
import type { FluentMeshingAction, FluentMeshingState } from './meshingState'

interface Props {
  tab: string
  state: FluentMeshingState
  dispatch: Dispatch<FluentMeshingAction>
  faultSetup: FluentMeshingState['faultTolerant']
  onUpdateFaultSetup: (patch: Partial<FluentMeshingState['faultTolerant']>) => void
}

const units = { mm: 'Millimeters (mm)', m: 'Meters (m)', in: 'Inches (in)' }

function input(label: string, value: string, change: (value: string) => void, type = 'text') {
  return <label className="fluent-field-row"><span>{label}</span>
    <input type={type} step={type === 'number' ? 'any' : undefined} value={value}
      onChange={(event) => change(event.target.value)} />
  </label>
}

function choice<T extends string>(label: string, value: T, options: Partial<Record<T, string>>, change: (value: T) => void) {
  return <label className="fluent-field-row"><span>{label}</span>
    <select value={value} onChange={(event) => change(event.target.value as T)}>
      {Object.entries(options).map(([id, text]) => <option key={id} value={id}>{String(text)}</option>)}
    </select>
  </label>
}

function toggle(label: string, checked: boolean, change: (value: boolean) => void) {
  return <label className="fluent-check-row">
    <input type="checkbox" checked={checked} onChange={(event) => change(event.target.checked)} />{label}
  </label>
}

export function MeshingSettingsFields({ tab, state, dispatch, faultSetup, onUpdateFaultSetup }: Props) {
  const [fileMessage, setFileMessage] = useState('')
  const { dialogSettings: settings, importGeometry, localSizingForm, localSizings, surfaceMesh, boundaryLayers } = state
  const configure = (patch: Partial<typeof settings>) => dispatch({ type: 'UPDATE_DIALOG_SETTINGS', patch })
  const setImport = (patch: Partial<typeof importGeometry>) => dispatch({ type: 'UPDATE_IMPORT_GEOMETRY', patch })
  const setSurface = (patch: Partial<typeof surfaceMesh>) => dispatch({ type: 'UPDATE_SURFACE_MESH_FORM', patch })
  const setLocal = (patch: Partial<typeof localSizingForm>) => dispatch({ type: 'UPDATE_LOCAL_SIZING_FORM', patch })
  const setLayers = (patch: Partial<typeof boundaryLayers>) => dispatch({ type: 'UPDATE_BOUNDARY_LAYERS_FORM', patch })
  const lengthUnit = (label: string) => choice(label, importGeometry.lengthUnit, units, (lengthUnit) => setImport({ lengthUnit }))

  let content: ReactNode
  switch (tab) {
    case 'cad-options':
      content = <>
        {input('Tessellation tolerance', settings.tessellationTolerance, (tessellationTolerance) => configure({ tessellationTolerance }), 'number')}
        {input('Feature angle', importGeometry.featureAngle, (featureAngle) => setImport({ featureAngle }))}
        {lengthUnit('Length unit scaling')}
        {toggle('Share Topology preview', state.describeGeometry.shareTopology === 'yes', (enabled) =>
          dispatch({ type: 'UPDATE_DESCRIBE_GEOMETRY', patch: { shareTopology: enabled ? 'yes' : 'no' } }))}
      </>
      break
    case 'graphics':
      content = <>
        {choice('Selection filter', state.selectionFilter, { all: 'All', faces: 'Faces', zones: 'Zones', regions: 'Regions' },
          (filter) => dispatch({ type: 'SET_SELECTION_FILTER', filter }))}
        {toggle('Edge highlight', settings.edgeHighlight, (edgeHighlight) => configure({ edgeHighlight }))}
        {toggle('Headlight', settings.headlight, (headlight) => configure({ headlight }))}
        {toggle('Antialiasing', settings.antialiasing, (antialiasing) => configure({ antialiasing }))}
      </>
      break
    case 'workflow-defaults':
      content = <>
        {choice('Default fill type', state.volumeMesh.fillWith,
          { 'poly-hexcore': 'Poly-Hexcore', polyhedra: 'Polyhedra', tetrahedral: 'Tetrahedra', hexcore: 'Hexcore' },
          (fillWith) => dispatch({ type: 'UPDATE_VOLUME_MESH_FORM', patch: { fillWith } }))}
        {toggle('Auto-save journal', settings.autoSaveJournal, (autoSaveJournal) => configure({ autoSaveJournal }))}
        {lengthUnit('Default length unit')}
      </>
      break
    case 'global-sizing':
      content = <>
        {input('Curvature normal angle', surfaceMesh.curvatureNormalAngle, (curvatureNormalAngle) => setSurface({ curvatureNormalAngle }), 'number')}
        {input('Proximity cells per gap', surfaceMesh.cellsPerGap, (cellsPerGap) => setSurface({ cellsPerGap }), 'number')}
        {input('Min size', surfaceMesh.minSize, (minSize) => setSurface({ minSize }), 'number')}
        {input('Max size', surfaceMesh.maxSize, (maxSize) => setSurface({ maxSize }), 'number')}
        {input('Growth rate', surfaceMesh.growthRate, (growthRate) => setSurface({ growthRate }), 'number')}
      </>
      break
    case 'local-controls':
      content = <>
        {input('Name', localSizingForm.name, (name) => setLocal({ name }))}
        {choice('Sizing type', localSizingForm.sizingType, { boi: 'BOI', face: 'Face', edge: 'Edge', curvature: 'Curvature', proximity: 'Proximity' },
          (sizingType) => setLocal({ sizingType }))}
        {input('Scope', localSizingForm.scope, (scope) => setLocal({ scope }))}
        {input('Target size', localSizingForm.targetSize, (targetSize) => setLocal({ targetSize }), 'number')}
        {input('Local growth rate', localSizingForm.growthRate, (growthRate) => setLocal({ growthRate }), 'number')}
        <div className="fluent-task-footer-actions">
          <button type="button" className="fluent-primary-btn" onClick={() => dispatch({ type: 'ADD_LOCAL_SIZING' })}>Add Local Control</button>
        </div>
        <ul aria-label="Saved local controls">
          {localSizings.map((item) => <li key={item.id}>{item.name} · {item.sizingType} · {item.scope} · {item.targetSize}{' '}
            <button type="button" aria-label={'Remove ' + item.name} onClick={() => dispatch({ type: 'REMOVE_LOCAL_SIZING', id: item.id })}>Remove</button>
          </li>)}
        </ul>
      </>
      break
    case 'size-field-options':
      content = <>
        {choice('Size field scope', settings.scope, { all: 'All regions', fluid: 'Fluid', solid: 'Solid' }, (scope) => configure({ scope }))}
        {toggle('Auto-compute', settings.autoCompute, (autoCompute) => configure({ autoCompute }))}
        <p>尺寸场文件保存本工作台的教学设置，使用 JSON 格式。</p>
        <div className="fluent-task-footer-actions">
          <button type="button" onClick={() => exportSizeField(state)}>Export Size Field (.sf)</button>
        </div>
        <label className="fluent-field-row">Import Size Field (.sf)
          <input type="file" accept=".sf" onChange={async (event) => {
            const file = event.target.files?.[0]
            event.target.value = ''
            if (!file) return
            try {
              const saved = file.size <= 100_000 ? importSizeField(await file.text()) : null
              if (!saved) { setFileMessage('无法导入。请选择有效的教学尺寸场文件。'); return }
              dispatch({ type: 'IMPORT_SIZE_FIELD', ...saved })
              setFileMessage('已导入教学尺寸场。')
            } catch {
              setFileMessage('无法读取尺寸场文件。')
            }
          }} />
        </label>
        {fileMessage && <p role="status">{fileMessage}</p>}
      </>
      break
    case 'offset-method':
      content = <>
        {choice('Offset method', boundaryLayers.offsetMethod, {
          'smooth-transition': 'Smooth-Transition', 'last-ratio': 'Last-Ratio', uniform: 'Uniform', 'aspect-ratio': 'Aspect-Ratio',
        }, (offsetMethod) => setLayers({ offsetMethod }))}
        {input('First height', boundaryLayers.firstHeight, (firstHeight) => setLayers({ firstHeight }), 'number')}
        {input('Transition ratio', boundaryLayers.transitionRatio, (transitionRatio) => setLayers({ transitionRatio }), 'number')}
        {input('Layers', boundaryLayers.numberOfLayers, (numberOfLayers) => setLayers({ numberOfLayers }), 'number')}
        {boundaryLayers.offsetMethod === 'aspect-ratio' &&
          input('Aspect ratio', boundaryLayers.aspectRatio, (aspectRatio) => setLayers({ aspectRatio }), 'number')}
      </>
      break
    case 'growth-layers':
      content = <>
        {input('Growth rate', boundaryLayers.growthRate, (growthRate) => setLayers({ growthRate }), 'number')}
        {input('Number of layers', boundaryLayers.numberOfLayers, (numberOfLayers) => setLayers({ numberOfLayers }), 'number')}
        {choice('Grow on', boundaryLayers.growOn, {
          'fluid-regions': 'Fluid regions', 'selected-labels': 'Selected walls', 'only-walls': 'Only walls', 'all-zones': 'All zones',
        }, (growOn) => setLayers({ growOn }))}
      </>
      break
    case 'prism-advanced':
      content = <>
        {toggle('Stair-Stepping', settings.stairStepping, (stairStepping) => configure({ stairStepping }))}
        {input('Gap Factor', settings.gapFactor, (gapFactor) => configure({ gapFactor }), 'number')}
        {toggle('Collision Avoidance', settings.collisionAvoidance, (collisionAvoidance) => configure({ collisionAvoidance }))}
        {toggle('Ignore Self-Proximity', settings.ignoreSelfProximity, (ignoreSelfProximity) => configure({ ignoreSelfProximity }))}
      </>
      break
    case 'material-point':
      content = <>
        {(['x', 'y', 'z'] as const).map((axis) => <div key={axis}>
          {input('Material point ' + axis.toUpperCase(), faultSetup[axis], (value) => onUpdateFaultSetup({ [axis]: value }), 'number')}
        </div>)}
        {choice('Fluid extraction', faultSetup.extraction, { internal: 'Internal', external: 'External' }, (extraction) => onUpdateFaultSetup({ extraction }))}
      </>
      break
    case 'leakage-prevention':
      content = <>
        {input('Leakage size threshold', faultSetup.maxLeakageSize, (maxLeakageSize) => onUpdateFaultSetup({ maxLeakageSize }), 'number')}
        {input('Feature detection angle', faultSetup.detectionAngle, (detectionAngle) => onUpdateFaultSetup({ detectionAngle }), 'number')}
        {toggle('Gap capping', faultSetup.closeLeaks, (closeLeaks) => onUpdateFaultSetup({ closeLeaks }))}
      </>
      break
    case 'feature-capture':
      content = <>
        {toggle('Edge feature capture', faultSetup.captureEdges, (captureEdges) => onUpdateFaultSetup({ captureEdges }))}
        {toggle('Sharp feature capture', faultSetup.captureSharpFeatures, (captureSharpFeatures) => onUpdateFaultSetup({ captureSharpFeatures }))}
        {input('Feature recovery angle', faultSetup.recoveryAngle, (recoveryAngle) => onUpdateFaultSetup({ recoveryAngle }), 'number')}
        {input('Wrapper refinement', faultSetup.refinement, (refinement) => onUpdateFaultSetup({ refinement }), 'number')}
      </>
      break
    default:
      return null
  }
  return <div className="fluent-controls-stack">{content}</div>
}
