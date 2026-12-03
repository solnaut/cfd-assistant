import { useEffect, useRef, useState } from 'react'
import { menus, menuSeparators, type Command } from '../icepakMenuData'

export function IcepakMenuBar({ execute, inspect, checked, caption }: {
  execute: (command: Command) => void
  inspect: (path: string) => void
  checked: (path: string) => boolean | undefined
  caption: (command: Command) => string
}) {
  const ref = useRef<HTMLElement>(null)
  const [trail, setTrail] = useState<string[]>([])

  useEffect(() => {
    function close(event: PointerEvent) {
      if (event.target instanceof Node && !ref.current?.contains(event.target)) setTrail([])
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && trail.length) {
        event.preventDefault()
        setTrail([])
      }
    }
    document.addEventListener('pointerdown',close)
    document.addEventListener('keydown',escape)
    return () => {
      document.removeEventListener('pointerdown',close)
      document.removeEventListener('keydown',escape)
    }
  },[trail.length])

  function submenu(items: Command[], depth: number) {
    return <div className="ip-menu-popup" role="menu">
      {items.map((item) => {
        const open = trail[depth] === item.path
        const mark = checked(item.path)
        function reveal() {
          setTrail([...trail.slice(0,depth),item.path])
          inspect(item.path)
        }
        return <div key={item.path} className={menuSeparators.has(item.path) ? 'ip-menu-separator' : ''}>
          <button type="button" role={mark === undefined ? 'menuitem' : 'menuitemcheckbox'} aria-checked={mark} aria-label={caption(item)}
            aria-haspopup={item.children ? 'menu' : undefined} aria-expanded={item.children ? open : undefined}
            onMouseEnter={reveal} onFocus={() => inspect(item.path)}
            onClick={() => { if (item.children) reveal(); else { setTrail([]); execute(item) } }}>
            <span aria-hidden="true">{mark ? '✓' : ''}</span><span>{caption(item)}</span><kbd aria-hidden="true">{item.shortcut}</kbd>{item.children && <span aria-hidden="true">›</span>}
          </button>
          {open && item.children && submenu(item.children,depth + 1)}
        </div>
      })}
    </div>
  }

  return <nav className="ip-menubar" aria-label="Icepak menus" ref={ref}>
    {menus.map((item) => <div key={item.path} className="ip-menu-root">
      <button type="button" aria-haspopup="menu" aria-expanded={trail[0] === item.path}
        onMouseEnter={() => { if (trail.length && trail[0] !== item.path) { setTrail([item.path]); inspect(item.path) } }}
        onClick={() => { setTrail(trail[0] === item.path ? [] : [item.path]); inspect(item.path) }}>{caption(item)}</button>
      {trail[0] === item.path && submenu(item.children ?? [],1)}
    </div>)}
  </nav>
}
