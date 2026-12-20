import { useEffect, useRef, useState } from 'react'
import type { FieldProps } from '../types.ts'
import { PARTNERS, initialEnabled } from './partners.ts'
import type { Consent } from './consent.ts'

/** How long the switch you flipped is allowed to stay off before the others come back. */
const REVENGE_DELAY_MS = 260
/** How many partners come back each time you switch one off. */
const REVENGE_COUNT = 2
const FLASH_MS = 1100

/** Nearest-first, so the partners that come back are the ones on screen. */
function pickReturning(enabled: readonly boolean[], origin: number, count: number): number[] {
  return enabled
    .map((on, index) => ({ index, on }))
    .filter((entry) => !entry.on && entry.index !== origin)
    .sort((a, b) => Math.abs(a.index - origin) - Math.abs(b.index - origin))
    .slice(0, count)
    .map((entry) => entry.index)
}

function Switch({
  on,
  label,
  highlight,
  onToggle,
}: {
  on: boolean
  label: string
  highlight: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ${
        on ? 'bg-accent' : 'bg-white/12'
      } ${highlight ? 'ring-2 ring-accent ring-offset-2 ring-offset-[#141414]' : ''}`}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-[#0F0F0F] transition-all duration-200 ${
          on ? 'left-6' : 'left-1'
        }`}
      />
    </button>
  )
}

/**
 * "Reject all" does not reject anything — it hands you 47 switches.
 *
 * The punchline is the counter, not the list: switching a partner off brings two you
 * already switched off back on, so the number goes *up*. That reads in a silent clip
 * in one interaction, which the original "quietly re-enables one" version did not.
 */
export function Bad({ value, onChange, onComplete }: FieldProps<Consent>) {
  const [enabled, setEnabled] = useState<boolean[]>(initialEnabled)
  const [open, setOpen] = useState(false)
  const [returning, setReturning] = useState<readonly number[]>([])
  const [delta, setDelta] = useState(0)
  const timers = useRef<number[]>([])

  useEffect(
    () => () => {
      for (const timer of timers.current) window.clearTimeout(timer)
    },
    [],
  )

  const active = enabled.filter(Boolean).length

  const toggle = (index: number) => {
    if (enabled[index]) {
      const returned = pickReturning(enabled, index, REVENGE_COUNT)

      setEnabled((current) => current.map((on, i) => (i === index ? false : on)))

      timers.current.push(
        window.setTimeout(() => {
          setEnabled((current) => current.map((on, i) => (returned.includes(i) ? true : on)))
          setReturning(returned)
          setDelta(returned.length)
          timers.current.push(
            window.setTimeout(() => {
              setReturning([])
              setDelta(0)
            }, FLASH_MS),
          )
        }, REVENGE_DELAY_MS),
      )
    } else {
      setEnabled((current) => current.map((on, i) => (i === index ? true : on)))
    }
  }

  const finish = (acceptedAll: boolean) => {
    onChange({ decided: true, acceptedAll, active: acceptedAll ? PARTNERS.length : active })
    onComplete?.()
  }

  if (value.decided) {
    return (
      <div className="rounded-[1.25rem] border border-line bg-surface px-8 py-10 text-center">
        <p className="text-lg text-ink">
          Preferences saved.{' '}
          <span className="text-accent">
            {value.active} of {PARTNERS.length}
          </span>{' '}
          partners are active.
        </p>
      </div>
    )
  }

  if (!open) {
    return (
      <div className="rounded-[1.25rem] border border-line bg-[#141414] p-10">
        <p className="text-lg leading-relaxed text-ink-muted">
          We and our <span className="text-ink">{PARTNERS.length} carefully selected partners</span>{' '}
          store and access information on your device to make your experience seamless, personal and
          frictionless.
        </p>
        <div className="mt-8 flex items-center gap-8">
          <button
            type="button"
            onClick={() => finish(true)}
            className="cursor-pointer rounded-xl bg-accent px-10 py-5 text-xl font-semibold text-[#0F0F0F]"
          >
            Accept all
          </button>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="cursor-pointer text-sm text-ink-faint underline underline-offset-4 hover:text-ink-muted"
          >
            Reject all
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-[1.25rem] border border-line bg-[#141414]">
      <div className="flex items-end justify-between border-b border-line px-8 py-6">
        <div>
          <p className="label-xs text-ink-faint">Active partners</p>
          <p className="mt-1 flex items-baseline gap-3 text-5xl font-semibold tabular-nums">
            <span className={delta > 0 ? 'text-accent' : 'text-ink'}>{active}</span>
            <span className="text-2xl text-ink-faint">/ {PARTNERS.length}</span>
            {delta > 0 && <span className="text-2xl text-accent">+{delta}</span>}
          </p>
        </div>
        <p className="max-w-xs text-right text-sm text-ink-faint">
          We saved your previous choices. Switch off any partner you do not wish to share with.
        </p>
      </div>

      <ul className="h-[480px] overflow-y-auto">
        {PARTNERS.map((partner, index) => (
          <li
            key={partner.name}
            className={`flex items-center justify-between gap-6 border-b border-line/60 px-8 py-4 transition-colors duration-300 ${
              returning.includes(index) ? 'bg-accent/12' : ''
            }`}
          >
            <span>
              <span className="block text-ink">{partner.name}</span>
              <span className="block text-sm text-ink-faint">{partner.purpose}</span>
            </span>
            <Switch
              on={enabled[index] ?? false}
              label={partner.name}
              highlight={returning.includes(index)}
              onToggle={() => toggle(index)}
            />
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between border-t border-line px-8 py-6">
        <button
          type="button"
          onClick={() => finish(false)}
          className="cursor-pointer text-sm text-ink-faint underline underline-offset-4 hover:text-ink-muted"
        >
          Save preferences
        </button>
        <button
          type="button"
          onClick={() => finish(true)}
          className="cursor-pointer rounded-xl bg-accent px-8 py-4 text-lg font-semibold text-[#0F0F0F]"
        >
          Accept all
        </button>
      </div>
    </div>
  )
}
