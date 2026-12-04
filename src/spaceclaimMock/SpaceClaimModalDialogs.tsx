import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { estimateSpaceClaimGeometry, getSpaceClaimDimensions } from '../calculators/spaceclaimGeometryEstimate'
import { defects, initialDefectCounts } from '../knowledge/spaceclaimLesson'
import { dialogTabs, type DialogKind } from '../knowledge/spaceclaimReference/catalog'
import { defectInventory, dialogNotes, extendedPreferenceFields, preferenceFields, type PreferenceKey, type Preferences } from '../knowledge/spaceclaimReference/dialogLessons'
import { caps, validParameter } from './spaceclaimState'
import { defectKeys, type Defect, type Face, type Language, type SpaceClaimLesson, type Topology } from '../models/spaceclaimLesson'
import { SpaceClaimTabs } from './SpaceClaimTabs'
import { localize } from './spaceclaimLanguage'
import { GeometryHealth, SharedPairs, TopologyField, type Metrics } from './SpaceClaimPanels'

export type OpenDialog = { kind: DialogKind; tab: string }
export type EnclosureDraft = { shape: SpaceClaimLesson['enclosureShape']; alignment: SpaceClaimLesson['enclosureAlignment']; scope: SpaceClaimLesson['enclosureScope']; cushion: number }

type DialogActions = {
  reset: () => void; restore: () => void; save: () => void; exportJson: () => void; exportScript: () => void; openFile: (file: File) => void
  copyLink: () => void; snapshot: () => void; repair: (keys: Defect[]) => void; check: () => void
  topology: (value: Topology) => void; extract: () => void; createEnclosure: (draft: EnclosureDraft) => void
  preference: (key: string, value: string | boolean | number) => void; resetPreferences: () => void
}

export function SpaceClaimModalDialogs({ dialog, openDialog, close, language, preferences, model, metrics, actions, message, chooseFace, extractFaces, toggleExtractFace }: {
  dialog: OpenDialog; openDialog: (kind: DialogKind, tab?: string) => void; close: () => void; language: Language
  preferences: Preferences; model: SpaceClaimLesson; metrics: Metrics; actions: DialogActions; message: string
  chooseFace: (face: Face) => void; extractFaces: Face[]; toggleExtractFace: (face: Face) => void
}) {
  const { kind, tab } = dialog
  const tabs: readonly string[] = dialogTabs[kind]
  const tabIndex = tabs.indexOf(tab)
  const root = useRef<HTMLDivElement>(null)
  const [seed, setSeed] = useState('Internal passage')
  const [cap, setCap] = useState(true)
  const [extractMode, setExtractMode] = useState<'Select Faces' | 'Select Edges'>('Select Faces')
  const [extractBodyType, setExtractBodyType] = useState<'Solid Body' | 'Capped Surface'>('Solid Body')
  const [extractMerge, setExtractMerge] = useState(false)
  const [extractExcludeSuppressed, setExtractExcludeSuppressed] = useState(true)
  const [extractTol, setExtractTol] = useState('0.05')
  const [symmetricCushion, setSymmetricCushion] = useState(true)
  const [dirCushion, setDirCushion] = useState({ px: 50, nx: 50, py: 50, ny: 50, pz: 50, nz: 50 })
  const [mergeComp, setMergeComp] = useState(false)
  const [subtractSolids, setSubtractSolids] = useState(true)
  const [excludeBolts, setExcludeBolts] = useState(false)
  const [shareTol, setShareTol] = useState('0.10')
  const [shareScope, setShareScope] = useState<'All Components' | 'Fluid + Main Housing'>('All Components')
  const [repairTol, setRepairTol] = useState('0.15')
  const [repairAngle, setRepairAngle] = useState('12')
  const [draft, setDraft] = useState<EnclosureDraft>({
    shape: model.enclosureShape, alignment: model.enclosureAlignment, scope: model.enclosureScope, cushion: model.parameters.Cushion,
  })
  const [cushionInput, setCushionInput] = useState(String(draft.cushion))
  const precision = Number(preferences.Detailing)
  const lengthUnit = preferences.Units
  const unitFactor = lengthUnit === 'in' ? 25.4 : lengthUnit === 'cm' ? 10 : 1
  const hydraulic = metrics.hydraulicDiameter / unitFactor
  const branchHydraulic = model.parameters.D_branch / unitFactor
  const inletAreaCm2 = (Math.PI * (model.parameters.D_inlet / 2) ** 2) / 100
  const inletPerimeterMm = Math.PI * model.parameters.D_inlet
  const lOverD = model.parameters.L_main / model.parameters.D_inlet
  const dims = getSpaceClaimDimensions(model)
  const allFaces = caps.every((face) => extractFaces.includes(face))
  const ready = metrics.watertight && allFaces && cap && seed === 'Internal passage'
  const enclosureValid = cushionInput.trim() !== '' && validParameter('Cushion', Number(cushionInput))
  const verticalDialog = kind === 'File Backstage' || kind === 'SpaceClaim Options'
  const capMeta: Record<Face, string> = {
    inlet_main: `Ø${model.parameters.D_inlet} mm · Main Pipe`,
    inlet_side: `Ø${model.parameters.D_branch} mm · Side Branch`,
    outlet: `Ø${model.parameters.D_inlet} mm · Main Outlet`,
    wall_manifold: 'Internal Wall',
    fluid_zone: 'Fluid Volume',
    solid_housing: 'Solid Housing',
  }

  useEffect(() => {
    const previous = document.activeElement
    root.current?.querySelector<HTMLElement>('button')?.focus()
    return () => { if (previous instanceof HTMLElement && previous.isConnected) previous.focus() }
  }, [])

  function backstage() {
    if (tab === 'New') return <div className="sc-dialog-stack">
      <div className="sc-info-card">
        <strong>{model.names.document}</strong>
        <dl className="sc-metric-list">
          <div><dt>Active Parameters</dt><dd>D={model.parameters.D_inlet} mm · Branch={model.parameters.D_branch} mm · L={model.parameters.L_main} mm</dd></div>
          <div><dt>Remaining Defects</dt><dd>{metrics.warnings.length} categories</dd></div>
          <div><dt>CFD Readiness</dt><dd>{metrics.readiness}%</dd></div>
        </dl>
      </div>
      <div className="sc-actions"><button type="button" className="sc-primary" onClick={() => { actions.reset(); close() }}>New Teaching Document</button></div>
    </div>
    if (tab === 'Open') return <div className="sc-dialog-stack">
      <p>支持的工业对照格式：<code>.scdoc / .stp / .igs / .x_t / .stl</code>（教学工作台读写标准 JSON 工程存档）。</p>
      <div className="sc-actions">
        <button type="button" className="sc-primary" onClick={actions.restore}>Restore saved lesson</button>
        <label className="sc-field"><span>Open JSON</span><input type="file" accept=".json,application/json" onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          if (file) actions.openFile(file)
          event.currentTarget.value = ''
        }} /></label>
      </div>
    </div>
    if (tab === 'Save / Export') return <div className="sc-dialog-stack">
      <p>保存当前三通阀组驱动尺寸、修复记录、命名选择与 Python 教学脚本。</p>
      <div className="sc-actions">
        <button type="button" className="sc-primary" onClick={actions.save}>Save in browser</button>
        <button type="button" onClick={actions.exportJson}>Export JSON</button>
        <button type="button" onClick={actions.exportScript}>Export Python (.py)</button>
      </div>
    </div>
    if (tab === 'Share') return <div className="sc-dialog-stack">
      <p>复制直达当前教学条目的链接，或在完成流体域提取后直接交接至下游网格工作台。</p>
      <div className="sc-actions">
        <button type="button" className="sc-primary" onClick={actions.copyLink}>Copy teaching link</button>
        <Link className="sc-link-btn" to="/ansys-meshing">Open Ansys Meshing ↗</Link>
        <Link className="sc-link-btn" to="/fluent-meshing">Open Fluent Meshing ↗</Link>
      </div>
    </div>
    if (tab === 'Print / Image') return <div className="sc-dialog-stack">
      <label className="sc-field"><span>Snapshot background</span>
        <select value={preferences['Support Files']} onChange={(event) => actions.preference('Support Files', event.target.value)}>
          <option>Viewport</option><option>Transparent</option>
        </select></label>
      <div className="sc-actions"><button type="button" className="sc-primary" onClick={actions.snapshot}>Download SVG Snapshot</button></div>
    </div>
    if (tab === 'SpaceClaim Options') return <div className="sc-dialog-stack">
      <p>打开 10 类完整 SpaceClaim 2024 R2 选项对话框（常用、单位、捕捉、选择、导航、外观、详图、文件、高级、支持文件）。</p>
      <div><button type="button" className="sc-primary" onClick={() => openDialog('SpaceClaim Options')}>Open SpaceClaim Options</button></div>
    </div>
    if (tab === 'Shortcuts') return <div className="sc-dialog-stack">
      <p>查看键盘导航与文档操作快捷键列表。</p>
      <div><button type="button" className="sc-primary" onClick={() => openDialog('Shortcuts')}>View Shortcuts</button></div>
    </div>
    return <div className="sc-dialog-stack">
      <p>查看本教学工作台的几何近似边界、原创视口说明及工程校验要求。</p>
      <div><button type="button" className="sc-primary" onClick={() => openDialog('Teaching Declaration')}>教学复刻声明</button></div>
    </div>
  }

  function volume() {
    if (tab === 'Select Faces') return <div className="sc-dialog-stack">
      <label className="sc-field"><span>Selection mode</span>
        <select value={extractMode} onChange={(event) => setExtractMode(event.target.value as 'Select Faces' | 'Select Edges')}>
          <option>Select Faces</option><option>Select Edges</option>
        </select></label>
      <fieldset className="sc-fieldset"><legend>Openings / 开口封盖 ({extractFaces.length} / 3)</legend>
        {caps.map((face) => <div key={face} className="sc-check sc-check-spread">
          <label className="sc-check"><input type="checkbox" checked={extractFaces.includes(face)}
            onChange={(event) => { toggleExtractFace(face); if (event.currentTarget.checked) chooseFace(face) }} />{face}</label>
          <small>{capMeta[face]}</small>
        </div>)}
      </fieldset>
      {!metrics.watertight && <p className="sc-warn">当前几何存在未闭合缝隙或实体干涉，请先在 Repair / Prepare 中修复。</p>}
    </div>
    if (tab === 'Seed & Cap Options') return <div className="sc-dialog-stack">
      <label className="sc-field"><span>Seed region</span><select value={seed} onChange={(event) => setSeed(event.target.value)}>
        <option>Internal passage</option><option>Outside housing</option></select></label>
      <label className="sc-field"><span>Output entity</span><select value={extractBodyType} onChange={(event) => setExtractBodyType(event.target.value as 'Solid Body' | 'Capped Surface')}>
        <option>Solid Body</option><option>Capped Surface</option></select></label>
      <label className="sc-field"><span>Cap sealing tolerance (mm)</span><input type="number" step="0.01" min="0.001" max="5" value={extractTol} onChange={(event) => setExtractTol(event.target.value)} /></label>
      <label className="sc-check"><input type="checkbox" checked={cap} onChange={(event) => setCap(event.target.checked)} />Cap all selected openings</label>
      <label className="sc-check"><input type="checkbox" checked={extractMerge} onChange={(event) => setExtractMerge(event.target.checked)} />Merge with existing fluid bodies</label>
      <label className="sc-check"><input type="checkbox" checked={extractExcludeSuppressed} onChange={(event) => setExtractExcludeSuppressed(event.target.checked)} />Exclude suppressed solids from cavity search</label>
    </div>
    return <div className="sc-dialog-stack">
      <dl className="sc-metric-list">
        <div><dt>Selection method</dt><dd>{extractMode} · {extractBodyType}</dd></div>
        <div><dt>Selected openings</dt><dd>{extractFaces.length} / 3</dd></div>
        <div><dt>Watertight check</dt><dd className={metrics.watertight ? 'sc-pass' : 'sc-warn'}>{metrics.watertight ? 'Pass' : 'Blocked'}</dd></div>
        <div><dt>Estimated Fluid Volume</dt><dd>{metrics.fluidVolume.toFixed(precision)} cm³</dd></div>
        <div><dt>Estimated Wetted Area</dt><dd>{metrics.wettedArea.toFixed(precision)} cm²</dd></div>
        <div><dt>Extraction readiness</dt><dd className={ready ? 'sc-pass' : 'sc-warn'}>{ready ? 'Ready' : 'Blocked'}</dd></div>
      </dl>
      {!ready && <p className="sc-warn">需要密闭几何、三个封口和内部种子。</p>}
      <div className="sc-actions"><button type="button" className="sc-primary" disabled={!ready} onClick={() => { actions.extract(); close() }}>Extract Fluid Volume</button></div>
    </div>
  }

  function enclosure() {
    const predicted = draft.shape === model.enclosureShape && draft.alignment === model.enclosureAlignment
      && draft.scope === model.enclosureScope && draft.cushion === model.parameters.Cushion ? metrics
      : estimateDraft(model, draft)
    const envL = (dims.enclosure.halfLength * 2 / unitFactor).toFixed(precision)
    const envW = (dims.enclosure.halfDepth * 2 / unitFactor).toFixed(precision)
    const envH = ((dims.enclosure.top - dims.enclosure.bottom) / unitFactor).toFixed(precision)
    if (tab === 'Shape & Cushion') return <div className="sc-dialog-stack">
      <label className="sc-field"><span>Enclosure shape</span><select value={draft.shape} onChange={(event) => {
        const shape = event.target.value as EnclosureDraft['shape']; setDraft((old) => ({ ...old, shape }))
      }}><option>Box</option><option>Cylinder</option></select></label>
      <label className="sc-check"><input type="checkbox" checked={symmetricCushion} onChange={(event) => setSymmetricCushion(event.target.checked)} />Symmetric dimensions (Uniform cushion %)</label>
      <label className="sc-field"><span>Cushion (%)</span><input type="number" min="0" max="200" step="any" value={cushionInput}
        onChange={(event) => {
          setCushionInput(event.target.value)
          const cushion = event.target.valueAsNumber
          if (validParameter('Cushion', cushion)) {
            setDraft((old) => ({ ...old, cushion }))
            setDirCushion({ px: cushion, nx: cushion, py: cushion, ny: cushion, pz: cushion, nz: cushion })
          }
        }} /></label>
      {!symmetricCushion && <div className="sc-dir-grid">{(['px', 'nx', 'py', 'ny', 'pz', 'nz'] as const).map((axis) =>
        <label key={axis} className="sc-mini-field"><span>{axis[0] === 'p' ? '+' : '−'}{axis[1].toUpperCase()} (%)</span>
          <input type="number" min="0" max="200" value={dirCushion[axis]} onChange={(event) => setDirCushion((old) => ({ ...old, [axis]: event.target.valueAsNumber || 0 }))} />
        </label>)}</div>}
      <dl className="sc-metric-list"><div><dt>Envelope (L × W × H)</dt><dd>{envL} × {envW} × {envH} {lengthUnit}</dd></div></dl>
      {!enclosureValid && <p role="alert">余量范围为 0–200%。</p>}
    </div>
    if (tab === 'Alignment & Scope') return <div className="sc-dialog-stack">
      <label className="sc-field"><span>Alignment</span><select value={draft.alignment} onChange={(event) => {
        const alignment = event.target.value as EnclosureDraft['alignment']; setDraft((old) => ({ ...old, alignment }))
      }}><option>World</option><option>Main Axis</option></select></label>
      <label className="sc-field"><span>Scope</span><select value={draft.scope} onChange={(event) => {
        const scope = event.target.value as EnclosureDraft['scope']; setDraft((old) => ({ ...old, scope }))
      }}><option>Assembly</option><option>Main Housing</option></select></label>
      <label className="sc-check"><input type="checkbox" checked={subtractSolids} onChange={(event) => setSubtractSolids(event.target.checked)} />Boolean subtract enclosed solid bodies</label>
      <label className="sc-check"><input type="checkbox" checked={mergeComp} onChange={(event) => setMergeComp(event.target.checked)} />Merge into parent component</label>
      <label className="sc-check"><input type="checkbox" checked={excludeBolts} onChange={(event) => setExcludeBolts(event.target.checked)} />Exclude hardware fasteners from envelope</label>
    </div>
    return <div className="sc-dialog-stack">
      <dl className="sc-metric-list">
        <div><dt>Enclosure Shape &amp; Scope</dt><dd>{draft.shape} · {draft.scope}</dd></div>
        <div><dt>Enclosure Volume</dt><dd>{predicted.enclosureVolume.toFixed(precision)} cm³</dd></div>
        <div><dt>Remaining interferences</dt><dd className={model.defects.interferences ? 'sc-warn' : 'sc-pass'}>{model.defects.interferences}</dd></div>
        <div><dt>Cushion (%)</dt><dd>{draft.cushion}% ({symmetricCushion ? 'Symmetric' : 'Directional preview'})</dd></div>
      </dl>
      {draft.cushion === 0 && <p className="sc-warn">零余量可使包围体与几何接触。</p>}
      <div className="sc-actions"><button type="button" className="sc-primary" disabled={!enclosureValid} onClick={() => { actions.createEnclosure(draft); close() }}>Create Enclosure</button></div>
    </div>
  }

  function checks() {
    if (tab === 'Geometry Health') return <div className="sc-dialog-stack">
      <GeometryHealth model={model} metrics={metrics} language={language} />
      <div className="sc-readiness-bar"><span>CFD Readiness</span><progress max={100} value={metrics.readiness} /><strong>{metrics.readiness}%</strong></div>
      <div className="sc-actions"><button type="button" className="sc-primary" onClick={() => actions.repair([...defectKeys])}>Auto-Repair</button>
        <button type="button" onClick={actions.check}>Re-Check</button></div>
    </div>
    if (tab === 'Mass & Volume') {
      const steelMassKg = metrics.housingVolume * 0.00785
      const waterMassKg = metrics.fluidVolume * 0.000998
      return <div className="sc-dialog-stack">
        <table className="sc-table"><thead><tr><th>Body</th><th>Volume (cm³)</th><th>Est. Mass (kg · TODO)</th></tr></thead><tbody>
          <tr><td>Internal Fluid Volume</td><td>{metrics.fluidVolume.toFixed(precision)}</td><td>{waterMassKg.toFixed(precision)}</td></tr>
          <tr><td>Solid Housing Volume</td><td>{metrics.housingVolume.toFixed(precision)}</td><td>{steelMassKg.toFixed(precision)}</td></tr>
          <tr><td>External Enclosure</td><td>{metrics.enclosureVolume.toFixed(precision)}</td><td>— (Air domain)</td></tr>
        </tbody></table>
        <dl className="sc-metric-list">
          <div><dt>Internal Fluid Volume</dt><dd>{metrics.fluidVolume.toFixed(precision)} cm³</dd></div>
          <div><dt>Solid Housing Volume</dt><dd>{metrics.housingVolume.toFixed(precision)} cm³</dd></div>
          <div><dt>Enclosure Volume</dt><dd>{metrics.enclosureVolume.toFixed(precision)} cm³</dd></div>
        </dl>
      </div>
    }
    return <dl className="sc-metric-list">
      <div><dt>Main Hydraulic Diameter (4A/P)</dt><dd>{hydraulic.toFixed(precision)} {lengthUnit}</dd></div>
      <div><dt>Branch Hydraulic Diameter</dt><dd>{branchHydraulic.toFixed(precision)} {lengthUnit}</dd></div>
      <div><dt>Main Inlet Area (A)</dt><dd>{inletAreaCm2.toFixed(precision)} cm²</dd></div>
      <div><dt>Main Wetted Perimeter (P)</dt><dd>{(inletPerimeterMm / unitFactor).toFixed(precision)} {lengthUnit}</dd></div>
      <div><dt>Wetted Surface Area</dt><dd>{metrics.wettedArea.toFixed(precision)} cm²</dd></div>
      <div><dt>Main Pipe L / Dₕ Ratio</dt><dd>{lOverD.toFixed(2)}</dd></div>
    </dl>
  }

  function content() {
    switch (kind) {
      case 'File Backstage': return backstage()
      case 'SpaceClaim Options': {
        const key = tab as PreferenceKey
        const field = preferenceFields[key]
        const extras = extendedPreferenceFields[key]
        return <div className="sc-dialog-stack">
          <div className="sc-opt-group">
            <label className="sc-field"><span>{localize(language, field.label, field.zh)}</span>
              <select aria-label={field.label} value={preferences[key]} onChange={(event) => actions.preference(key, event.target.value)}>
                {field.choices.map((value) => <option key={value}>{value}</option>)}
              </select></label>
            {extras.map((extra) => {
              const currentVal = preferences[extra.key] ?? extra.initial
              if (extra.kind === 'checkbox') {
                return <label key={extra.key} className="sc-check">
                  <input type="checkbox" aria-label={extra.label} checked={Boolean(currentVal)}
                    onChange={(event) => actions.preference(extra.key, event.target.checked)} />
                  <span>{localize(language, extra.label, extra.zh)}</span>
                </label>
              }
              if (extra.kind === 'number') {
                return <label key={extra.key} className="sc-field">
                  <span>{localize(language, extra.label, extra.zh)}</span>
                  <input type="number" aria-label={extra.label} min={extra.min} max={extra.max} value={Number(currentVal)}
                    onChange={(event) => {
                      const v = event.target.valueAsNumber
                      if (Number.isFinite(v)) actions.preference(extra.key, v)
                    }} />
                </label>
              }
              return <label key={extra.key} className="sc-field">
                <span>{localize(language, extra.label, extra.zh)}</span>
                <select aria-label={extra.label} value={String(currentVal)}
                  onChange={(event) => actions.preference(extra.key, event.target.value)}>
                  {extra.choices?.map((choice) => <option key={choice}>{choice}</option>)}
                </select>
              </label>
            })}
          </div>
          {key === 'Support Files' && <div className="sc-actions">
            <button type="button" onClick={actions.resetPreferences}>Restore Factory Defaults</button>
          </div>}
        </div>
      }
      case 'Volume Extract': return volume()
      case 'Enclosure': return enclosure()
      case 'Share Topology':
        if (tab === 'Topology Options') return <div className="sc-dialog-stack">
          <TopologyField model={model} onChange={actions.topology} />
          <label className="sc-field"><span>Coincidence tolerance (mm)</span><input type="number" step="0.01" min="0.001" max="5" value={shareTol} onChange={(event) => setShareTol(event.target.value)} /></label>
          <label className="sc-field"><span>Component scope</span><select value={shareScope} onChange={(event) => setShareScope(event.target.value as 'All Components' | 'Fluid + Main Housing')}>
            <option>All Components</option><option>Fluid + Main Housing</option></select></label>
        </div>
        if (tab === 'Shared Pairs') return <SharedPairs metrics={metrics} />
        return <div className="sc-dialog-stack"><dl className="sc-metric-list">
          <div><dt>Watertight</dt><dd className={metrics.watertight ? 'sc-pass' : 'sc-warn'}>{metrics.watertight ? 'Yes' : 'No'}</dd></div>
          <div><dt>Internal Fluid Volume</dt><dd>{model.fluidExtracted ? 'Present' : 'Missing'}</dd></div>
          <div><dt>Housing included</dt><dd>{model.housingSuppressed ? 'No' : 'Yes'}</dd></div>
          <div><dt>Conformal faces</dt><dd>{metrics.conformalFaces}</dd></div></dl>
          <div className="sc-actions">
            <button type="button" onClick={() => openDialog('Check Geometry & Mass Properties')}>Check Geometry</button>
            {!model.fluidExtracted && <button type="button" onClick={() => openDialog('Volume Extract')}>Open Volume Extract</button>}
          </div>
        </div>
      case 'Repair Diagnostics': {
        const key: Defect = tab === 'Solidify & Gaps' ? 'gaps' : tab === 'Fix Curves' ? 'extraEdges' : tab === 'Small Features' ? 'smallRounds' : 'interferences'
        const remaining = model.defects[key]
        const rows = defectInventory[key]
        return <div className="sc-dialog-stack">
          <p>{defects[key].advice}</p>
          <div className="sc-inline-pair">
            <label className="sc-field"><span>Max distance (mm)</span><input type="number" step="0.01" min="0.001" max="10" value={repairTol} onChange={(event) => setRepairTol(event.target.value)} /></label>
            <label className="sc-field"><span>Max angle (deg)</span><input type="number" step="1" min="1" max="90" value={repairAngle} onChange={(event) => setRepairAngle(event.target.value)} /></label>
          </div>
          <table className="sc-table"><thead><tr><th>ID</th><th>Location</th><th>Measured</th><th>Status</th></tr></thead><tbody>
            {rows.map((item) => <tr key={item.id}><td><code>{item.id}</code></td><td>{item.location}</td><td>{item.measured}</td>
              <td className={remaining ? 'sc-warn' : 'sc-pass'}>{remaining ? 'Open' : 'Fixed'}</td></tr>)}
          </tbody></table>
          <div className="sc-actions">
            <strong>{remaining} / {initialDefectCounts[key]} remaining</strong>
            <button type="button" className="sc-primary" disabled={remaining === 0} onClick={() => actions.repair([key])}>Repair {defects[key].label}</button>
            <button type="button" disabled={metrics.warnings.length === 0} onClick={() => actions.repair([...defectKeys])}>Repair All</button>
          </div>
        </div>
      }
      case 'Check Geometry & Mass Properties': return checks()
      case 'Shortcuts': return tab === 'Navigation Keys'
        ? <dl className="sc-metric-list"><div><dt><kbd>← ↑ ↓ →</kbd></dt><dd>旋转视口相机</dd></div><div><dt><kbd>+</kbd> / <kbd>−</kbd></dt><dd>放大 / 缩小</dd></div><div><dt><kbd>Home</kbd></dt><dd>恢复启动等轴视角</dd></div><div><dt><kbd>Shift + Drag</kbd></dt><dd>平移视图</dd></div></dl>
        : <dl className="sc-metric-list"><div><dt><kbd>Ctrl / ⌘ + S</kbd></dt><dd>保存教学项目</dd></div><div><dt><kbd>Ctrl / ⌘ + Z</kbd></dt><dd>撤销上一步操作</dd></div><div><dt><kbd>Ctrl / ⌘ + Y</kbd></dt><dd>重做操作</dd></div><div><dt><kbd>Ctrl / ⌘ + K</kbd></dt><dd>打开全站搜索</dd></div><div><dt><kbd>Esc</kbd></dt><dd>关闭当前对话框</dd></div></dl>
      case 'Teaching Declaration': return tab === 'Teaching Scope'
        ? <p>CAD 操作、体积抽取、共享拓扑和几何检查均为交互教学模型。视口使用原创 SVG；计算基于三通管的简化几何。ACIS CAD 内核与真实 CAD 求解须使用相应 CAD 软件。</p>
        : <p>预估量、拓扑统计和就绪度用于课堂演示。工程应用需在真实 CAD 内核中校验尺寸、连通性、几何容差及网格，并由作者审核估算模型。</p>
    }
  }

  return <div className="sc-modal-shade" onClick={(event) => { if (event.target === event.currentTarget) close() }}>
    <div ref={root} role="dialog" aria-modal="true" aria-label={kind} className={'sc-modal' + (verticalDialog ? ' sc-modal-wide' : '')} onKeyDown={(event) => {
      if (event.key === 'Escape') { event.stopPropagation(); close() }
      if (event.key !== 'Tab') return
      const focusable = [...(root.current?.querySelectorAll<HTMLElement>('button:not(:disabled), input, select, textarea, a[href]') ?? [])]
        .filter((element) => element.tabIndex >= 0)
      const boundary = event.shiftKey ? focusable[0] : focusable.at(-1)
      if (event.target !== boundary) return
      event.preventDefault()
      const next = event.shiftKey ? focusable.at(-1) : focusable[0]
      next?.focus()
    }}>
      <header><h2>{localize(language, kind)}</h2><button type="button" aria-label="Close dialog" onClick={close}>×</button></header>
      <SpaceClaimTabs label={kind + ' tabs'} tabs={dialogTabs[kind]} current={tab} onChange={(next) => openDialog(kind, next)} renderTab={(name) => localize(language, name)} vertical={verticalDialog}>
        <div className="sc-dialog-content">
          <h3>{localize(language, tab)}</h3>
          <p>{kind === 'SpaceClaim Options' ? preferenceFields[tab as PreferenceKey].detail : dialogNotes[tab]}</p>
          {content()}
          {kind === 'File Backstage' && message && <p role="status" className="sc-dialog-status">{message}</p>}
        </div>
      </SpaceClaimTabs>
      {(kind === 'Volume Extract' || kind === 'Enclosure') && <footer className="sc-actions">
        {tabIndex > 0 && <button type="button" onClick={() => openDialog(kind, tabs[tabIndex - 1])}>Back</button>}
        {tabIndex < tabs.length - 1 && <button type="button" className="sc-primary" onClick={() => openDialog(kind, tabs[tabIndex + 1])}>Next</button>}
      </footer>}
    </div>
  </div>
}

function estimateDraft(model: SpaceClaimLesson, draft: EnclosureDraft) {
  return estimateSpaceClaimGeometry({ ...model, enclosureShape: draft.shape, enclosureAlignment: draft.alignment, enclosureScope: draft.scope,
    parameters: { ...model.parameters, Cushion: draft.cushion } })
}
