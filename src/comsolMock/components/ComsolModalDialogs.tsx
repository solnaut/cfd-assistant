import { useEffect, useId, useRef, useState } from 'react'
import { EngineeringChart } from '../../components/EngineeringChart'
import type { BusbarEstimate } from '../../calculators/comsolBusbarEstimate'
import { comsolDeclaration, comsolEntities, parameterInfo } from '../../knowledge/comsolLesson'
import { dimensions, parameterKeys, studies, type ComsolLanguage, type ComsolModel, type Study } from '../../models/comsolLesson'
import { backstage, builderFields, fields, materialGroups, preferences, shareFields } from '../comsolDialogData'
import { builderTabs, fileTabs, materialTabs, physicsTabs, preferenceTabs, shareTabs, solverTabs, statisticsTabs } from '../comsolRibbonData'
import { ComsolFields, type FieldBinding } from './ComsolFields'
import { MaterialContents, SolverSettings } from './ComsolSettingsPane'
import { ComsolModelWizard, PhysicsPicker } from './ComsolModelWizard'
import { ComsolTabs } from './ComsolTabs'

export interface ModalState { kind: string; tab?: string }
const titles: Record<string, string> = {
  file: 'File workspace', wizard: 'Model Wizard', preferences: 'Preferences', physics: 'Add Physics / Add Multiphysics',
  material: 'Material Browser', statistics: 'Mesh Statistics', solver: 'Solver Settings', builder: 'Application Builder',
  share: 'Export / Report', shortcuts: 'Shortcuts', declaration: '教学复刻声明', component: 'Add Component',
  functions: 'Functions', couplings: 'Component Couplings', selections: 'Selections', windows: 'Windows', measure: 'Measure',
  'study-dialog': 'Add Study', color: 'Color Table', addons: 'Add-in Libraries', 'import-cad': 'CAD preview',
  'import-mesh': 'Mesh preview', 'import-data': 'Data preview', 'import-json': 'Import Teaching JSON',
}

export function ComsolModalDialogs({ modal, model, estimate, language, close, execute, binding, defaults, update, done, importFile, method, commandMessage }: {
  modal: ModalState; model: ComsolModel; estimate: BusbarEstimate; language: ComsolLanguage; close: () => void;
  execute: (action: string, label: string) => void; binding: FieldBinding; defaults: FieldBinding; update: (patch: Partial<ComsolModel>) => void;
  done: (dimension: ComsolModel['dimension'], physics: string[], study: Study) => void; importFile: (file: File, kind: string) => Promise<string>; method: string[];
  commandMessage: string;
}) {
  const { kind } = modal
  const resolvedKind = kind === 'multiphysics' ? 'physics' : kind
  const id = useId()
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const [activeTab, setTab] = useState(modal.tab ?? (kind === 'multiphysics' ? physicsTabs[1] : ''))
  const [material, setMaterial] = useState('')
  const [metric, setMetric] = useState('Skewness quality')
  const [importPreview, setImportPreview] = useState('')
  const previewFrame = Math.max(1, Math.min(24, Number(binding.get('share.frame', 1)) || 1))
  const frameCount = Number(binding.get('share.frames', '12'))
  const playing = Boolean(binding.get('share.play', false))
  const [offset, setOffset] = useState(0)
  useEffect(() => {
    if (kind !== 'share' || !playing) return
    const animation = window.setInterval(() => setOffset((i) => i + 1), 170)
    return () => window.clearInterval(animation)
  }, [kind, playing])
  useEffect(() => {
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeRef.current?.focus()
    return () => previous?.focus()
  }, [])

  const tabView = (label: string, tabs: readonly string[], render: (tab: string, index: number) => React.ReactNode, vertical = false) => {
    const tab = tabs.find((name) => name === activeTab) ?? tabs[0]
    return <ComsolTabs label={label} tabs={tabs} current={tab} onChange={setTab} vertical={vertical}>{render(tab, tabs.indexOf(tab))}</ComsolTabs>
  }
  const actionButtons = (options: readonly (readonly [label: string, action: string])[]) => <div className="cs-choice-grid">{options.map(([label, action]) =>
    <button key={label} onClick={() => execute(action, label)}>{label}</button>)}</div>

  const content = () => {
    switch (resolvedKind) {
      case 'file': return tabView('File Backstage', fileTabs, (tab, index) => <><h3>{tab}</h3>{actionButtons(backstage[index])}</>, true)
      case 'wizard': return <ComsolModelWizard initial={modal.tab} done={done} execute={execute} />
      case 'preferences': return tabView('Preferences sections', preferenceTabs, (tab) => <>
        <h3>{tab}</h3><ComsolFields binding={defaults} prefix={'pref.' + tab} specs={preferences[tab as typeof preferenceTabs[number]]} />
        {tab === 'Updates' && Boolean(defaults.get('pref.Updates.notes', false)) && <p>本地发布说明 · {defaults.get('pref.Updates.stream', 'Stable')} · COMSOL 6.3 教学案例</p>}
      </>, true)
      case 'physics': return tabView('Physics library', physicsTabs, (tab) => <PhysicsPicker key={tab} coupling={tab === physicsTabs[1]}
        active={tab === physicsTabs[1] ? model.couplings : model.physics} add={(name) => execute((tab === physicsTabs[1] ? 'couple:' : 'enable:') + name, name)} />)
      case 'material': return tabView('Material library', materialTabs, (tab) => {
        const names = materialGroups[tab as typeof materialTabs[number]]
        const custom = tab === 'User-Defined'
        const name = custom ? String(binding.get('material.custom-name', 'User Material')) : names.includes(material) ? material : names[0]
        return <><h3>{tab}</h3>{custom ? <ComsolFields binding={binding} prefix="material" specs={fields(['custom-name', 'Material name', 'User Material'])} /> :
          <label className="cs-inline-field">Material <select value={name} onChange={(event) => setMaterial(event.target.value)}>{names.map((item) => <option key={item}>{item}</option>)}</select></label>}
          <MaterialContents name={name} binding={custom ? { get: (key, fallback) => binding.get('custom.' + key, fallback), set: (key, value) => binding.set('custom.' + key, value) } : undefined}/>
          <button className="cs-primary" disabled={!name.trim()} onClick={() => execute('mat:' + name.trim(), name)}>Add to Component 1</button></>
      })
      case 'statistics': return tabView('Mesh Statistics sections', statisticsTabs, (tab, i) => <>
        <h3>{tab}</h3>{!model.meshBuilt && <p>预估统计 · Build Mesh 后更新</p>}
        {i === 0 && <dl className="cs-stat-list">{[
          ['Elements', estimate.elements], ['Vertices', estimate.vertices], ['Min Quality', estimate.minQuality.toFixed(3)],
          ['Avg Quality', estimate.averageQuality.toFixed(3)], ['Volume Ratio', (1 / Math.max(1, estimate.elements / 850)).toPrecision(3)],
        ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
        {i === 1 && <><label className="cs-inline-field">Quality measure <select value={metric} onChange={(event) => setMetric(event.target.value)}>
          <option>Skewness quality</option><option>Volume versus length</option><option>Condition number</option></select></label>
          <EngineeringChart title="Quality Histogram" xLabel={metric} yLabel="Elements" series={[{ color: '#2a857c',
            points: Array.from({ length: 9 }, (_, n) => ({ x: (n + 1) / 10, y: Math.round(estimate.elements * Math.exp(-((n - ({ 'Skewness quality': 6, 'Volume versus length': 5, 'Condition number': 4 }[metric] ?? 6)) ** 2) / 4) / 3.5) })) }]} /></>}
        {i === 2 && <table className="cs-table"><thead><tr><th>Domain</th><th>Estimated elements</th></tr></thead><tbody>
          {comsolEntities.filter(({ kind, id }) => kind === 'Domains' && (id !== 'air' || model.physics.includes('Laminar Flow'))).map(({ id, title }, n, all) =>
            <tr key={id}><td>{title}</td><td>{Math.floor(estimate.elements / all.length) + (n < estimate.elements % all.length ? 1 : 0)}</td></tr>)}
        </tbody></table>}
      </>)
      case 'solver': return tabView('Solver sections', solverTabs, (tab) => <><h3>{tab}</h3><SolverSettings tab={tab} model={model} binding={binding} update={update} /></>)
      case 'builder': return tabView('Application Builder sections', builderTabs, (tab, i) => <>
        <h3>{tab}</h3><ComsolFields prefix="app" specs={builderFields[i]} binding={binding} />
        {i === 1 && Boolean(binding.get('app.record', true)) && <pre>{method.join('\n') || 'Record Method to capture actions.'}</pre>}
        {i === 2 && <div className="cs-builder-preview"><h4>{binding.get('app.title', 'Busbar calculator')}</h4>
          <label className="cs-inline-field">{binding.get('app.caption', 'Terminal voltage')} <input type="number" step=".001" value={model.parameters.Vtot}
            onChange={(event) => update({ parameters: { ...model.parameters, Vtot: event.target.valueAsNumber } })} /></label>
          <button onClick={() => execute('compute', 'Compute')}>{binding.get('app.submit', 'Compute')}</button>
          {Boolean(binding.get('app.show', true)) && <p>{estimate.max.toFixed(2)} K · Teaching estimate</p>}</div>}
      </>)
      case 'share': return tabView('Export / Report sections', shareTabs, (tab, i) => <>
        <h3>{tab}</h3><ComsolFields prefix="share" specs={shareFields[i]} binding={binding} />
        {i === 2 && <div className="cs-animation-preview"><div style={{ transform: 'rotate(' + ((previewFrame + offset - 1) % frameCount) * 360 / frameCount + 'deg)' }} /><span>Frame {(previewFrame + offset - 1) % frameCount + 1} / {frameCount}</span></div>}
        <button className="cs-primary" onClick={() => execute('export:' + tab, 'Export ' + tab)}>Export {tab}</button>
      </>)
      case 'shortcuts': return <dl className="cs-stat-list">{[['Ctrl+K', '全站搜索'], ['F8', 'Compute'], ['Esc', '关闭面板'], ['← / →', '切换横向选项卡'], ['↑ / ↓', '切换纵向选项卡']].map(([key, label]) => <div key={key}><dt><kbd>{key}</kbd></dt><dd>{label}</dd></div>)}</dl>
      case 'declaration': return <>{language !== 'en' && <p>{comsolDeclaration.zh}</p>}{language !== 'zh' && <p>{comsolDeclaration.en}</p>}</>
      case 'component': return actionButtons(dimensions.map((dimension) => [dimension, 'add-component:' + dimension]))
      case 'study-dialog': return actionButtons(studies.map((study) => [study, 'study:' + study]))
      case 'functions': return <><p>向当前组件或全局定义添加解析函数、插值表、分段函数或阶跃载荷函数。</p>{actionButtons(['Analytic', 'Interpolation', 'Piecewise', 'Step'].map((name) => [name, 'add:definitions']))}</>
      case 'couplings': return <><p>定义域积分或面平均耦合算子，用于热通量统计、均温监测与约束方程。</p>{actionButtons(['Integration Coupling', 'Average Coupling'].map((name) => [name, 'add:definitions']))}</>
      case 'selections': return <><p>创建显式选择或包围盒选择，将几何域/边界复用于材料、物理场与后处理。</p>{actionButtons(['Explicit Selection', 'Box Selection'].map((name) => [name, 'add:definitions']))}</>
      case 'windows': return actionButtons([['Graphics', 'window:graphics'], ['Settings', 'window:settings'], ['Model Builder', 'window:tree'], ['Messages', 'bottom:Messages'], ['教学说明', 'window:explanation']])
      case 'measure': {
        const { L, wbb, tbb, Vtot } = model.parameters
        const volumeCm3 = (L * wbb * tbb + wbb * wbb * tbb) / 1000
        const areaCm2 = (2 * (L * wbb + L * tbb + wbb * tbb)) / 100
        const crossMm2 = wbb * tbb
        return <dl className="cs-stat-list">
          {parameterKeys.slice(0, 3).map((key) => <div key={key}><dt>{parameterInfo[key].title}</dt><dd>{model.parameters[key]} {parameterInfo[key].unit}</dd></div>)}
          <div><dt>Cross-Section Area (wbb × tbb)</dt><dd>{crossMm2.toFixed(1)} mm²</dd></div>
          <div><dt>Estimated Busbar Volume (TODO)</dt><dd>{volumeCm3.toFixed(2)} cm³</dd></div>
          <div><dt>Estimated Wetted Surface Area (TODO)</dt><dd>{areaCm2.toFixed(2)} cm²</dd></div>
          <div><dt>Applied Terminal Voltage (Vtot)</dt><dd>{Vtot} V (3 titanium bolts)</dd></div>
        </dl>
      }
      case 'color': return <ComsolFields binding={defaults} prefix="pref.Graphics and Plot Windows" specs={preferences['Graphics and Plot Windows']} />
      case 'addons': return <ComsolFields binding={binding} prefix="addon" specs={fields(['metrics', 'Application metrics panel', true], ['palette', 'Application color tools', false])} />
      case 'import-json': case 'import-cad': case 'import-mesh': case 'import-data': return <>
        <label className="cs-inline-field">Choose {kind === 'import-json' ? 'Teaching JSON' : 'preview file'} <input type="file"
          accept={kind === 'import-json' ? '.json' : undefined} onChange={async (event) => {
            const file = event.target.files?.[0]
            if (file) setImportPreview(await importFile(file, kind))
          }} /></label><p role="status">{importPreview}</p>
      </>
      default: return null
    }
  }

  return <div className="cs-dialog-overlay" onClick={(event) => { if (event.target === event.currentTarget) close() }}>
    <div className={'cs-dialog' + (kind === 'file' ? ' cs-backstage' : '')} role="dialog" aria-modal="true" aria-labelledby={id}
      ref={ref} onKeyDown={(event) => {
        if (event.key === 'Escape') { event.stopPropagation(); close() }
        if (event.key !== 'Tab') return
        const focusable = Array.from(ref.current?.querySelectorAll<HTMLElement>('button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), select:not([disabled]), a[href]') ?? [])
        const first = focusable[0], last = focusable.at(-1)
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
      }}>
      <header><h2 id={id}>{titles[resolvedKind] ?? 'Dialog'}</h2><button ref={closeRef} onClick={close} aria-label="Close dialog">×</button></header>
      <div className="cs-dialog-content">{content()}</div>
      {commandMessage && <p className="cs-dialog-feedback" role="status">{commandMessage}</p>}
    </div>
  </div>
}
