import { useRef, useState } from 'react'
import type { FieldProps } from '../types.ts'
import {
  HUMAN_MAX,
  HUMAN_MIN,
  SCALE_MAX,
  judge,
  straightness,
  type Point,
  type Verdict,
} from './straightness.ts'

const PAD_W = 780
const PAD_H = 300

const MESSAGES: Record<Verdict['kind'], string> = {
  pass: 'Verified. You are human enough.',
  'too-straight': 'Automated input detected. No human draws this straight.',
  'too-wobbly': 'That is not a line.',
  'too-short': 'Draw a line, not a dot.',
}

/** Where the attempt landed on the meter, clamped to the scale. */
function Meter({ value }: { value: number }) {
  const position = Math.min(value, SCALE_MAX) / SCALE_MAX
  const bandLeft = (HUMAN_MIN / SCALE_MAX) * 100
  const bandWidth = ((HUMAN_MAX - HUMAN_MIN) / SCALE_MAX) * 100

  return (
    <div className="mt-6">
      <div className="relative h-3 w-full rounded-full bg-white/8">
        <div
          className="absolute top-0 h-3 rounded-full bg-success/70"
          style={{ left: `${bandLeft}%`, width: `${bandWidth}%` }}
        />
        <div
          className="absolute -top-1.5 h-6 w-1 rounded-full bg-accent"
          style={{ left: `calc(${position * 100}% - 2px)` }}
        />
      </div>
      {/* "human" sits under the band it labels, not in the middle of the bar. */}
      <div className="label-xs relative mt-2 text-ink-faint">
        <span>robot</span>
        <span
          className="absolute -translate-x-1/2 text-success"
          style={{ left: `${bandLeft + bandWidth / 2}%` }}
        >
          human
        </span>
        <span className="absolute right-0">scribble</span>
      </div>
    </div>
  )
}

/**
 * Prove you are human: draw a straight line.
 *
 * Draw it well and you are rejected for being a machine. The green band on the meter is
 * the entire joke — it is a fifth of the scale wide (0.010–0.028 of 0.09), and it is visible from
 * the first attempt, so the clip needs no explaining.
 */
export function Bad({ value, onChange, onComplete }: FieldProps<boolean>) {
  const [points, setPoints] = useState<Point[]>([])
  const [verdict, setVerdict] = useState<Verdict | null>(null)
  const [attempts, setAttempts] = useState(0)
  const drawing = useRef(false)
  // Mirror of `points`, so the verdict is judged on the stroke as it actually ended
  // rather than on whatever React had committed when pointerup fired.
  const stroke = useRef<Point[]>([])
  const surface = useRef<SVGSVGElement>(null)

  const positionOf = (event: React.PointerEvent): Point => {
    const rect = surface.current!.getBoundingClientRect()
    // The stage is scaled, so map client pixels back into the drawing's own units.
    return {
      x: ((event.clientX - rect.left) / rect.width) * PAD_W,
      y: ((event.clientY - rect.top) / rect.height) * PAD_H,
    }
  }

  const start = (event: React.PointerEvent) => {
    if (value) return
    drawing.current = true
    event.currentTarget.setPointerCapture(event.pointerId)
    setVerdict(null)
    stroke.current = [positionOf(event)]
    setPoints(stroke.current)
  }

  const move = (event: React.PointerEvent) => {
    if (!drawing.current) return
    const point = positionOf(event)
    const previous = stroke.current[stroke.current.length - 1]
    if (previous && Math.hypot(point.x - previous.x, point.y - previous.y) < 3) return
    stroke.current = [...stroke.current, point]
    setPoints(stroke.current)
  }

  const end = () => {
    if (!drawing.current) return
    drawing.current = false
    setAttempts((count) => count + 1)

    const result = judge(stroke.current)
    setVerdict(result)
    if (result.kind === 'pass') {
      onChange(true)
      onComplete?.()
    }
  }

  const passed = value
  const measured = verdict ? straightness(points) : 0

  return (
    <div className="rounded-[1.25rem] border border-line bg-[#141414] p-10">
      <div className="flex items-baseline justify-between">
        <p className="label-xs text-ink-faint">Prove you are human: draw a straight line</p>
        {attempts > 0 && (
          <p className="label-xs text-ink-faint">
            Attempt <span className="text-accent">{attempts}</span>
          </p>
        )}
      </div>

      <svg
        ref={surface}
        viewBox={`0 0 ${PAD_W} ${PAD_H}`}
        style={{ width: PAD_W, height: PAD_H }}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        className={`mt-4 touch-none rounded-xl border bg-white/5 ${
          passed ? 'border-success/60' : 'cursor-crosshair border-line'
        }`}
      >
        {points.length > 1 && (
          <polyline
            points={points.map((point) => `${point.x},${point.y}`).join(' ')}
            fill="none"
            stroke={
              verdict?.kind === 'pass'
                ? 'var(--color-success)'
                : verdict
                  ? 'var(--color-danger)'
                  : 'var(--color-ink)'
            }
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
      </svg>

      {verdict && <Meter value={measured} />}

      <p className={`mt-5 text-lg ${verdict?.kind === 'pass' ? 'text-success' : 'text-danger'}`}>
        {verdict ? MESSAGES[verdict.kind] : ' '}
      </p>
    </div>
  )
}
