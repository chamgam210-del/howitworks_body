import type { Mesh } from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Pin, Rod, Tube, curve, toon } from './kit'
import { BONE, MannequinHead, SKIN, TorsoShell } from './ChestStage'

const DULL = '#dcc9ba'
const DULL_HAIR = '#a08070'
const MUSCLE = '#f07a86'
const BLOOD = '#e23b4a'
const NERVE = '#f0c84a'
const FORE = '#e4cbb8'

const ARTERY: [number, number, number][] = [
  [0.1, 0.52, 0.08],
  [0.14, 0.22, 0.12],
  [0.1, -0.08, 0.08],
]
const NERVE_PTS: [number, number, number][] = [
  [-0.16, 0.5, 0.1],
  [-0.18, 0.26, 0.12],
  [-0.12, 0.02, 0.1],
  [-0.16, -0.16, 0.08],
]

function Biceps() {
  const m = useRef<Mesh>(null!)
  useFrame(({ clock }) => {
    const s = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 2.1)
    m.current.scale.set(1 + 0.22 * s, 1 - 0.14 * s, 1 + 0.16 * s)
  })
  return (
    <mesh ref={m} position={[0.02, 0.22, 0.1]} material={toon(MUSCLE)}>
      <capsuleGeometry args={[0.1, 0.26, 5, 8]} />
    </mesh>
  )
}

function BloodDots() {
  const path = useMemo(() => curve(ARTERY), [])
  const refs = useRef<(Mesh | null)[]>([])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    refs.current.forEach((m, i) => {
      if (!m) return
      path.getPointAt((t * 0.22 + i / 3) % 1, m.position)
    })
  })
  const mat = toon('#ff8a92')
  return (
    <>
      {Array.from({ length: 3 }, (_, i) => (
        <mesh key={i} ref={(m) => (refs.current[i] = m)} material={mat}>
          <icosahedronGeometry args={[0.028, 0]} />
        </mesh>
      ))}
    </>
  )
}

/** Quiet body beside the open arm — no pins, duller than the cutaway. */
function MutedBody() {
  return (
    <group position={[-1.35, 0.12, -0.2]} scale={0.62}>
      <MannequinHead y={1.35} skin={DULL} hair={DULL_HAIR} />
      <mesh position={[0, 0.42, 0]} material={toon(DULL)}>
        <capsuleGeometry args={[0.42, 0.55, 6, 10]} />
      </mesh>
      <mesh position={[-0.46, 0.22, 0.04]} rotation={[0, 0, 0.15]} material={toon(DULL)}>
        <capsuleGeometry args={[0.13, 0.72, 4, 8]} />
      </mesh>
    </group>
  )
}

/** Stage: one arm, cut open. Muscle, bone, a vessel, and a nerve. */
export function ArmStage() {
  return (
    <group>
      <MutedBody />
      <group position={[0.18, 0.02, 0]}>
        <mesh position={[0, 0.68, 0]} material={toon(SKIN)}>
          <sphereGeometry args={[0.2, 10, 8]} />
        </mesh>
        <TorsoShell gap={2.05} top={0.58} bottom={-0.28} rx={0.34} rz={0.3} />
        <Rod a={[0.06, 0.52, 0.02]} b={[0.04, -0.2, 0.02]} r={0.07} color={BONE} radial={6} />
        <Biceps />
        <Tube pts={ARTERY} r={0.032} color={BLOOD} radial={6} seg={12} />
        <Tube pts={NERVE_PTS} r={0.026} color={NERVE} radial={5} seg={14} />
        <BloodDots />
        <mesh position={[0.02, -0.32, 0]} material={toon(BONE)}>
          <sphereGeometry args={[0.09, 8, 6]} />
        </mesh>
        <group position={[0.02, -0.48, 0]}>
          <mesh position={[0, 0.22, 0]} material={toon(FORE)}>
            <cylinderGeometry args={[0.24, 0.18, 0.2, 8]} />
          </mesh>
          <mesh material={toon(FORE)}>
            <capsuleGeometry args={[0.18, 0.48, 5, 8]} />
          </mesh>
          <mesh position={[0.02, -0.42, 0.04]} material={toon(FORE)}>
            <sphereGeometry args={[0.2, 8, 6]} />
          </mesh>
        </group>
        <Pin at={[-0.02, 0.28, 0.22]} label="Muscle" side="left" len={56} />
        <Pin at={[0.05, 0.18, 0.1]} label="Bone" side="right" tone="plain" len={40} />
        <Pin at={[0.16, 0.42, 0.14]} label="Blood" side="right" tone="red" len={36} />
        <Pin at={[-0.18, 0.16, 0.14]} label="Nerve" side="left" tone="plain" len={44} />
      </group>
    </group>
  )
}
