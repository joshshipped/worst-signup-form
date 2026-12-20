import { useEffect, useState } from 'react'

/** 4:5, the Reel frame. Everything on a part page is laid out in these units. */
export const STAGE_W = 1080
export const STAGE_H = 1350

function computeScale(): number {
  // Capped at 1: recording is meant to happen at exactly 1:1. Chrome in fullscreen
  // on a 2560×1440 display gives a 1440 px tall viewport, so the stage lands native.
  return Math.min(1, window.innerWidth / STAGE_W, window.innerHeight / STAGE_H)
}

/**
 * One number that serves both audiences: 1:1 while recording, fit-to-viewport on a
 * phone. Because the design is sized for the stage, a 48 px heading scaled to ~0.36
 * on a 390 px phone lands at normal reading size — no mobile branch anywhere.
 */
export function useStageScale(): number {
  const [scale, setScale] = useState(computeScale)

  useEffect(() => {
    const update = () => setScale(computeScale())
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  return scale
}
