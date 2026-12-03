import { useState } from 'react'
import { ComsolTopicFigure } from '../../components/ComsolTopicFigure'
import { comsolReferenceByPath, comsolReferenceEntries, comsolTroubleshooting } from '../../knowledge/comsolReference'
import type { ComsolLanguage, ComsolStep } from '../../models/comsolLesson'
import type { ComsolNode } from '../comsolModelTree'
import { ComsolTabs } from './ComsolTabs'

const tabs = ['当前节点', '全部功能', '常见报错排查']
const nodeFigures = { emh: 'heating', nitf: 'coupling', multiphysics: 'coupling', union: 'union', layers: 'layers', 'stationary-solver': 'solver', 'sweep-plot': 'sweep' } as const

export function ComsolExplanationPane({ node, topic, missing, step, language, wide, widen, close, openTopic, locate }: {
  node: ComsolNode; topic?: string; missing: boolean; step?: ComsolStep; language: ComsolLanguage; wide: boolean;
  widen: () => void; close: () => void; openTopic: (path: string) => void; locate: (target: string) => void
}) {
  const [tab, setTab] = useState(tabs[0])
  const [filter, setFilter] = useState('')
  const entry = comsolReferenceByPath.get(topic ?? 'model/' + node.id)
  const list = (tab === tabs[2] ? comsolTroubleshooting : comsolReferenceEntries).filter((item) =>
    (item.title + ' ' + item.zh + ' ' + item.path).toLowerCase().includes(filter.trim().toLowerCase()))
  const figure = entry?.figure ?? nodeFigures[node.id as keyof typeof nodeFigures]
  return <aside className="cs-panel cs-explanation" aria-label="教学说明">
    <div className="cs-panel-heading"><h2>教学说明</h2><div><button aria-pressed={wide} aria-label="加宽教学说明" onClick={widen}>↔</button><button aria-label="关闭教学说明" onClick={close}>×</button></div></div>
    <ComsolTabs label="教学说明" tabs={tabs} current={tab} onChange={setTab}>
      <div className="cs-reference-content">
        {tab === tabs[0] ? <>
          {missing && <p role="status">未找到该知识条目，已显示当前模型节点。</p>}
          {step && <div className="cs-lesson-note"><h4>{step.title}</h4><p>{step.instruction}</p></div>}
          <h3>{language === 'zh' ? entry?.zh ?? node.zh : entry?.title ?? node.label}</h3>
          {language === 'both' && <strong>{entry?.zh ?? node.zh}</strong>}
          {language !== 'en' && <p>{entry?.summary ?? node.note}</p>}
          {language !== 'zh' && <p>{entry?.en ?? node.label}</p>}
          {figure && <ComsolTopicFigure figure={figure} />}
          {entry?.target && <button onClick={() => locate(entry.target!)}>定位此条目</button>}
        </> : <>
          {tab === tabs[1] && <label className="cs-inline-field">查找 {comsolReferenceEntries.length} 项 <input value={filter} onChange={(event) => setFilter(event.target.value)} /></label>}
          <ul>{list.map((item) => <li key={item.path}><button onClick={() => { setTab(tabs[0]); openTopic(item.path) }}>
            <strong>{language === 'zh' ? item.zh : item.title}</strong>{language === 'both' && <small>{item.zh}</small>}
          </button></li>)}</ul>
        </>}
      </div>
    </ComsolTabs>
  </aside>
}
