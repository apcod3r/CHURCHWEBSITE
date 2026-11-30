import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

type Base = { id: string; value: string; onChange: (v: string) => void }

export function TextInput({ id, value, onChange, ...rest }: Base & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'id'>) {
  return <input id={id} className="a-input" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
}

export function TextArea({ id, value, onChange, rows = 4, ...rest }: Base & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange' | 'id'>) {
  return <textarea id={id} className="a-input" rows={rows} value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
}

export function Select({ id, value, onChange, options, ...rest }: Base & { options: { value: string; label: string }[] }
  & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'value' | 'onChange' | 'id'>) {
  return (
    <select id={id} className="a-input" value={value} onChange={(e) => onChange(e.target.value)} {...rest}>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  )
}

export function DateInput(props: Base) {
  return <TextInput type="date" {...props} />
}

export function TimeInput(props: Base) {
  return <TextInput type="time" {...props} />
}

/** An on/off switch with its label beside it; the whole line is clickable. */
export function Switch({ id, checked, onChange, label }: { id: string; checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label htmlFor={id} className="a-switch-line">
      <input id={id} type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="a-switch-track" aria-hidden="true" />
      <span>{label}</span>
    </label>
  )
}
