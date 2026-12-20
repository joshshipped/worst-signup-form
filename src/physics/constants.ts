/**
 * Copied from portfolio-game/src/game/constants.ts. Same numbers as the Pixel Shipper
 * platformer — the password characters fall with the player's gravity.
 */
export const PHYSICS_HZ = 60
export const STEP_MS = 1000 / PHYSICS_HZ
export const MAX_FRAME_DELTA_MS = 50 // clamp after tab switches / stutters

export const GRAVITY = 900 // px/s² while rising
export const FALL_GRAVITY_MULTIPLIER = 1.8
