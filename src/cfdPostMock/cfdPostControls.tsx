export function CfdPostSelect<T extends string>({ label, value, choices, names, onChange, disabled = false }:
  { label: string; value: T; choices: readonly T[]; names?: (value: T) => string; onChange: (value: T) => void; disabled?: boolean }) {
  return <label className="cp-field-control"><span>{label}</span><select value={value} disabled={disabled} onChange={event => {
    const next = choices.find(choice => choice === event.target.value)
    if (next !== undefined) onChange(next)
  }}>{choices.map(choice => <option key={choice} value={choice}>{names?.(choice) ?? choice}</option>)}</select></label>
}

export function CfdPostNumber({ label, value, min, max, step = 1, onChange, range = false }:
  { label: string; value: number; min: number; max: number; step?: number | 'any'; onChange: (value: number) => void; range?: boolean }) {
  return <label className="cp-field-control"><span>{label}{range ? ` (${value})` : ''}</span><input aria-label={label} type={range ? 'range' : 'number'}
    value={value} min={min} max={max} step={step} onChange={event => {
      const n = event.target.valueAsNumber
      if (Number.isFinite(n)) onChange(Math.max(min, Math.min(max, n)))
    }} /></label>
}
