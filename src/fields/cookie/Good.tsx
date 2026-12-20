import type { FieldProps } from '../types.ts'
import type { Consent } from './consent.ts'

const choice =
  'cursor-pointer rounded-xl border border-line px-8 py-4 text-lg font-semibold text-ink transition-colors hover:border-accent/50'

/**
 * The same field, built properly: two equal buttons, one sentence, no partners, no
 * dark pattern, done in one click. Same contract as the bad twin — the swap is an
 * import, which is the point of the whole series.
 */
export function Good({ value, onChange, onComplete }: FieldProps<Consent>) {
  const decide = (accepted: boolean) => {
    onChange({ decided: true, acceptedAll: accepted, active: accepted ? 2 : 0 })
    onComplete?.()
  }

  if (value.decided) {
    return (
      <div className="rounded-[1.25rem] border border-line bg-surface px-8 py-10">
        <p className="text-lg text-ink">
          {value.acceptedAll ? 'Analytics on.' : 'Analytics off.'} You can change this any time in
          settings.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-[1.25rem] border border-line bg-surface p-10">
      <p className="text-lg leading-relaxed text-ink">
        We use two cookies: one to keep you signed in, one to count page views. Analytics is
        optional.
      </p>
      <p className="mt-3 text-ink-muted">No third parties. Nothing is sold.</p>

      {/* Identical on purpose: same width, colour and weight, so neither answer is pre-picked. */}
      <div className="mt-8 grid grid-cols-2 gap-4">
        <button type="button" onClick={() => decide(true)} className={choice}>
          Allow analytics
        </button>
        <button type="button" onClick={() => decide(false)} className={choice}>
          Essential only
        </button>
      </div>
    </div>
  )
}
