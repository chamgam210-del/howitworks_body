import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat, world } from '../materials'
import { life } from '../life'
import { useStore, type Part } from '../store'
import { polyAt, V } from './common'

type Stage = { u: number; part: Part; sub: string; peel: number; handoff: string; puff: string }

function setHudPuff(text: string) {
  const puff = document.getElementById('hud-breath-puff')
  if (puff) puff.textContent = text
}

function SenseTrail({
  active,
  path,
  stages,
  color,
  glowColor,
  glowAt,
  doneHandoff,
  donePart,
  doneSub,
  speed = 0.3,
  onClear,
}: {
  active: number
  path: THREE.Vector3[]
  stages: Stage[]
  color: string
  glowColor: string
  glowAt: [number, number, number]
  doneHandoff: string
  donePart: Part
  doneSub: string
  speed?: number
  onClear: (progress?: number) => void
}) {
  const spark = useRef<THREE.Mesh>(null!)
  const glow = useRef<THREE.Mesh>(null!)
  const crumbs = useRef<THREE.InstancedMesh>(null!)
  const stageIdx = useRef(-1)
  const crumbN = 14
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const mat = useMemo(() => sysMat('air', color, { emissiveIntensity: 0.85, transparent: true, opacity: 0.92 }), [color])
  const glowMat = useMemo(
    () => sysMat('air', glowColor, { emissiveIntensity: 0.5, transparent: true, opacity: 0.35, depthWrite: false }),
    [glowColor],
  )
  const crumbMat = useMemo(
    () => sysMat('air', color, { emissiveIntensity: 0.4, transparent: true, opacity: 0.5, depthWrite: false }),
    [color],
  )
  const pos = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, dt) => {
    if (active <= 0) {
      stageIdx.current = -1
      return
    }
    const st0 = useStore.getState()
    // Short trails: one pulse then land (skip long path).
    if (st0.reducedMotion && active < 0.9) {
      onClear(0.92)
      setHudPuff('✦')
      return
    }
    const next = Math.min(1, active + dt * speed)
    if (next >= 1) {
      const before = useStore.getState()
      const wasBoobooOrHot = before.boobooTrail > 0 || before.hotTrail > 0
      const wasCold = before.coldTrail > 0
      const finishingPlaylist = !!before.playlist
      onClear()
      const st = useStore.getState()
      st.focusPart(donePart)
      st.setSub(doneSub)
      useStore.setState({
        inside: true,
        peelTarget: 1,
        handoff: doneHandoff,
        ...(finishingPlaylist && before.playlist
          ? { playlist: { queue: [], done: before.playlist.total, total: before.playlist.total } }
          : {}),
      })
      setHudPuff('✦ done')
      if (wasBoobooOrHot) {
        window.setTimeout(() => {
          const cur = useStore.getState()
          if (cur.boobooTrail <= 0 && cur.hotTrail <= 0) cur.startFeverHelper()
        }, 500)
      }
      if (wasCold) {
        window.setTimeout(() => {
          const cur = useStore.getState()
          if (cur.coldTrail <= 0) cur.startGoosebumpHelper()
        }, 500)
      }
      window.setTimeout(() => {
        if (document.getElementById('hud-breath-puff')?.textContent === '✦ done') setHudPuff('')
      }, 1800)
      if (finishingPlaylist) {
        window.setTimeout(() => {
          const cur = useStore.getState()
          if (cur.playlist && cur.playlist.queue.length === 0) useStore.setState({ playlist: null })
        }, 1200)
      }
      return
    }
    onClear(next)

    let idx = stageIdx.current
    for (let i = stages.length - 1; i >= 0; i--) {
      if (next >= stages[i].u) {
        idx = i
        break
      }
    }
    if (idx !== stageIdx.current && idx >= 0) {
      stageIdx.current = idx
      const s = stages[idx]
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
    spark.current.scale.setScalar(0.045 + 0.015 * Math.sin(life.t * 8))
    mat.emissiveIntensity = 0.65 + 0.25 * life.breath

    glow.current.position.set(...glowAt)
    glow.current.visible = next > 0.45
    const g = Math.max(0, (next - 0.45) / 0.55)
    glow.current.scale.setScalar(0.3 + g * 0.55 + life.breath * 0.1)
    glowMat.opacity = 0.18 + g * 0.4
    glowMat.emissiveIntensity = 0.35 + g * 0.5

    if (crumbs.current) {
      for (let i = 0; i < crumbN; i++) {
        const u = Math.max(0, next - (i + 1) * 0.04)
        if (u <= 0.02) dummy.scale.setScalar(0)
        else {
          polyAt(path, u, pos)
          dummy.position.copy(pos)
          dummy.scale.setScalar(0.015 * (1 - i / crumbN))
        }
        dummy.updateMatrix()
        crumbs.current.setMatrixAt(i, dummy.matrix)
      }
      crumbs.current.instanceMatrix.needsUpdate = true
      crumbs.current.visible = next > 0.08
    }
    void world
  })

  if (active <= 0) return null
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

const BREATHE_PATH = [
  V(0.02, 2.78, 0.42),
  V(0.02, 2.62, 0.32),
  V(0.04, 2.35, 0.28),
  V(0.08, 2.05, 0.22),
  V(0.14, 1.92, 0.18),
  V(-0.06, 1.95, 0.16),
  V(0.02, 1.88, 0.2),
]

const BREATHE_STAGES: Stage[] = [
  { u: 0.05, part: 'lungs', sub: 'smell', peel: 0.55, handoff: '👃 Air in the nose…', puff: '👃 sniff' },
  { u: 0.28, part: 'lungs', sub: 'airways', peel: 0.78, handoff: '🌬️ Down the airways!', puff: '🌬️ airways' },
  { u: 0.55, part: 'lungs', sub: 'sacs', peel: 0.92, handoff: '🫧 Alveoli glow — O₂ swap!', puff: '🫧 sacs' },
  { u: 0.78, part: 'heart', sub: 'circulation', peel: 1, handoff: '🔁 Heart two-loops with breath.', puff: '🔁 loops' },
]

const HEAR_PATH = [
  V(-0.42, 2.82, 0.08),
  V(-0.36, 2.8, 0.02),
  V(-0.3, 2.84, -0.02),
  V(-0.22, 2.88, 0.02),
  V(-0.08, 2.92, 0.06),
  V(0.02, 2.9, 0.08),
]

const HEAR_STAGES: Stage[] = [
  { u: 0.05, part: 'ears', sub: 'drum', peel: 0.55, handoff: '🥁 Eardrum wiggles!', puff: '🥁 drum' },
  { u: 0.3, part: 'ears', sub: 'ossicles', peel: 0.72, handoff: '🦴 Tiny bones tap…', puff: '🦴 bones' },
  { u: 0.55, part: 'ears', sub: 'cochlea', peel: 0.88, handoff: '🐚 Cochlea spiral hears.', puff: '🐚 cochlea' },
  { u: 0.8, part: 'brain', sub: 'zaps', peel: 1, handoff: '⚡ Sound zaps the brain!', puff: '⚡ brain' },
]

const LIGHT_PATH = [
  V(0.22, 2.86, 0.55),
  V(0.14, 2.84, 0.42),
  V(0.1, 2.84, 0.36),
  V(0.08, 2.84, 0.3),
  V(0.06, 2.86, 0.22),
  V(0.02, 2.9, 0.1),
]

const LIGHT_STAGES: Stage[] = [
  { u: 0.05, part: 'eye', sub: 'cornea', peel: 0.52, handoff: '💎 Light bends at cornea.', puff: '💎 cornea' },
  { u: 0.28, part: 'eye', sub: 'pupil', peel: 0.68, handoff: '👁 Through the pupil…', puff: '👁 pupil' },
  { u: 0.5, part: 'eye', sub: 'lens', peel: 0.8, handoff: '🔍 Lens focuses!', puff: '🔍 lens' },
  { u: 0.72, part: 'eye', sub: 'retina', peel: 0.92, handoff: '🎞️ Retina catches the picture.', puff: '🎞️ retina' },
  { u: 0.9, part: 'brain', sub: 'memory', peel: 1, handoff: '🧠 Sight reaches memory!', puff: '🧠 memory' },
]

/** Skin tickle → nerve highway → brain (optional arm reflex yank). */
const TICKLE_PATH = [
  V(0.58, 1.48, 0.38),
  V(0.48, 1.72, 0.28),
  V(0.32, 1.98, 0.16),
  V(0.14, 2.28, 0.1),
  V(0.04, 2.58, 0.08),
  V(0.0, 2.9, 0.1),
]

const TICKLE_STAGES: Stage[] = [
  { u: 0.05, part: 'skin', sub: 'touch', peel: 0.52, handoff: '🤭 Soft tickle on the skin!', puff: '🤭 tickle' },
  { u: 0.3, part: 'nerves', sub: 'myelin', peel: 0.78, handoff: '⚡ Zap races up the nerve!', puff: '⚡ zap' },
  { u: 0.55, part: 'nerves', sub: 'spinal', peel: 0.9, handoff: '🪜 Up the spinal highway…', puff: '🪜 spine' },
  { u: 0.78, part: 'brain', sub: 'sensory', peel: 1, handoff: '🧠 Brain feels the tickle!', puff: '🧠 ouch' },
]

function TickleTrail() {
  const active = useStore((s) => s.tickleTrail)
  const side = useStore((s) => s.side)
  const yanked = useRef(false)
  const path = useMemo(
    () => TICKLE_PATH.map((p) => V(Math.abs(p.x) * side, p.y, p.z)),
    [side],
  )

  useFrame((_, dt) => {
    if (active <= 0) {
      yanked.current = false
      return
    }
    // Mid-trail reflex yank — cartoon, not scary.
    if (!yanked.current && active > 0.62 && active < 0.95) {
      yanked.current = true
      useStore.getState().pingArmFlex('biceps')
    }
    void dt
  })

  return (
    <SenseTrail
      active={active}
      path={path}
      stages={TICKLE_STAGES}
      color="#ffc9c9"
      glowColor="#ffa8a8"
      glowAt={[0.02, 2.88, 0.1]}
      doneHandoff="🤭 Tickle trip done — skin → nerve → brain!"
      donePart="brain"
      doneSub="sensory"
      speed={0.27}
      onClear={(v) => useStore.setState(v === undefined ? { tickleTrail: 0 } : { tickleTrail: v })}
    />
  )
}

/** Sniff → nose → olfactory → brain memory. */
const SMELL_PATH = [
  V(0.02, 2.78, 0.48),
  V(0.02, 2.74, 0.36),
  V(0.04, 2.78, 0.22),
  V(0.04, 2.9, 0.14),
  V(0.02, 2.96, 0.08),
]

const SMELL_STAGES: Stage[] = [
  { u: 0.05, part: 'lungs', sub: 'smell', peel: 0.55, handoff: '👃 Sniff into the nose…', puff: '👃 sniff' },
  { u: 0.28, part: 'lungs', sub: 'turbinates', peel: 0.72, handoff: '🌀 Turbines swirl the scent!', puff: '🌀 swirl' },
  { u: 0.55, part: 'brain', sub: 'olfactorybulb', peel: 0.9, handoff: '💡 Olfactory bulb lights up!', puff: '💡 bulb' },
  { u: 0.8, part: 'brain', sub: 'memory', peel: 1, handoff: '🧠 Smell reaches memory!', puff: '🧠 memory' },
]

/** Drink → blood → kidneys → bladder → cartoon out. */
const SIP_PATH = [
  V(0.04, 2.7, 0.48),
  V(0.02, 2.55, 0.36),
  V(0.06, 2.15, 0.22),
  V(0.1, 1.85, 0.16),
  V(-0.2, 1.55, -0.05),
  V(-0.08, 1.35, 0.12),
  V(0.0, 1.05, 0.18),
]

const SIP_STAGES: Stage[] = [
  { u: 0.05, part: 'mouth', sub: 'swallow', peel: 0.55, handoff: '🥤 Sip and swallow!', puff: '🥤 sip' },
  { u: 0.28, part: 'blood', sub: 'cells', peel: 0.72, handoff: '🩸 Water joins the blood!', puff: '🩸 blood' },
  { u: 0.5, part: 'kidneys', sub: 'filter', peel: 0.88, handoff: '✨ Kidneys filter the sip…', puff: '✨ filter' },
  { u: 0.72, part: 'kidneys', sub: 'bladder', peel: 0.95, handoff: '🎈 Bladder fills a little.', puff: '🎈 fill' },
  { u: 0.9, part: 'kidneys', sub: 'out', peel: 1, handoff: '🚽 Cartoon pee trip done!', puff: '🚽 out' },
]

/** Scrape → platelets/WBC → scab seal (cartoon, not gory). */
const BOOBOO_PATH = [
  V(0.48, 1.55, 0.38),
  V(0.35, 1.65, 0.28),
  V(0.18, 1.78, 0.22),
  V(0.12, 1.72, 0.32),
  V(0.22, 1.62, 0.36),
]

const BOOBOO_STAGES: Stage[] = [
  { u: 0.05, part: 'skin', sub: 'touch', peel: 0.55, handoff: '🩹 Tiny scrape on the skin!', puff: '🩹 scrape' },
  { u: 0.32, part: 'blood', sub: 'platelets', peel: 0.78, handoff: '🩹 Platelets rush to plug!', puff: '🩹 plug' },
  { u: 0.58, part: 'skin', sub: 'defense', peel: 0.9, handoff: '🛡️ Immune helpers clean up.', puff: '🛡️ clean' },
  { u: 0.82, part: 'skin', sub: 'layers', peel: 1, handoff: '🎀 Scab seal — healing starts!', puff: '🎀 seal' },
]

/** Hot flush → nerve → brain thermostat. */
const HOT_PATH = [
  V(0.42, 1.72, 0.38),
  V(0.28, 1.88, 0.28),
  V(0.12, 2.15, 0.16),
  V(0.04, 2.55, 0.1),
  V(0.03, 2.89, 0.05),
]

const HOT_STAGES: Stage[] = [
  { u: 0.05, part: 'skin', sub: 'layers', peel: 0.52, handoff: '🔥 Skin flushes warm!', puff: '🔥 flush' },
  { u: 0.28, part: 'skin', sub: 'sweat', peel: 0.7, handoff: '💦 Sweat cools the heat…', puff: '💦 cool' },
  { u: 0.55, part: 'nerves', sub: 'signals', peel: 0.88, handoff: '⚡ Hot signal races up!', puff: '⚡ hot zap' },
  { u: 0.8, part: 'brain', sub: 'hypothalamus', peel: 1, handoff: '🌡️ Brain thermostat notices heat!', puff: '🌡️ thermo' },
]

/** Cold chill → nerve → brain thermostat. */
const COLD_PATH = [
  V(-0.4, 1.7, 0.36),
  V(-0.26, 1.9, 0.26),
  V(-0.1, 2.2, 0.14),
  V(-0.02, 2.58, 0.1),
  V(0.03, 2.89, 0.05),
]

const COLD_STAGES: Stage[] = [
  { u: 0.05, part: 'skin', sub: 'layers', peel: 0.52, handoff: '❄️ Skin goes chilly blue!', puff: '❄️ chill' },
  { u: 0.28, part: 'skin', sub: 'touch', peel: 0.7, handoff: '🧤 Touch sensors wake up…', puff: '🧤 sense' },
  { u: 0.55, part: 'nerves', sub: 'signals', peel: 0.88, handoff: '⚡ Cold zap climbs the nerves!', puff: '⚡ cold zap' },
  { u: 0.8, part: 'brain', sub: 'hypothalamus', peel: 1, handoff: '🌡️ Brain thermostat notices cold!', puff: '🌡️ thermo' },
]

export function SenseTrails() {
  const breathe = useStore((s) => s.breatheTrail)
  const hear = useStore((s) => s.hearTrail)
  const light = useStore((s) => s.lightTrail)
  const smell = useStore((s) => s.smellTrail)
  const sip = useStore((s) => s.sipTrail)
  const booboo = useStore((s) => s.boobooTrail)
  const hot = useStore((s) => s.hotTrail)
  const cold = useStore((s) => s.coldTrail)

  return (
    <group>
      <SenseTrail
        active={breathe}
        path={BREATHE_PATH}
        stages={BREATHE_STAGES}
        color="#74c0fc"
        glowColor="#a5d8ff"
        glowAt={[0.08, 1.95, 0.18]}
        doneHandoff="🫁 Breath trip done — try Jump next!"
        donePart="heart"
        doneSub="circulation"
        speed={0.26}
        onClear={(v) => useStore.setState(v === undefined ? { breatheTrail: 0 } : { breatheTrail: v })}
      />
      <SenseTrail
        active={hear}
        path={HEAR_PATH}
        stages={HEAR_STAGES}
        color="#ffe066"
        glowColor="#fff3bf"
        glowAt={[0.02, 2.9, 0.08]}
        doneHandoff="👂 Hear trip done — Sounds stays on!"
        donePart="brain"
        doneSub="zaps"
        speed={0.28}
        onClear={(v) => useStore.setState(v === undefined ? { hearTrail: 0 } : { hearTrail: v })}
      />
      <SenseTrail
        active={light}
        path={LIGHT_PATH}
        stages={LIGHT_STAGES}
        color="#fff9db"
        glowColor="#ffe066"
        glowAt={[0.08, 2.84, 0.28]}
        doneHandoff="🔦 Light trip done — Flashlight stays on!"
        donePart="brain"
        doneSub="memory"
        speed={0.3}
        onClear={(v) => useStore.setState(v === undefined ? { lightTrail: 0 } : { lightTrail: v })}
      />
      <TickleTrail />
      <SenseTrail
        active={smell}
        path={SMELL_PATH}
        stages={SMELL_STAGES}
        color="#b2f2bb"
        glowColor="#d8f5a2"
        glowAt={[0.04, 2.93, 0.12]}
        doneHandoff="👃 Smell trip done — try Tickle next!"
        donePart="brain"
        doneSub="memory"
        speed={0.27}
        onClear={(v) => useStore.setState(v === undefined ? { smellTrail: 0 } : { smellTrail: v })}
      />
      <SenseTrail
        active={sip}
        path={SIP_PATH}
        stages={SIP_STAGES}
        color="#74c0fc"
        glowColor="#a5d8ff"
        glowAt={[-0.08, 1.35, 0.12]}
        doneHandoff="🥤 Sip trip done — drink → filter → out!"
        donePart="kidneys"
        doneSub="out"
        speed={0.25}
        onClear={(v) => useStore.setState(v === undefined ? { sipTrail: 0 } : { sipTrail: v })}
      />
      <SenseTrail
        active={booboo}
        path={BOOBOO_PATH}
        stages={BOOBOO_STAGES}
        color="#ff8787"
        glowColor="#ffc9c9"
        glowAt={[0.22, 1.62, 0.36]}
        doneHandoff="🩹 Booboo trip done — scrape → plug → seal!"
        donePart="skin"
        doneSub="layers"
        speed={0.26}
        onClear={(v) => useStore.setState(v === undefined ? { boobooTrail: 0 } : { boobooTrail: v })}
      />
      <SenseTrail
        active={hot}
        path={HOT_PATH}
        stages={HOT_STAGES}
        color="#ff922b"
        glowColor="#ffc078"
        glowAt={[0.03, 2.89, 0.05]}
        doneHandoff="🔥 Hot trip done — skin → nerves → thermostat!"
        donePart="brain"
        doneSub="hypothalamus"
        speed={0.26}
        onClear={(v) => useStore.setState(v === undefined ? { hotTrail: 0 } : { hotTrail: v })}
      />
      <SenseTrail
        active={cold}
        path={COLD_PATH}
        stages={COLD_STAGES}
        color="#74c0fc"
        glowColor="#a5d8ff"
        glowAt={[0.03, 2.89, 0.05]}
        doneHandoff="❄️ Cold trip done — skin → nerves → thermostat!"
        donePart="brain"
        doneSub="hypothalamus"
        speed={0.26}
        onClear={(v) => useStore.setState(v === undefined ? { coldTrail: 0 } : { coldTrail: v })}
      />
    </group>
  )
}
