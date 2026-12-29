import * as THREE from 'three'
import { life } from '../life'

type XYZ = [number, number, number]
const smooth = THREE.MathUtils.smoothstep

// Joint positions measured in the fitted shell, with the feet at y=0.
// Shoulder and elbow weights blend across the sleeve rather than splitting
// the textured mesh. The same bones handle waving, landing and walking.
export function rigMilo(geometry: THREE.BufferGeometry, material: THREE.Material) {
  const root = new THREE.Bone()
  const bones = [root]
  function joint(parent: THREE.Bone, offset: XYZ) {
    const b = new THREE.Bone()
    b.position.set(...offset)
    parent.add(b)
    bones.push(b)
    return b
  }
  const limbs = [-1, 1].map(s => {
    const shoulder = joint(root, [s * 0.248, 1.89, -0.04])
    const elbow = joint(shoulder, [s * 0.136, -0.43, 0.025])
    const wrist = joint(elbow, [s * 0.09, -0.318, 0.012])
    const hip = joint(root, [s * 0.145, 1.055, -0.047])
    const knee = joint(hip, [s * 0.025, -0.5, -0.03])
    const ankle = joint(knee, [s * 0.008, -0.428, 0])
    return { s, shoulder, elbow, wrist, hip, knee, ankle }
  })
  const p = geometry.attributes.position
  const indices = new THREE.Uint16BufferAttribute(new Uint16Array(4 * p.count), 4)
  const weights = new THREE.Float32BufferAttribute(new Float32Array(4 * p.count), 4)
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i)
    const x = Math.abs(p.getX(i))
    const offset = p.getX(i) < 0 ? 1 : 7
    const shoulderBand = smooth(y, 1.57, 1.84)
    const edge = 0.31 - 0.053 * smooth(y, 1.37, 1.62) - shoulderBand * 0.111
    if (y > 0.89 && x > edge) {
      const sleeve = smooth(x, edge, edge + 0.011 + 0.116 * shoulderBand) * (1 - smooth(y, 1.89, 2.05))
      const elbow = 1 - smooth(y, 1.365, 1.55)
      const wrist = 1 - smooth(y, 1.075, 1.184)
      indices.setXYZW(i, 0, offset, offset + 1, offset + 2)
      weights.setXYZW(i, 1 - sleeve, sleeve * (1 - elbow), sleeve * (elbow - wrist), sleeve * wrist)
    } else {
      const leg = 1 - smooth(y, 0.765, 1.08)
      const knee = 1 - smooth(y, 0.474, 0.648)
      const ankle = 1 - smooth(y, 0.093, 0.2)
      indices.setXYZW(i, 0, offset + 3, offset + 4, offset + 5)
      weights.setXYZW(i, 1 - leg, leg - knee, knee - ankle, ankle)
    }
  }
  geometry.setAttribute('skinIndex', indices)
  geometry.setAttribute('skinWeight', weights)
  const mesh = new THREE.SkinnedMesh(geometry, material)
  mesh.add(root)
  mesh.bind(new THREE.Skeleton(bones))
  mesh.frustumCulled = false

  function pose(greeting: number, jump: number, walk: boolean) {
    const t = life.t
    const air = Math.max(0, ((t * 1.28) % 1 - 0.27) / 0.73)
    const lift = 4 * air * (1 - air) * jump
    const crouch = !air ? jump * Math.sin(Math.PI * ((t * 1.28) % 1) / 0.27) * 0.5 : 0
    const wave = smooth(greeting, 0, 0.55) * (1 - smooth(greeting, 1.68, 2.22))
    for (const { s, shoulder, elbow, wrist, hip, knee, ankle } of limbs) {
      const raised = s === -1 ? wave : 0
      const walkPhase = walk ? Math.max(0, s * Math.sin(t * 3.2)) : 0
      shoulder.rotation.z = s * (raised * 0.87 + lift * 0.76)
      elbow.rotation.z = s * raised * (1.85 + 0.18 * Math.sin(greeting * 10))
      elbow.rotation.x = -0.09 * lift - raised * 0.24
      wrist.rotation.z = s * raised * 0.21 * Math.sin(greeting * 10 - 0.6)
      wrist.rotation.y = s * raised * 1.14
      hip.rotation.x = -crouch - 0.55 * walkPhase - 0.22 * lift
      knee.rotation.x = 2 * crouch + 0.92 * walkPhase + 0.58 * lift
      ankle.rotation.x = -crouch - 0.14 * walkPhase + 0.07 * lift
    }
    // Keep the soles on the ground as the knee angles shorten the leg.
    return lift * 0.254 - 0.928 * (1 - Math.cos(crouch))
  }
  return { mesh, pose, limbs }
}
