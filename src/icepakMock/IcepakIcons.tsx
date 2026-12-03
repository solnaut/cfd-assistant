import type { ReactNode } from 'react'

const ink = '#253b52'
const blue = '#4685c6'
const sky = '#bce3f3'
const teal = '#188879'
const mint = '#a4ddd1'
const violet = '#7764b1'
const lilac = '#d9cfee'
const orange = '#d78338'
const gold = '#f8ca72'
const red = '#b94959'
const rose = '#f5bdc2'
const steel = '#c3d1de'
const paper = '#f7fbff'

function box(top: string, left: string, right: string) {
  return <>
    <path d="m2 7 10-5 10 5-10 5z" fill={top} />
    <path d="m2 7 10 5v10L2 17z" fill={left} />
    <path d="m12 12 10-5v10l-10 5z" fill={right} />
  </>
}

function plot(curve: ReactNode, label: string) {
  return <>
    <rect x="2" y="3" width="20" height="18" rx="3" fill={paper} />
    <path d="M5 7v10h10" fill="none" stroke={steel} />
    {curve}
    <text x="17" y="18.5" fill={ink} stroke="none" textAnchor="middle" fontSize="7.5" fontWeight="750">{label}</text>
  </>
}

function axis(letter: string, color: string) {
  return <>
    <rect x="3" y="3" width="18" height="18" rx="5" fill={paper} stroke={color} />
    <path d="M7 18h10" stroke={color} />
    <text x="12" y="15.5" textAnchor="middle" fontSize="13" fontWeight="750" fill={color} stroke="none">{letter}</text>
  </>
}

function alignment(mark: ReactNode, morph = false) {
  return <>
    <path d={morph ? 'm2 12 7-4 2 9-8 4z' : 'm2 12 8-3v9l-8 3z'} fill={mint} />
    <path d="m14 5 8-3v10l-8 3z" fill={lilac} />
    <path d="m8 14 7-5-1 3 4-1-1-4-4 1 2 1" stroke={red} fill={rose} />
    {mark}
  </>
}

const back = <>
  <path d="M2 10l6-6v4h5c5 0 8 3 8 8v3h-4v-3c0-3-2-4-5-4H8v4z" fill={gold} />
  <path d="M17 17h4v2h-4z" fill={orange} stroke="none" />
</>

const icons: Record<string, ReactNode> = {
  new: <>
    <path d="M5 2h9l5 5v15H5z" fill={paper} /><path d="M14 2v5h5" fill={sky} />
    <path d="M9 15h6m-3-3v6" stroke={teal} strokeWidth="2" />
  </>,
  open: <>
    <path d="M2 6h8l2 3h8v11H2z" fill={gold} /><path d="M4 12h18l-2 8H2z" fill={mint} />
  </>,
  save: <>
    <path d="M3 3h15l3 3v15H3z" fill={violet} /><path d="M7 3v7h10V3M7 21v-7h10v7" fill={paper} />
    <path d="M14 4v4M9 17h6" stroke={ink} />
  </>,
  print: <>
    <rect x="2" y="8" width="20" height="10" rx="3" fill={steel} />
    <path d="M6 8V2h12v6M6 15h12v7H6z" fill={paper} /><circle cx="18" cy="12" r="1" fill={teal} stroke="none" />
  </>,
  image: <>
    <rect x="2" y="4" width="20" height="16" rx="3" fill={sky} /><circle cx="16" cy="8.5" r="2" fill={gold} stroke="none" />
    <path d="m3 17 6-6 4 4 3-2 5 5H3z" fill={teal} />
  </>,
  undo: back,
  redo: <g transform="translate(24 0) scale(-1 1)">{back}</g>,
  home: <>
    <path d="M5 10v11h14V10" fill={paper} /><path d="m2 10 10-8 10 8-2 2-8-6-8 6z" fill={violet} />
    <path d="M10 21v-7h4v7" fill={mint} />
  </>,
  zoom: <>
    <path d="m14 15 6 6 2-2-6-6" fill={violet} /><circle cx="10" cy="10" r="7" fill={sky} />
    <path d="M7 10h6m-3-3v6" stroke={ink} strokeWidth="1.6" />
  </>,
  fit: <>
    <rect x="8" y="8" width="8" height="8" rx="1" fill={lilac} /><path d="M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5" fill="none" stroke={teal} strokeWidth="2" />
  </>,
  rotate: <>
    <circle cx="12" cy="12" r="3" fill={lilac} /><path d="M3 13a9 9 0 0 1 15-7l2-3 2 9-9-1 3-3a5.5 5.5 0 0 0-9 5 6 6 0 0 0 10 4l3 2A9 9 0 0 1 3 13Z" fill={teal} />
  </>,
  single: <>
    <rect x="2" y="4" width="20" height="16" rx="2" fill={blue} /><rect x="5" y="8" width="14" height="9" rx="1" fill={paper} stroke="none" />
  </>,
  four: <>
    <rect x="2" y="4" width="20" height="16" rx="2" fill={blue} /><path d="M5 8h6v4H5zm8 0h6v4h-6zm-8 6h6v4H5zm8 0h6v4h-6z" fill={paper} stroke="none" />
  </>,
  names: <>
    <path d="M3 5h18v10H8l-4 4v-4H3z" fill={lilac} /><path d="m6 13 3-6 3 6m-5-2h4m3-3h4m-4 4h3" fill="none" stroke={violet} />
  </>,
  'axis-x': axis('X', red),
  'axis-y': axis('Y', teal),
  'axis-z': axis('Z', blue),
  iso: <>
    <path d="m12 3 9 5v9l-9 5-9-5V8z" fill={paper} stroke={steel} />
    <path d="m11 14 8 3-2-4z" fill={red} stroke={red} /><path d="m11 14 1-9-3 3z" fill={teal} stroke={teal} />
    <path d="m11 14-5 4 1-4z" fill={blue} stroke={blue} /><circle cx="11" cy="14" r="1.6" fill={ink} />
  </>,
  reverse: <>
    <path d="M3 7h12V4l6 4-6 4V9H3z" fill={blue} /><path d="M21 15H9v-3l-6 4 6 4v-3h12z" fill={gold} />
  </>,
  limits: <>
    <rect x="3" y="3" width="18" height="18" rx="3" fill={paper} /><path d="M7 6h3v12H7z" fill={gold} />
    <path d="M12 7h5m-5 3h3m-3 4h3m-3 3h5" stroke={blue} /><path d="M5 13h6" stroke={red} strokeWidth="2" />
  </>,
  mesh: <>
    {box(paper, sky, lilac)}
    <path d="m7 4.5 10 5v10m0-15-10 5v10m-5-7.5 10 5 10-5M2 7l10 5 10-5" fill="none" stroke={blue} strokeWidth=".8" />
  </>,
  radiate: <>
    <circle cx="12" cy="12" r="10" fill={gold} /><circle cx="12" cy="12" r="2" fill={ink} stroke="none" />
    <path d="M9 5a7 7 0 0 1 6 0l-2 4h-2zm-4 8 4-1 1 2-3 4a7 7 0 0 1-2-5zm10-1 4 1a7 7 0 0 1-2 5l-3-4z" fill={ink} stroke="none" />
  </>,
  check: <>
    <g transform="translate(0 3) scale(.81)">{box(sky,blue,lilac)}</g><path d="m10 12 3 4 6-9 3 2-9 12-6-7z" fill={mint} stroke={teal} />
  </>,
  run: <>
    <rect x="4" y="2" width="16" height="20" rx="3" fill={blue} /><rect x="7" y="5" width="10" height="5" rx="1" fill={mint} />
    <path d="M8 14h1m3 0h1m3 0h1m-9 4h1m3 0h1m3 0h1" stroke={paper} strokeWidth="2" />
  </>,
  optimize: <>
    <rect x="2" y="3" width="20" height="18" rx="3" fill={lilac} />
    <text x="11.5" y="12.5" textAnchor="middle" fontSize="9" fontWeight="750" fill={ink} stroke="none">f(x)</text>
    <path d="M5 17q6-5 10 0t4-3" fill="none" stroke={teal} strokeWidth="1.5" /><circle cx="15" cy="17" r="1.4" fill={orange} stroke="none" />
  </>,
  face: <>
    {box(gold,mint,violet)}<path d="m2 7 5.5 2.7v10L2 17z" fill={teal} /><path d="m12 12 5-2.5v10L12 22z" fill={rose} />
  </>,
  cut: <>
    {box(paper,sky,lilac)}<path d="m2 14 10-5 10 5-10 5z" fill={gold} /><path d="m2 14 5-2.5 10 5-5 2.5z" fill={teal} />
  </>,
  'iso-surface': <>
    <path d="M3 13c3-1 4-8 9-9 4-1 6 3 6 6s4 3 4 7c0 3-5 5-10 4-6-1-12-3-9-8z" fill={lilac} />
    <path d="M5 15c6 1 8-5 13-5l3 4c-5-1-7 6-14 5z" fill={mint} /><path d="M10 6c4-3 8 0 8 4-3-1-5 0-8 2z" fill={gold} />
  </>,
  point: <>
    <path d="M2 12h20m-10-10v20" stroke={blue} /><circle cx="12" cy="12" r="6" fill={gold} />
    <circle cx="10" cy="10" r="2" fill={paper} stroke="none" />
  </>,
  probe: <>
    <path d="m2 13 9-5 11 5-10 7z" fill={mint} /><path d="m4 14 9-5 4 2-9 6z" fill={gold} />
    <path d="m12 3 7 6-4 1-2 5z" fill={paper} strokeWidth="1.4" />
  </>,
  variation: plot(<path d="m5 14 4-5 3 3 5-6" fill="none" stroke={blue} strokeWidth="1.5" />,'x'),
  history: plot(<path d="M5 8c4 0 3 6 7 6s3-2 6-2" fill="none" stroke={violet} strokeWidth="1.5" />,'t'),
  trials: plot(<><path d="m5 14 5-7 6 3" fill="none" stroke={red} /><path d="m5 14 5-3 7 2" fill="none" stroke={teal} /></>,'ID'),
  transient: <>
    <path d="M9 2h6v4H9z" fill={blue} /><circle cx="12" cy="13" r="8.5" fill={paper} />
    <path d="M12 13V4.5a8.5 8.5 0 0 1 7 3.7z" fill={gold} /><path d="M12 8v5l-3 2" fill="none" strokeWidth="1.6" />
  </>,
  load: <>
    <rect x="2" y="5" width="20" height="14" rx="3" fill={lilac} />
    <path d="M5 8h4v8H5z" fill={red} stroke="none" /><path d="M6 10h3v4H6z" fill={gold} stroke="none" />
    <text x="15" y="15" fontSize="8" fontWeight="750" textAnchor="middle" stroke="none" fill={ink}>ID</text>
  </>,
  report: <>
    <rect x="4" y="2" width="16" height="20" rx="2" fill={paper} /><path d="M4 6h16v4H4z" fill={steel} />
    <path d="M7 13h10m-10 4h10m-5-7v9" stroke={blue} />
  </>,
  values: <>
    <path d="M6 14V5a2.4 2.4 0 0 1 5 0v9a4 4 0 1 1-5 0z" fill={paper} />
    <path d="M8.5 10v7" stroke={red} strokeWidth="2" /><circle cx="8.5" cy="17.4" r="2" fill={red} stroke="none" />
    <path d="M15 4h5v5h-5z" fill={rose} /><path d="M15 9h5v5h-5z" fill={gold} /><path d="M15 14h5v5h-5z" fill={sky} />
  </>,
  assembly: <>
    <path d="M3 3h6v12h12v6H3z" fill={steel} /><path d="M9 15v-4h12v4" fill={sky} />
    <path d="m11 9 4-3 5 2-4 3z" fill={rose} /><path d="m11 9 5 2v5l-5-2zm5 2 4-3v5l-4 3z" fill={red} />
  </>,
  network: <>
    <path d="m5 6 3 3 1-3 3 3 2-3h5m-7 4v8" stroke={violet} fill="none" strokeWidth="1.6" />
    <circle cx="4" cy="6" r="2.5" fill={gold} /><circle cx="20" cy="6" r="2.5" fill={rose} /><circle cx="12" cy="19" r="2.5" fill={mint} />
  </>,
  'heat-exchanger': <>
    <rect x="4" y="3" width="16" height="18" rx="3" fill={paper} /><path d="M2 7h14v4H8m14 6H8v-4h7" fill="none" stroke={red} strokeWidth="2" />
    <path d="M2 17h6v-4h8m6-6h-6v4H8" fill="none" stroke={blue} strokeWidth="2" />
  </>,
  opening: <>
    <path d="M4 3h13v18H4zm3 4v10l7 2V5z" fill={violet} fillRule="evenodd" />
    <path d="M9 11h9V8l4 4-4 4v-3H9z" fill={mint} />
  </>,
  periodic: <>
    <path d="m3 8 5-5v13l-5 5z" fill={lilac} /><path d="m16 8 5-5v13l-5 5z" fill={mint} />
    <path d="M9 10h6l-2-2m2 6H9l2 2" stroke={orange} fill="none" strokeWidth="1.5" />
  </>,
  grille: <>
    <rect x="2" y="4" width="20" height="16" rx="3" fill={steel} /><path d="M5 7h14v2H5zm0 4h14v2H5zm0 4h14v2H5z" fill={blue} />
  </>,
  source: <>
    <path d="M4 14h16v4c0 4-16 4-16 0z" fill={red} /><ellipse cx="12" cy="14" rx="8" ry="3.5" fill={gold} />
    <path d="M9 13c-4-5 3-6 3-11 5 3 7 8 3 11z" fill={orange} /><path d="M11 13q-2-3 2-5 3 4 1 5z" fill={paper} stroke="none" />
  </>,
  pcb: <>
    <path d="m2 7 17-4 3 13-17 5z" fill={teal} /><path d="m7 10 4-1m5 4 4-1m-9 3-4 1m7-9 3-1" stroke={gold} strokeWidth="1.6" />
    <path d="m9 8 6-1 2 7-6 2z" fill={ink} stroke={mint} />
  </>,
  enclosure: <>
    {box(lilac,violet,blue)}<path d="m6 7 6-3 6 3-6 3z" fill={ink} /><path d="m12 12 8-4v8l-8 4z" fill={sky} />
  </>,
  plate: <>
    <path d="m2 13 10-8 10 4v3l-10 8-10-4z" fill={orange} /><path d="m2 13 10-8 10 4-10 8z" fill={gold} />
    <path d="m7 13 5-4 5 2" fill="none" stroke={paper} />
  </>,
  wall: <>
    <path d="m3 5 18-2v15l-18 3z" fill={rose} /><path d="m3 10 18-3M3 15l18-3M9 4v5m6 0v4m-6 1v6" stroke={red} strokeWidth="1.6" />
  </>,
  block: box(rose, red, orange),
  fan: <>
    <rect x="2" y="2" width="20" height="20" rx="4" fill={sky} /><circle cx="12" cy="12" r="8" fill={paper} stroke={blue} />
    <path d="M12 12c-7 0-6-6-2-5 2 0 2 3 2 5 2-6 7-4 5 0-1 2-3 1-5 0 4 5 0 9-2 5-1-2 0-3 2-5z" fill={violet} stroke="none" /><circle cx="12" cy="12" r="1.5" fill={ink} />
  </>,
  blower: <>
    <path d="M11 4h11v6h-4a8 8 0 1 1-7-6z" fill={blue} /><path d="M14 8a5.5 5.5 0 1 0 2.5 5" stroke={sky} strokeWidth="2.5" fill="none" />
    <circle cx="10.5" cy="12.5" r="2" fill={gold} />
  </>,
  resistance: <>
    {box(paper,mint,teal)}
    <path d="M6 12h.1M8 16h.1m-2 0h.1m9-3h.1m3 3h.1m1-5h.1M10 6h.1m4 1h.1" stroke={ink} strokeWidth="1.7" />
  </>,
  'heat-sink': <>
    <path d="M2 16h20v5H2z" fill={blue} /><path d="M4 4h3v12H4zm5 2h3v10H9zm5-2h3v12h-3zm5 2h2v10h-2z" fill={steel} />
  </>,
  package: <>
    <path d="M8 2v5m4-5v5m4-5v5M8 17v5m4-5v5m4-5v5M2 8h5m-5 4h5m-5 4h5m10-8h5m-5 4h5m-5 4h5" stroke={blue} strokeWidth="1.6" />
    <rect x="6" y="6" width="12" height="12" rx="2" fill={ink} /><circle cx="10" cy="10" r="1.3" fill={mint} stroke="none" />
  </>,
  materials: <>
    <circle cx="8" cy="8" r="5" fill={sky} /><path d="m8 19 6-11 6 11z" fill={gold} /><rect x="15" y="3" width="7" height="7" rx="2" fill={teal} />
  </>,
  edit: <>
    <path d="M3 5h14v16H3z" fill={paper} /><path d="M5 9h6m-6 8h5" stroke={blue} />
    <path d="m9 14 9-10 3 3-9 10-4 1z" fill={gold} /><path d="m16 6 2-2 3 3-2 2z" fill={rose} />
  </>,
  delete: <>
    <circle cx="12" cy="12" r="9" fill={rose} stroke="none" />
    <path d="m8 5 4 4 4-4 3 3-4 4 4 4-3 3-4-4-4 4-3-3 4-4-4-4z" fill={red} stroke="none" />
  </>,
  move: <>
    <rect x="7" y="7" width="10" height="10" rx="2" fill={mint} /><path d="M12 2 9 5h6zm0 20 3-3H9zM2 12l3 3V9zm20 0-3-3v6z" fill={red} stroke="none" />
  </>,
  copy: <>
    <rect x="3" y="3" width="12" height="12" rx="2" fill={lilac} /><rect x="9" y="9" width="12" height="12" rx="2" fill={sky} /><path d="M12 13h6m-6 4h4" stroke={blue} />
  </>,
  'align-face': alignment(<path d="m17 6 3-1v5l-3 1z" fill={violet} stroke="none" />),
  'align-edge': alignment(<path d="m14 15 8-3" stroke={violet} strokeWidth="2" />),
  'align-vertex': alignment(<circle cx="14" cy="15" r="1.5" fill={violet} stroke="none" />),
  'align-center': alignment(<><circle cx="6" cy="15" r="1.6" fill={teal} /><circle cx="18" cy="9" r="1.6" fill={violet} /></>),
  'face-center': alignment(<path d="M16 9h5m-2.5-2.5v5" stroke={violet} strokeWidth="1.5" />),
  'morph-face': alignment(<path d="m17 6 3-1v5l-3 1z" fill={orange} stroke="none" />,true),
  'morph-edge': alignment(<path d="m14 15 8-3" stroke={orange} strokeWidth="2" />,true),
  folder: <><path d="M2 6h8l2 3h9v11H2z" fill={gold} /><path d="M3 12h17" stroke={orange} /></>,
  groups: <><path d="M2 6h8l2 3h10v11H2z" fill={mint} /><path d="M6 12h4v4H6zm7 1h4v4h-4z" fill={teal} /></>,
  'post-tree': <><rect x="2" y="3" width="20" height="18" rx="3" fill={paper} /><path d="M4 7q4 5 8 0t8 0M4 12q4 5 8 0t8 0M4 17q4 5 8 0t8 0" fill="none" strokeWidth="1.8" stroke={violet} /><path d="M4 12q4 5 8 0t8 0" fill="none" stroke={orange} strokeWidth="1.8" /></>,
  trash: <><path d="m5 7 2 14h10l2-14z" fill={sky} /><path d="M3 5h18v3H3zM9 3h6v2H9z" fill={steel} /><path d="M10 11v7m4-7v7" stroke={blue} /></>,
  inactive: <><rect x="3" y="4" width="16" height="16" rx="2" fill={steel} /><circle cx="17" cy="15" r="5" fill={paper} /><path d="m15 13 4 4m0-4-4 4" stroke={red} strokeWidth="1.8" /></>,
  'model-tree': box(mint, teal, violet),
  'welcome-new': <><rect x="2" y="4" width="20" height="16" rx="3" fill={blue} /><rect x="5" y="8" width="14" height="9" rx="1" fill={paper} /><path d="M12 6l1.6 3.4 3.4 1.6-3.4 1.6L12 16l-1.6-3.4L7 11l3.4-1.6z" fill={gold} stroke={orange} /></>,
  unpack: <><path d="m2 8 6-5 4 2 4-2 6 5-4 4 2 6-8 4-8-4 2-6z" fill={gold} /><path d="m6 12 6 3 6-3m-6 3v7m0-17v6m-2-2 2 2 2-2" fill="none" stroke={ink} /></>,
  quit: <><circle cx="12" cy="12" r="9" fill={red} /><path d="M12 6v5m-3-3a5.5 5.5 0 1 0 6 0" fill="none" stroke={paper} strokeWidth="1.8" /></>,
  'app-badge': <><rect x="2" y="2" width="20" height="20" rx="6" fill={ink} /><path d="m5 15 4-6 4 4 5-6v6l-5 6-4-4-4 4z" fill={mint} stroke="none" /><circle cx="9" cy="7" r="2" fill={gold} stroke="none" /></>,
  globe: <><circle cx="12" cy="12" r="9" fill={sky} /><ellipse cx="12" cy="12" rx="4" ry="9" fill="none" stroke={blue} /><path d="M3 12h18" stroke={teal} /></>,
}

export function IcepakIcon({ name }: { name: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none"
    stroke={ink} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">
    {icons[name] ?? icons.folder}
  </svg>
}
