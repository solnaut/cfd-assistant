import { useId, type ReactNode } from 'react'

export function SpaceClaimTabs({ label, tabs, current, onChange, children, renderTab, vertical = false }: {
  label: string; tabs: readonly string[]; current: string; onChange: (tab: string) => void
  children: ReactNode; renderTab?: (tab: string) => ReactNode; vertical?: boolean
}) {
  const id = useId()
  return <div className={'sc-tabs' + (vertical ? ' sc-tabs-vertical' : '')}>
    <div className="sc-tablist" role="tablist" aria-label={label} aria-orientation={vertical ? 'vertical' : 'horizontal'}>
      {tabs.map((tab, index) => <button key={tab} type="button" role="tab" aria-label={tab} id={id + index}
        aria-controls={id + '-panel'} aria-selected={tab === current} tabIndex={tab === current ? 0 : -1}
        onClick={() => onChange(tab)} onKeyDown={(event) => {
          const forward = event.key === 'ArrowRight' || (vertical && event.key === 'ArrowDown')
          const backward = event.key === 'ArrowLeft' || (vertical && event.key === 'ArrowUp')
          const next = forward ? (index + 1) % tabs.length
            : backward ? (index + tabs.length - 1) % tabs.length
              : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1
          if (next < 0) return
          event.preventDefault()
          onChange(tabs[next])
          document.getElementById(id + next)?.focus()
        }}>{renderTab ? renderTab(tab) : tab}</button>)}
    </div>
    <div className="sc-tabpanel" id={id + '-panel'} role="tabpanel" aria-labelledby={id + tabs.indexOf(current)}>{children}</div>
  </div>
}
