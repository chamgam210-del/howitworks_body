import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat, world } from '../materials'
import { life } from '../life'
import { useStore, type Part } from '../store'
import { polyAt, V } from './common'

/** Sequential Jump (fast) then Rest (calm) — no text wall. */
const path = [
  V(0.22, 0.7, 0.1),
  V(0.12, 1.4, 0.1),
  V(0.06, 1.95, 0.18),
  V(-0.06, 2.02, 0.16),
  V(0.04, 1.92, 0.18),
  V(0.02, 1.88, 0.14),
]

type Stage = { u: number; part: Part; sub: string; peel: number; handoff: string; puff: string; excite: boolean }

const STAGES: Stage[] = [
  { u: 0.05, part: 'muscles', sub: 'skeletal', peel: 0.55, handoff: '🏃 Fast — muscles fire!', puff: '🏃 fast', excite: true },
  { u: 0.28, part: 'heart', sub: 'ventricles', peel: 0.8, handoff: '❤️ Heart races!', puff: '❤️ race', excite: true },
  { u: 0.48, part: 'lungs', sub: 'airways', peel: 0.92, handoff: '🫁 Breath blows hard!', puff: '🫁 blow', excite: true },
  { u: 0.62, part: 'heart', sub: 'ventricles', peel: 0.85, handoff: '😴 Now settle…', puff: '😴 settle', excite: false },
  { u: 0.82, part: 'lungs', sub: 'diaphragm', peel: 1, handoff: '⚖️ Fast vs calm — same pump!', puff: '⚖️ compare', excite: false },
]

function setHudPuff(text: string) {
  const puff = document.getElementById('hud-breath-puff')
  if (puff) puff.textContent = text
}

export function CompareTrail() {
  const trail = useStore((s) => s.compareTrail)
  const spark = useRef<THREE.Mesh>(null!)
  const glow = useRef<THREE.Mesh>(null!)
  const stageIdx = useRef(-1)
  const mat = useMemo(() => sysMat('heart', '#ff8787', { emissiveIntensity: 0.85, transparent: true, opacity: 0.9 }), [])
  const glowMat = useMemo(
    () => sysMat('lungs', '#74c0fc', { emissiveIntensity: 0.45, transparent: true, opacity: 0.32, depthWrite: false }),
    [],
  )
  const pos = useMemo(() => new THREE.Vector3(), [])
  const raceCol = useMemo(() => new THREE.Color('#ff6b6b'), [])
  const calmCol = useMemo(() => new THREE.Color('#a5d8ff'), [])

  useFrame((_, dt) => {
    const st = useStore.getState()
    if (st.compareTrail <= 0) {
      stageIdx.current = -1
      return
    }
    if (st.reducedMotion && st.compareTrail < 0.9) {
      useStore.setState({ compareTrail: 0.92 })
      setHudPuff('⚖️')
      return
    }
    const next = Math.min(1, st.compareTrail + dt * 0.28)
    if (next >= 1) {
      useStore.setState({
        compareTrail: 0,
        handoff: '⚖️ Compare done — Jump or Rest anytime!',
        peelTarget: 1,
        inside: true,
        excite: false,
      })
      st.focusPart('heart')
      st.setSub('ventricles')
      setHudPuff('⚖️ done')
      window.setTimeout(() => {
        if (document.getElementById('hud-breath-puff')?.textContent === '⚖️ done') setHudPuff('')
      }, 2000)
      return
    }
    useStore.setState({ compareTrail: next })

    let idx = stageIdx.current
    for (let i = STAGES.length - 1; i >= 0; i--) {
      if (next >= STAGES[i].u) {
        idx = i
        break
      }
    }
    if (idx !== stageIdx.current && idx >= 0) {
      stageIdx.current = idx
      const s = STAGES[idx]
      const cur = useStore.getState()
      if (cur.part !== s.part) cur.focusPart(s.part)
      cur.setSub(s.sub)
      useStore.setState({
        inside: true,
        peelTarget: s.peel,
        handoff: s.handoff,
        excite: s.excite,
        headCoach: false,
        faceIntro: false,
      })
      setHudPuff(s.puff)
      if (mat.color) mat.color.copy(s.excite ? raceCol : calmCol)
    }

    const racing = next < 0.58
    if (racing) life.excite = Math.max(life.excite, 0.9)
    else life.excite = Math.min(life.excite, 0.05)

    polyAt(path, next, pos)
    spark.current.position.copy(pos)
    spark.current.visible = true
    spark.current.scale.setScalar(racing ? 0.055 + 0.02 * Math.sin(life.t * 12) : 0.04 + 0.01 * life.breath)
    mat.emissiveIntensity = racing ? 0.85 + 0.3 * life.beat : 0.35 + 0.2 * life.beat

    glow.current.position.set(0.02, 1.95, 0.16)
    glow.current.visible = next > 0.25
    const g = Math.max(0, (next - 0.25) / 0.75)
    glow.current.scale.setScalar(0.35 + g * 0.55 + life.breath * 0.1)
    glowMat.opacity = racing ? 0.15 + g * 0.25 : 0.22 + g * 0.3
    void world
  })

  if (trail <= 0) return null
  return (
    <group>
      <mesh ref={spark} material={mat}>
        <sphereGeometry args={[1, 12, 10]} />
      </mesh>
      <mesh ref={glow} material={glowMat}>
        <sphereGeometry args={[1, 14, 12]} />
      </mesh>
    </group>
  )
}
