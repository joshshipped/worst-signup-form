import { useId } from 'react'
import type { FieldProps } from '../types.ts'

/**
 * The same gate, built properly: one checkbox, one click, no puzzle. Real sites do the
 * work in the background; this is what the user is supposed to see.
 */
export function Good({ value, onChange, onComplete }: FieldProps<boolean>) {
  const id = useId()

  return (
    <div className="rounded-[1.25rem] border border-line bg-surface p-10">
      <label htmlFor={id} className="flex w-fit cursor-pointer items-center gap-4">
        <input
          id={id}
          type="checkbox"
          checked={value}
          onChange={(event) => {
            onChange(event.target.checked)
            if (event.target.checked) onComplete?.()
          }}
          className="h-8 w-8 accent-[#FB923C]"
        />
        <span className="text-2xl text-ink">I am not a robot</span>
      </label>
      <p className="mt-4 text-ink-muted">That is the whole check.</p>
    </div>
  )
}
