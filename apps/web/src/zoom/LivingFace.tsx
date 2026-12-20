import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { life } from '../life'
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
  { at: [-0.0648, 2.2796, 0.1490], normal: [-0.016, -0.129, 0.992], cover: 0.0158, white: 0.0140, iris: 0.0110, rim: [1.36, 0.86, 0.28], close: 1.28, closeAt: [-0.0668, 2.2776, 0.1530], closeRim: [1.34, 0.78, 0.16] },
  { at: [0.0702, 2.2796, 0.1486], normal: [0.25, -0.471, 0.846], cover: 0.0172, white: 0.0152, iris: 0.0120, rim: [1.24, 0.74, 0.28], close: 1.24, closeAt: [0.0742, 2.2780, 0.1486], closeRim: [1.28, 0.74, 0.16] },
]

const SKIN = '#d2a08c'

function Eye({
  at,
  normal,
  cover,
  white,
  iris,
  rim,
  boost,
  almond,
  close,
  head,
}: {
  at: [number, number, number]
  normal: [number, number, number]
  cover: number
  white: number
  iris: number
  rim: [number, number, number]
  boost: number
  almond: boolean
  close: boolean
  head: boolean
}) {
  const lid = useRef<THREE.Group>(null!)
  const open = useRef<THREE.Group>(null!)
  const quat = useMemo(() => {
    const n = new THREE.Vector3(...normal).normalize()
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n)
  }, [normal])
  const pos = useMemo(() => {
    const n = new THREE.Vector3(...normal).normalize()
    return new THREE.Vector3(...at).addScaledVector(n, close ? 0.0090 : 0.0042)
  }, [at, normal, close])
  useFrame(() => {
    const shut = Math.min(1, life.blink)
    const g = lid.current
    if (g) {
      g.scale.y = 0.18 + 0.82 * shut
      g.visible = shut > 0.04
    }
    if (open.current) open.current.visible = shut < 0.55
  })
  const whiteScale: [number, number, number] = close ? [1.40, 0.78, 0.12] : head ? [1.28, 0.74, 0.32] : almond ? [1.28, 0.74, 0.14] : [1.16, 0.62, 0.18]
  const irisScale: [number, number, number] = close ? [1.62, 0.86, 0.14] : head ? [1.48, 0.82, 0.36] : almond ? [1.48, 0.82, 0.14] : [1.20, 0.90, 0.30]
  // Lids stay close to the open eye. Head lids draw in front of the face.
  const lidScale: [number, number, number] = head ? [rim[0] * 0.96, rim[1] * 0.92, rim[2]] : close ? [rim[0] * 0.94, rim[1] * 0.92, rim[2]] : rim
  return (
    <group position={pos} quaternion={quat} scale={boost}>
      {/* Skin cover hides only the painted eye. Flat so the rim does not shade into a plate. */}
      <mesh raycast={skip} position={[0, 0, boost > 1 ? -0.0014 : 0]} scale={rim}>
        <sphereGeometry args={[cover, 16, 12]} />
        <meshBasicMaterial color={close ? '#e0b49c' : SKIN} depthTest={!close} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <group ref={open}>
        <mesh raycast={skip} position={[0, 0, 0.0016]} scale={whiteScale}>
          <sphereGeometry args={[white, 16, 12]} />
          <meshBasicMaterial color="#f4efe8" depthTest={!head} />
        </mesh>
        <mesh raycast={skip} position={[0, 0.0002, 0.0048]} scale={irisScale}>
          <sphereGeometry args={[iris, 16, 12]} />
          <meshStandardMaterial color="#4a2a1c" roughness={0.38} metalness={0} depthTest={!head} />
        </mesh>
        <mesh raycast={skip} position={[0, -0.0002, 0.0054]} scale={[0.96, 0.78, 0.16]}>
          <sphereGeometry args={[iris * 0.42, 12, 10]} />
          <meshStandardMaterial color="#1a100c" roughness={0.36} metalness={0} depthTest={!head} />
        </mesh>
        <mesh raycast={skip} position={[-iris * 0.22, iris * 0.16, 0.0062]}>
          <sphereGeometry args={[iris * 0.16, 8, 8]} />
          <meshBasicMaterial color="#fffaf4" depthTest={!head} />
        </mesh>
      </group>
      <group ref={lid}>
        <mesh raycast={skip} position={[0, 0, close ? 0.0092 : 0.0042]} scale={lidScale} renderOrder={head ? 2 : 0}>
          <sphereGeometry args={[cover, 14, 10]} />
          <meshBasicMaterial color={close ? '#e0b49c' : SKIN} depthTest={!head} polygonOffset polygonOffsetFactor={-4} polygonOffsetUnits={-4} />
        </mesh>
      </group>
    </group>
  )
}

/** Soft cheek blush, almond eyes, and a blink on the same kid. Hits are skipped so clicks still land on the face. */
export function LivingFace({ close = false, head = false }: { close?: boolean; head?: boolean }) {
  const shaped = close || head
  return (
    <group>
      {([-1, 1] as const).map((side) => (
        <mesh key={side} position={[side * 0.078, 2.236, 0.15]} raycast={skip} scale={[1.15, 0.62, 0.28]}>
          <sphereGeometry args={[0.026, 12, 8]} />
          <meshStandardMaterial color="#ee9a94" roughness={0.72} metalness={0} transparent opacity={0.32} depthWrite={false} />
        </mesh>
      ))}
      {EYES.map((eye, i) => (
        <Eye
          key={eye.at.join(',')}
          at={close ? eye.closeAt : eye.at}
          normal={close ? [0.02, -0.06, 1] : eye.normal}
          cover={eye.cover}
          white={close ? eye.white * 1.16 : head ? eye.white * 1.06 : eye.white}
          iris={close ? eye.iris * 1.28 : head ? eye.iris * 1.18 : eye.iris}
          rim={close ? eye.closeRim : eye.rim}
          boost={close ? eye.close : 1}
          almond={shaped}
          close={close}
          head={head}
        />
      ))}
    </group>
  )
}
