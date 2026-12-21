import type { Stage } from './zoomStore'

/** Coordinates are local to Milo. All face details open the head first. */
export function bodyPath(x: number, y: number, _z: number): Stage[] {
  if (Math.abs(x) > 0.39 && y > 1.88) return ['arm']
  if (y > 2.02) return ['head']
  if (Math.abs(x) > 0.285 && y > 0.9 && y < 2) return ['arm']
  if (y < 1.17) return ['legs']
  if (y < 1.54) return ['tummy']
  return ['chest']
}
