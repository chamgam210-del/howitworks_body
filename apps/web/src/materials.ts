import * as THREE from 'three'

export type Sys =
  | 'skin' | 'skull' | 'spine' | 'ribs' | 'limbBones' | 'muscles' | 'vessels'
  | 'trunk' | 'nerves' | 'heart' | 'lungs' | 'brain' | 'gut' | 'kidneys' | 'ears' | 'mouth'
  | 'dermis' | 'sweat' | 'immune' | 'hormones'
  | 'eyeIn' | 'eyeOut' | 'air'

export const clipPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 100)

export const heartPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 100)

export const world = { peel: 0 }
export const cur: Record<string, number> = {}
export const highlight = new Set<string>()

const shell = new Set<THREE.Material>()
const sys = new Map<string, Set<THREE.MeshStandardMaterial>>()

export function shellMat(color: string, o: THREE.MeshPhysicalMaterialParameters = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.58,
    sheen: 0.85,
    sheenRoughness: 0.45,
    sheenColor: new THREE.Color('#ffd9c4'),
    clearcoat: 0.12,
    clearcoatRoughness: 0.35,
    clippingPlanes: [clipPlane],
    side: THREE.DoubleSide,
    ...o,
  })
  shell.add(m)
  return m
}

export function sysMat(system: Sys, color: string, o: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color,
    flatShading: true,
    roughness: 0.34,
    metalness: 0,
    clearcoat: 0.52,
    clearcoatRoughness: 0.22,
    emissive: new THREE.Color(color),
    emissiveIntensity: 0.14,
    side: THREE.DoubleSide,
    ...(o as THREE.MeshPhysicalMaterialParameters),
  })
  m.userData.sys = system
  if (!sys.has(system)) sys.set(system, new Set())
  sys.get(system)!.add(m)
  return m
}

export function applyAlpha(system: string, a: number, time: number) {
  const hl = highlight.has(system)
  const pulse = hl ? 0.28 + 0.16 * Math.sin(time * 6) : 0.1
  const set = sys.get(system)
  if (set) {
    for (const m of set) {
      const base = (m.userData.base ??= m.opacity)
      const op = a * base * (m.userData.mult ?? 1)
      const tr = op < 0.99
      if (m.transparent !== tr) {
        m.transparent = tr
        m.needsUpdate = true
      }
      m.opacity = op
      m.depthWrite = op > 0.7
      m.visible = op > 0.01
      m.emissiveIntensity = pulse + (m.userData.glow ?? 0)
    }
  }
}

export function applyShell(a: number) {
  for (const m of shell) {
    const base = (m.userData.base ??= m.opacity)
    const op = a * base
    const tr = op < 0.99
    if (m.transparent !== tr) {
      m.transparent = tr
      m.needsUpdate = true
    }
    m.opacity = op
    m.depthWrite = op > 0.7
    ;(m as THREE.MeshPhysicalMaterial).envMapIntensity = a * a
    ;(m as THREE.MeshPhysicalMaterial).sheen = (m.userData.sheen0 ??= (m as THREE.MeshPhysicalMaterial).sheen) * a
  }
}

export function skinRaycast(this: THREE.Mesh, rc: THREE.Raycaster, hits: THREE.Intersection[]) {
  // Shell showing: hidden built skin must not steal clicks. Peeled open: insides own the clicks.
  if (world.peel <= 0.55 || world.peel > 0.3) return
  THREE.Mesh.prototype.raycast.call(this, rc, hits)
}

export const tap = { moved: false }
