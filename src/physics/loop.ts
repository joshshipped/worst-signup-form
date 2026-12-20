import { MAX_FRAME_DELTA_MS, STEP_MS } from './constants.ts'

/**
 * The fixed-timestep accumulator from portfolio-game/src/game/game.ts.
 *
 * Physics ticks at a fixed 60 Hz; rendering runs at display rate through
 * requestAnimationFrame, so a 120 Hz screen does not double the simulation speed. The
 * frame delta is clamped, because a tab switch must not teleport bodies through walls.
 *
 * Lives outside React's render cycle: React owns the field's value string, this owns
 * the character bodies.
 */
export class FixedLoop {
  private rafId = 0
  private running = false
  private lastTime = 0
  private accumulator = 0

  private readonly tick: (dt: number) => void
  private readonly render: () => void

  constructor(tick: (dt: number) => void, render: () => void) {
    this.tick = tick
    this.render = render
  }

  start(): void {
    if (this.running) return
    this.running = true
    this.lastTime = performance.now()
    this.accumulator = 0
    this.rafId = requestAnimationFrame(this.frame)
  }

  stop(): void {
    this.running = false
    cancelAnimationFrame(this.rafId)
  }

  get isRunning(): boolean {
    return this.running
  }

  private frame = (now: DOMHighResTimeStamp) => {
    if (!this.running) return
    const delta = Math.min(now - this.lastTime, MAX_FRAME_DELTA_MS)
    this.lastTime = now
    this.accumulator += delta
    while (this.accumulator >= STEP_MS) {
      this.tick(STEP_MS / 1000)
      this.accumulator -= STEP_MS
    }
    this.render()
    this.rafId = requestAnimationFrame(this.frame)
  }
}
