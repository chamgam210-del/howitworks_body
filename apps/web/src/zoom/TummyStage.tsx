import type { Mesh } from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Pin, Rod, Tube, curve, toon } from './kit'
import { BONE, MannequinHead, Ribs, Shoulders, TorsoShell } from './ChestStage'

const DULL = '#e3d0c2'
const DULL_HAIR = '#a08070'
const PIPE = '#f0c08a'
const STOMACH = '#f0a0b4'
const LIVER = '#c45348'
const GUT = '#f3b27a'
const FOOD = '#ff9a3c'

const PIPE_PTS: [number, number, number][] = [
  [0.0, 0.72, 0.1],
  [0.02, 0.42, 0.16],
  [0.08, 0.22, 0.2],
  [0.16, 0.02, 0.24],
]
const GUT_PTS: [number, number, number][] = [
  [0.28, -0.12, 0.26],
  [0.38, -0.32, 0.28],
  [0.12, -0.46, 0.26],
  [-0.18, -0.4, 0.22],
  [-0.32, -0.58, 0.2],
  [-0.05, -0.7, 0.24],
  [0.26, -0.78, 0.2],
  [0.06, -0.92, 0.14],
]
const FOOD_PTS: [number, number, number][] = [
  [0.02, 0.48, 0.18],
  [0.12, 0.18, 0.24],
  [0.24, -0.02, 0.28],
  [0.32, -0.22, 0.28],
  [0.1, -0.42, 0.26],
  [-0.2, -0.52, 0.22],
  [0.05, -0.72, 0.22],
  [0.12, -0.9, 0.14],
]

function FoodDots() {
  const path = useMemo(() => curve(FOOD_PTS), [])
  const refs = useRef<(Mesh | null)[]>([])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    refs.current.forEach((m, i) => {
      if (!m) return
      const u = (t * 0.16 + i / 4) % 1
      path.getPointAt(u, m.position)
      m.scale.setScalar(0.65 + 0.4 * Math.sin(u * Math.PI))
    })
  })
  const mat = toon(FOOD)
  return (
    <>
      {Array.from({ length: 4 }, (_, i) => (
        <mesh key={i} ref={(m) => (refs.current[i] = m)} material={mat}>
          <icosahedronGeometry args={[0.05, 0]} />
        </mesh>
      ))}
    </>
  )
}

/** Stage: belly cutaway. Upper body stays in frame but quieter so the tummy is the one layer. */
export function TummyStage() {
  return (
    <group position={[0, 0.08, 0]}>
      <group scale={0.92}>
        <MannequinHead y={1.55} skin={DULL} hair={DULL_HAIR} />
        <Shoulders y={0.82} skin={DULL} />
      </group>
      <TorsoShell gap={0.28} top={0.78} bottom={0.22} rx={1.02} rz={0.62} skin={DULL} wall="#d8c6b6" />
      <TorsoShell gap={2.05} top={0.24} bottom={-1.05} rx={1.1} rz={0.74} />
      <Ribs count={3} top={0.62} step={0.14} color="#e7dcc8" />
      <mesh position={[0, 0.2, 0.02]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.9, 0.58, 1]} material={toon('#e7b8b4')}>
        <circleGeometry args={[0.85, 16]} />
      </mesh>
      <Rod a={[0, 0.55, -0.38]} b={[0, -1.0, -0.3]} r={0.07} color={BONE} radial={6} />

      <Tube pts={PIPE_PTS} r={0.072} color={PIPE} radial={6} seg={10} />
      <mesh position={[0.26, -0.02, 0.16]} scale={[0.28, 0.36, 0.22]} rotation={[0.25, -0.2, 0.35]} material={toon(STOMACH)}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <mesh position={[-0.38, 0.0, 0.08]} scale={[0.42, 0.28, 0.26]} rotation={[0.1, 0.3, 0.15]} material={toon(LIVER)}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <Tube pts={GUT_PTS} r={0.075} color={GUT} radial={6} seg={40} />
      <FoodDots />

      <mesh position={[0, -1.02, 0.05]} rotation={[0.4, 0, 0]} material={toon(BONE)}>
        <boxGeometry args={[0.7, 0.08, 0.28]} />
      </mesh>

      <Pin at={[0.01, 0.56, 0.2]} label="Food pipe" side="right" len={40} />
      <Pin at={[0.26, 0.02, 0.34]} label="Stomach" side="right" tone="teal" len={52} />
      <Pin at={[-0.36, 0.04, 0.28]} label="Liver" side="left" tone="red" len={48} />
      <Pin at={[-0.05, -0.62, 0.32]} label="Intestines" side="left" tone="plain" len={78} />
    </group>
  )
}
