import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { life } from '../life'
import { toon } from './kit'

const skip = () => {}

/** Painted-eye centers. The far eye is smaller on this 3/4 close-up, so each cover is sized to that eye. */
const EYES: {
  at: [number, number, number]
  normal: [number, number, number]
  cover: number
  white: number
  iris: number
  rim: [number, number, number]
  /** Mouth and nose cameras are more frontal, so the painted eye reads wider than on the head. */
  close: number
  closeAt: [number, number, number]
  closeRim: [number, number, number]
}[] = [
  { at: [-0.0615, 2.2796, 0.1490], normal: [-0.016, -0.129, 0.992], cover: 0.0146, white: 0.0122, iris: 0.0056, rim: [1.16, 0.84, 0.22], close: 1.34, closeAt: [-0.0675, 2.2796, 0.1490], closeRim: [1.52, 0.96, 0.34] },
  { at: [0.067, 2.2796, 0.1486], normal: [0.25, -0.471, 0.846], cover: 0.0164, white: 0.0142, iris: 0.0066, rim: [1.10, 0.76, 0.22], close: 1.32, closeAt: [0.0735, 2.2796, 0.1486], closeRim: [1.46, 0.90, 0.34] },
]

const SKIN = '#d4a48c'

function Eye({
  at,
  normal,
  cover,
  white,
  iris,
  rim,
  boost,
}: {
  at: [number, number, number]
  normal: [number, number, number]
  cover: number
  white: number
  iris: number
  rim: [number, number, number]
  boost: number
}) {
  const lid = useRef<THREE.Group>(null!)
  const open = useRef<THREE.Group>(null!)
  const quat = useMemo(() => {
    const n = new THREE.Vector3(...normal).normalize()
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n)
  }, [normal])
  const pos = useMemo(() => {
    const n = new THREE.Vector3(...normal).normalize()
    return new THREE.Vector3(...at).addScaledVector(n, 0.0034)
  }, [at, normal])
  useFrame(() => {
    const shut = Math.min(1, life.blink)
    const g = lid.current
    if (g) {
      g.scale.y = 0.18 + 0.82 * shut
      g.visible = shut > 0.04
    }
    if (open.current) open.current.visible = shut < 0.55
  })
  return (
    <group position={pos} quaternion={quat} scale={boost}>
      {/* Skin rim hides only the painted eye. */}
      <mesh raycast={skip} position={[0, 0, boost > 1 ? -0.0014 : 0]} scale={rim}>
        <sphereGeometry args={[cover, 16, 12]} />
        <meshBasicMaterial color={SKIN} />
      </mesh>
      <group ref={open}>
        <mesh raycast={skip} position={[0, 0, 0.0022]} scale={[1.18, 0.72, 0.3]}>
          <sphereGeometry args={[white, 16, 12]} />
          <meshStandardMaterial color="#f6f0e8" roughness={0.4} metalness={0} />
        </mesh>
        <mesh raycast={skip} material={toon('#5a3424', { roughness: 0.28 })} position={[0, -0.0002, 0.0048]} scale={[1, 1.04, 0.4]}>
          <sphereGeometry args={[iris, 14, 12]} />
        </mesh>
        <mesh raycast={skip} material={toon('#1a100c', { roughness: 0.34 })} position={[0, -0.0002, 0.0062]} scale={[1, 1.04, 0.38]}>
          <sphereGeometry args={[iris * 0.48, 12, 10]} />
        </mesh>
        <mesh raycast={skip} material={toon('#fffaf4', { roughness: 0.14 })} position={[-iris * 0.32, iris * 0.32, 0.0072]}>
          <sphereGeometry args={[iris * 0.24, 8, 8]} />
        </mesh>
      </group>
      <group ref={lid}>
        <mesh raycast={skip} position={[0, 0, 0.0036]} scale={rim}>
          <sphereGeometry args={[cover, 14, 10]} />
          <meshBasicMaterial color={SKIN} />
        </mesh>
      </group>
    </group>
  )
}

/** Soft cheek blush, almond eyes, and a blink on the same kid. Hits are skipped so clicks still land on the face. */
export function LivingFace({ close = false }: { close?: boolean }) {
  return (
    <group>
      {([-1, 1] as const).map((side) => (
        <mesh key={side} position={[side * 0.078, 2.236, 0.15]} raycast={skip} scale={[1.15, 0.62, 0.28]}>
          <sphereGeometry args={[0.026, 12, 8]} />
          <meshStandardMaterial color="#ee9a94" roughness={0.72} metalness={0} transparent opacity={0.32} depthWrite={false} />
        </mesh>
      ))}
      {EYES.map((eye) => (
        <Eye key={eye.at.join(',')} at={close ? eye.closeAt : eye.at} normal={eye.normal} cover={eye.cover} white={eye.white} iris={eye.iris} rim={close ? eye.closeRim : eye.rim} boost={close ? eye.close : 1} />
      ))}
    </group>
  )
}
