import type { Stage } from './zoomStore'

/**
 * Body-space hit on the resting kid. Feet sit at y=0 and the head top is about 2.55.
 * Measured clicks: eye y≈2.29, nose y≈2.223, lower nose y≈2.198–2.203,
 * painted smile y≈2.168–2.179, chin y≈2.133–2.144.
 * The under-eye cheek sits near y≈2.26 and stays on the head. The chin stays on the head.
 */
export function facePath(x: number, y: number, z: number): Stage[] {
  const leftEye = x > -0.095 && x < -0.028
  const rightEye = x > 0.028 && x < 0.098
  if (z > 0.08 && y >= 2.275 && y <= 2.345 && (leftEye || rightEye)) return ['head', 'eye']
  if (z > 0.14 && y >= 2.19 && y < 2.255 && Math.abs(x) <= 0.05) return ['head', 'nose']
  if (z > 0.05 && y >= 2.152 && y < 2.19 && Math.abs(x) <= 0.048) return ['head', 'mouth']
  if (Math.abs(x) >= 0.14 && y >= 2.14 && y <= 2.32 && z < 0.08) return ['head', 'ear']
  return ['head']
}

/**
 * Head close-up on the current camera, with the idle sway held still so the
 * painted lip stays on one local height. Nose y≈2.225 z≈0.212, lower nose
 * y≈2.219 z≈0.210, lips y≈2.211 z≈0.197, chin y≈2.200 z≈0.192, cheek z≈0.186.
 */
export function headFacePath(x: number, y: number, z: number): Stage[] {
  if (y >= 2.255 && y <= 2.37 && Math.abs(x) <= 0.14 && z > 0.08) return ['head', 'eye']
  // The nose front sticks forward. On this 3/4 close-up the visible tip and
  // underside sit further left and back, about x -0.09 to -0.04 and z 0.14 to 0.18.
  const noseFront = y >= 2.216 && y < 2.26 && z > 0.202 && Math.abs(x) <= 0.05
  const noseSide = x <= -0.04 && x >= -0.10 && y >= 2.2 && y < 2.232 && z > 0.135 && z < 0.195
  if (noseFront || noseSide) return ['head', 'nose']
  // Painted lips sit near y≈2.211. The chin sits near y≈2.200 and stays on the head.
  if (y >= 2.205 && y < 2.216 && z > 0.19 && Math.abs(x) <= 0.07) return ['head', 'mouth']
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
