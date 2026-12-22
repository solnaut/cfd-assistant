// Original compact symbols, shared by both language settings.
const paths: Record<string,string> = {
  open:'M2 19V5h7l2 2h10v3M2 19l3-9h18l-3 9z',
  save:'M3 3h15l3 3v15H3zM7 3v7h10V3M7 21v-7h10v7M14 6v2',
  live:'M4 2h11l5 5v15H4zM15 2v5h5M7 10h8M7 14h6M7 18h10',
  workspace:'M2 4h20v16H2zM2 9h20M2 14h20M9 4v16M15 4v16',
  clear:'M10 5h12v14H10l-8-7zM12 9l6 6M18 9l-6 6',
  sim:'M1 5h7v6H1zM16 13h7v6h-7zM8 8h4v8h4M6 11v7h5',
  layout:'M2 3h20v18H2zM2 7h20M9 7v14M2 14h7',
  command:'M2 3h20v18H2zM5 10l3 3-3 3M10 10l3 3-3 3M15 17h4',
  find:'M16 10a6.5 6.5 0 1 0-13 0 6.5 6.5 0 1 0 13 0M14 15l7 7',
  go:'M10 4h11M10 9h11M10 14h11M10 19h11M1 9h6M4 6l3 3-3 3',
  debugger:'M6 10h12v5a6 6 0 0 1-12 0zM8 10V7a4 4 0 0 1 8 0v3M6 13H2M18 13h4M6 17l-3 3M18 17l3 3M12 10v10',
  section:'M3 3h18v18H3zM3 8h18M8 11v7l6-3.5z',
  new:'M5 2h10l5 5v15H5zM15 2v5h5M9 14h7M12.5 10v8',
  library:'M2 3h8v7H2zM14 3h8v7h-8zM2 14h8v7H2zM14 14h8v7h-8z',
  stopTime:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l5 2',
  scopeView:'M2 4h20v14H2zM5 12l4-4 5 6 5-5M8 21h8',
  inspector:'M3 2v19h19M5 12l4-5 5 7 7-9M5 16l4-4 5 5 7-6',
  plot:'M3 2v19h19M5 15l6-10 5 9 5-6',
  stairs:'M3 2v19h19M5 16h5v-5h5V6h6',
  settings:'M3 6h4m4 0h10M3 12h12m4 0h2M3 18h6m4 0h8M7 4h4v4H7zM15 10h4v4h-4zM9 16h4v4H9z',
}
const aliases:Record<string,string> = {
  loadModel:'open',saveModel:'save',goto:'go',findFiles:'find', clean:'plot',newVariable:'workspace',
  import:'workspace',saveWorkspace:'save',openVariable:'workspace',newScript:'live',newFile:'new',create:'new',
  timer:'stopTime',clearConsole:'clear',preferences:'settings',signalTable:'workspace',dataEditor:'workspace',
  explorer:'layout',schedule:'stopTime',logic:'plot',searchModel:'find',environment:'settings',trace:'sim',
  portValues:'workspace',breakList:'workspace',properties:'layout',subsystem:'sim',atomic:'sim',variant:'sim',
  subref:'sim',modelref:'sim',area:'new',chart:'sim',signalInfo:'layout',prepare:'library',gallery:'library',
  linear:'plot',optimize:'stairs',control:'sim',estimate:'plot',appNew:'layout',designApp:'layout',
}
const symbols: Record<string,string> = {
  traceSource:'↤',traceDestination:'↦',clearTrace:'⊗',printModel:'▣',logging:'◉',watch:'⊞',mode:'▸',fast:'↯',back:'◀Ⅰ',forward:'Ⅰ▶',stop:'■',birds:'◎',
  performance:'◴',diagnostics:'⚠',comment:'%',pauseTime:'Ⅱ',addBreak:'●',stepOver:'↷',stepIn:'↳',stepOut:'↰',
  advisor:'✓',compare:'⇆',modelOptions:'▾',moveIn:'↘',moveOut:'↖',formatBrush:'✎',capture:'▣',badges:'◈',
  arrange:'⤨',font:'Aa',size:'A↕',bold:'B',italic:'𝑰',background:'◩',foreground:'A',shadow:'◪',
  path:'▰',addons:'❖',connect:'⇌',parallel:'Ⅱ',help:'?',support:'✉',feedback:'…',learn:'▣',favorites:'☆',
  lin:'▦',ros:'⌘',coder:'C',fixed:'±',requirements:'☑',coverage:'▥',sltest:'✓',scaling:'⌕',
  scatter:'⁙', run:'▶', simulate:'▶', break:'●', numbers:'12', history:'↶', grid:'▦', data:'⌖', csv:'⇩',
  diagnose:'⚠', update:'↻', names:'Aa', signals:'→', tuner:'∿', manager:'▥', stats:'Σ', annotate:'T', labels:'123',
  overlays:'◫', tasks:'☑', controls:'⊞', text:'T', liveCode:'≡', designer:'◫', analyzer:'∿', report:'⇧',
}
export function ToolIcon({ id }: {id:string}) {
  const path = paths[aliases[id]??id]
  return <b aria-hidden="true">{path ?
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
      <path d={path}/>
    </svg> : symbols[id] ?? '▤'}</b>
}
