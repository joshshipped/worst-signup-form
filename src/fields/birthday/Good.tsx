import { useEffect, useId, useState } from 'react'
import type { FieldProps } from '../types.ts'
import { formatLong, fromISO, toISO, today } from './dates.ts'

/**
 * The same field, built properly: the browser's own date input, one label, a sensible
 * maximum. Typing 05/06/1998 takes three seconds and no scrolling.
 *
 * A date past `max` can still be typed; the browser flags it (rangeOverflow) and words the
 * message itself. We only make that visible, once the value has settled: while a year is
 * being typed the browser passes through 0001, 0019, 0199, and those must not flash red.
 */
const SETTLE_MS = 600

export function Good({ value, onChange, onComplete }: FieldProps<string>) {
  const id = useId()
  const isToday = value === toISO(today())
  const [invalid, setInvalid] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!invalid) return
    const timer = setTimeout(() => setError(invalid), SETTLE_MS)
    return () => clearTimeout(timer)
  }, [invalid, value])

  return (
    <div className="rounded-[1.25rem] border border-line bg-surface p-10">
      <label htmlFor={id} className="label-xs text-ink-faint">
        Date of birth
      </label>

      <input
        id={id}
        type="date"
        value={value}
        max={toISO(today())}
        min="1900-01-01"
        onChange={(event) => {
          const { validity, validationMessage } = event.target
          const message = validity.rangeOverflow || validity.rangeUnderflow ? validationMessage : ''
          setInvalid(message)
          if (!message) setError('')
          onChange(event.target.value)
        }}
        onBlur={() => {
          setError(invalid)
          onComplete?.()
        }}
        className={`mt-3 block w-full rounded-xl border bg-white/5 px-6 py-5 text-4xl tabular-nums text-ink [color-scheme:dark] focus:outline-none ${
          error ? 'border-danger' : 'border-line focus:border-accent'
        }`}
      />

      <p className={`mt-4 ${error ? 'text-danger' : 'text-ink-muted'}`}>
        {error ||
          (isToday || !value ? 'Type it, or pick it from the calendar.' : formatLong(fromISO(value)))}
      </p>
    </div>
  )
}
