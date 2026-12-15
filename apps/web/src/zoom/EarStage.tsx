import type { Mesh } from 'three'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { FlowArrows, Pin, Rod, Tube, toon } from './kit'
import { SKIN } from './ChestStage'

const CANAL = '#e8a294'
const DRUM = '#f7c8cc'
const GOLD = '#ffd15a'
const COCH = '#e25d86'
const NERVE = '#ffc94d'
const CAVE = '#f4b7b4'
const SKULL = '#f4ead6'

const HELIX: [number, number, number][] = [
  [-0.72, -0.48, 0.1],
  [-1.02, -0.28, 0.12],
  [-1.18, 0.05, 0.12],
  [-1.02, 0.36, 0.1],
  [-0.7, 0.42, 0.08],
  [-0.52, 0.16, 0.1],
]
const CANAL_PTS: [number, number, number][] = [
  [-0.62, 0.06, 0.12],
  [-0.4, 0.02, 0.1],
  [-0.2, 0.0, 0.08],
]
const SOUND: [number, number, number][] = [
  [-1.35, 0.16, 0.32],
  [-0.9, 0.1, 0.2],
  [-0.5, 0.04, 0.14],
  [-0.18, 0.0, 0.1],
  [0.12, 0.04, 0.08],
  [0.4, -0.02, 0.08],
]
const COCHLEA: [number, number, number][] = Array.from({ length: 28 }, (_, i) => {
  const t = i / 27
  const a = t * Math.PI * 2 * 2.25
  const rad = 0.05 + t * 0.28
  return [0.72 + Math.cos(a) * rad, -0.02 + Math.sin(a) * rad * 0.9, 0.1] as [number, number, number]
})

/** Stage: ear cross-section. Sound comes in from the left, through the drum and tiny bones, into the snail. */
export function EarStage() {
  const drum = useRef<Mesh>(null!)
  useFrame(({ clock }) => {
    const w = Math.sin(clock.elapsedTime * 4.5)
    drum.current.position.z = 0.07 + w * 0.012
    drum.current.rotation.y = 0.4 + w * 0.06
  })
  return (
    <group position={[0.05, 0.02, 0]}>
      <Tube pts={HELIX} r={0.08} color={SKIN} radial={5} seg={18} />
      <mesh position={[-0.74, -0.52, 0.08]} material={toon('#f0b89a')}>
        <icosahedronGeometry args={[0.12, 1]} />
      </mesh>
      <Tube pts={CANAL_PTS} r={0.09} color={CANAL} radial={6} seg={10} />

      <mesh ref={drum} position={[-0.12, 0.0, 0.1]} material={toon(DRUM)}>
        <circleGeometry args={[0.15, 14]} />
      </mesh>
      <mesh position={[-0.12, 0.0, 0.09]} material={toon('#e89aa0')}>
        <ringGeometry args={[0.12, 0.16, 14]} />
      </mesh>

      <mesh position={[0.16, 0.16, 0.02]} material={toon(CAVE)}>
        <boxGeometry args={[0.42, 0.05, 0.18]} />
      </mesh>
      <mesh position={[0.16, -0.16, 0.02]} material={toon(CAVE)}>
        <boxGeometry args={[0.42, 0.05, 0.18]} />
      </mesh>

      <Rod a={[-0.06, 0.02, 0.1]} b={[0.08, 0.1, 0.1]} r={0.026} color={GOLD} radial={5} />
      <mesh position={[0.09, 0.12, 0.1]} material={toon(GOLD)}>
        <icosahedronGeometry args={[0.042, 0]} />
      </mesh>
      <Rod a={[0.08, 0.1, 0.1]} b={[0.22, 0.02, 0.09]} r={0.022} color={GOLD} radial={5} />
      <Rod a={[0.2, 0.0, 0.12]} b={[0.34, 0.06, 0.1]} r={0.014} color="#ffe08a" radial={4} />
      <Rod a={[0.2, 0.0, 0.06]} b={[0.34, 0.06, 0.1]} r={0.014} color="#ffe08a" radial={4} />
      <mesh position={[0.35, 0.06, 0.1]} material={toon('#ffe08a')}>
        <boxGeometry args={[0.02, 0.06, 0.06]} />
      </mesh>

      <mesh position={[0.72, -0.02, -0.08]} scale={[0.46, 0.4, 0.08]} material={toon(SKULL)}>
        <circleGeometry args={[1, 14]} />
      </mesh>
      <Tube pts={COCHLEA} r={0.05} color={COCH} radial={5} seg={56} />
      <Tube pts={[[0.78, 0.02, 0.12], [1.0, 0.22, 0.12], [1.28, 0.36, 0.1]]} r={0.038} color={NERVE} radial={5} seg={12} />

      <FlowArrows pts={SOUND} color="#49b6d6" count={3} speed={0.22} size={0.05} />

      <Pin at={[-0.55, 0.28, 0.14]} label="Ear canal" side="left" len={36} />
      <Pin at={[-0.12, -0.24, 0.12]} label="Eardrum" side="left" tone="orange" len={32} />
      <Pin at={[0.22, 0.26, 0.12]} label="Tiny bones" side="right" len={28} />
      <Pin at={[0.55, -0.38, 0.12]} label="Cochlea" side="left" len={28} />
      <Pin at={[1.12, 0.38, 0.12]} label="Hearing nerve" side="left" tone="plain" len={20} />
    </group>
  )
}
