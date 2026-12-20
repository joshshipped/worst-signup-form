export interface Point {
  x: number
  y: number
}

/** Shorter than this and it is not a line, it is a dot. */
export const MIN_LENGTH = 220

/**
 * The window a human hand is allowed to land in. Narrow on purpose — it is the joke,
 * and it is the one number the part 4 script is allowed to quote.
 */
export const HUMAN_MIN = 0.01
export const HUMAN_MAX = 0.028

/** Above this the "line" is a scribble. Also the top of the meter. */
export const SCALE_MAX = 0.09

/**
 * Root-mean-square distance of the drawn points from the straight line between the
 * first and the last point, divided by that line's length. 0 is a perfect ruler.
 */
export function straightness(points: readonly Point[]): number {
  if (points.length < 3) return 0

  const first = points[0]!
  const last = points[points.length - 1]!
  const dx = last.x - first.x
  const dy = last.y - first.y
  const length = Math.hypot(dx, dy)
  if (length === 0) return SCALE_MAX

  let sum = 0
  for (const point of points) {
    // Perpendicular distance via the 2D cross product.
    const deviation = Math.abs(dx * (first.y - point.y) - (first.x - point.x) * dy) / length
    sum += deviation * deviation
  }

  return Math.sqrt(sum / points.length) / length
}

export const lengthOf = (points: readonly Point[]): number => {
  if (points.length < 2) return 0
  const first = points[0]!
  const last = points[points.length - 1]!
  return Math.hypot(last.x - first.x, last.y - first.y)
}

export type Verdict =
  | { kind: 'pass' }
  | { kind: 'too-straight' }
  | { kind: 'too-wobbly' }
  | { kind: 'too-short' }

export function judge(points: readonly Point[]): Verdict {
  if (lengthOf(points) < MIN_LENGTH) return { kind: 'too-short' }
  const value = straightness(points)
  if (value < HUMAN_MIN) return { kind: 'too-straight' }
  if (value > HUMAN_MAX) return { kind: 'too-wobbly' }
  return { kind: 'pass' }
}
