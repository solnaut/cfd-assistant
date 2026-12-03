import { useEffect, useRef, useState } from 'react'
import { IcepakIcon } from '../IcepakIcons'
import { topTools, sideTools, type Command } from '../icepakMenuData'

const groupNames = {
  top: ['File commands','Edit commands','Viewing options','Orientation commands','Model and solve','Postprocessing'],
  side: ['Object creation','Object modification','Alignment'],
}

export function IcepakToolbars({ position, execute, inspect, checked, visible = () => true }: {
  position: 'top' | 'side'
  execute: (command: Command, fromToolbar?: boolean) => void
  inspect: (path: string) => void
  checked: (path: string) => boolean | undefined
  visible?: (group: string) => boolean
}) {
  const [split, setSplit] = useState<{ path: string; left: number; top: number }>()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!split) return
    function close() { setSplit(undefined) }
    function dismiss(event: PointerEvent | KeyboardEvent) {
      if (event instanceof KeyboardEvent) {
        if (event.key !== 'Escape') return
        trigger.current?.focus()
        close()
      } else if (event.target instanceof Node && !root.current?.contains(event.target)) close()
    }
    document.addEventListener('pointerdown',dismiss)
    document.addEventListener('keydown',dismiss)
    window.addEventListener('resize',close)
    return () => {
      document.removeEventListener('pointerdown',dismiss)
      document.removeEventListener('keydown',dismiss)
      window.removeEventListener('resize',close)
    }
  },[split])

  return <div role="toolbar" aria-label={position === 'top' ? 'Workbench commands' : 'Object tools'}
    aria-orientation={position === 'top' ? 'horizontal' : 'vertical'} className={'ip-tools ip-tools-' + position}
    onScroll={() => setSplit(undefined)} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) setSplit(undefined)
    }} ref={root}>
    {(position === 'top' ? topTools : sideTools).map((group,index) => visible(groupNames[position][index]) &&
      <div role="group" aria-label={groupNames[position][index]} className="ip-tool-group" key={groupNames[position][index]}>
        {group.map((item) => <div key={item.path} className="ip-tool">
          <button type="button" title={item.label} aria-label={item.label} aria-pressed={checked(item.path)}
            onFocus={() => inspect(item.path)} onClick={() => { setSplit(undefined); execute(item,true) }}>
            <IcepakIcon name={item.icon!} />
          </button>
          {item.alternate && <button type="button" aria-label={item.label + ' options'} aria-expanded={split?.path === item.path}
            aria-haspopup="menu" className="ip-split-btn" onClick={(event) => {
              const bounds = event.currentTarget.getBoundingClientRect()
              trigger.current = event.currentTarget
              setSplit(split?.path === item.path ? undefined : {
                path: item.path, left: (root.current?.getBoundingClientRect().right ?? bounds.right) + 4,
                top: Math.min(bounds.top, window.innerHeight - 42),
              })
            }}>▾</button>}
          {item.alternate && split?.path === item.path && <div role="menu" className="ip-flyout" style={{ left:split.left, top:split.top }}>
            <button type="button" role="menuitem" autoFocus onClick={() => { setSplit(undefined); execute(item.alternate!,true) }}>{item.alternate.label}</button>
          </div>}
        </div>)}
      </div>)}
  </div>
}
