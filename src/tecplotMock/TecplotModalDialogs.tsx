import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { availableVariables, clamp, contourLevelBands, domain, exportFileStem, extractXY, formatValue,
  generateTecplotLayout, generateTecplotMacro, inDomain, performIntegration, previewEquation, zoneStatistics } from '../calculators/tecplotEstimate'
import { contourPresets, dialogTitles, equationPresets, initialTecplotCase, profilePresets } from '../knowledge/tecplotLesson'
import { colorMaps, exportFormats, frameModes, integrationTypes, loaders, variableLocations, zoneNames } from '../models/tecplotLesson'
import type { ContourSettings, DialogId, ExtractProfile, IntegrationRequest, Point, TecplotState } from '../models/tecplotLesson'
import { downloadTecplotFile } from './tecplotPersistence'

type Translate = (en: string, zh: string) => string
interface Props {
  id: DialogId
  state: TecplotState
  change: (patch: Partial<TecplotState>) => void
  close: () => void
  t: Translate
  exportFigure: (state: TecplotState) => Promise<void>
  playing: boolean
  setPlaying: (playing: boolean) => void
}

function Select<T extends string>({ label, value, values, onChange }: {
  label: string; value: T; values: readonly T[]; onChange: (value: T) => void
}) {
  return <label className="tp-field">{label}<select value={value} onChange={(event) => onChange(event.target.value as T)}>
    {values.map((option) => <option key={option} value={option}>{option}</option>)}
  </select></label>
}

function Numeric({ label, value, min, max, step = 'any', onChange }: {
  label: string; value: number; min?: number; max?: number; step?: number | 'any'; onChange: (value: number) => void
}) {
  return <label className="tp-field">{label}<input type="number" value={Number.isNaN(value) ? '' : value}
    required min={min} max={max} step={step} onChange={(event) => onChange(event.target.valueAsNumber)} /></label>
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <label className="tp-check"><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />{label}</label>
}

function EquationEditor({ state, change, t }: Pick<Props, 'state' | 'change' | 't'>) {
  const [input, setInput] = useState<string>(equationPresets.Cp)
  const [saved, setSaved] = useState('')
  const estimate = useMemo(() => {
    try { return { preview: previewEquation(input, state.equations, state.time), error: '' } }
    catch (error) { return { preview: null, error: (error as Error).message } }
  }, [input, state.equations, state.time])
  return <>
    <p>{t('A preview evaluates the equation on fluid samples. Compute commits it to the workspace.', '预览在流体样点计算表达式，点击计算后写入当前工作区。')}</p>
    <div className="tp-dialog-buttons">{Object.keys(equationPresets).map((key) =>
      <button type="button" key={key} onClick={() => { setInput(equationPresets[key as keyof typeof equationPresets]); setSaved('') }}>{'{'+key+'}'}</button>)}</div>
    <label className="tp-field">{t('Equation', '方程')}
      <textarea value={input} spellCheck={false} onChange={(event) => { setInput(event.target.value); setSaved('') }} maxLength={440} rows={3} />
    </label>
    <div className="tp-data-box" role="status">
      {estimate.preview ? <><strong>{'{'+estimate.preview.variable+'}'}</strong> · {t('Sample range', '采样范围')} {formatValue(estimate.preview.min)} – {formatValue(estimate.preview.max)}</> : estimate.error}
    </div>
    <p className="tp-muted">{t('{OMEGA_Z} is the embedded field’s finite-difference derivative.', '{OMEGA_Z} 来自内置场的有限差分涡量。')}</p>
    {state.equations.length > 0 && <ul className="tp-equation-list">{state.equations.map(({ variable, expression }) =>
      <li key={variable}><code>{'{'+variable+'} = '+expression}</code></li>)}</ul>}
    <button type="button" className="tp-primary" disabled={!estimate.preview} onClick={() => {
      if (estimate.preview) { change({ equations: estimate.preview.equations }); setSaved(estimate.preview.variable) }
    }}>{t('Compute', '计算')}</button>
    {saved && <output className="tp-success">{t('Computed', '已计算')} {'{'+saved+'}'}</output>}
  </>
}

function IntegrationEditor({ state, change, t }: Pick<Props, 'state' | 'change' | 't'>) {
  const [request, setRequest] = useState(state.integration)
  const [evaluated, setEvaluated] = useState<IntegrationRequest | null>(null)
  const result = useMemo(() => {
    if (!evaluated) return null
    try { return { data: performIntegration(evaluated, state.equations, state.time), error: '' } }
    catch (error) { return { data: null, error: (error as Error).message } }
  }, [evaluated, state.equations, state.time])
  const update = (patch: Partial<IntegrationRequest>) => { setRequest({ ...request, ...patch }); setEvaluated(null) }
  return <form className="tp-form" onSubmit={(event) => {
    event.preventDefault()
    setEvaluated(request)
    try { performIntegration(request, state.equations, state.time); change({ integration: request }) }
    catch { /* The readout displays the invalid selection. */ }
  }}>
    <div className="tp-fields">
      <Select label={t('Integration Type', '积分类型')} value={request.type} values={integrationTypes}
        onChange={(type) => update({ type, zone: type === 'Force' ? 'Wall_Surface' : type === 'Mass Flow Rate' ? 'Wake_Slice' : request.zone })} />
      <Select label="Zone" value={request.zone} values={zoneNames} onChange={(zone) => update({ zone })} />
      {request.type === 'Scalar Integral' && <Select label={t('Variable', '变量')} value={request.variable}
        values={availableVariables(state.equations)} onChange={(variable) => update({ variable })} />}
    </div>
    <p className="tp-muted">{t('The teaching model uses area-weighted samples and constant density (1.225 kg/m³).', '教学模型采用面积加权采样和恒定密度（1.225 kg/m³）。')}</p>
    <button className="tp-primary">{t('Integrate', '积分')}</button>
    {result && <div className="tp-data-box" role="status">{result.data ? <>
      <strong>{result.data.label}</strong><div className="tp-result">{formatValue(result.data.value)} {result.data.unit}</div>
      {result.data.mean !== undefined && <div>{t('Area-weighted mean', '面积加权平均值')} {formatValue(result.data.mean)} {result.data.meanUnit}</div>}
      <p>{result.data.note}</p>
    </> : result.error}</div>}
  </form>
}

function ExportEditor({ state, change, t, exportFigure }: Pick<Props, 'state' | 'change' | 't' | 'exportFigure'>) {
  const [settings, setSettings] = useState(state.export)
  const [tab, setTab] = useState<'macro' | 'layout'>('macro')
  const [stateText, setStateText] = useState('')
  const [busy, setBusy] = useState(false)
  const next = { ...state, export: settings }
  const script = tab === 'macro' ? generateTecplotMacro(next) : generateTecplotLayout(next)
  async function download(format = settings.format) {
    setBusy(true)
    setStateText('')
    try {
      await exportFigure({ ...next, export: { ...settings, format } })
      change({ export: settings })
      setStateText(t('Download prepared', '已生成下载') + ' · ' + format)
    } catch (error) {
      setStateText((error as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return <form className="tp-form" onSubmit={(event) => { event.preventDefault(); void download() }}>
    <div className="tp-fields">
      <Select label={t('Format', '格式')} value={settings.format} values={exportFormats} onChange={(format) => setSettings({ ...settings, format })} />
      <Numeric label="DPI" value={settings.dpi} min={72} max={1200} step={1} onChange={(dpi) => setSettings({ ...settings, dpi })} />
      <Numeric label={t('Width [in]', '图宽 [in]')} value={settings.widthIn} min={2} max={10} onChange={(widthIn) => setSettings({ ...settings, widthIn })} />
      <label className="tp-field">{t('File basename', '文件名')}<input value={settings.basename} maxLength={80}
        onChange={(event) => setSettings({ ...settings, basename: event.target.value })} /></label>
    </div>
    <p className="tp-muted">{t('PNG width', 'PNG 像素宽')} {formatValue(Math.round(settings.dpi * settings.widthIn))} px · {t('EPS/PDF use Latin vector text. The .lay output is a frame-style snippet.', 'EPS/PDF 使用拉丁矢量文字，.lay 输出为绘图样式片段。')}</p>
    <div className="tp-dialog-buttons">
      <button type="button" aria-pressed={tab === 'macro'} onClick={() => setTab('macro')}>Macro (.mcr)</button>
      <button type="button" aria-pressed={tab === 'layout'} onClick={() => setTab('layout')}>Layout snippet (.lay)</button>
    </div>
    <pre aria-label={t('Script preview', '脚本预览')}>{script}</pre>
    <div className="tp-dialog-buttons">
      <button className="tp-primary" disabled={busy}>{t('Download', '下载')} {settings.format}</button>
      <button type="button" disabled={busy || !Number.isFinite(settings.dpi * settings.widthIn)} onClick={() => {
        downloadTecplotFile(exportFileStem(settings.basename) + (tab === 'macro' ? '.mcr' : '.lay'), script)
        setStateText(t('Script download prepared', '脚本已生成'))
      }}>{t('Download script', '下载脚本')}</button>
    </div>
    <output role="status">{stateText}</output>
  </form>
}

function ContourEditor({ state, draft, setDraft, t, axes }: {
  state: TecplotState; draft: TecplotState; setDraft: (patch: Partial<TecplotState>) => void; t: Translate; axes: boolean
}) {
  const { contour } = draft
  const patch = (values: Partial<ContourSettings>) => setDraft({ contour: { ...contour, ...values } })
  return <div className="tp-fields">
    {!axes && <>
      <Select label={t('Variable', '变量')} values={availableVariables(state.equations)} value={contour.variable}
        onChange={(variable) => {
          const preset = contourPresets[variable as keyof typeof contourPresets]
          if (preset) return patch({ variable, ...preset })
          const { min, max } = zoneStatistics('Fluid_Domain', variable, state.equations, state.time)
          patch({ variable, min: Number.isFinite(min) ? min : 0, max: Number.isFinite(max) && max > min ? max : (Number.isFinite(min) ? min + 1 : 1) })
        }} />
      <Select label={t('Colormap', '色图')} values={colorMaps} value={contour.colorMap} onChange={(colorMap) => patch({ colorMap })} />
      <Numeric label={t('Levels', '分级数')} value={contour.levels} min={2} max={64} step={1} onChange={(levels) => patch({ levels })} />
      <Select label={t('Distribution', '色彩分布')} values={['Continuous', 'Banded'] as const}
        value={contour.banded ? 'Banded' : 'Continuous'} onChange={(mode) => patch({ banded: mode === 'Banded' })} />
      <Numeric label={t('Minimum', '最小值')} value={contour.min} onChange={(min) => patch({ min })} />
      <Numeric label={t('Maximum', '最大值')} value={contour.max} onChange={(max) => patch({ max })} />
    </>}
    <Select label={t('Legend placement', '色标位置')} values={['Left', 'Right'] as const} value={contour.legendPosition}
      onChange={(legendPosition) => patch({ legendPosition })} />
    <Numeric label={t('Legend font size', '色标字号')} value={contour.legendFont} min={8} max={20} step={1}
      onChange={(legendFont) => patch({ legendFont })} />
    <Toggle label={t('Show legend', '显示色标')} checked={contour.legend} onChange={(legend) => patch({ legend })} />
    {axes && <Toggle label={t('Show axes', '显示坐标轴')} checked={draft.axes} onChange={(value) => setDraft({ axes: value })} />}
  </div>
}

function CoordinateInputs({ title, point, onChange }: { title: string; point: Point; onChange: (point: Point) => void }) {
  const limits = { x: [domain.xMin, domain.xMax], y: [domain.yMin, domain.yMax], z: [-domain.span / 2, domain.span / 2] }
  return <fieldset className="tp-coordinates"><legend>{title}</legend>
    {(['x', 'y', 'z'] as const).map((axis) => <Numeric key={axis} label={title + ' ' + axis.toUpperCase() + ' [m]'}
      value={point[axis]} min={limits[axis][0]} max={limits[axis][1]} onChange={(value) => onChange({ ...point, [axis]: value })} />)}
  </fieldset>
}

function WorkspaceEditor({ id, state, change, close, t, playing, setPlaying }: Omit<Props, 'exportFigure'>) {
  const [draft, setState] = useState(state)
  const [error, setError] = useState('')
  const setDraft = (patch: Partial<TecplotState>) => { setError(''); setState((old) => ({ ...old, ...patch })) }
  const variables = availableVariables(state.equations)
  const patchProfile = (patch: Partial<ExtractProfile>) => setDraft({ profile: { ...draft.profile, ...patch } })
  const { slice, iso, stream, export: exportSettings } = draft
  const [selectedFiles, setSelectedFiles] = useState(draft.dataset.sourceFiles)
  const extension = { 'Tecplot SZPLT': '.szplt', Fluent: '.cas,.dat,.h5', CGNS: '.cgns' }[draft.dataset.loader]
  let content: ReactNode
  let button = t('Apply', '应用')
  let apply: () => Partial<TecplotState>
  switch (id) {
    case 'load':
      button = t('Load teaching case', '载入教学算例')
      content = <>
        <div className="tp-fields">
          <Select label={t('Data loader', '数据加载器')} value={draft.dataset.loader} values={loaders} onChange={(loader) => {
            setSelectedFiles([])
            setDraft({ dataset: { ...draft.dataset, loader, variableLocation: loader === 'Fluent' ? 'Cell-centered' : 'Native' } })
          }} />
          <label className="tp-field">{t('Local file (reference)', '本地文件（参考）')}
            <input key={draft.dataset.loader} type="file" accept={extension} multiple={draft.dataset.loader === 'Fluent'}
              onChange={(event) => setSelectedFiles(Array.from(event.target.files ?? [], ({ name }) => name.slice(0, 260)).slice(0, 8))} />
          </label>
          {draft.dataset.loader === 'Fluent' && <Select label={t('Variable location (lesson)', '变量位置（教学）')}
            value={draft.dataset.variableLocation} values={variableLocations}
            onChange={(variableLocation) => setDraft({ dataset: { ...draft.dataset, variableLocation } })} />}
        </div>
        <div className="tp-data-box"><strong>airfoil_cylinder_flow.szplt</strong><p>{zoneNames.join(' · ')}</p></div>
        <p>{t('The lesson loads an embedded analytic field. Loader and chosen filenames describe the real workflow.', '本课载入内置解析场，加载器和所选文件名用于演示真实工作流。')}</p>
        {selectedFiles.length > 0 && <p>{selectedFiles.join(' + ')}</p>}
      </>
      apply = () => ({ ...initialTecplotCase(), language: state.language, guide: state.guide, notes: state.notes,
        annotation: state.annotation, export: exportSettings,
        dataset: { ...draft.dataset, sourceFiles: selectedFiles } })
      break
    case 'zones':
      content = <div className="tp-table-scroll"><table className="tp-table"><thead><tr>
        <th>Zone</th><th>{t('Active', '激活')}</th><th>Mesh</th><th>Contour</th><th>Scatter</th><th>{t('Translucency', '半透明')} %</th>
      </tr></thead><tbody>{zoneNames.map((zone) => <tr key={zone}><th scope="row">{zone}</th>
        {(['visible', 'mesh', 'contour', 'scatter'] as const).map((key) => <td key={key}>
          <input type="checkbox" aria-label={zone + ' ' + key} checked={draft.zones[zone][key]}
            onChange={(event) => setDraft({ zones: { ...draft.zones, [zone]: { ...draft.zones[zone], [key]: event.target.checked } } })} />
        </td>)}
        <td><input type="number" required min="0" max="90" value={Number.isNaN(draft.zones[zone].translucency) ? '' : draft.zones[zone].translucency}
          aria-label={zone + ' translucency'} onChange={(event) => setDraft({
            zones: { ...draft.zones, [zone]: { ...draft.zones[zone], translucency: event.target.valueAsNumber } },
          })} /></td>
      </tr>)}</tbody></table></div>
      apply = () => ({ zones: draft.zones })
      break
    case 'contour':
    case 'axes':
      content = <ContourEditor state={state} draft={draft} setDraft={setDraft} t={t} axes={id === 'axes'} />
      apply = () => { contourLevelBands(draft.contour); return { contour: draft.contour, axes: draft.axes } }
      break
    case 'slice': {
      const range = slice.axis === 'X' ? [domain.xMin, domain.xMax] : slice.axis === 'Y'
        ? [domain.yMin, domain.yMax] : [-domain.span / 2, domain.span / 2]
      content = <div className="tp-fields">
        <Select label={t('Normal axis', '法向轴')} values={['X', 'Y', 'Z'] as const} value={slice.axis}
          onChange={(axis) => setDraft({ slice: { ...slice, axis, position: axis === 'X' ? 2.4 : 0 } })} />
        <Numeric label={t('Position [m]', '位置 [m]')} value={slice.position} min={range[0]} max={range[1]}
          onChange={(position) => setDraft({ slice: { ...slice, position } })} />
        <Toggle label={t('Show slice', '显示截面')} checked={slice.enabled} onChange={(enabled) => setDraft({ slice: { ...slice, enabled } })} />
      </div>
      apply = () => ({ slice })
      break
    }
    case 'iso':
      content = <div className="tp-fields">
        <Select label={t('Variable', '变量')} values={variables} value={iso.variable} onChange={(variable) => setDraft({ iso: { ...iso, variable } })} />
        <Numeric label={t('Iso-value', '等值')} value={iso.value} onChange={(value) => setDraft({ iso: { ...iso, value } })} />
        <Toggle label={t('Show iso-surface', '显示等值面')} checked={iso.enabled} onChange={(enabled) => setDraft({ iso: { ...iso, enabled } })} />
      </div>
      apply = () => ({ iso })
      break
    case 'stream':
      content = <>
        <CoordinateInputs title="Seed" point={stream.seed} onChange={(seed) => setDraft({ stream: { ...stream, seed } })} />
        <div className="tp-fields">
          <Numeric label={t('Seed count', '种子数')} value={stream.count} min={1} max={21} step={1} onChange={(count) => setDraft({ stream: { ...stream, count } })} />
          <Toggle label={t('Show streamtraces', '显示流线')} checked={stream.enabled} onChange={(enabled) => setDraft({ stream: { ...stream, enabled } })} />
        </div>
      </>
      apply = () => ({ stream })
      break
    case 'vector':
      content = <div className="tp-fields">
        <Numeric label={t('Sample spacing', '采样间隔')} value={draft.vector.spacing} min={2} max={10} step={1}
          onChange={(spacing) => setDraft({ vector: { ...draft.vector, spacing } })} />
        <Numeric label={t('Arrow scale', '箭头缩放')} value={draft.vector.scale} min={0.2} max={3}
          onChange={(scale) => setDraft({ vector: { ...draft.vector, scale } })} />
        <Toggle label={t('Show vectors', '显示矢量')} checked={draft.layers.vector}
          onChange={(vector) => setDraft({ layers: { ...draft.layers, vector } })} />
      </div>
      apply = () => ({ vector: draft.vector, layers: { ...state.layers, vector: draft.layers.vector } })
      break
    case 'extract':
      button = t('Extract to XY Zone', '提取到 XY 区')
      content = <>
        <div className="tp-fields">
          <Select label={t('Profile preset', '曲线预设')} value={draft.profile.kind}
            values={Object.keys(profilePresets) as ExtractProfile['kind'][]} onChange={(kind) => setDraft({ profile: structuredClone(profilePresets[kind]) })} />
          <Numeric label={t('Samples', '采样点')} value={draft.profile.samples} min={2} max={401} step={1} onChange={(samples) => patchProfile({ samples })} />
        </div>
        {draft.profile.kind !== 'Chord Cp' && <>
          {draft.profile.kind === 'Custom Polyline' && <Select label={t('Variable', '变量')} value={draft.profile.variable} values={variables}
            onChange={(variable) => patchProfile({ variable })} />}
          <CoordinateInputs title="Start" point={draft.profile.start} onChange={(start) => patchProfile({ start })} />
          <CoordinateInputs title="End" point={draft.profile.end} onChange={(end) => patchProfile({ end })} />
        </>}
      </>
      apply = () => {
        const { start, end, kind } = draft.profile
        if (kind !== 'Chord Cp' && (!inDomain(start) || !inDomain(end) ||
          (start.x === end.x && start.y === end.y && start.z === end.z) || (kind === 'Wake U/U_inf' && start.y === end.y))) {
          throw new Error(t('Specify a nonzero line inside the domain with a varying profile coordinate.', '请输入域内长度大于零且横轴坐标变化的线段。'))
        }
        if (!extractXY(draft.profile, state.equations, state.time).series.some((series) => series.points.some(({ y }) => Number.isFinite(y)))) {
          throw new Error(t('The extraction contains no valid fluid samples.', '此提取线段没有有效流体样点。'))
        }
        return { profile: draft.profile, extracted: true, frameMode: 'Tile Contour + XY Line' }
      }
      break
    case 'frame':
      content = <Select label={t('Frame layout', '多帧布局')} values={frameModes} value={draft.frameMode}
        onChange={(frameMode) => setDraft({ frameMode })} />
      apply = () => ({ frameMode: draft.frameMode })
      break
    case 'caption':
      content = <label className="tp-field">{t('Figure caption', '图内注释')}<input value={draft.caption} maxLength={72}
        onChange={(event) => setDraft({ caption: event.target.value })} /></label>
      apply = () => ({ caption: draft.caption })
      break
    case 'animate':
      content = <>
        <Numeric label={t('Time [s]', '时间 [s]')} value={draft.time} min={0} max={6} step={0.1} onChange={(time) => setDraft({ time })} />
        <div className="tp-dialog-buttons">
          <button type="button" onClick={() => setDraft({ time: clamp(Math.round((draft.time - 0.1) * 10) / 10, 0, 6) })}>{t('Previous time', '上一时刻')}</button>
          <button type="button" onClick={() => setDraft({ time: clamp(Math.round((draft.time + 0.1) * 10) / 10, 0, 6) })}>{t('Next time', '下一时刻')}</button>
          <button type="button" disabled={!Number.isFinite(draft.time)} onClick={() => {
            if (!playing) { change({ time: draft.time }); close() }
            setPlaying(!playing)
          }}>{playing ? t('Pause', '暂停') : t('Play', '播放')}</button>
        </div>
      </>
      apply = () => ({ time: draft.time })
      break
    default:
      return null
  }
  function submit(event: FormEvent) {
    event.preventDefault()
    try { change(apply()); close() }
    catch (failure) { setError((failure as Error).message) }
  }
  return <form className="tp-form" onSubmit={submit}>
    {content}
    {error && <div role="alert" className="tp-error">{error}</div>}
    <div className="tp-dialog-buttons"><button className="tp-primary">{button}</button>
      <button type="button" onClick={close}>{t('Cancel', '取消')}</button></div>
  </form>
}

export function TecplotModalDialogs(props: Props) {
  const { id, close, t } = props
  const initialFocus = useRef<HTMLButtonElement>(null)
  useEffect(() => { initialFocus.current?.focus() }, [])
  const title = id === 'disclaimer' ? t(...dialogTitles[id]) : dialogTitles[id][0]
  return <div className="tp-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) close() }}>
    <section className="tp-modal" role="dialog" aria-label={title} aria-modal="true" onKeyDown={(event) => {
      if (event.key === 'Escape') close()
      if (event.key !== 'Tab') return
      const nodes = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), select, textarea, a[href]'))
      const first = nodes[0], last = nodes.at(-1)
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }}>
      <header className="tp-modal-title"><h2>{t(...dialogTitles[id])}</h2>
        <button type="button" ref={initialFocus} aria-label="Close dialog" onClick={close}>×</button></header>
      <div className="tp-modal-content">
        {id === 'disclaimer' ? <>
          <p>{t('An independent, open-source CFD post-processing lesson. Tecplot is identified for learning purposes.', '这是独立开源的 CFD 后处理教学模拟，Tecplot 名称用于指明学习对象。')}</p>
          <p>{t('Engineering values come from an analytic teaching field. Layout and macro snippets require a matching dataset and verification in Tecplot.', '工程数值来自解析教学场。布局和宏片段需配合对应数据集，并在 Tecplot 中核验。')}</p>
          <button className="tp-primary" onClick={close}>{t('Close', '关闭')}</button>
        </> : id === 'equations' ? <EquationEditor {...props} />
          : id === 'integration' ? <IntegrationEditor {...props} />
          : id === 'export' ? <ExportEditor {...props} />
          : <WorkspaceEditor {...props} />}
      </div>
    </section>
  </div>
}
