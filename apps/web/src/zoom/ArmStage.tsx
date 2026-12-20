import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { NerveZap, Pin, Trail, Tube, toon } from './kit'

const MUSCLE = '#ff7a8a'
const BONE = '#f4ead6'
const BLOOD = '#e23b4a'
const NERVE = '#f0c84a'
const WALL = '#f0a0ae'

const BLOOD_PTS: [number, number, number][] = [
  [0.42, 1.38, 0.22],
  [0.4, 1.22, 0.24],
  [0.38, 1.06, 0.24],
  [0.36, 0.9, 0.22],
]
const NERVE_PTS: [number, number, number][] = [
  [0.28, 1.38, 0.22],
  [0.27, 1.22, 0.24],
  [0.28, 1.06, 0.24],
  [0.3, 0.9, 0.22],
]

function Biceps() {
  const m = useRef<THREE.Mesh>(null!)
  const pull = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const s = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 2.1)
    m.current.scale.set(1 + 0.32 * s, 1 - 0.22 * s, 1 + 0.2 * s)
    pull.current.rotation.z = -0.34 * s
  })
  return (
    <group ref={pull} position={[0.36, 1.28, 0.16]}>
      <mesh ref={m} position={[0, -0.12, 0.08]} material={toon(MUSCLE, { roughness: 0.32 })}>
        <capsuleGeometry args={[0.07, 0.2, 6, 12]} />
      </mesh>
      <mesh position={[0.01, -0.28, 0.02]} material={toon(BONE, { roughness: 0.28 })}>
        <capsuleGeometry args={[0.028, 0.28, 4, 8]} />
      </mesh>
      <Pin at={[0.02, -0.42, 0.04]} label="Bone" side="left" tone="orange" len={36} />
    </group>
  )
}

function ArmCut() {
  return (
    <group>
      <mesh position={[0.36, 1.14, 0.16]} scale={[0.16, 0.28, 0.08]} material={toon(WALL, { roughness: 0.46 })}>
        <sphereGeometry args={[1, 16, 12]} />
      </mesh>
      <Biceps />
      <Tube pts={BLOOD_PTS} r={0.018} color={BLOOD} radial={8} seg={14} />
      <Trail pts={BLOOD_PTS} r={0.016} seg={24} color="#e01838" core="#ffe8ec" speed={0.45} count={2} tail={1.4} base={0.7} />
      <Tube pts={NERVE_PTS} r={0.014} color={NERVE} radial={8} seg={14} />
      <NerveZap pts={NERVE_PTS} r={0.016} speed={0.5} count={2} />
    </group>
  )
}

/** The same kid, cropped to one arm, cut open to show muscle, bone, blood, and nerve. */
export function ArmStage() {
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
      <ArmCut />
      <Pin at={[0.36, 1.22, 0.28]} label="Muscle" side="left" tone="orange" len={40} />
      <Pin at={[0.42, 1.3, 0.28]} label="Blood" side="right" tone="orange" len={28} />
      <Pin at={[0.26, 1.16, 0.28]} label="Nerve" side="left" tone="orange" len={32} />
    </group>
  )
}
