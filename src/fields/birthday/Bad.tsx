import { useEffect, useRef, useState } from 'react'
import type { FieldProps } from '../types.ts'
import { EARLIEST, addDays, ageOn, formatLong, fromISO, toISO, today } from './dates.ts'

/** Press and hold does nothing for this long — a tap is exactly one day. */
const HOLD_DELAY_MS = 300
/** Days per second², while held. */
const ACCELERATION = 700
const MAX_SPEED = 2500
/** After release the counter keeps running, halving every this many seconds. */
const DECAY_HALF_LIFE_S = 0.35
const STOP_BELOW = 0.5

/**
 * A big "−1 day" button that accelerates when held, and a small "+1 day" that never does.
 *
 * Holding it accelerates; letting go does not stop it, it coasts. The overshoot is
 * the joke — you fly past 1998 into 1987 and then walk back one day at a time,
 * because the way forward is a single click, every time.
 */
export function Bad({ value, onChange, onComplete }: FieldProps<string>) {
  const date = fromISO(value)
  const [coasting, setCoasting] = useState(false)
  const [confirmed, setConfirmed] = useState(false)

  // The loop owns these; React must not re-render to keep them in sync.
  const held = useRef(false)
  const heldSince = useRef(0)
  const velocity = useRef(0)
  const fraction = useRef(0)
  const current = useRef(value)
  const raf = useRef(0)
  const lastTime = useRef(0)

  // The loop writes `current` itself before every onChange, so this only catches a
  // value changed from outside (the finale resetting the form, say).
  useEffect(() => {
    current.current = value
  }, [value])

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  const step = (days: number) => {
    const next = addDays(fromISO(current.current), days)
    const clamped = next < EARLIEST ? EARLIEST : next
    const iso = toISO(clamped)
    if (iso !== current.current) {
      current.current = iso
      onChange(iso)
    }
    return clamped > EARLIEST
  }

  const frame = (now: number) => {
    const dt = Math.min((now - lastTime.current) / 1000, 0.05)
    lastTime.current = now

    if (held.current) {
      if (now - heldSince.current > HOLD_DELAY_MS) {
        velocity.current = Math.min(velocity.current + ACCELERATION * dt, MAX_SPEED)
      }
    } else {
      velocity.current *= Math.pow(0.5, dt / DECAY_HALF_LIFE_S)
    }

    fraction.current += velocity.current * dt
    const whole = Math.floor(fraction.current)
    if (whole > 0) {
      fraction.current -= whole
      if (!step(-whole)) {
        velocity.current = 0
      }
    }

    if (!held.current && velocity.current < STOP_BELOW) {
      velocity.current = 0
      fraction.current = 0
      setCoasting(false)
      return
    }

    raf.current = requestAnimationFrame(frame)
  }

  const press = () => {
    if (held.current) return
    held.current = true
    heldSince.current = performance.now()
    lastTime.current = performance.now()
    fraction.current = 0
    step(-1)
    setCoasting(true)
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(frame)
  }

  const release = () => {
    held.current = false
    // A tap that never ramped up must not coast at all.
    if (velocity.current < STOP_BELOW) {
      velocity.current = 0
      cancelAnimationFrame(raf.current)
      setCoasting(false)
    }
  }

  const atFloor = toISO(date) === toISO(EARLIEST)
  const age = ageOn(date)
  const isToday = toISO(date) === toISO(today())

  if (confirmed) {
    return (
      <div className="rounded-[1.25rem] border border-line bg-surface px-8 py-10">
        <p className="text-lg text-ink">
          Date of birth: <span className="text-accent">{formatLong(date)}</span>
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-[1.25rem] border border-line bg-[#141414] p-10">
      <p className="label-xs text-ink-faint">Date of birth</p>

      <p
        className={`mt-4 text-6xl font-semibold tabular-nums transition-colors ${
          coasting ? 'text-accent' : 'text-ink'
        }`}
      >
        {formatLong(date)}
      </p>

      <p className="mt-3 text-ink-muted">
        {isToday
          ? 'You were born today. Adjust if necessary.'
          : age < 0
            ? 'You are not born yet.'
            : `That makes you ${age} years old.`}
        {atFloor && (
          <span className="ml-2 text-danger">
            We do not accept customers born before 1900.
          </span>
        )}
      </p>

      <div className="mt-10 flex items-center gap-5">
        <button
          type="button"
          onPointerDown={press}
          onPointerUp={release}
          onPointerLeave={release}
          onPointerCancel={release}
          className="cursor-pointer rounded-xl bg-accent px-12 py-6 text-2xl font-semibold text-[#0F0F0F] select-none"
        >
          − 1 day
        </button>

        <button
          type="button"
          onClick={() => step(1)}
          className="cursor-pointer rounded-lg border border-line px-4 py-2 text-sm text-ink-faint transition-colors hover:text-ink-muted"
        >
          + 1 day
        </button>

        <button
          type="button"
          onClick={() => {
            if (isToday) return
            setConfirmed(true)
            onComplete?.()
          }}
          className="cursor-pointer text-sm text-ink-faint underline underline-offset-4 hover:text-ink-muted"
        >
          That is my birthday
        </button>
      </div>
    </div>
  )
}
