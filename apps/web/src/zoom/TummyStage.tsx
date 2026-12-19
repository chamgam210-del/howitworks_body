import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Pin, Trail, Tube, curve, toon } from './kit'

const PIPE = '#f0c08a'
const STOMACH = '#ff8fab'
const LIVER = '#e25b4a'
const GUT = '#f6b56a'
const WALL = '#f4a0ae'

const PIPE_PTS: [number, number, number][] = [
  [0.02, 1.42, 0.28],
  [0.04, 1.28, 0.3],
  [0.1, 1.16, 0.32],
  [0.18, 1.08, 0.32],
]
const GUT_PTS: [number, number, number][] = [
  [0.22, 0.98, 0.32],
  [0.3, 0.88, 0.32],
  [0.08, 0.8, 0.32],
  [-0.16, 0.86, 0.32],
  [-0.28, 0.74, 0.32],
  [-0.04, 0.66, 0.32],
  [0.22, 0.7, 0.32],
  [0.08, 0.58, 0.3],
]
const FOOD_PTS: [number, number, number][] = [
  [0.03, 1.4, 0.34],
  [0.08, 1.22, 0.34],
  [0.2, 1.08, 0.34],
  [0.26, 0.98, 0.34],
  [0.1, 0.84, 0.34],
  [-0.18, 0.8, 0.34],
  [0.06, 0.66, 0.34],
  [0.1, 0.56, 0.32],
]

const LUMP_BITS: [number, number, number, number, number, number][] = [
  [0.0, 0.0, 0.0, 0.068, 0.052, 0.056],
  [0.038, 0.018, 0.012, 0.046, 0.036, 0.04],
  [-0.036, 0.016, 0.01, 0.044, 0.034, 0.038],
  [0.016, -0.028, 0.014, 0.042, 0.032, 0.036],
  [-0.018, 0.03, -0.008, 0.04, 0.03, 0.034],
]

/** Lumpy mashed apple that rides the food path. */
function FoodLump() {
  const lump = useRef<THREE.Group>(null!)
  const path = useMemo(() => curve(FOOD_PTS), [])
  useFrame(({ clock }) => {
    const u = (clock.elapsedTime * 0.12) % 1
    path.getPointAt(u, lump.current.position)
    const squash = u > 0.28 && u < 0.48 ? 0.78 : 1
    lump.current.scale.set(1, squash, 1)
    lump.current.rotation.z = u * 3.2
  })
  return (
    <group ref={lump}>
      {LUMP_BITS.map(([x, y, z, sx, sy, sz], i) => (
        <mesh
          key={i}
          position={[x, y, z]}
          scale={[sx, sy, sz]}
          rotation={[0.2 * i, 0.15, i * 0.7]}
          material={toon(i % 2 ? '#fff1c4' : '#f3d48a', { roughness: 0.42 })}
        >
          <sphereGeometry args={[1, 10, 8]} />
        </mesh>
      ))}
      <mesh position={[0.028, -0.008, 0.034]} scale={[0.024, 0.012, 0.014]} rotation={[0.2, 0.4, 0.6]} material={toon('#e3263a', { roughness: 0.22 })}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
      <mesh position={[-0.026, 0.02, 0.03]} scale={[0.018, 0.01, 0.012]} rotation={[-0.3, 0.2, -0.5]} material={toon('#e3263a', { roughness: 0.22 })}>
        <sphereGeometry args={[1, 8, 6]} />
      </mesh>
    </group>
  )
}

function BellyCut() {
  return (
    <group>
      <mesh position={[0.0, 1.02, 0.2]} scale={[0.42, 0.4, 0.08]} material={toon(WALL, { roughness: 0.48 })}>
        <sphereGeometry args={[1, 20, 14]} />
      </mesh>
      <Tube pts={PIPE_PTS} r={0.045} color={PIPE} radial={10} seg={16} />
      <mesh position={[0.22, 1.04, 0.3]} scale={[0.16, 0.2, 0.12]} rotation={[0.2, -0.15, 0.3]} material={toon(STOMACH, { roughness: 0.34 })}>
        <sphereGeometry args={[1, 18, 14]} />
      </mesh>
      <mesh position={[-0.2, 1.08, 0.28]} scale={[0.2, 0.13, 0.12]} rotation={[0.1, 0.25, 0.1]} material={toon(LIVER, { roughness: 0.32 })}>
        <sphereGeometry args={[1, 16, 12]} />
      </mesh>
      <Tube pts={GUT_PTS} r={0.048} color={GUT} radial={10} seg={36} />
      <Trail pts={FOOD_PTS} r={0.018} seg={40} color="#e8a84a" core="#fff1c8" speed={0.12} count={1} tail={2.2} base={0.2} />
      <FoodLump />
    </group>
  )
}

/** The same kid, cropped to the tummy, with a cut-open belly. */
export function TummyStage() {
  const { scene } = useGLTF('/models/kid-shell.glb')
  const fitted = useMemo(() => {
    const root = scene.clone(true)
    root.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.castShadow = true
      mesh.frustumCulled = false
    })
    const size = new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3())
    root.scale.setScalar(2.55 / Math.max(size.y, 0.001))
    const box = new THREE.Box3().setFromObject(root)
    root.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2)
    return root
  }, [scene])
  return (
    <group>
      <primitive object={fitted} />
      <BellyCut />
      <Pin at={[0.04, 1.34, 0.34]} label="Food pipe" side="left" tone="orange" len={36} />
      <Pin at={[0.24, 1.04, 0.4]} label="Stomach" side="right" tone="orange" len={40} />
      <Pin at={[-0.22, 1.1, 0.38]} label="Liver" side="left" tone="orange" len={36} />
      <Pin at={[-0.06, 0.62, 0.38]} label="Intestines" side="left" tone="orange" len={48} />
    </group>
  )
}
