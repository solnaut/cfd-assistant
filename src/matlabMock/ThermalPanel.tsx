import { useLayoutEffect, useRef, useState } from 'react'
import { displayNumber as fmt } from '../calculators/matlabResponse'
import { evaluateLab, labDefaults } from '../calculators/thermalManagement'
import { thermalPorts } from '../knowledge/thermalPorts'
import { fundamentals } from '../knowledge/thermalBasics'
import { libraryEntries } from '../knowledge/thermalLibrary'
import { labs, notation } from '../knowledge/thermalLabsMatlab'
import { thermalPanes, thermalTopics } from '../knowledge/thermalManagement'
import type { LabId, LabOutput, ThermalPage, ThermalSection } from '../models/thermalManagement'
import { PaneTabs } from './PaneTabs'
import './thermalPanel.css'

function TemperatureChart({ values, seconds, target }: { values: number[], seconds: number, target?: number }) {
  const low = Math.min(...values, target ?? values[0])
  const high = Math.max(...values, target ?? values[0])
  const y = (v: number) => high === low ? 76 : 130-108*(v-low)/(high-low)
  return <svg viewBox="0 0 380 163" role="img" aria-label="温度随时间变化">
    <g fontSize="13" fill="#445568">
      <text x="6" y="13">°C</text>
      <text x="62" y="26" textAnchor="end">{fmt(high)}</text>
      <text x="62" y="134" textAnchor="end">{fmt(low)}</text>
      <text x="66" y="151">0</text>
      <text x="367" y="151" textAnchor="end">{fmt(seconds)} s</text>
      <path d="M68 22H367 M68 76H367 M68 130H367 M68 22V130" stroke="#cddbe6"/>
      {target !== undefined && <path d={`M68 ${y(target)}H367`} stroke="#a74b13" strokeDasharray="6 3"/>}
      <polyline fill="none" stroke="#0078aa" strokeWidth="2.5"
        points={values.map((v,i) => (68 + 299*i/(values.length-1)) + ',' + y(v)).join(' ')}/>
    </g>
  </svg>
}

function Exercise({ lab }: { lab: LabId }) {
  const spec = labs[lab]
  const [draft,setDraft] = useState(() => labDefaults(lab))
  let output: LabOutput | undefined
  let error = ''
  try { output = evaluateLab(lab,draft) } catch (e) { error = (e as Error).message }
  return <div className="mt-exercise">
    <div className="mt-heading"><strong>关联练习 · {spec.title}</strong>
      <button onClick={() => setDraft(labDefaults(lab))}>恢复示例</button></div>
    <div className="mt-formula">{spec.formula}</div>
    <details className="mt-symbols"><summary>公式里的符号和单位</summary>{notation[lab]}</details>
    <div className="mt-fields">{spec.fields.map(([key,name,unit]) => <label key={key}>
      <span>{name} <small>{unit === '1' ? '无量纲' : unit}</small></span>
      <input aria-label={name} inputMode="decimal" value={draft[key]}
        onChange={e => setDraft({ ...draft, [key]: e.target.value })}/>
    </label>)}</div>
    {output ? <>
      <dl aria-live="polite">{output.metrics.map(([name,v,unit]) => <div key={name}>
        <dt>{name}</dt><dd>{fmt(v)} <small>{unit}</small></dd></div>)}</dl>
      {output.message && <p>{output.message}</p>}
      {output.temperatures && (lab === 'pi' || Number(draft.time) > 0) &&
        <><TemperatureChart values={output.temperatures} seconds={Number(lab === 'pi' ? draft.horizon : draft.time)}
          target={lab === 'pi' ? Number(draft.target) : undefined}/>
          {lab === 'pi' && <small>蓝线为节点温度，橙色虚线为目标温度。</small>}</>}
    </> : <p className="ml-notice" role="alert">{error}</p>}
    <div className="ml-note"><b>用默认值试一试</b><p>{fundamentals[lab].tryIt}</p></div>
    <p className="mt-limit">{spec.note}</p>
  </div>
}

type LinkProps = { section: ThermalSection, page: ThermalPage, go: (key: string, child?: string) => void }

export function ThermalPanel({ section, page, go }: LinkProps) {
  const entry = libraryEntries.find(item => item.page.id === page.id)
  const ports = thermalPorts[page.name]
  const basics = fundamentals[page.lab]
  const siblings = thermalPanes.filter(p => p.parent === section.id)
  const index = siblings.indexOf(page)
  const next = siblings[index+1]
  const panel = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    if (panel.current) panel.current.scrollTop = 0
  }, [page.id])
  return <section ref={panel} className="mt-panel"  aria-label="热管理教学">
    <PaneTabs pane={page} choose={child => go(section.id,child)}/>
    <div className="mt-body">
      <article>
        <small>{section.product} · {entry ? '库模块' : '专题知识'}</small>
        <h2>{page.zh}</h2>
        <strong>{page.name}</strong>
        {entry && <div className="mt-location"><b>在原软件中查找</b><br/>Simulation → Library Browser<br/>{entry.path.split(' / ').join(' → ')} → {page.name}</div>}
        <h4>它有什么用</h4>
        <p>{page.help}</p>
        <details className="mt-basics"><summary>练习原理 · {basics.title}</summary>
          <p>{basics.meaning}</p><b>举个例子</b><p>{basics.example}</p>
        </details>
        {ports && <details className="mt-basics mt-ports" open>
          <summary>参数和端口对照</summary>
          <small>{page.parent==='heatNetwork'?'常用字段与文档默认值。':'参数为教学示例值，可见字段随模块设置变化。'}关联练习独立计算。</small>
          <dl>{ports.map(([name,value,explanation]) => <div key={name}>
            <dt>{name} <strong>{value}</strong></dt>
            <dd>{explanation}</dd>
          </div>)}</dl>
        </details>}
        <h4>怎么设置和检查</h4>
        <p>{page.setup}</p>
        <div className="ml-hint"><b>容易出错的地方</b><p>{page.tip}</p></div>
        <a href={entry?.url ?? section.source} target="_blank" rel="noreferrer">MathWorks 相关文档 ↗</a>
      </article>
      <Exercise key={page.lab} lab={page.lab}/>
    </div>
    <div className="mt-next">
      <button disabled={!index} onClick={() => go(section.id,siblings[index-1].id)}>‹ 上一项</button>
      <span>{index+1} / {siblings.length}</span>
      {next ? <button onClick={() => go(section.id,next.id)}>下一项 · {next.zh} ›</button> :
        <button onClick={() => go(thermalTopics[(thermalTopics.indexOf(section)+1)%thermalTopics.length].id)}>下一专题 ›</button>}
    </div>
  </section>
}

export function ThermalGuide({ section, page, go }: LinkProps) {
  return <>
    <small>本站教学 / 热管理 / {page.group}</small>
    <h2>{section.zh}</h2>
    <p>{section.help}</p>
    <div className="ml-note">本页练习只计算「{labs[page.lab].title}」。切换选项可查看其他模型及其适用条件。</div>
    <p>{section.tip}</p>
    <h4>热管理目录</h4>
    <div className="mt-catalog">{thermalTopics.map(t => <button key={t.id}
      aria-pressed={t.id === section.id} onClick={() => go(t.id)}>{t.name}</button>)}</div>
    <small>练习修改后即时计算，与原脚本和框图参数分开。目录按学习任务整理。原软件的库路径以模块页上方的说明为准。</small>
  </>
}
