import type { ReactNode } from 'react'
import type { TreeNode } from '../models/starccmLesson'

type Icon = TreeNode['icon'] | 'file' | 'save' | 'run' | 'step' | 'stop' | 'init' | 'compare' | 'search' | 'csv' | 'vector'

const strokes: Record<Icon, ReactNode> = {
  folder: <path d="M2 5h6l2 2h8v9H2z" fill="#e3b159" stroke="#845822"/>,
  part: <><path d="m10 2 7 4v8l-7 4-7-4V6z" fill="#8fd7cb" stroke="#276963"/><path d="m3 6 7 4 7-4m-7 4v8" stroke="#276963"/></>,
  mesh: <><path d="M3 3h14v14H3z" fill="#b4d8ea" stroke="#326b9c"/><path d="M3 8h14M3 13h14M8 3v14M13 3v14" stroke="#326b9c"/></>,
  physics: <><circle cx="10" cy="10" r="7" fill="#d7cdf0" stroke="#7155a1"/><path d="M11 4 6 11h4l-1 5 5-7h-4z" fill="#7155a1"/></>,
  plot: <><path d="M3 3v14h14" stroke="#637c91"/><path d="m5 13 3-5 3 3 5-6" stroke="#1b8e73"/></>,
  scene: <><path d="M2 4h16v12H2z" fill="#cce1f1" stroke="#526e92"/><path d="m4 13 5-6 3 4 2-2 2 4z" fill="#4588aa"/></>,
  settings: <><path d="M3 5h14M3 10h14M3 15h14" stroke="#637c91"/><path d="M7 3v4m7 1v4m-5 1v4" stroke="#087e79" strokeWidth="2"/></>,
  file: <><path d="M5 2h7l4 4v12H5z" fill="#e6edf2" stroke="#526e92"/><path d="M12 2v5h4m-6 3v5m-2.5-2.5h5" stroke="#367b83"/></>,
  save: <><path d="M3 3h12l2 2v12H3z" fill="#90b8d1" stroke="#486a85"/><path d="M6 3h7v5H6zm0 10h8v4H6z" fill="#f3f8fa" stroke="#486a85"/></>,
  run: <path d="m6 3 11 7-11 7z" fill="#41aa80" stroke="#167254"/>,
  step: <><path d="m4 4 9 6-9 6z" fill="#99d8bf" stroke="#167254"/><path d="M16 4v12" stroke="#167254" strokeWidth="2"/></>,
  stop: <rect x="4" y="4" width="12" height="12" rx="2" fill="#e89481" stroke="#ab4538"/>,
  init: <><path d="M17 8a7 7 0 1 0 0 4" stroke="#4387a1"/><path d="m17 3 1 5-5-1M10 6v8m-4-4h8" stroke="#4387a1"/></>,
  compare: <><path d="M2 4h6v12H2z" fill="#9cc9b4" stroke="#497963"/><path d="M12 4h6v12h-6z" fill="#b5c9e3" stroke="#586f9a"/><path d="M8 8h4m-4 4h4" stroke="#55687b"/></>,
  search: <><circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor"/><path d="m13 13 4 4" stroke="currentColor"/></>,
  csv: <><path d="M3 3h14v14H3z" fill="#c4e3cf" stroke="#56856a"/><path d="M3 7h14M3 12h14M9 3v14" stroke="#56856a"/></>,
  vector: <path d="M3 15 15 4m-7 0h7v7M3 9l6-6" stroke="#167254" strokeWidth="2"/>,
}

export function StarCcmIcon({ name }: { name: Icon }) {
  return <svg className="scc-icon" viewBox="0 0 20 20" width="18" height="18" fill="none" strokeWidth="1.3" aria-hidden="true">{strokes[name]}</svg>
}
