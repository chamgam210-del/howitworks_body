import type { Stage } from './zoomStore'

/**
 * Body-space hit on the resting kid. Feet sit at y=0 and the head top is about 2.55.
 * Measured clicks: eye y≈2.26, nose y≈2.18–2.23, mouth y≈2.10–2.16, ear x≈0.15 and back.
 */
export function facePath(x: number, y: number, z: number): Stage[] {
  const front = z > 0.1
  if (front && y >= 2.24 && y <= 2.37 && Math.abs(x) <= 0.09) return ['head', 'eye']
  if (front && y >= 2.17 && y < 2.24 && Math.abs(x) <= 0.1 && z > 0.14) return ['head', 'nose']
  if (front && y >= 2.06 && y < 2.17 && Math.abs(x) <= 0.13 && z > 0.1) return ['head', 'mouth']
  if (Math.abs(x) >= 0.14 && y >= 2.14 && y <= 2.32 && z < 0.08) return ['head', 'ear']
  return ['head']
}

/** Head close-up. The profile lip sits higher than the nose does on the full body. */
export function headFacePath(x: number, y: number, z: number): Stage[] {
  if (y >= 2.25 && y <= 2.37 && Math.abs(x) <= 0.12 && z > 0.08) return ['head', 'eye']
  if (y >= 2.224 && y < 2.28 && z > 0.16) return ['head', 'nose']
  if (y >= 2.12 && y < 2.224 && z > 0.15 && Math.abs(x) <= 0.08) return ['head', 'mouth']
  if (Math.abs(x) >= 0.14 && y >= 2.14 && y <= 2.32 && z < 0.08) return ['head', 'ear']
  return ['head']
}

/** Which zoom a click on the whole kid should open. */
export function bodyPath(x: number, y: number, z: number): Stage[] {
  if (y > 2.02) return facePath(x, y, z)
  // Arms hang beside the shirt; hands sit lower, beside the shorts.
  if (Math.abs(x) > 0.26 && y > 0.92 && y < 1.98) return ['arm']
  if (y < 1.16) return ['legs']
  if (y < 1.5) return ['tummy']
  return ['chest']
}
