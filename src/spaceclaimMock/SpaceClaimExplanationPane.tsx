import { useState } from 'react'
import { spaceclaimReference } from '../knowledge/spaceclaimReference'
import { explanationTabs } from '../knowledge/spaceclaimReference/catalog'
import { type Language } from '../models/spaceclaimLesson'
import { type SpaceClaimReference } from '../models/spaceclaimReference'
import { SpaceClaimTabs } from './SpaceClaimTabs'
import { localize } from './spaceclaimLanguage'
import { SpaceClaimTopicFigure } from './SpaceClaimTopicFigure'

export function SpaceClaimExplanationPane({ current, onChoose, onLocate, language }: {
  current: SpaceClaimReference; onChoose: (entry: SpaceClaimReference) => void
  onLocate: (entry: SpaceClaimReference) => void; language: Language
}) {
  const [tab, setTab] = useState<string>(explanationTabs[0])
  const [query, setQuery] = useState('')
  const filtered = spaceclaimReference.filter((entry) => (tab !== '常见报错排查' || entry.troubleshooting)
    && (entry.title + ' ' + entry.zh + ' ' + entry.detail + ' ' + entry.target).toLowerCase().includes(query.trim().toLowerCase()))
  return <section className="sc-panel sc-explanation" aria-label="Teaching explanation">
    <h2>{localize(language, 'Teaching notes', '教学说明')}</h2>
    <SpaceClaimTabs label="Explanation tabs" tabs={explanationTabs} current={tab} onChange={setTab}>
      {tab === '当前功能' ? <article className="sc-topic">
        <h3>{localize(language, current.title, current.zh)}</h3>
        <p>{current.detail}</p>
        {current.figure && <SpaceClaimTopicFigure figure={current.figure} />}
        <button type="button" onClick={() => onLocate(current)}>定位此条目</button>
      </article> : <>
        <input type="search" className="sc-search" aria-label="Search SpaceClaim references" placeholder="输入功能、对象或关键词" value={query} onChange={(event) => setQuery(event.target.value)} />
        <p className="sc-result-count">{filtered.length} 项</p>
        <ul className="sc-reference-list">{filtered.map((entry) => <li key={entry.id}>
          <button type="button" onClick={() => { onChoose(entry); setTab('当前功能') }}>{localize(language, entry.title, entry.zh)}</button>
        </li>)}</ul>
        {!filtered.length && <p>没有匹配条目。</p>}
      </>}
    </SpaceClaimTabs>
  </section>
}

