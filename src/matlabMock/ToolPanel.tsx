import { useLabel } from './language'
import { useState } from 'react'
import { displayNumber as fmt, queryResponse } from '../calculators/matlabResponse'
import { scriptText, topicById } from '../knowledge/matlabLesson'
import type { Draft, ResponseRun } from '../models/matlabLesson'
import { PaneTabs, type PaneProps } from './PaneTabs'
import { VariableTable } from './VariableTable'

export function ToolPanel({ pane, choose, draft, power, act, locate, flags, setFlags, output, last, runs, publish }: PaneProps & {
  draft: Draft, power: (v: string) => void, act: (key: string) => void, locate: (key: string) => void,
  flags: Record<string,boolean>, setFlags: (flags: Record<string,boolean>) => void,
  output?: ResponseRun, last?: ResponseRun, runs: ResponseRun[], publish: () => void
}) {
  const label = useLabel()
  const [selected, setSelected] = useState(0)
  const { id, parent } = pane
  const models = runs.filter(r => r.app === 'Simulink')
  const model = models[selected] ?? models[0]
  const numeric = <label>{label('Power','功率')} (W) <input value={draft.P} onChange={e => power(e.target.value)}/></label>
  const compute = <button onClick={() => act('run')}>运行加热脚本</button>
  const noOutput = <p>请先运行脚本生成数据。</p>
  function body() {
    switch (id) {
      case 'files': return <><button onClick={() => locate('script')}>heating.m</button>
        <button onClick={() => locate('library')}>heating.slx</button></>
      case 'panels': return ['Files','Workspace','Command Window'].map(name =>
        <label key={name}><input type="checkbox" checked={!flags[name]} onChange={() => setFlags({ ...flags, [name]: !flags[name] })}/>{label(name)}</label>)
      case 'default': return <button onClick={() => setFlags({ ...flags, Files: false, Workspace: false, 'Command Window': false })}>恢复双栏布局</button>
      case 'components': case 'numeric': return <>{numeric}{compute}</>
      case 'slider': return <><label>{label('Power','功率')} (W) <input type="range" min="1" max="200" value={draft.P}
        onChange={e => power(e.target.value)}/> {draft.P}</label>{numeric}{compute}</>
      case 'browser': return <pre>UIFigure{'\n'} ├─ PowerEditField · Value = {draft.P}{'\n'} ├─ RunButton · ButtonPushedFcn{'\n'} └─ UIAxes</pre>
      case 'callback': return <pre>{`function RunButtonPushed(app,event)
    P = app.PowerEditField.Value;
    K = 0.8; tau = 20; t0 = 5;
    t = 0:0.5:100;
    u = max(t-t0,0);
    dT = K*P*(1-exp(-u/tau));
    plot(app.UIAxes,t,dT)
end`}</pre>
      case 'startup': return <pre>{'function startupFcn(app)\n    app.PowerEditField.Value = 50;\nend'}</pre>
      case 'time': return output ? <p>dt = {output.params.dt} s · Fs = {fmt(1/output.params.dt)} Hz · N = {output.t.length}</p> : noOutput
      case 'signal': case 'output': case 'signalStats':
        return <VariableTable key={id} run={output} stats={id === 'signalStats'}/>
      case 'code': case 'preview': return <><pre>{scriptText(draft)}</pre>{compute}</>
      case 'visualize': return <><code>plot(t,dT)</code> <button onClick={() => act('plot')}>查看曲线</button></>
      case 'smooth': return <pre>smoothed = smoothdata(dT,'movmean',5);</pre>
      case 'equation': return <pre>C · d(ΔT)/dt = P(t) − ΔT/K</pre>
      case 'format': case 'evaluate': return last ? <>
        <p>heating.txt · {last.t.length} 个样本 · 末值 {queryResponse('dT(end)',last)} K</p>
        <button onClick={publish}>下载上次计算记录</button></> : noOutput
      case 'plant': case 'tune': case 'transient': case 'updateBlock':
        return <><pre>{'设定值 → 误差 → PID → 加热对象 → 温升\n          ↑ −                     │\n          └─────── 测量反馈 ───────┘'}</pre>
          <button onClick={() => locate('transfer')}>检查本例的开环对象</button></>
      case 'runs': case 'details': return model ? <>
        {models.map((r,i) => <button key={i} aria-pressed={r === model} onClick={() => setSelected(i)}>
          {i ? '上次' : '最近'} · {r.solver} · {r.t.length} 点</button>)}
        {id === 'details' && <pre>{Object.entries(model.params).map(([k,v]) => k + ' = ' + v).join('\n')}</pre>}
        <p>ΔT(end) = {queryResponse('dT(end)',model)} K</p>
      </> : <p>最近两次没有框图结果，请先运行 Simulink。</p>
    }
  }
  return <section className="ml-tool-panel">
    <h3>{label(topicById[parent].name)} · 教学视图</h3>
    <PaneTabs pane={pane} choose={choose}/>
    <div className="ml-detail" key={id}>
      <strong>{pane.name} · {pane.zh}</strong>
      <p>{pane.help}</p>
      {body()}
      <div className="ml-hint">{pane.tip}</div>
    </div>
  </section>
}
