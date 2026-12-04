const drawings: Record<string, string> = {
  load: 'M3 7h6l2 2h10l-2 9H3z M3 7V5h7l2 2h6v2',
  Plane: 'M2 15 12 5l10 4-10 10z M12 5v14 M4 14l10 3 M7 10l10 3',
  IsoSurface: 'M3 14c2-8 6-9 9-5s4 3 9-1v4c-4 6-8 6-11 2s-5-1-7 4z',
  Streamline: 'M3 8c6-5 10 4 18-1 M3 12c6-5 10 4 18-1 M3 16c6-5 10 4 18-1 M17 5l4 2-3 3',
  Vector: 'M3 17l7-7m-5 0h5v5m2 3 8-8m-5 0h5v5M9 8l5-5m-4 0h4v4',
  VolumeRendering: 'M12 2 21 7v10l-9 5-9-5V7z M3 7l9 5 9-5 M12 12v10 M7 5l10 5v9',
  Contour: 'M3 4h18v16H3z M3 15c4 1 7-8 12-6 3 1 4 4 6 4 M3 18c5 0 9-7 12-5 2 1 4 4 6 4',
  Line: 'M4 6v13h16 M6 15l5-5 4 2 5-7 M18 5h2v2',
  table: 'M3 5h18v14H3z M3 10h18 M3 14h18 M9 5v14 M15 5v14',
  compare: 'M3 5h18v14H3z M12 5v14 M5 14l3-5 2 4 M14 10l2 5 3-4',
  calculator: 'M5 3h14v18H5z M8 7h8 M8 12h1m5 0h1m-7 4h1m5 0h1',
  expression: 'M8 5H5v14h3m8-14h3v14h-3 M14 7c-3-1-3 5-4 9 M9 11h6',
  picture: 'M3 5h18v14H3z M6 16l4-5 3 3 3-5 3 7z M7 8h1',
  animation: 'M4 5h16v14H4z M10 9l5 3-5 3z',
  reset: 'M5 11a7 7 0 1 1 1 6 M5 6v5h5',
  search: 'M15 15l5 5 M16 11a5 5 0 1 1-10 0 5 5 0 0 1 10 0z',
}

export function CfdPostIcon({ name, size = 19 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">
    <path d={drawings[name] ?? drawings.Plane} /><path d="M2 22h6" stroke="#edaf65" strokeWidth="1.8" />
  </svg>
}
