import * as THREE from 'three'
import type { Mesh } from 'three'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clickable, FlowArrows, Pin, Rod, Tube, toon } from './kit'
import { SKIN } from './ChestStage'
import type { Stage } from './zoomStore'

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
export function EarStage({ onPart }: { onPart: (s: Stage) => void }) {
  const drum = useRef<Mesh>(null!)
  const bones = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const w = Math.sin(clock.elapsedTime * 4.5)
    if (drum.current) {
      drum.current.position.z = 0.07 + w * 0.012
      drum.current.rotation.y = 0.4 + w * 0.06
    }
    if (bones.current) bones.current.rotation.z = w * 0.08
  })
  return (
    <group position={[0.05, 0.02, 0]}>
      <Tube pts={HELIX} r={0.08} color={SKIN} radial={5} seg={18} />
      <mesh position={[-0.74, -0.52, 0.08]} material={toon('#f0b89a')}>
        <icosahedronGeometry args={[0.12, 1]} />
      </mesh>
      <Clickable onTap={() => onPart('canal')}>
        <Tube pts={CANAL_PTS} r={0.09} color={CANAL} radial={6} seg={10} />
      </Clickable>

      <Clickable onTap={() => onPart('eardrum')}>
        <mesh ref={drum} position={[-0.12, 0.0, 0.1]} material={toon(DRUM)}>
          <circleGeometry args={[0.15, 14]} />
        </mesh>
        <mesh position={[-0.12, 0.0, 0.09]} material={toon('#e89aa0')}>
          <ringGeometry args={[0.12, 0.16, 14]} />
        </mesh>
      </Clickable>

      <mesh position={[0.16, 0.16, 0.02]} material={toon(CAVE)}>
        <boxGeometry args={[0.42, 0.05, 0.18]} />
      </mesh>
      <mesh position={[0.16, -0.16, 0.02]} material={toon(CAVE)}>
        <boxGeometry args={[0.42, 0.05, 0.18]} />
      </mesh>

      <Clickable onTap={() => onPart('ossicles')}>
        <group ref={bones}>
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
        </group>
      </Clickable>

      <mesh position={[0.72, -0.02, -0.08]} scale={[0.46, 0.4, 0.08]} material={toon(SKULL)}>
        <circleGeometry args={[1, 14]} />
      </mesh>
      <Clickable onTap={() => onPart('cochlea')}>
        <Tube pts={COCHLEA} r={0.05} color={COCH} radial={5} seg={56} />
      </Clickable>
      <Clickable onTap={() => onPart('nerve')}>
        <Tube pts={[[0.78, 0.02, 0.12], [1.0, 0.22, 0.12], [1.28, 0.36, 0.1]]} r={0.038} color={NERVE} radial={5} seg={12} />
      </Clickable>

      <FlowArrows pts={SOUND} color="#49b6d6" count={3} speed={0.22} size={0.05} />

      <Pin at={[-0.55, 0.28, 0.14]} label="Ear canal" side="left" tone="orange" len={36} onTap={() => onPart('canal')} />
      <Pin at={[-0.12, 0.0, 0.16]} label="Eardrum" side="left" tone="orange" len={40} onTap={() => onPart('eardrum')} />
      <Pin at={[0.12, 0.08, 0.14]} label="Three bones" side="right" tone="orange" len={36} onTap={() => onPart('ossicles')} />
      <Pin at={[0.55, -0.38, 0.12]} label="Cochlea" side="left" tone="orange" len={28} onTap={() => onPart('cochlea')} />
      <Pin at={[1.12, 0.38, 0.12]} label="Hearing nerve" side="left" tone="orange" len={20} onTap={() => onPart('nerve')} />
    </group>
  )
}

/** One ear part, filling the frame, with the motion that teaches it. */
export function EarFocus({ part }: { part: Extract<Stage, 'canal' | 'eardrum' | 'ossicles' | 'cochlea' | 'nerve'> }) {
  const drum = useRef<Mesh>(null!)
  const bones = useRef<THREE.Group>(null!)
  const nerve = useRef<THREE.Mesh>(null!)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const w = Math.sin(t * 4.5)
    if (drum.current) {
      drum.current.position.z = w * 0.04
      drum.current.scale.setScalar(1 + w * 0.03)
    }
    if (bones.current) bones.current.rotation.z = w * 0.18
    if (nerve.current) {
      const m = nerve.current.material as THREE.MeshStandardMaterial
      m.emissiveIntensity = 0.25 + 0.7 * (0.5 + 0.5 * Math.sin(t * 5))
    }
  })
  if (part === 'canal') {
    return (
      <group>
        <Tube pts={[[-1.1, 0.05, 0], [-0.4, 0, 0], [0.35, -0.02, 0]]} r={0.22} color={CANAL} radial={8} seg={16} />
        <FlowArrows pts={[[-1.3, 0.12, 0.2], [-0.6, 0.04, 0.1], [0.2, 0, 0.05]]} color="#49b6d6" count={4} speed={0.28} size={0.08} />
      </group>
    )
  }
  if (part === 'eardrum') {
    return (
      <group>
        <mesh ref={drum} material={toon(DRUM)}>
          <circleGeometry args={[0.7, 20]} />
        </mesh>
        <mesh material={toon('#e89aa0')}>
          <ringGeometry args={[0.62, 0.78, 20]} />
        </mesh>
        <FlowArrows pts={[[-1.2, 0.2, 0.4], [-0.4, 0.05, 0.2], [0, 0, 0.05]]} color="#49b6d6" count={3} speed={0.3} size={0.08} />
      </group>
    )
  }
  if (part === 'ossicles') {
    return (
      <group ref={bones} position={[-0.15, -0.05, 0]}>
        <Rod a={[-0.55, 0.05, 0]} b={[0.05, 0.28, 0]} r={0.07} color={GOLD} radial={6} />
        <mesh position={[0.08, 0.32, 0]} material={toon(GOLD)}>
          <icosahedronGeometry args={[0.1, 0]} />
        </mesh>
        <Rod a={[0.05, 0.28, 0]} b={[0.45, 0.02, 0]} r={0.055} color={GOLD} radial={6} />
        <Rod a={[0.4, -0.02, 0.08]} b={[0.85, 0.16, 0]} r={0.035} color="#ffe08a" radial={5} />
        <Rod a={[0.4, -0.02, -0.08]} b={[0.85, 0.16, 0]} r={0.035} color="#ffe08a" radial={5} />
        <mesh position={[0.88, 0.16, 0]} material={toon('#ffe08a')}>
          <boxGeometry args={[0.05, 0.16, 0.14]} />
        </mesh>
      </group>
    )
  }
  if (part === 'cochlea') {
    const spiral: [number, number, number][] = Array.from({ length: 36 }, (_, i) => {
      const t = i / 35
      const a = t * Math.PI * 2 * 2.4
      const rad = 0.12 + t * 0.62
      return [Math.cos(a) * rad, Math.sin(a) * rad * 0.86, 0] as [number, number, number]
    })
    return (
      <group>
        <Tube pts={spiral} r={0.09} color={COCH} radial={6} seg={70} />
        <FlowArrows pts={spiral.filter((_, i) => i % 6 === 0)} color="#fff1a8" count={3} speed={0.16} size={0.07} />
      </group>
    )
  }
  const glow = toon(NERVE, { emissive: new THREE.Color(NERVE), emissiveIntensity: 0.4 })
  return (
    <group>
      <Tube pts={[[-0.7, -0.15, 0], [0.05, 0.05, 0], [0.8, 0.35, 0]]} r={0.08} color={NERVE} radial={6} seg={14} />
      <mesh ref={nerve} position={[0.85, 0.38, 0]} material={glow}>
        <icosahedronGeometry args={[0.12, 1]} />
      </mesh>
      <FlowArrows pts={[[-0.85, -0.2, 0.1], [0.1, 0.08, 0.08], [0.95, 0.42, 0.05]]} color="#ffe08a" count={3} speed={0.32} size={0.08} />
    </group>
  )
}
