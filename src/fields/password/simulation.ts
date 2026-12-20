import { FALL_GRAVITY_MULTIPLIER, GRAVITY } from '../../physics/constants.ts'
import { moveAndCollide, type Rect } from '../../physics/aabb.ts'

export const CHAR_W = 30
export const CHAR_H = 52
/** Inner size of the input box, in stage pixels. */
export const BOX_W = 780
export const BOX_H = 132
const PAD_X = 12

const WALL = 60
/** Below this the body is gone for good — and so is its character. */
const ESCAPE_MARGIN = 260

const REST_SPEED = 18
const GROUND_FRICTION = 0.72

export interface CharBody extends Rect {
  id: number
  char: string
  vx: number
  vy: number
  resting: boolean
}

/**
 * The password box as a physics world: floor, two walls, one body per typed character.
 *
 * A body at rest becomes a solid, so the newest character collides with the pile using
 * the game's `moveAndCollide` unchanged — no body-to-body solver was added for this.
 */
export class PasswordBox {
  readonly bodies: CharBody[] = []
  private nextId = 1

  private readonly statics: readonly Rect[] = [
    { x: 0, y: BOX_H, w: BOX_W, h: WALL }, // floor
    { x: -WALL, y: 0, w: WALL, h: BOX_H }, // left wall
    { x: BOX_W, y: 0, w: WALL, h: BOX_H }, // right wall — both only as tall as the box,
  ] //                                        which is how a flung character gets out.

  /** Where the next character drops in: the right end of the row. */
  private nextSlotX(): number {
    return Math.min(PAD_X + this.bodies.length * CHAR_W, BOX_W - CHAR_W - PAD_X)
  }

  spawn(char: string, flung: boolean): CharBody {
    const id = this.nextId++
    const body: CharBody = {
      id,
      char,
      x: this.nextSlotX(),
      y: -CHAR_H,
      w: CHAR_W,
      h: CHAR_H,
      vx: 0,
      vy: 0,
      resting: false,
    }

    if (flung) {
      // Deterministic direction, so two takes of the same typing look the same.
      body.vx = id % 2 === 0 ? 620 : -620
      body.vy = -880
    }

    this.bodies.push(body)
    return body
  }

  /** Solids for one body: the box, plus every other body that has come to rest. */
  private solidsFor(body: CharBody): Rect[] {
    const resting = this.bodies.filter((other) => other !== body && other.resting)
    return [...this.statics, ...resting]
  }

  /** One fixed 60 Hz step. Returns the bodies that left the box for good. */
  step(dt: number): CharBody[] {
    for (const body of this.bodies) {
      if (body.resting) continue

      const gravity = body.vy > 0 ? GRAVITY * FALL_GRAVITY_MULTIPLIER : GRAVITY
      body.vy += gravity * dt

      const result = moveAndCollide(body, body.vx * dt, body.vy * dt, this.solidsFor(body))

      if (result.collidedX) body.vx = 0
      if (result.hitHead) body.vy = 0
      if (result.landed) {
        body.vy = 0
        body.vx *= GROUND_FRICTION
        if (Math.abs(body.vx) < REST_SPEED) {
          body.vx = 0
          body.resting = true
        }
      }
    }

    const escaped = this.bodies.filter(
      (body) =>
        body.y > BOX_H + ESCAPE_MARGIN ||
        body.x < -ESCAPE_MARGIN ||
        body.x > BOX_W + ESCAPE_MARGIN,
    )

    for (const body of escaped) {
      this.bodies.splice(this.bodies.indexOf(body), 1)
    }

    return escaped
  }

  /** True once nothing is moving — the loop can stop until the next keystroke. */
  get settled(): boolean {
    return this.bodies.every((body) => body.resting)
  }

  get value(): string {
    return this.bodies.map((body) => body.char).join('')
  }
}
