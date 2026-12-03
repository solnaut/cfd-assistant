import { useId, type ReactNode } from 'react'

export function ComsolTabs({ label, tabs, current, onChange, children, vertical = false, renderTab }: {
  label: string; tabs: readonly string[]; current: string; onChange: (tab: string) => void; children: ReactNode; vertical?: boolean;
  renderTab?: (tab: string) => ReactNode
}) {
  const id = useId()
  const index = Math.max(0, tabs.indexOf(current))
  return <div className={'cs-tabs' + (vertical ? ' cs-tabs-vertical' : '')}>
    <div role="tablist" aria-label={label} aria-orientation={vertical ? 'vertical' : undefined} className="cs-tablist">
      {tabs.map((tab, i) => <button key={tab} type="button" role="tab" id={id + i} aria-controls={id + '-panel'}
        aria-label={renderTab ? tab : undefined} aria-selected={i === index} tabIndex={i === index ? 0 : -1} onClick={() => onChange(tab)}
        onKeyDown={(event) => {
          const previous = vertical ? 'ArrowUp' : 'ArrowLeft'
          const next = vertical ? 'ArrowDown' : 'ArrowRight'
          const target = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
            : event.key === previous ? (i + tabs.length - 1) % tabs.length : event.key === next ? (i + 1) % tabs.length : -1
          if (target < 0) return
          event.preventDefault()
          onChange(tabs[target])
          document.getElementById(id + target)?.focus()
        }}>{renderTab ? renderTab(tab) : tab}</button>)}
    </div>
    <div role="tabpanel" aria-labelledby={id + index} id={id + '-panel'} className="cs-tabpanel">{children}</div>
  </div>
}
