import { useId, useState } from 'react'
import type { FieldProps } from '../types.ts'

/**
 * The same field, built properly: one input, a show/hide button, a length hint that
 * does not scold. No rules that change while you type, no characters with mass.
 */
export function Good({ value, onChange, onComplete }: FieldProps<string>) {
  const id = useId()
  const [visible, setVisible] = useState(false)

  return (
    <div className="rounded-[1.25rem] border border-line bg-surface p-10">
      <label htmlFor={id} className="label-xs text-ink-faint">
        Password
      </label>

      <div className="mt-3 flex items-center gap-3">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          autoComplete="new-password"
          onChange={(event) => onChange(event.target.value)}
          onBlur={() => onComplete?.()}
          className="w-[780px] rounded-xl border border-line bg-white/5 px-6 py-5 font-mono text-3xl text-ink focus:border-accent focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setVisible((shown) => !shown)}
          className="label-xs cursor-pointer rounded-xl border border-line px-4 py-4 text-ink-muted transition-colors hover:border-accent/50 hover:text-ink"
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>

      <p className="mt-4 text-ink-muted">
        At least 8 characters. Everything on your keyboard is allowed.
        {value.length > 0 && value.length < 8 && (
          <span className="ml-2 text-ink-faint">{8 - value.length} to go.</span>
        )}
      </p>
    </div>
  )
}
