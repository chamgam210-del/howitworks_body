import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { life } from '../life'
import { toon } from './kit'

const skip = () => {}

/** Painted-eye centers on the kid mesh, raycast from the head close-up. */
const EYES: { at: [number, number, number]; normal: [number, number, number] }[] = [
  { at: [-0.068, 2.2796, 0.1487], normal: [-0.016, -0.129, 0.992] },
  { at: [0.0714, 2.2793, 0.1478], normal: [0.25, -0.471, 0.846] },
]

function Eye({ at, normal }: { at: [number, number, number]; normal: [number, number, number] }) {
  const lid = useRef<THREE.Group>(null!)
  const open = useRef<THREE.Group>(null!)
  const quat = useMemo(() => {
    const n = new THREE.Vector3(...normal).normalize()
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n)
  }, [normal])
  const pos = useMemo(() => {
    const n = new THREE.Vector3(...normal).normalize()
    return new THREE.Vector3(...at).addScaledVector(n, 0.0032)
  }, [at, normal])
  useFrame(() => {
    const shut = Math.min(1, life.blink)
    const g = lid.current
    if (g) {
      g.scale.y = 0.18 + 1.05 * shut
      g.visible = shut > 0.04
    }
    if (open.current) open.current.visible = shut < 0.55
  })
  return (
    <group position={pos} quaternion={quat}>
      {/* Skin cover hides the painted eye so each side shows one eye. */}
      <mesh raycast={skip} position={[0, 0, 0]} scale={[1.18, 0.88, 0.26]}>
        <sphereGeometry args={[0.0128, 16, 12]} />
        <meshStandardMaterial color="#e2b7a8" roughness={0.62} metalness={0} />
      </mesh>
      <group ref={open}>
        <mesh raycast={skip} material={toon('#f7f1ea', { roughness: 0.36 })} position={[0, 0, 0.0018]} scale={[1.22, 0.7, 0.32]}>
          <sphereGeometry args={[0.0104, 16, 12]} />
        </mesh>
        <mesh raycast={skip} material={toon('#5a3424', { roughness: 0.28 })} position={[0, -0.0002, 0.0046]} scale={[1, 1.04, 0.42]}>
          <sphereGeometry args={[0.0054, 14, 12]} />
        </mesh>
        <mesh raycast={skip} material={toon('#1a100c', { roughness: 0.34 })} position={[0, -0.0002, 0.006]} scale={[1, 1.04, 0.4]}>
          <sphereGeometry args={[0.0027, 12, 10]} />
        </mesh>
        <mesh raycast={skip} material={toon('#fffaf4', { roughness: 0.14 })} position={[-0.0018, 0.0018, 0.007]}>
          <sphereGeometry args={[0.0014, 8, 8]} />
        </mesh>
      </group>
      <group ref={lid}>
        <mesh raycast={skip} position={[0, 0, 0.0082]} scale={[1.24, 1.0, 0.3]}>
          <sphereGeometry args={[0.0136, 14, 10]} />
          <meshStandardMaterial color="#e2b7a8" roughness={0.62} metalness={0} />
        </mesh>
      </group>
    </group>
  )
}

/** Soft cheek blush, almond eyes, and a blink on the same kid. Hits are skipped so clicks still land on the face. */
export function LivingFace() {
  return (
    <group>
      {([-1, 1] as const).map((side) => (
        <mesh key={side} position={[side * 0.078, 2.236, 0.15]} raycast={skip} scale={[1.15, 0.62, 0.28]}>
          <sphereGeometry args={[0.026, 12, 8]} />
          <meshStandardMaterial color="#ee9a94" roughness={0.72} metalness={0} transparent opacity={0.32} depthWrite={false} />
        </mesh>
      ))}
      {EYES.map((eye) => (
        <Eye key={eye.at.join(',')} at={eye.at} normal={eye.normal} />
      ))}
    </group>
  )
}
