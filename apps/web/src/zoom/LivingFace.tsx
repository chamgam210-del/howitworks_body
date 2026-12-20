import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { life } from '../life'
import { toon } from './kit'

const skip = () => {}

/** Full painted-eye centers on the kid mesh, not the pupil. */
const EYES: { at: [number, number, number]; normal: [number, number, number] }[] = [
  { at: [-0.062, 2.2802, 0.1488], normal: [-0.016, -0.129, 0.992] },
  { at: [0.06, 2.2799, 0.1489], normal: [0.25, -0.471, 0.846] },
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
    return new THREE.Vector3(...at).addScaledVector(n, 0.006)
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
      {/* Skin cover hides the whole painted eye, including the inner corner. */}
      <mesh raycast={skip} position={[0, 0, 0]} scale={[1.9, 1.12, 0.12]}>
        <sphereGeometry args={[0.023, 18, 12]} />
        <meshStandardMaterial color="#d7b0a4" roughness={0.7} metalness={0} />
      </mesh>
      <group ref={open}>
        <mesh raycast={skip} position={[0, 0, 0.0044]} scale={[1.72, 0.86, 0.28]}>
          <sphereGeometry args={[0.0176, 16, 12]} />
          <meshStandardMaterial color="#f7f1ea" roughness={0.4} metalness={0} />
        </mesh>
        <mesh raycast={skip} material={toon('#5a3424', { roughness: 0.28 })} position={[0, -0.0002, 0.0076]} scale={[1, 1.04, 0.36]}>
          <sphereGeometry args={[0.0072, 14, 12]} />
        </mesh>
        <mesh raycast={skip} material={toon('#1a100c', { roughness: 0.34 })} position={[0, -0.0002, 0.0094]} scale={[1, 1.04, 0.34]}>
          <sphereGeometry args={[0.0034, 12, 10]} />
        </mesh>
        <mesh raycast={skip} material={toon('#fffaf4', { roughness: 0.14 })} position={[-0.0024, 0.0022, 0.0108]}>
          <sphereGeometry args={[0.0017, 8, 8]} />
        </mesh>
      </group>
      <group ref={lid}>
        <mesh raycast={skip} position={[0, 0, 0.0126]} scale={[1.94, 1.16, 0.12]}>
          <sphereGeometry args={[0.0236, 16, 12]} />
          <meshStandardMaterial color="#d7b0a4" roughness={0.7} metalness={0} />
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
