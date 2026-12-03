import type { FieldSpec } from '../comsolDialogData'

export interface FieldBinding {
  get: (key: string, fallback: FieldSpec['value']) => FieldSpec['value']
  set: (key: string, value: FieldSpec['value']) => void
}

export function ComsolFields({ binding, prefix, specs }: { binding: FieldBinding; prefix: string; specs: FieldSpec[] }) {
  return <div className="cs-fields">{specs.map(({ id, label, options, value }) => {
    const key = prefix + '.' + id
    const current = binding.get(key, value)
    return <label key={id}>
      <span>{label}</span>
      {options ? <select value={String(current)} onChange={(event) => binding.set(key, event.target.value)}>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select> : typeof value === 'boolean' ? <input type="checkbox" checked={Boolean(current)} onChange={(event) => binding.set(key, event.target.checked)} />
        : typeof value === 'number' ? <input type="number" step="any" value={String(current)} onChange={(event) => {
          if (Number.isFinite(event.target.valueAsNumber)) binding.set(key, event.target.valueAsNumber)
          else if (!event.target.value) binding.set(key, '')
        }} /> : <input value={String(current)} onChange={(event) => binding.set(key, event.target.value)} />}
    </label>
  })}</div>
}
