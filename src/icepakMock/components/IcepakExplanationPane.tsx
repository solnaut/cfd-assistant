import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { IcepakTopicFigure } from '../../components/IcepakTopicFigure'
import '../../pages/icepakGuide.css'
import '../../pages/icepakReference.css'
import { icepakReferenceEntries, icepakReferenceLink, icepakTopicRoots, icepakTopicSource } from '../../knowledge/icepakReference'
import { topicForPath } from '../icepakDialogs'
import type { IcepakTopic } from '../../models/icepakReference'
import type { Draft } from '../icepakSimState'
import { IcepakTopicEditor } from './IcepakTopicEditor'

export function IcepakExplanationPane({ path, step, close, wide, resize, open }: {
  path: string; step?: string; close: () => void; wide: boolean; resize: () => void; open: (path: string) => void
}) {
  const [directory,setDirectory] = useState(false)
  const [query,setQuery] = useState('')
  const [drafts,setDrafts] = useState<Record<string,Draft>>({})
  const { topic,trail,path:resolved } = topicForPath(path)
  const visual = trail.findLast((item) => item.visual)?.visual
  const lesson = trail.findLast((item) => item.step)?.step
  const hits = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
    if (!terms.length) return []
    return icepakReferenceEntries.filter((entry) => {
      const text = entry.path + ' ' + entry.trail.map(({term,title}) => term + ' ' + title).join(' ')
      return terms.every((term) => text.toLowerCase().includes(term))
    })
  },[query])
  function link(path: string, item: IcepakTopic) {
    return <Link to={icepakReferenceLink(path,step)} aria-current={resolved === path ? 'page' : undefined}
      onClick={(event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        open(path)
        setDirectory(false)
      }}>{item.term} <small>{item.title}</small></Link>
  }
  function branch(item: IcepakTopic,parent = '') {
    const path = parent + item.id
    return <li key={path}>{item.children?.length ? <details>
      <summary>{item.term} <small>{item.title}</small></summary>
      {link(path,item)}<ul>{item.children.map((child) => branch(child,path + '/'))}</ul>
    </details> : link(path,item)}</li>
  }
  return <aside className="ip-explanation" aria-label="教学说明">
    <div className="ip-pane-heading"><strong>教学说明</strong><span><button type="button" aria-label={wide ? '缩小说明栏' : '加宽说明栏'} onClick={resize}>{wide ? '⇥' : '⇤'}</button>
      <button type="button" aria-label="关闭说明栏" onClick={close}>×</button></span></div>
    <div className="ip-tabs" role="tablist" aria-label="教学说明选项">
      <button type="button" role="tab" aria-selected={!directory} onClick={() => setDirectory(false)}>当前选项</button>
      <button type="button" role="tab" aria-selected={directory} onClick={() => setDirectory(true)}>全部选项 ({icepakReferenceEntries.length})</button>
    </div>
    <div className="ip-explanation-body" role="tabpanel" aria-label={directory ? '全部选项' : '当前选项'}>
      {directory ? <>
        <label className="ip-input">搜索选项<input type="search" placeholder="Fan flow / 过孔" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        {query.trim() && <p>{hits.length} 个匹配项</p>}
        <ul className="ip-directory">{query.trim() ? hits.map((entry) => <li key={entry.path}>{link(entry.path,entry.topic)}</li>) : icepakTopicRoots.map((item) => branch(item))}</ul>
      </> : <>
        <div className="ip-topic-trail">{trail.map(({term}) => term).join(' / ')}</div>
        <h2>{topic.title}</h2>
        <p>{topic.meaning}</p>
        {topic.use && <><h3>怎么用</h3><p>{topic.use}</p></>}
        {topic.check && <><h3>怎么检查</h3><p>{topic.check}</p></>}
        {visual && <IcepakTopicFigure key={visual} visual={visual} />}
        {topic.editor && <><h3>试填练习</h3>
          <IcepakTopicEditor key={resolved} editor={topic.editor} caption={topic.title} value={drafts[resolved]}
            onChange={(value) => setDrafts({ ...drafts,[resolved]:value })} /></>}
        {topic.children && <ul className="ip-directory">{topic.children.map((item) => <li key={item.id}>{link(resolved + '/' + item.id,item)}</li>)}</ul>}
        <div className="ip-reference-links">
          {lesson && <Link to={'/icepak-guide?step=' + lesson}>打开对应案例步骤</Link>}
          <a href={icepakTopicSource(trail)} target="_blank" rel="noreferrer">Classic 2024 R2 官方章节 ↗</a>
        </div>
      </>}
    </div>
  </aside>
}
