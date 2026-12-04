import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { estimateStarCcm } from '../calculators/starccmEstimate'
import { fieldNames, fluentComparison, reportNames } from '../knowledge/starccmLesson'
import { fieldIds, reportIds } from '../models/starccmLesson'
import type { Language, StarCcmCase, TextPair } from '../models/starccmLesson'
import { CheckField, FluidFields, MeshFields, NumberField, Readouts, SelectField, SolidFields, StoppingFields } from './StarCcmControls'
import { label } from './starccmLanguage'
import type { CaseEdit } from './starccmRuntime'
import { PrismSection } from './StarCcmViewport'

export type DialogId = 'assign' | 'mesh' | 'physics' | 'field' | 'reports' | 'stopping' | 'comparison' | 'disclaimer' | 'reset'

const titles: Record<DialogId, TextPair> = {
  assign: ['Assign Parts to Regions', '分配区域与流固交界面'],
  mesh: ['Automated Mesh Pipeline', '自动网格流程'],
  physics: ['Select Models', '选择物理模型'],
  field: ['Field Functions Editor', '场函数编辑器'],
  reports: ['Reports & Stopping Criteria Manager', '报告与停止判据管理'],
  stopping: ['Stopping Criteria', '停止判据'],
  comparison: ['STAR-CCM+ vs Fluent', 'Fluent 概念对照'],
  disclaimer: ['Teaching Disclaimer', '教学复刻声明'],
  reset: ['New / Reset Case', '新建并重置算例'],
}

interface Props {
  id: DialogId
  model: StarCcmCase
  language: Language
  initialSolid?: boolean
  onClose: () => void
  onEdit: (edit: CaseEdit) => void
}

export function StarCcmModalDialogs(props: Props) {
  const { id, model, language, initialSolid, onClose, onEdit } = props
  const ref = useRef<HTMLDialogElement>(null)
  const [coupled, setCoupled] = useState(model.assigned ? model.interfaceEnabled : true)
  const [mesh, setMesh] = useState(model.mesh)
  const [fluid, setFluid] = useState(model.fluid)
  const [solid, setSolid] = useState(model.solid)
  const [selectSolid, setSelectSolid] = useState(Boolean(initialSolid))
  const [field, setField] = useState(model.fieldFunction)
  const [reports, setReports] = useState(model.reports)
  const [stopping, setStopping] = useState(model.stopping)
  const [criteriaTab, setCriteriaTab] = useState(id === 'stopping')
  const t = (pair: TextPair) => label(language, pair)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const priorFocus = document.activeElement
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
    dialog.focus()
    return () => {
      if (typeof dialog.close === 'function' && dialog.open) dialog.close()
      else dialog.removeAttribute('open')
      if (priorFocus instanceof HTMLElement && priorFocus.isConnected) priorFocus.focus()
    }
  }, [])

  function apply(edit: CaseEdit) {
    onEdit(edit)
    onClose()
  }

  let body: ReactNode
  let actions: ReactNode
  switch (id) {
    case 'assign':
      body = <>
        <p>{t(['Assign each named body to its solver region, then pair the matching wet surfaces.', '将两个几何体分别分配到求解区域，再配对两侧湿壁。'])}</p>
        {!model.imported && <p className="scc-alert">{t(['Import Sample Parts before assigning regions.', '请先载入示例零部件。'])}</p>}
        <table><thead><tr><th>{t(['Input Part', '输入几何体'])}</th><th>{t(['Target Region', '目标区域'])}</th><th>{t(['Continuum', '连续体'])}</th></tr></thead>
          <tbody><tr><td>Coolant_Path</td><td>Fluid_Coolant</td><td>Fluid_Physics</td></tr><tr><td>Al_Cold_Plate</td><td>Solid_AlPlate</td><td>Solid_Physics</td></tr></tbody>
        </table>
        <CheckField title={t(['Create CHT Contact Interface', '建立 CHT 接触交界面'])} checked={coupled} change={setCoupled} />
        <Readouts rows={[[t(['Fluid side', '流体侧']), 'Fluid_Coolant / Coolant Walls'], [t(['Solid side', '固体侧']), 'Solid_AlPlate / Channel Contact'],
          [t(['Thermal connection', '热连接']), coupled ? t(['Coupled', '耦合']) : t(['Disabled', '已停用'])]]} />
      </>
      actions = <button className="scc-primary" type="button" disabled={!model.imported} onClick={() => apply({ kind: 'assign', coupled })}>{t(['Assign Regions', '分配区域'])}</button>
      break
    case 'mesh': {
      const estimate = estimateStarCcm({ ...model, mesh })
      body = <div className="scc-modal-split">
        <div><h3>{t(['Pipeline settings', '网格流程设置'])}</h3><MeshFields mesh={mesh} change={setMesh} language={language}/></div>
        <div><h3>{t(['Live estimate · channel section', '实时估算 · 流道截面'])}</h3>
          <PrismSection mesh={mesh}/>
          <Readouts rows={[[t(['Surface faces', '表面单元']), estimate.surfaceCells.toLocaleString()],
            [t(['Volume cells', '体单元']), estimate.volumeCells.toLocaleString()],
            [t(['First prism thickness', '首层厚度']), estimate.firstLayer.toFixed(3) + ' mm'], ['y+', estimate.yPlus.toFixed(2)],
            [t(['Opposing stack / gap', '两侧棱柱层 / 流道间隙']), (estimate.thicknessRatio * 100).toFixed(0) + '%'],
            [t(['Core / final prism', '核心尺寸 / 末层厚度']), estimate.transition.toFixed(1)],
            [t(['Skewness angle', '偏斜角']), estimate.skewnessAngle.toFixed(1) + '°'],
            [t(['Cell quality proxy', '单元质量估算']), estimate.cellQuality.toFixed(2)]]}/>
          {estimate.thicknessRatio >= 0.8 && <p className="scc-alert">{t(['Opposing prism stacks occupy most of the channel gap.', '两侧棱柱层已占据大部分流道间隙。'])}</p>}
        </div>
      </div>
      actions = <>
        <button type="button" disabled={!model.imported} onClick={() => {
          onEdit({ kind: 'mesh', value: mesh })
          onEdit({ kind: 'surface' })
          onEdit({ kind: 'volume' })
          onClose()
        }}>{t(['Apply & Execute Mesh', '应用并执行网格'])}</button>
        <button className="scc-primary" type="button" onClick={() => apply({ kind: 'mesh', value: mesh })}>{t(['Apply Mesh Settings', '应用网格设置'])}</button>
      </>
      break
    }
    case 'physics': {
      const models = selectSolid
        ? [solid.space, solid.time, solid.material, ...(solid.energy ? ['Solid Energy'] : [])]
        : [fluid.space, fluid.time, fluid.material, fluid.flow, fluid.equationOfState, fluid.viscousRegime,
          ...(fluid.viscousRegime === 'Turbulent' ? [fluid.turbulence] : []), ...(fluid.energy ? ['Fluid Energy'] : []), ...(fluid.gravity ? ['Gravity'] : [])]
      body = <>
        <div className="scc-model-selector">
          <nav aria-label="Physics Continua">
            <h3>{t(['Continua', '连续体'])}</h3>
            <button type="button" aria-pressed={!selectSolid} onClick={() => setSelectSolid(false)}>Fluid_Physics</button>
            <button type="button" aria-pressed={selectSolid} onClick={() => setSelectSolid(true)}>Solid_Physics</button>
          </nav>
          <div><h3>{t(['Available models', '可选模型'])}</h3>
            {selectSolid ? <SolidFields solid={solid} change={setSolid} language={language}/>
              : <FluidFields fluid={fluid} change={setFluid} language={language}/>}
          </div>
          <aside><h3>{t(['Enabled models', '已选模型'])}</h3>
            <ul>{models.map((name) => <li key={name}>{name}</li>)}</ul>
          </aside>
        </div>
        {(fluid.time !== solid.time || !fluid.energy || !solid.energy) && <p className="scc-alert">{t(['For CHT, use matching time models and enable Energy in both continua.', '共轭传热要求两侧时间模型一致且都启用能量。'])}</p>}
        {fluid.time === 'Implicit Unsteady' && solid.time === 'Implicit Unsteady' && <p className="scc-alert">{t(['Select Steady before running this lesson.', '运行本练习前请选择稳态。'])}</p>}
        <p>{t(['The constant-density pressure-drop preview omits hydrostatic effects. Turbulence families are configuration choices in this teaching model.', '定密度压降估算忽略静水压影响；湍流模型选项用于教学配置练习。'])}</p>
      </>
      actions = <button className="scc-primary" type="button" onClick={() => apply({ kind: 'models', fluid, solid })}>{t(['Apply Models', '应用模型'])}</button>
      break
    }
    case 'field':
      body = <div className="scc-modal-split">
        <div>
          <h3>{t(['Built-in scalar fields', '内置标量场'])}</h3>
          <Readouts rows={fieldIds.map((name) => [t(fieldNames[name]), { temperature: '$Temperature (°C)', velocity: '$VelocityMagnitude (m/s)', pressure: '$StaticPressure (Pa)' }[name]])}/>
          <p>{t(['Use a constant offset in the source field units. The applied function becomes the active scalar field.', '用源场的单位设置常数偏移量。应用后此函数将成为标量场景的显示变量。'])}</p>
        </div>
        <div>
          <h3>{t(['User Field Function', '用户场函数'])}</h3>
          <label className="scc-field"><span>{t(['Function Name', '函数名称'])}</span><input value={field.name} maxLength={56} onChange={(event) => setField({ ...field, name: event.currentTarget.value })}/></label>
          <SelectField title={t(['Source Field', '源场'])} value={field.source} options={fieldIds.map((name) => [name, t(fieldNames[name])] as const)}
            change={(source) => setField({ ...field, source })}/>
          <NumberField title={t(['Offset', '偏移量'])} field="offset" value={field.offset} change={(offset) => setField({ ...field, offset })}/>
          <output className="scc-definition">{'$' + fieldNames[field.source][0].replaceAll(' ', '')} {field.offset < 0 ? '−' : '+'} {Math.abs(field.offset)}</output>
        </div>
      </div>
      actions = <button className="scc-primary" type="button" disabled={!field.name.trim()}
        onClick={() => apply({ kind: 'field', value: { ...field, name: field.name.trim() } })}>{t(['Apply Field Function', '应用场函数'])}</button>
      break
    case 'reports':
    case 'stopping':
      body = <>
        <div className="scc-dialog-tabs" role="group" aria-label="Manager panels">
          <button type="button" aria-pressed={!criteriaTab} onClick={() => setCriteriaTab(false)}>{t(['Reports & Monitors', '报告与监视器'])}</button>
          <button type="button" aria-pressed={criteriaTab} onClick={() => setCriteriaTab(true)}>{t(['Stopping Criteria', '停止判据'])}</button>
        </div>
        {criteriaTab ? <StoppingFields reports={reports} stopping={stopping} change={setStopping} language={language}/> :
          <table><thead><tr><th>{t(['Report definition', '报告定义'])}</th><th>{t(['Enable', '启用'])}</th><th>{t(['Sample per iteration', '逐步采样'])}</th></tr></thead><tbody>
            {reportIds.map((name) => <tr key={name}><td>{t(reportNames[name])}</td>
              <td><CheckField title={t(['Report', '报告']) + ' · ' + t(reportNames[name])} checked={reports.enabled[name]} change={(enabled) => setReports({ ...reports, enabled: { ...reports.enabled, [name]: enabled } })}/></td>
              <td><CheckField title={t(['Monitor', '监视器']) + ' · ' + t(reportNames[name])} checked={reports.monitored[name]} disabled={!reports.enabled[name]}
                change={(enabled) => setReports({ ...reports, monitored: { ...reports.monitored, [name]: enabled } })}/></td></tr>)}
          </tbody></table>}
      </>
      actions = <button className="scc-primary" type="button" onClick={() => apply({ kind: 'reports', reports, stopping })}>{t(['Apply Reports & Criteria', '应用报告和判据'])}</button>
      break
    case 'comparison':
      body = <table><thead><tr><th>STAR-CCM+</th><th>Fluent</th><th>{t(['Workflow relationship', '工作流关系'])}</th></tr></thead>
        <tbody>{fluentComparison.map((row) => <tr key={row.star}><td>{row.star}</td><td>{row.fluent}</td><td>{t(row.note)}</td></tr>)}</tbody>
      </table>
      break
    case 'disclaimer':
      body = <div className="scc-disclaimer">
        <p>{t(['CFD Assistant is an independent, open-source teaching simulation with an original interface. Simcenter STAR-CCM+ is a product of Siemens Digital Industries Software.', 'CFD Assistant 是采用独立界面设计的开源教学模拟。Simcenter STAR-CCM+ 是 Siemens Digital Industries Software 的产品。'])}</p>
        <p>{t(['Cell counts, residuals, contour fields and engineering outputs come from schematic teaching models. The sample name identifies the case and the downloadable formats are teaching JSON and CSV.', '网格单元数、残差、场分布和工程量来自示意教学模型。算例名称用于标识课程，可下载教学 JSON 和 CSV。'])}</p>
        <p>{t(['TODO for engineering use: calibrate the coolant properties and heat-transfer model and validate the mesh, conservation and outputs with a CFD solver and measurements.', '工程应用 TODO：校核冷却液物性和传热模型，并用 CFD 求解器及实验验证网格、守恒和输出量。'])}</p>
      </div>
      break
    case 'reset':
      body = <p>{t(['Reset the browser workspace to the initial case and clear its mesh and iteration history.', '将浏览器工作区恢复为初始算例并清除当前网格和迭代历史。'])}</p>
      actions = <button className="scc-primary" type="button" onClick={() => apply({ kind: 'reset' })}>{t(['Reset Case', '重置算例'])}</button>
      break
  }

  return <dialog ref={ref} className="scc-dialog" aria-label={t(titles[id])} tabIndex={-1}
    onCancel={(event) => { event.preventDefault(); onClose() }}
    onKeyDown={(event) => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose() } }}>
    <header><div><span>CFD Assistant</span><h2>{t(titles[id])}</h2></div>
      <button type="button" aria-label={t(['Close dialog', '关闭对话框'])} onClick={onClose}>×</button></header>
    <div className="scc-dialog-content">{body}</div>
    <footer><button type="button" onClick={onClose}>{actions ? t(['Cancel', '取消']) : t(['Close', '关闭'])}</button>{actions}</footer>
  </dialog>
}

