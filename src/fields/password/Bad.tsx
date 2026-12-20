import { useEffect, useRef, useState } from 'react'
import { FixedLoop } from '../../physics/loop.ts'
import type { FieldProps } from '../types.ts'
import { BOX_H, BOX_W, CHAR_H, CHAR_W, PasswordBox } from './simulation.ts'

/**
 * Keystrokes closer together than this are "too fast" and the new character is flung
 * out of the box. Tuned against normal typing (150–250 ms between keys); fast typing
 * sits right on it, which is exactly where the joke lives.
 */
export const FAST_TYPING_MS = 120

const MAX_LENGTH = 24

/**
 * Characters with mass.
 *
 * The physics is the Pixel Shipper loop from portfolio-game: 60 Hz fixed timestep,
 * gravity 900 with a 1.8 fall multiplier, AABB resolved X before Y. React owns the
 * value string; the loop owns the bodies and writes their positions straight to the
 * DOM, so nothing here re-renders at 60 Hz.
 */
export function Bad({ value, onChange, onComplete }: FieldProps<string>) {
  const [chars, setChars] = useState<{ id: number; char: string }[]>([])
  const [lost, setLost] = useState(0)
  const [submitted, setSubmitted] = useState(false)

  const box = useRef(new PasswordBox())
  const nodes = useRef(new Map<number, HTMLSpanElement>())
  // -Infinity, not 0: with 0 the first keystroke on a freshly loaded page counts as
  // "fast" (performance.now() is still tiny) and the first character gets flung.
  const lastKey = useRef(Number.NEGATIVE_INFINITY)
  const loop = useRef<FixedLoop | null>(null)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    const world = box.current

    const tick = (dt: number) => {
      const escaped = world.step(dt)
      if (escaped.length > 0) {
        setChars(world.bodies.map((body) => ({ id: body.id, char: body.char })))
        setLost((count) => count + escaped.length)
        onChangeRef.current(world.value)
        for (const body of escaped) nodes.current.delete(body.id)
      }
    }

    const render = () => {
      for (const body of world.bodies) {
        const node = nodes.current.get(body.id)
        // Whole pixels only: subpixel positions make the glyphs shimmer.
        if (node) node.style.transform = `translate(${Math.round(body.x)}px, ${Math.round(body.y)}px)`
      }
      if (world.settled) loop.current?.stop()
    }

    loop.current = new FixedLoop(tick, render)
    return () => loop.current?.stop()
  }, [])

  const type = (char: string) => {
    if (box.current.bodies.length >= MAX_LENGTH) return

    const now = performance.now()
    const gap = now - lastKey.current
    lastKey.current = now

    const flung = gap < FAST_TYPING_MS
    box.current.spawn(char, flung)
    setChars(box.current.bodies.map((body) => ({ id: body.id, char: body.char })))
    onChange(box.current.value)
    loop.current?.start()
  }

  const backspace = () => {
    const last = box.current.bodies.pop()
    if (!last) return
    nodes.current.delete(last.id)
    setChars(box.current.bodies.map((body) => ({ id: body.id, char: body.char })))
    onChange(box.current.value)
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Backspace') {
      event.preventDefault()
      backspace()
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      if (box.current.bodies.length > 0) {
        setSubmitted(true)
        onComplete?.()
      }
      return
    }
    if (event.key.length === 1 && !event.metaKey && !event.ctrlKey) {
      event.preventDefault()
      type(event.key)
    }
  }

  if (submitted) {
    return (
      <div className="rounded-[1.25rem] border border-line bg-surface px-8 py-10">
        <p className="text-lg text-ink">
          Password set: <span className="font-mono text-accent">{value}</span>
        </p>
        <p className="mt-2 text-ink-muted">
          {lost > 0 ? `${lost} characters did not make it.` : 'Every character survived. Unusual.'}
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-[1.25rem] border border-line bg-[#141414] p-10">
      {/* A real input, focused and keyboard-driven — it just does not draw its own text. */}
      <label htmlFor="password-box" className="label-xs text-ink-faint">
        Password
      </label>

      <div
        className="relative mt-3 overflow-visible rounded-xl border border-line bg-white/5"
        style={{ width: BOX_W, height: BOX_H }}
      >
        <input
          id="password-box"
          type="text"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          value=""
          onChange={() => {}}
          onKeyDown={onKeyDown}
          autoFocus
          className="absolute inset-0 z-10 h-full w-full cursor-text bg-transparent text-transparent caret-transparent outline-none"
        />
        {chars.map(({ id, char }) => (
          <span
            key={id}
            ref={(node) => {
              if (node) nodes.current.set(id, node)
              else nodes.current.delete(id)
            }}
            style={{ width: CHAR_W, height: CHAR_H, willChange: 'transform' }}
            className="pointer-events-none absolute top-0 left-0 flex items-center justify-center font-mono text-4xl text-ink"
          >
            {char}
          </span>
        ))}
      </div>

      <p className="mt-4 text-ink-muted">
        {lost > 0 ? (
          <span className="text-danger">
            {lost} {lost === 1 ? 'character' : 'characters'} fell out. Type slower.
          </span>
        ) : (
          'Type your password. Press Enter when you are done.'
        )}
      </p>
    </div>
  )
}
