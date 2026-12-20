import type { Stage } from './zoomStore'

/**
 * Body-space hit on the resting kid. Feet sit at y=0 and the head top is about 2.55.
 * Measured clicks: eye y≈2.28–2.29, nose y≈2.16–2.23, lip y≈2.09, ear x≈0.15 and back.
 * The under-eye cheek sits near y≈2.26 and stays on the head.
 */
export function facePath(x: number, y: number, z: number): Stage[] {
  const leftEye = x > -0.095 && x < -0.028
  const rightEye = x > 0.028 && x < 0.098
  if (z > 0.08 && y >= 2.275 && y <= 2.345 && (leftEye || rightEye)) return ['head', 'eye']
  if (z > 0.14 && y >= 2.145 && y < 2.255 && Math.abs(x) <= 0.055) return ['head', 'nose']
  if (z > 0.05 && y >= 2.05 && y < 2.145 && Math.abs(x) <= 0.075) return ['head', 'mouth']
  if (Math.abs(x) >= 0.14 && y >= 2.14 && y <= 2.32 && z < 0.08) return ['head', 'ear']
  return ['head']
}

/**
 * Head close-up. The lower nose underside sits near y≈2.219 and the lip near y≈2.213.
 */
export function headFacePath(x: number, y: number, z: number): Stage[] {
  if (y >= 2.268 && y <= 2.37 && Math.abs(x) <= 0.12 && z > 0.08) return ['head', 'eye']
  if (y >= 2.218 && y < 2.26 && z > 0.198 && Math.abs(x) <= 0.04) return ['head', 'nose']
  if (y >= 2.16 && y < 2.218 && z > 0.185 && Math.abs(x) <= 0.08) return ['head', 'mouth']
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
