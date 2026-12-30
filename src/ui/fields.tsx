import { TermText } from './TermText'

interface NumberFieldProps {
  label: string
  value: number
  step?: number
  min?: number
  max?: number
  onChange: (value: number) => void
}

export function NumberField({ label, value, step = 1, min, max, onChange }: NumberFieldProps) {
  const apply = (next: number) => {
    let v = next
    if (min != null) v = Math.max(min, v)
    if (max != null) v = Math.min(max, v)
    onChange(Number(v.toFixed(6)))
  }
  return (
    <div className="field">
      <div className="field-label"><TermText text={label} /></div>
      <div className="ctrl">
        <button type="button" className="stepper" onClick={() => apply(value - step)} aria-label={`${label}减小`}>
          −
        </button>
        <input
          type="number"
          aria-label={label}
          value={Number.isFinite(value) ? value : 0}
          step={step}
          min={min}
          max={max}
          onChange={(e) => apply(Number(e.target.value))}
        />
        <button type="button" className="stepper" onClick={() => apply(value + step)} aria-label={`${label}增大`}>
          +
        </button>
      </div>
    </div>
  )
}

interface SelectFieldProps {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}

export function SelectField({ label, value, options, onChange }: SelectFieldProps) {
  return (
    <div className="field">
      <div className="field-label"><TermText text={label} /></div>
      <div className="ctrl">
        <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

interface CheckFieldProps {
  label: string
  checked: boolean
  onChange: (value: boolean) => void
}

export function CheckField({ label, checked, onChange }: CheckFieldProps) {
  return (
    <div className="field">
      <div className="field-label"><TermText text={label} /></div>
      <div className="ctrl">
        <input type="checkbox" aria-label={label} checked={checked} onChange={(e) => onChange(e.target.checked)} />
      </div>
    </div>
  )
}
