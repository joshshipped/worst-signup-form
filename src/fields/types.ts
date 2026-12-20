import type { ReactNode } from 'react'

/**
 * The one contract every field implements, bad and good alike.
 *
 * Because both twins take the same props, swapping them is a swapped import, and the
 * finale is composition rather than a rebuild: one form state, eight components to
 * choose from.
 */
export interface FieldProps<T> {
  value: T
  onChange: (value: T) => void
  /** Fired when the field considers itself done. */
  onComplete?: () => void
}

export type FieldComponent<T> = (props: FieldProps<T>) => ReactNode
