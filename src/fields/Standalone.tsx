import { useState } from 'react'
import type { FieldComponent } from './types.ts'

/**
 * A part page shows one field on its own, so somebody has to hold its value. The
 * finale does not use this — there, the form owns all four values at once.
 */
export function Standalone<T>({
  Field,
  initial,
}: {
  Field: FieldComponent<T>
  initial: () => T
}) {
  const [value, setValue] = useState<T>(initial)
  return <Field value={value} onChange={setValue} />
}
