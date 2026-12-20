import type { ReactNode } from 'react'
import { HANDLE } from '../parts.ts'
import { STAGE_H, STAGE_W, useStageScale } from './useStageScale.ts'

export interface FrameProps {
  /** Top left, e.g. `PART 03 / 04` or `PART 03 · THE FIX`. */
  badge: ReactNode
  /** Bottom line: what airs next. */
  tease: string
  /** The field, or whatever the page is about. */
  children: ReactNode
  /** Hidden in `?record` mode. */
  toggle?: ReactNode
}

/**
 * The shared recording frame: a fixed 4:5 stage on a #0F0F0F page.
 *
 * Badge, handle and next-episode line are part of the page, so they sit in every frame
 * of the footage without an editor ever being opened. The fields inside may break the
 * design system on purpose — this frame never does.
 */
export function Frame({ badge, tease, children, toggle }: FrameProps) {
  const scale = useStageScale()

  return (
    <div className="flex min-h-dvh items-center justify-center overflow-hidden">
      {/* Outer box carries the scaled footprint so centring survives small viewports. */}
      <div style={{ width: STAGE_W * scale, height: STAGE_H * scale }} className="relative">
        <div
          style={{
            width: STAGE_W,
            height: STAGE_H,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
          className="absolute top-0 left-0 flex flex-col px-16 py-14"
        >
          <header className="flex items-baseline justify-between">
            <p className="label-xs text-ink-muted">{badge}</p>
            <p className="label-xs text-accent">{HANDLE}</p>
          </header>

          <main className="flex flex-1 flex-col items-center justify-center py-10">{children}</main>

          <footer className="flex items-end justify-between gap-8">
            <p className="label-xs text-ink-faint">
              {tease}
              <span className="mx-3 text-ink-faint/60">·</span>
              play it · link in bio
            </p>
            {toggle}
          </footer>
        </div>
      </div>
    </div>
  )
}

/** The one control that is not part of the joke. Hidden while recording. */
export function GoodToggle({ good, onToggle }: { good: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="label-xs shrink-0 cursor-pointer rounded-xl border border-line px-4 py-2 text-ink-muted transition-colors hover:border-accent/50 hover:text-ink"
    >
      {good ? 'Show me the bad version' : 'Show me the good version'}
    </button>
  )
}
