import type { ReactNode } from 'react'
import { HANDLE, SERIES_LINE } from '../parts.ts'

export const OG_W = 1200
export const OG_H = 630

export interface OgFrameProps {
  badge: ReactNode
  title: string
  children: ReactNode
}

/**
 * The 1200×630 link preview. Its own landscape composition on purpose: a 4:5 stage
 * cannot become 1200×630 without letterboxing, and a letterboxed preview in a DM looks
 * like a mistake. Same components inside, different arrangement.
 *
 * Rendered by scripts/og.ts at a 1200×630 viewport, so nothing here scales.
 */
export function OgFrame({ badge, title, children }: OgFrameProps) {
  return (
    <div
      style={{ width: OG_W, height: OG_H }}
      className="flex items-stretch gap-14 overflow-hidden px-16 py-14"
    >
      <div className="flex w-[46%] shrink-0 flex-col justify-between">
        <p className="label-xs text-ink-muted">{badge}</p>
        <div className="flex flex-col gap-5">
          <h1 className="text-[3.4rem] leading-[1.08]">{title}</h1>
          <p className="max-w-md text-lg text-ink-muted">{SERIES_LINE}</p>
        </div>
        <p className="label-xs text-accent">{HANDLE}</p>
      </div>

      {/* The live field, shown at half size — a preview, not a screenshot of a screenshot.
          `zoom` rather than `transform: scale`, because zoom shrinks the layout box too,
          so plain flex centring keeps working. Only Chromium ever renders this page. */}
      <div className="flex flex-1 items-center justify-center overflow-hidden rounded-[1.25rem] border border-line bg-surface p-6">
        <div style={{ zoom: 0.5, width: 960 }}>{children}</div>
      </div>
    </div>
  )
}
