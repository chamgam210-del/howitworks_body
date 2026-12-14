import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat, world } from '../materials'
import { life } from '../life'
import { useStore, type Part } from '../store'
import { polyAt, V } from './common'

/** Legs → muscles → heart → lungs sprint path. */
const path = [
  V(0.28, 0.55, 0.12),
  V(0.22, 0.95, 0.1),
  V(0.18, 1.35, 0.08),
  V(0.1, 1.7, 0.12),
  V(0.06, 1.95, 0.18),
  V(-0.04, 2.05, 0.22),
  V(-0.12, 2.12, 0.2),
]

type Stage = { u: number; part: Part; sub: string; peel: number; handoff: string; puff: string }

const STAGES: Stage[] = [
  { u: 0.05, part: 'bones', sub: 'legs', peel: 0.55, handoff: '🦵 Legs push off!', puff: '🦵 push' },
  { u: 0.28, part: 'muscles', sub: 'skeletal', peel: 0.72, handoff: '💪 Muscles fire!', puff: '💪 flex' },
  { u: 0.55, part: 'heart', sub: 'ventricles', peel: 0.92, handoff: '❤️ Heart races!', puff: '❤️ race' },
  { u: 0.78, part: 'lungs', sub: 'airways', peel: 1, handoff: '🫁 Lungs blow hard!', puff: '🫁 blow' },
]

function setHudPuff(text: string) {
  const puff = document.getElementById('hud-breath-puff')
  if (puff) puff.textContent = text
}

export function JumpTrail() {
  const trail = useStore((s) => s.jumpTrail)
  const spark = useRef<THREE.Mesh>(null!)
  const glow = useRef<THREE.Mesh>(null!)
  const crumbs = useRef<THREE.InstancedMesh>(null!)
  const stageIdx = useRef(-1)
  const crumbN = 14
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const mat = useMemo(() => sysMat('heart', '#ff6b6b', { emissiveIntensity: 0.9, transparent: true, opacity: 0.92 }), [])
  const glowMat = useMemo(
    () => sysMat('lungs', '#74c0fc', { emissiveIntensity: 0.55, transparent: true, opacity: 0.35, depthWrite: false }),
    [],
  )
  const crumbMat = useMemo(
    () => sysMat('muscles', '#ffa8a8', { emissiveIntensity: 0.45, transparent: true, opacity: 0.5, depthWrite: false }),
    [],
  )
  const pos = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, dt) => {
    const st = useStore.getState()
    if (st.jumpTrail <= 0) {
      stageIdx.current = -1
      return
    }
    life.excite = Math.max(life.excite, 0.85)
    if (st.reducedMotion && st.jumpTrail < 0.9) {
      useStore.setState({ jumpTrail: 0.92 })
      setHudPuff('🏃')
      return
    }
    const next = Math.min(1, st.jumpTrail + dt * 0.32)
    if (next >= 1) {
      st.markJumpSeen()
      useStore.setState({
        jumpTrail: 0,
        handoff: '🏃 Sprint done — Jump! anytime to feel it again.',
        peelTarget: 1,
        inside: true,
        excite: true,
      })
      st.focusPart('lungs')
      st.setSub('airways')
      setHudPuff('🏃 done')
      window.setTimeout(() => {
        if (document.getElementById('hud-breath-puff')?.textContent === '🏃 done') setHudPuff('')
      }, 2000)
      return
    }
    useStore.setState({ jumpTrail: next })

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
        excite: true,
        headCoach: false,
        faceIntro: false,
      })
      setHudPuff(s.puff)
    }

    polyAt(path, next, pos)
    spark.current.position.copy(pos)
    spark.current.visible = true
    spark.current.scale.setScalar(0.05 + 0.02 * Math.sin(life.t * 10) + life.bounce * 0.03)
    mat.emissiveIntensity = 0.7 + 0.35 * life.beat

    glow.current.position.set(-0.08, 2.05, 0.18)
    glow.current.visible = next > 0.55
    const g = Math.max(0, (next - 0.55) / 0.45)
    glow.current.scale.setScalar(0.35 + g * 0.6 + life.breath * 0.15)
    glowMat.opacity = 0.18 + g * 0.4
    glowMat.emissiveIntensity = 0.35 + g * 0.55 + life.breath * 0.2

    if (crumbs.current) {
      for (let i = 0; i < crumbN; i++) {
        const u = Math.max(0, next - (i + 1) * 0.04)
        if (u <= 0.02) dummy.scale.setScalar(0)
        else {
          polyAt(path, u, pos)
          dummy.position.copy(pos)
          dummy.scale.setScalar(0.016 * (1 - i / crumbN))
        }
        dummy.updateMatrix()
        crumbs.current.setMatrixAt(i, dummy.matrix)
      }
      crumbs.current.instanceMatrix.needsUpdate = true
      crumbs.current.visible = next > 0.08
    }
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
      <instancedMesh ref={crumbs} args={[undefined, undefined, crumbN]} material={crumbMat} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
      </instancedMesh>
    </group>
  )
}
