import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat } from '../materials'
import { life } from '../life'
import { useStore, type Part } from '../store'
import { polyAt, V } from './common'

/** Short visual pulse ↔ breath link after Heart + Lungs both visited (R17). */
const path = [
  V(0.12, 1.98, 0.38),
  V(0.02, 1.95, 0.28),
  V(-0.18, 1.98, 0.28),
  V(-0.02, 1.92, 0.22),
  V(0.1, 1.96, 0.34),
]

type Stage = { u: number; part: Part; sub: string; peel: number; handoff: string; puff: string }

const STAGES: Stage[] = [
  { u: 0.05, part: 'heart', sub: 'ventricles', peel: 0.78, handoff: '❤️ Pulse…', puff: '❤️ pulse' },
  { u: 0.38, part: 'lungs', sub: 'airways', peel: 0.88, handoff: '🫁 …meets breath!', puff: '🫁 breath' },
  { u: 0.7, part: 'heart', sub: 'circulation', peel: 0.95, handoff: '❤️↔🫁 Same team!', puff: '❤️↔🫁' },
]

function setHudPuff(text: string) {
  const puff = document.getElementById('hud-breath-puff')
  if (puff) puff.textContent = text
}

export function HeartLungSpark() {
  const trail = useStore((s) => s.sparkTrail)
  const spark = useRef<THREE.Mesh>(null!)
  const glow = useRef<THREE.Mesh>(null!)
  const stageIdx = useRef(-1)
  const mat = useMemo(() => sysMat('heart', '#ff8787', { emissiveIntensity: 0.9, transparent: true, opacity: 0.92 }), [])
  const glowMat = useMemo(
    () => sysMat('lungs', '#74c0fc', { emissiveIntensity: 0.5, transparent: true, opacity: 0.34, depthWrite: false }),
    [],
  )
  const pos = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, dt) => {
    const st = useStore.getState()
    if (st.sparkTrail <= 0) {
      stageIdx.current = -1
      return
    }
    if (st.reducedMotion && st.sparkTrail < 0.9) {
      useStore.setState({ sparkTrail: 0.92 })
      setHudPuff('❤️↔🫁')
      return
    }
    const next = Math.min(1, st.sparkTrail + dt * 0.34)
    if (next >= 1) {
      useStore.setState({
        sparkTrail: 0,
        handoff: null,
        peelTarget: 1,
        inside: true,
        excite: false,
      })
      st.focusPart('heart')
      st.setSub('circulation')
      setHudPuff('❤️↔🫁')
      window.setTimeout(() => {
        if (document.getElementById('hud-breath-puff')?.textContent === '❤️↔🫁') setHudPuff('')
      }, 1600)
      return
    }
    useStore.setState({ sparkTrail: next })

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
        headCoach: false,
        faceIntro: false,
      })
      setHudPuff(s.puff)
    }

    polyAt(path, next, pos)
    spark.current.position.copy(pos)
    spark.current.visible = true
    const pulse = 0.045 + 0.02 * life.beat + 0.012 * life.breath
    spark.current.scale.setScalar(pulse)
    mat.emissiveIntensity = 0.7 + 0.35 * life.beat

    glow.current.position.set(-0.08, 1.96, 0.26)
    glow.current.visible = next > 0.2
    const g = Math.max(0, (next - 0.2) / 0.8)
    glow.current.scale.setScalar(0.32 + g * 0.5 + life.breath * 0.12)
    glowMat.opacity = 0.2 + g * 0.35 + life.breath * 0.08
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
