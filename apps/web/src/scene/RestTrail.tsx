import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat, world } from '../materials'
import { life } from '../life'
import { useStore, type Part } from '../store'
import { polyAt, V } from './common'

/** Heart → lungs settle path — opposite of Jump sprint. */
const path = [
  V(0.08, 1.98, 0.18),
  V(0.02, 2.02, 0.16),
  V(-0.06, 2.0, 0.14),
  V(-0.1, 1.92, 0.12),
  V(-0.04, 1.88, 0.16),
  V(0.06, 1.9, 0.2),
]

type Stage = { u: number; part: Part; sub: string; peel: number; handoff: string; puff: string }

const STAGES: Stage[] = [
  { u: 0.05, part: 'heart', sub: 'ventricles', peel: 0.55, handoff: '😴 Heart slows its thump…', puff: '😴 slow' },
  { u: 0.35, part: 'heart', sub: 'atria', peel: 0.72, handoff: '💛 Soft fill — rest mode.', puff: '💛 soft' },
  { u: 0.62, part: 'lungs', sub: 'diaphragm', peel: 0.9, handoff: '🫁 Breath gets long and quiet.', puff: '🫁 hush' },
  { u: 0.85, part: 'lungs', sub: 'airways', peel: 1, handoff: '🌙 Body settled — calm vs Jump!', puff: '🌙 rest' },
]

function setHudPuff(text: string) {
  const puff = document.getElementById('hud-breath-puff')
  if (puff) puff.textContent = text
}

export function RestTrail() {
  const trail = useStore((s) => s.restTrail)
  const spark = useRef<THREE.Mesh>(null!)
  const glow = useRef<THREE.Mesh>(null!)
  const crumbs = useRef<THREE.InstancedMesh>(null!)
  const stageIdx = useRef(-1)
  const crumbN = 12
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const mat = useMemo(() => sysMat('heart', '#a5d8ff', { emissiveIntensity: 0.55, transparent: true, opacity: 0.88 }), [])
  const glowMat = useMemo(
    () => sysMat('lungs', '#d0ebff', { emissiveIntensity: 0.35, transparent: true, opacity: 0.3, depthWrite: false }),
    [],
  )
  const crumbMat = useMemo(
    () => sysMat('heart', '#bac8ff', { emissiveIntensity: 0.3, transparent: true, opacity: 0.45, depthWrite: false }),
    [],
  )
  const pos = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, dt) => {
    const st = useStore.getState()
    if (st.restTrail <= 0) {
      stageIdx.current = -1
      return
    }
    // Force calm living-body: dim excite, soft blinks.
    life.excite = Math.min(life.excite, 0.04)
    if (life.nextBlink > 1.1) life.nextBlink = 0.55 + Math.random() * 0.7

    if (st.reducedMotion && st.restTrail < 0.9) {
      useStore.setState({ restTrail: 0.92, excite: false })
      setHudPuff('😴')
      return
    }
    const next = Math.min(1, st.restTrail + dt * 0.22)
    if (next >= 1) {
      st.markRestSeen()
      useStore.setState({
        restTrail: 0,
        handoff: '😴 Rest done — Jump anytime to speed back up.',
        peelTarget: 1,
        inside: true,
        excite: false,
      })
      st.focusPart('heart')
      st.setSub('ventricles')
      setHudPuff('😴 done')
      window.setTimeout(() => {
        if (document.getElementById('hud-breath-puff')?.textContent === '😴 done') setHudPuff('')
      }, 2000)
      return
    }
    useStore.setState({ restTrail: next, excite: false })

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
        excite: false,
        headCoach: false,
        faceIntro: false,
      })
      setHudPuff(s.puff)
    }

    polyAt(path, next, pos)
    spark.current.position.copy(pos)
    spark.current.visible = true
    spark.current.scale.setScalar(0.042 + 0.012 * life.breath)
    mat.emissiveIntensity = 0.35 + 0.25 * life.beat

    glow.current.position.set(0.02, 1.95, 0.16)
    glow.current.visible = next > 0.4
    const g = Math.max(0, (next - 0.4) / 0.6)
    glow.current.scale.setScalar(0.4 + g * 0.45 + life.breath * 0.12)
    glowMat.opacity = 0.14 + g * 0.28
    glowMat.emissiveIntensity = 0.25 + g * 0.35 + life.breath * 0.12

    if (crumbs.current) {
      for (let i = 0; i < crumbN; i++) {
        const u = Math.max(0, next - (i + 1) * 0.045)
        if (u <= 0.02) dummy.scale.setScalar(0)
        else {
          polyAt(path, u, pos)
          dummy.position.copy(pos)
          dummy.scale.setScalar(0.014 * (1 - i / crumbN))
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
