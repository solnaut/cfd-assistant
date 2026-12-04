import { useState } from 'react'
import type { ReactNode } from 'react'
import { fieldNames, reportNames } from '../knowledge/starccmLesson'
import { reportUnits } from '../calculators/starccmEstimate'
import { fieldIds, reportIds } from '../models/starccmLesson'
import type { FluidPhysics, Language, MeshSettings, ReportsSettings, SolidPhysics, StarCcmCase, StoppingSettings, TextPair } from '../models/starccmLesson'
import { limits } from './starccmRuntime'

import { label } from './starccmLanguage'

export function NumberField({ title, value, field, change, disabled }: {
  title: string; value: number; field: keyof typeof limits; change: (value: number) => void; disabled?: boolean
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const [min, max, step] = limits[field]
  return <label className="scc-field"><span>{title}</span><input type="number" value={draft ?? value}
    min={min} max={max} step={step} disabled={disabled} aria-invalid={draft !== null &&
      (draft === '' || !Number.isFinite(Number(draft)) || Number(draft) < min || Number(draft) > max || (step === 1 && !Number.isInteger(Number(draft))))}
    onChange={(event) => {
      const next = event.currentTarget.valueAsNumber
      setDraft(event.currentTarget.value)
      if (Number.isFinite(next) && next >= min && next <= max && (step !== 1 || Number.isInteger(next))) change(next)
    }} onBlur={() => setDraft(null)} /></label>
}

export function SelectField<T extends string>({ title, value, options, change, disabled }: {
  title: string; value: T; options: readonly (T | readonly [T, string])[]; change: (value: T) => void; disabled?: boolean
}) {
  return <label className="scc-field"><span>{title}</span><select value={value} disabled={disabled} onChange={(event) => change(event.currentTarget.value as T)}>
    {options.map((option) => typeof option === 'string' ? <option key={option}>{option}</option>
      : <option key={option[0]} value={option[0]}>{option[1]}</option>)}
  </select></label>
}

export function CheckField({ title, checked, change, disabled }: {
  title: string; checked: boolean; change: (checked: boolean) => void; disabled?: boolean
}) {
  return <label className="scc-check"><input type="checkbox" checked={checked} disabled={disabled} onChange={(event) => change(event.currentTarget.checked)} />{title}</label>
}

export function Readouts({ rows }: { rows: readonly (readonly [string, ReactNode])[] }) {
  return <dl className="scc-readouts">{rows.map(([title, value]) => <div key={title}><dt>{title}</dt><dd>{value}</dd></div>)}</dl>
}

export function MeshFields({ mesh, change, language, scope = 'all' }: {
  mesh: MeshSettings; change: (mesh: MeshSettings) => void; language: Language; scope?: 'all' | 'surface' | 'core' | 'prism'
}) {
  const t = (pair: TextPair) => label(language, pair)
  return <>
    {(scope === 'all' || scope === 'surface') && <CheckField title={t(['Surface Remesher', '表面重构器'])} checked={mesh.surfaceRemesher} change={(surfaceRemesher) => change({ ...mesh, surfaceRemesher })} />}
    {(scope === 'all' || scope === 'core') && <SelectField title={t(['Volume Mesher', '体网格器'])} value={mesh.mesher}
      options={['Polyhedral', ['Trimmed', 'Trimmed Cell Mesher']]} change={(mesher) => change({ ...mesh, mesher })} />}
    {(scope === 'all' || scope === 'surface' || scope === 'core') && <NumberField title={t(['Base Size (mm)', '基础尺寸（mm）'])}
      value={mesh.baseSize} field="baseSize" change={(baseSize) => change({ ...mesh, baseSize })} />}
    {(scope === 'all' || scope === 'prism') && <>
      <CheckField title={t(['Prism Layer Mesher', '棱柱层网格器'])} checked={mesh.prismEnabled} change={(prismEnabled) => change({ ...mesh, prismEnabled })} />
      <NumberField title={t(['Prism Layers', '棱柱层数'])} value={mesh.prismLayers} field="prismLayers" disabled={!mesh.prismEnabled} change={(prismLayers) => change({ ...mesh, prismLayers })} />
      <NumberField title={t(['Stretching', '拉伸率'])} value={mesh.prismStretching} field="prismStretching" disabled={!mesh.prismEnabled} change={(prismStretching) => change({ ...mesh, prismStretching })} />
      <NumberField title={t(['Total Prism Thickness (mm)', '棱柱层总厚度（mm）'])} value={mesh.prismThickness} field="prismThickness" disabled={!mesh.prismEnabled} change={(prismThickness) => change({ ...mesh, prismThickness })} />
    </>}
  </>
}

export function FluidFields({ fluid, change, language }: { fluid: FluidPhysics; change: (fluid: FluidPhysics) => void; language: Language }) {
  const t = (pair: TextPair) => label(language, pair)
  return <>
    <Readouts rows={[[t(['Space', '空间']), fluid.space], [t(['Equation of State', '状态方程']), fluid.equationOfState]]} />
    <SelectField title={t(['Time', '时间'])} value={fluid.time} options={['Steady', 'Implicit Unsteady']} change={(time) => change({ ...fluid, time })} />
    <SelectField title={t(['Material', '材料'])} value={fluid.material} options={['Water', 'Water-Glycol']} change={(material) => change({ ...fluid, material })} />
    <SelectField title={t(['Flow', '流动'])} value={fluid.flow} options={['Segregated Flow', 'Coupled Flow']} change={(flow) => change({ ...fluid, flow })} />
    <SelectField title={t(['Viscous Regime', '黏性流态'])} value={fluid.viscousRegime} options={['Laminar', 'Turbulent']} change={(viscousRegime) => change({ ...fluid, viscousRegime })} />
    <SelectField title={t(['Turbulence Model', '湍流模型'])} value={fluid.turbulence} options={['Realizable k-Epsilon', 'SST k-Omega']}
      disabled={fluid.viscousRegime === 'Laminar'} change={(turbulence) => change({ ...fluid, turbulence })} />
    <CheckField title={t(['Fluid Energy', '流体能量'])} checked={fluid.energy} change={(energy) => change({ ...fluid, energy })} />
    <CheckField title={t(['Gravity', '重力'])} checked={fluid.gravity} change={(gravity) => change({ ...fluid, gravity })} />
  </>
}

export function SolidFields({ solid, change, language }: { solid: SolidPhysics; change: (solid: SolidPhysics) => void; language: Language }) {
  const t = (pair: TextPair) => label(language, pair)
  return <>
    <Readouts rows={[[t(['Space', '空间']), solid.space], [t(['Material', '材料']), solid.material], [t(['Conductivity', '导热系数']), '167 W/(m·K)']]} />
    <SelectField title={t(['Time', '时间'])} value={solid.time} options={['Steady', 'Implicit Unsteady']} change={(time) => change({ ...solid, time })} />
    <CheckField title={t(['Solid Energy', '固体能量'])} checked={solid.energy} change={(energy) => change({ ...solid, energy })} />
  </>
}

export function StoppingFields({ reports, stopping, change, language, scope = 'all' }: {
  reports: ReportsSettings; stopping: StoppingSettings; change: (stopping: StoppingSettings) => void; language: Language
  scope?: 'all' | 'maximum' | 'asymptotic'
}) {
  const t = (pair: TextPair) => label(language, pair)
  const available = reports.enabled[stopping.monitor] && reports.monitored[stopping.monitor]
  return <>
    {scope !== 'asymptotic' && <NumberField title={t(['Maximum Steps', '最大迭代步'])} field="maxSteps" value={stopping.maxSteps} change={(maxSteps) => change({ ...stopping, maxSteps })} />}
    {scope !== 'maximum' && <>
      <CheckField title={t(['Asymptotic Criterion', '渐近判据'])} checked={stopping.asymptotic} change={(asymptotic) => change({ ...stopping, asymptotic })} />
      <SelectField title={t(['Criteria Monitor', '判据监视量'])} value={stopping.monitor}
        options={reportIds.map((id) => [id, t(reportNames[id])] as const)} disabled={!stopping.asymptotic} change={(monitor) => change({ ...stopping, monitor })} />
      <NumberField title={t(['Window (samples)', '窗口（样本数）'])} field="window" value={stopping.window} disabled={!stopping.asymptotic} change={(window) => change({ ...stopping, window })} />
      <NumberField title={t(['Tolerance', '容差']) + ' (' + reportUnits[stopping.monitor] + ')'} field="tolerance" value={stopping.tolerance}
        disabled={!stopping.asymptotic} change={(tolerance) => change({ ...stopping, tolerance })} />
      {stopping.asymptotic && !available && <p className="scc-alert">{t(['Enable the selected report and its monitor to apply this criterion.', '请启用所选报告及其监视器后再使用该判据。'])}</p>}
    </>}
  </>
}

export function ScalarField({ model, language, change }: {
  model: StarCcmCase; language: Language; change: (value: StarCcmCase['scalarField']) => void
}) {
  return <SelectField title={label(language, ['Field Function', '场函数'])} value={model.scalarField}
    options={[...fieldIds.map((id) => [id, label(language, fieldNames[id])] as const), ['custom', model.fieldFunction.name]]}
    change={change} />
}

