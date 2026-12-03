import { useEffect, useRef, useState, type Dispatch } from 'react'
import type { Action, SimState } from '../icepakSimState'

import { downloadFile } from '../icepakDownload'

export function IcepakBottomPane({ state, dispatch, command }: { state: SimState; dispatch: Dispatch<Action>; command: (input: string) => void }) {
  const [input,setInput] = useState('')
  const transcript = useRef<HTMLDivElement>(null)
  const selected = state.project.objects.find(({ name }) => name === state.selected)
  useEffect(() => {
    if (transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight
  },[state.logs,state.verbose])

  return <section className="ip-bottom" aria-label="Workbench output">
    <section className="ip-transcript" aria-label="Message Window">
      <div aria-label="Messages" role="log" ref={transcript}>
        {state.logs.filter(({ detail }) => !detail || state.verbose).map(({ message },index) => <div key={index}>{message}</div>)}
      </div>
      <footer>
        <label><input type="checkbox" checked={state.verbose} onChange={(event) => dispatch({ type:'logging', key:'verbose',value:event.target.checked })} />Verbose</label>
        <label><input type="checkbox" checked={state.logEnabled} onChange={(event) => dispatch({ type:'logging', key:'logEnabled',value:event.target.checked })} />Log</label>
        <button type="button" onClick={() => downloadFile('icepak-transcript.txt',state.logs.map(({message}) => message).join('\n'))}>Save</button>
      </footer>
    </section>
    <section className="ip-command" aria-label="Quick commands">
      <p><strong>Selection</strong> {selected?.name ?? '—'}</p>
      <p><strong>Origin (m)</strong> {selected?.origin.join(' / ') ?? '—'}</p>
      {state.display.console && <form onSubmit={(event) => { event.preventDefault(); if (input.trim()) command(input.trim()); setInput('') }}>
        <label htmlFor="ip-command">Tcl / Icepak</label><input id="ip-command" value={input} placeholder="help" onChange={(event) => setInput(event.target.value)} />
        <button type="submit">Run</button>
      </form>}
    </section>
  </section>
}

