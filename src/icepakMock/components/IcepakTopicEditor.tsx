import { useState } from 'react'
import { EngineeringChart } from '../../components/EngineeringChart'
import type { IcepakEditor } from '../../models/icepakReference'
import type { Draft } from '../icepakSimState'

import { defaultDraft, topicError } from '../icepakInput'

export function IcepakTopicEditor({ editor, caption, value, onChange, live, focus }: {
  editor: IcepakEditor; caption: string; value?: Draft; onChange: (draft: Draft) => void; live?: boolean; focus?: boolean
}) {
  const [feedback,setFeedback] = useState(false)
  const draft = value ?? defaultDraft(editor)
  const error = topicError(editor,draft)
  const update = (value: Draft) => { onChange(value); setFeedback(false) }
  const rows = Array.isArray(draft) ? draft : []

  return <section className="ip-topic-editor" aria-label={live ? 'Dialog input' : '试填练习'}>
    {editor.kind === 'number' ? <label className="ip-input">
      <span>{caption}{editor.unit ? ' (' + editor.unit + ')' : ''}</span>
      <input autoFocus={focus} type="number" min={editor.min} max={editor.max} step={editor.integer ? 1 : 'any'}
        value={typeof draft === 'string' ? draft : ''} onChange={(event) => update(event.target.value)} />
    </label> : <>
      <div className="ip-curve-grid">
        {editor.columns.map((label) => <strong key={label}>{label}</strong>)}
        {rows.map((row,index) => row.map((cell,column) =>
          <input key={index + '-' + column} autoFocus={focus && index === 0 && column === 0} type="number" step="any"
            aria-label={'第 ' + (index+1) + ' 行 ' + editor.columns[column]} value={cell}
            onChange={(event) => update(rows.map((previous,position) => position === index
              ? column === 0 ? [event.target.value,previous[1]] : [previous[0],event.target.value] : previous))} />))}
      </div>
      <div className="ip-row-actions">
        <button type="button" disabled={rows.length >= 100} onClick={() => update([...rows,['','']])}>添加数据行</button>
        <button type="button" disabled={rows.length <= editor.minimumRows} onClick={() => update(rows.slice(0,-1))}>移除末行</button>
      </div>
    </>}
    <button type="button" onClick={() => setFeedback(true)}>检查输入</button>
    {feedback && <p role="status" className={error ? 'ip-error' : 'ip-ok'}>{error || '教学输入格式已通过检查。'}</p>}
    {editor.kind === 'curve' && !error && (feedback || live) &&
      <EngineeringChart title={live ? 'Curve specification' : '试填数据曲线'} xLabel={editor.columns[0]} yLabel={editor.columns[1]}
        series={[{ color:'#166f87',points:rows.map(([x,y],index) => ({ x:Number(x), y:Number(y), label:String(index+1) })) }]} />}
  </section>
}

