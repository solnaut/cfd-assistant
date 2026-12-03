import { estimateRows, type TeachingRun } from '../comsolRunData'
import { EngineeringChart } from '../../components/EngineeringChart'
import { comsolEntities } from '../../knowledge/comsolLesson'
import { bottomTabs } from '../comsolRibbonData'
import { ComsolTabs } from './ComsolTabs'
import type { ComsolLanguage } from '../../models/comsolLesson'

const outputTranslations: Record<typeof bottomTabs[number], string> = {
  Messages: '消息', Progress: '进度', Log: '日志', 'Convergence Plot 1': '收敛图 1', 'Table 1': '表格 1', 'Selection List': '选择列表',
}

export function ComsolBottomPane({ tab, setTab, run, messages, selection, fluid, stale, digits, onStop, choose, exportCsv, evaluated, language }: {
  tab: string; setTab: (tab: string) => void; run: TeachingRun; messages: string[]; selection: string; fluid: boolean; stale: boolean;
  digits: number; onStop: () => void; choose: (id: string) => void; exportCsv: () => void; evaluated: string; language: ComsolLanguage;
}) {
  const points = run.estimate?.convergence.slice(0, Math.ceil(run.progress / 100 * run.estimate.convergence.length))
  return <section className="cs-panel cs-bottom" aria-label="Output">
    <ComsolTabs label="Output" tabs={bottomTabs} current={tab} onChange={setTab} renderTab={(title) => {
      const zh = outputTranslations[title as typeof bottomTabs[number]]
      return language === 'zh' ? zh : language === 'both' ? <>{title} <small className="cs-tab-zh">{zh}</small></> : title
    }}>
      <div className="cs-output-content">
        {tab === 'Messages' && <ul className="cs-messages">{messages.map((message, i) => <li key={i}>{message}</li>)}</ul>}
        {tab === 'Progress' && <>
          <label className="cs-inline-field">Compute progress <progress aria-label="Compute progress" value={run.progress} max={100} /> {run.progress}%</label>
          <button disabled={run.phase !== 'running'} onClick={onStop}>Stop</button> <span role="status">{run.phase}</span>
        </>}
        {tab === 'Log' && <pre>{run.log.join('\n') || 'No compute log. Run Compute to assemble the teaching sequence.'}</pre>}
        {tab === 'Convergence Plot 1' && (points?.length ? <EngineeringChart title="Convergence Plot 1" xLabel="Iteration"
          yLabel="log₁₀ relative error" series={[{ points, color: '#4664af', name: 'Illustrative trace' }]} /> : <p>等待教学计算生成收敛记录。</p>)}
        {tab === 'Table 1' && <>
          <button disabled={!run.estimate || run.phase !== 'complete'} onClick={exportCsv}>Export CSV</button>
          {stale && <strong className="cs-stale"> Previous result · stale</strong>}
          {evaluated && <span className="cs-evaluated">{evaluated}</span>}
          {run.estimate && run.phase === 'complete' ? <table className="cs-table"><thead><tr><th>Derived value · teaching estimate</th><th>Value</th><th>Unit</th></tr></thead>
            <tbody>{estimateRows(run.estimate, digits).map(([label, value, unit]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td><td>{unit}</td></tr>)}</tbody></table> : <p>运行 Compute 后可查看派生值。</p>}
        </>}
        {tab === 'Selection List' && <div className="cs-entity-list">{(['Domains', 'Boundaries'] as const).map((kind) => <div key={kind}><strong>{kind}</strong>
          {comsolEntities.filter((entity) => entity.kind === kind && (fluid || entity.id !== 'air')).map((entity) => <button key={entity.id} aria-pressed={selection === entity.id} onClick={() => choose(entity.id)}>{entity.title}</button>)}
        </div>)}</div>}
      </div>
    </ComsolTabs>
  </section>
}
