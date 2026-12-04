import type { ReactNode } from 'react'

export type TecplotIconName = 'brand' | 'zoom' | 'translate' | 'rotate' | 'probe' | 'slice' | 'trace' | 'tile' | 'export' | 'search' | 'book' | 'fit'
const shapes: Record<TecplotIconName, ReactNode> = {
  brand: <><path d="M3 17h18M4 12h16M6 7h12"/><path d="M7 20 11 4m2 16 4-16" stroke="#67e3cb"/></>,
  zoom: <><circle cx="10" cy="10" r="5.5"/><path d="m14 14 6 6"/><path d="M7.5 10h5M10 7.5v5" stroke="#148778"/></>,
  translate: <><path d="M12 3v18M3 12h18"/><path d="m9 6 3-3 3 3m-6 12 3 3 3-3M6 9l-3 3 3 3m12-6 3 3-3 3" stroke="#148778"/></>,
  rotate: <><path d="M20 10a8 8 0 1 0-1 7"/><path d="M20 5v5h-5" stroke="#148778"/></>,
  probe: <><circle cx="12" cy="12" r="6.5"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><circle cx="12" cy="12" r="1.8" fill="#148778" stroke="none"/></>,
  slice: <><path d="m3 7 9-4 9 4-9 4-9-4v10l9 4 9-4V7m-9 4v10"/><path d="m3 13 9 4 9-4" stroke="#148778"/></>,
  trace: <><path d="M3 17c4-12 11 4 18-10M3 12c6-10 11 2 17-7"/><path d="m16 6 4-1-1 4" stroke="#148778"/></>,
  tile: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16" stroke="#148778"/></>,
  export: <><path d="M5 14v6h14v-6M12 3v13"/><path d="m8 12 4 4 4-4" stroke="#148778"/></>,
  search: <><circle cx="10" cy="10" r="5.5"/><path d="m14 14 6 6"/></>,
  book: <><path d="M12 6c-2-2-5-2-9-2v15c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2Z"/><path d="M12 6v15" stroke="#148778"/></>,
  fit: <><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/><rect x="8" y="8" width="8" height="8" rx="1" stroke="#148778"/></>,
}

export function TecplotIcon({ name, size = 18 }: { name: TecplotIconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{shapes[name]}</svg>
}
