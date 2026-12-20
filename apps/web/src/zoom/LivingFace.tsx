import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import { life } from '../life'
import { toon } from './kit'

const skip = () => {}

/** Painted-eye centers on the same kid, measured from the head close-up. */
const EYES: { at: [number, number, number]; look: number }[] = [
  { at: [-0.045, 2.281, 0.174], look: -0.12 },
  { at: [0.074, 2.285, 0.180], look: 0.08 },
]

function Eye({ at, look }: { at: [number, number, number]; look: number }) {
  const lid = useRef<THREE.Group>(null!)
  useFrame(() => {
    const g = lid.current
    if (!g) return
    const shut = Math.min(1, life.blink)
    g.scale.y = 0.08 + 1.2 * shut
    g.position.y = 0.004 * (1 - shut) - 0.001 * shut
    g.visible = shut > 0.04
  })
  return (
    <group position={at} rotation={[0.04, look, 0]}>
      <mesh raycast={skip} material={toon('#f4efe8', { roughness: 0.38 })} scale={[1.36, 0.7, 0.32]}>
        <sphereGeometry args={[0.0106, 16, 12]} />
      </mesh>
      <mesh raycast={skip} material={toon('#5a3424', { roughness: 0.28 })} position={[0, -0.0002, 0.0046]} scale={[1, 1.02, 0.4]}>
        <sphereGeometry args={[0.0058, 14, 12]} />
      </mesh>
      <mesh raycast={skip} material={toon('#1a100c', { roughness: 0.34 })} position={[0, -0.0002, 0.0062]} scale={[1, 1.02, 0.38]}>
        <sphereGeometry args={[0.0029, 12, 10]} />
      </mesh>
      <mesh raycast={skip} material={toon('#fffaf4', { roughness: 0.14 })} position={[-0.002, 0.002, 0.0074]}>
        <sphereGeometry args={[0.0015, 8, 8]} />
      </mesh>
      <group ref={lid}>
        <mesh raycast={skip} position={[0, 0.0002, 0.004]} scale={[1.58, 1.02, 0.46]}>
          <sphereGeometry args={[0.0128, 14, 10]} />
          <meshBasicMaterial color="#c99584" />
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
        <mesh key={side} position={[side * 0.072, 2.242, 0.158]} raycast={skip} scale={[1.2, 0.7, 0.28]}>
          <sphereGeometry args={[0.026, 12, 8]} />
          <meshStandardMaterial color="#ee9a94" roughness={0.72} metalness={0} transparent opacity={0.28} depthWrite={false} />
        </mesh>
      ))}
      {EYES.map((eye) => (
        <Eye key={eye.at.join(',')} at={eye.at} look={eye.look} />
      ))}
    </group>
  )
}
