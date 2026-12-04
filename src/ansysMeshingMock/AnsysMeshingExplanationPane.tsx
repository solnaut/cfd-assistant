import { useState } from 'react'
import { ansysMeshingReference } from '../knowledge/ansysMeshingReference'
import type { Language } from '../models/ansysMeshingLesson'
import type { AnsysMeshingReference } from '../models/ansysMeshingReference'
import { Tabs } from './AnsysMeshingControls'
import { label } from './meshingLanguage'
import { AnsysMeshingTopicFigure } from './AnsysMeshingTopicFigure'

const modes={'当前节点':'当前节点','全部功能':'全部功能','常见报错排查':'常见报错排查'} as const
export function AnsysMeshingExplanationPane({language,entry,locate}:{language:Language;entry:AnsysMeshingReference;locate:(entry:AnsysMeshingReference)=>void}) {
  const [active,setActive]=useState<keyof typeof modes>('当前节点')
  const [query,setQuery]=useState('')
  const tokens=query.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const results=ansysMeshingReference.filter((item)=>(active!=='常见报错排查'||item.troubleshooting) && tokens.every((token)=>[item.title,item.zh,item.en,item.detail,item.id].join(' ').toLowerCase().includes(token)))
  return <aside className="am-explanation" aria-label="Teaching explanation">
    <header><strong>教学说明</strong><span>{ansysMeshingReference.length} 条</span></header>
    <Tabs name="Explanation tabs" tabs={modes} active={active} change={setActive} language={language}>
      {active==='当前节点' ? <article className="am-reference-article">
        <h2>{label(language,entry.title,entry.zh)}</h2>
        {language!=='en'&&<p>{entry.detail}</p>}{language!=='zh'&&<p lang="en">{entry.en}</p>}
        {entry.figure&&<AnsysMeshingTopicFigure kind={entry.figure}/>}
        <button type="button" onClick={()=>locate(entry)}>定位到工作台</button>
      </article> : <>
        <input type="search" aria-label="Search Meshing references" placeholder="搜索功能、参数或报错" value={query} onChange={(event)=>setQuery(event.target.value)}/>
        <ul className="am-reference-results">{results.map((item)=><li key={item.id}><button type="button" onClick={()=>{locate(item);setActive('当前节点')}}>{label(language,item.title,item.zh)}</button></li>)}</ul>
        {!results.length&&<p>未找到匹配条目。</p>}
      </>}
    </Tabs>
  </aside>
}
