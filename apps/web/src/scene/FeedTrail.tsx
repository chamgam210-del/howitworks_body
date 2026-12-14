import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat, world } from '../materials'
import { life } from '../life'
import { useStore, FEED_FOODS, type Part } from '../store'
import { polyAt, V } from './common'

/** Mouth → swallow → stomach → intestines coil → cartoon exit. */
const path = [
  V(0.08, 2.72, 0.55), // approach
  V(0.05, 2.66, 0.42), // bite
  V(0.03, 2.58, 0.36), // chew
  V(0.02, 2.42, 0.32), // swallow
  V(0.03, 2.18, 0.3),
  V(0.06, 1.92, 0.28),
  V(0.12, 1.68, 0.26), // stomach
  V(0.18, 1.58, 0.2),
  V(-0.12, 1.52, 0.14), // gut coil
  V(0.14, 1.42, 0.1),
  V(-0.1, 1.3, 0.08),
  V(0.08, 1.16, 0.06),
  V(-0.04, 1.02, 0.04),
  V(0.02, 0.88, -0.02), // toward exit
  V(0.0, 0.72, -0.08), // poop exit (cartoon)
]

type Stage = { u: number; part: Part; sub: string; peel: number; handoff: string; puff: string }

const STAGES: Stage[] = [
  { u: 0.06, part: 'mouth', sub: 'chew', peel: 0.5, handoff: 'Bite & chew!', puff: 'bite' },
  { u: 0.22, part: 'mouth', sub: 'swallow', peel: 0.68, handoff: '⬇️ Down the hatch…', puff: '⬇️ swallow' },
  { u: 0.4, part: 'tummy', sub: 'stomach', peel: 0.88, handoff: '🥣 Stomach mixes food.', puff: '🥣 mix' },
  { u: 0.58, part: 'tummy', sub: 'gut', peel: 1, handoff: '🌀 Intestines squeeze along.', puff: '🌀 digest' },
  { u: 0.86, part: 'tummy', sub: 'gut', peel: 1, handoff: '💩 Cartoon exit — trip done!', puff: '💩 exit' },
]

function setHudPuff(text: string) {
  const puff = document.getElementById('hud-breath-puff')
  if (puff) puff.textContent = text
}

export function FeedTrail() {
  const trail = useStore((s) => s.swallowTrail)
  const food = useStore((s) => s.feedFood)
  const foodMeta = FEED_FOODS[food] ?? FEED_FOODS.apple
  const bolus = useRef<THREE.Mesh>(null!)
  const tummyGlow = useRef<THREE.Mesh>(null!)
  const exitGlow = useRef<THREE.Mesh>(null!)
  const crumbs = useRef<THREE.InstancedMesh>(null!)
  const stageIdx = useRef(-1)
  const burped = useRef(false)
  const tooted = useRef(false)
  const crumbN = 18
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const mat = useMemo(() => sysMat('gut', foodMeta.color, { emissiveIntensity: 0.85, transparent: true, opacity: 0.92 }), [foodMeta.color])
  const glowMat = useMemo(
    () => sysMat('gut', foodMeta.color, { emissiveIntensity: 0.5, transparent: true, opacity: 0.35, depthWrite: false }),
    [foodMeta.color],
  )
  const exitMat = useMemo(
    () => sysMat('gut', foodMeta.poop, { emissiveIntensity: 0.7, transparent: true, opacity: 0.55, depthWrite: false }),
    [foodMeta.poop],
  )
  const crumbMat = useMemo(
    () => sysMat('gut', foodMeta.color, { emissiveIntensity: 0.4, transparent: true, opacity: 0.55, depthWrite: false }),
    [foodMeta.color],
  )
  const pos = useMemo(() => new THREE.Vector3(), [])
  const biteCol = useMemo(() => new THREE.Color(foodMeta.color), [foodMeta.color])
  const digestCol = useMemo(() => new THREE.Color(foodMeta.color).offsetHSL(0.02, -0.05, 0.08), [foodMeta.color])
  const poopCol = useMemo(() => new THREE.Color(foodMeta.poop), [foodMeta.poop])
  const tmpCol = useMemo(() => new THREE.Color(), [])

  useFrame((_, dt) => {
    const st = useStore.getState()
    if (st.swallowTrail <= 0) {
      stageIdx.current = -1
      burped.current = false
      tooted.current = false
      return
    }
    const meta = FEED_FOODS[st.feedFood] ?? FEED_FOODS.apple
    const silly = st.sillyGuts
    life.chewT += dt * 2.2
    const slow = st.reducedMotion ? 0.55 : 1
    const next = Math.min(1, st.swallowTrail + dt * meta.speed * slow)
    if (next >= 1) {
      useStore.setState({
        swallowTrail: 0,
        handoff: `${meta.emoji} Trip done — tap tummy chips to explore more.`,
        peelTarget: 1,
        inside: true,
      })
      st.focusPart('tummy')
      st.setSub('gut')
      setHudPuff('💩 done')
      window.setTimeout(() => {
        if (document.getElementById('hud-breath-puff')?.textContent === '💩 done') setHudPuff('')
      }, 2200)
      return
    }
    useStore.setState({ swallowTrail: next })

    // Silly guts: mid-stomach burp (bean always when silly; others get a soft burp too).
    if (silly && !burped.current && next > 0.42 && next < 0.55) {
      burped.current = true
      const line = meta.burp ? `${meta.emoji} Bean burp! Still the same tummy trip.` : `${meta.emoji} Tiny burp — tummy gas!`
      setHudPuff('💨 burp')
      useStore.setState({ handoff: line })
    }

    // Soft toot near cartoon exit (silly only).
    if (silly && !tooted.current && next > 0.82 && next < 0.92) {
      tooted.current = true
      setHudPuff('💨 toot')
      useStore.setState({ handoff: `${meta.emoji} Soft toot — gut gas on the way out.` })
    }

    // One layer at a time along the trail.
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
      const handoff = idx === 0 ? `${meta.emoji} ${s.handoff}` : s.handoff
      const puff = idx === 0 ? `${meta.emoji} ${s.puff}` : s.puff
      useStore.setState({ inside: true, peelTarget: s.peel, handoff, headCoach: false, faceIntro: false })
      setHudPuff(puff)
    }

    polyAt(path, next, pos)
    bolus.current.position.copy(pos)
    bolus.current.visible = true

    const bite = next < 0.14
    const digest = next >= 0.4 && next < 0.82
    const exiting = next >= 0.82
    const scale = bite ? 0.058 + life.chew * 0.022 : digest ? 0.055 + 0.012 * Math.sin(life.t * 6) : exiting ? 0.048 + 0.01 * Math.sin(life.t * 8) : 0.068
    bolus.current.scale.setScalar(scale)
    tmpCol.copy(biteCol)
    if (digest) tmpCol.lerp(digestCol, 0.55)
    if (exiting) tmpCol.copy(poopCol)
    if (mat.color) mat.color.copy(tmpCol)
    mat.emissiveIntensity = exiting ? 0.95 : 0.75 + life.chew * 0.15

    tummyGlow.current.position.set(0.12, 1.64, 0.2)
    tummyGlow.current.visible = next > 0.38 && next < 0.78
    const g = 0.25 + 0.55 * Math.max(0, Math.min(1, (next - 0.38) / 0.3)) + life.chew * 0.08
    tummyGlow.current.scale.setScalar(0.4 + g * 0.55)
    glowMat.opacity = 0.2 + g * 0.35
    glowMat.emissiveIntensity = 0.35 + g * 0.5

    exitGlow.current.position.set(0, 0.72, -0.08)
    exitGlow.current.visible = next > 0.78
    const eg = Math.max(0, (next - 0.78) / 0.22)
    exitGlow.current.scale.setScalar(0.25 + eg * 0.7 + 0.08 * Math.sin(life.t * 7))
    exitMat.opacity = 0.2 + eg * 0.45
    exitMat.emissiveIntensity = 0.4 + eg * 0.6

    if (crumbs.current) {
      for (let i = 0; i < crumbN; i++) {
        const u = Math.max(0, next - (i + 1) * 0.035)
        if (u <= 0.02 || u > next) {
          dummy.scale.setScalar(0)
        } else {
          polyAt(path, u, pos)
          dummy.position.copy(pos)
          dummy.scale.setScalar(0.018 * (1 - i / crumbN))
        }
        dummy.updateMatrix()
        crumbs.current.setMatrixAt(i, dummy.matrix)
      }
      crumbs.current.instanceMatrix.needsUpdate = true
      crumbs.current.visible = next > 0.1
    }
    void world
  })

  if (trail <= 0) return null
  return (
    <group>
      <mesh ref={bolus} material={mat}>
        <sphereGeometry args={[1, 14, 12]} />
      </mesh>
      <mesh ref={tummyGlow} material={glowMat}>
        <sphereGeometry args={[1, 16, 14]} />
      </mesh>
      <mesh ref={exitGlow} material={exitMat}>
        <sphereGeometry args={[1, 14, 12]} />
      </mesh>
      <instancedMesh ref={crumbs} args={[undefined, undefined, crumbN]} material={crumbMat} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 6]} />
      </instancedMesh>
    </group>
  )
}
