import './zoom.css'
import * as THREE from 'three'
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { STAGES, useZoom, type Stage } from './zoomStore'
import { updateLife } from '../life'
import { MuscleMap, ElbowPair, FiberBundle, CurlUp } from './MuscleMap'
import { NerveMap, Synapse } from './NerveMap'
import { SkeletonStage, SkullStage, PelvisStage } from './SkeletonStage'
import { CirculationStage, ExchangeStage, VesselStage } from './CirculationStage'
import { SystemSwitcher, isMap } from './SystemSwitcher'
import { InsideBody } from './InsideBody'
import { HeadStage, FaceDetail } from './HeadStage'
import { EyeFocus, SightStage } from './EyeStage'
import { NoseFocus, SniffStage } from './NoseStage'
import { ChewStage, MouthFocus } from './MouthStage'
import { EarFocus, EarLabels, EarStage, HearingCaption } from './EarStage'
import { ListeningGame } from './ListeningGame'
import { useStore } from '../store'
import { FindIt, highlightedAnswer } from './FindIt'
import { ZoomHeader, ZoomPanel } from './ZoomPanel'
import { BreatheStage, ChestFocus, ChestStage } from './ChestStage'
import { HeartStage } from './HeartStage'
import { WaterStage } from './WaterStage'
import { DigestHelpers } from './DigestHelpers'
import { LiverStage } from './LiverStage'
import { TummyStage } from './TummyStage'
import { BloodStage } from './BloodStage'
import { SkinStage } from './SkinStage'
import { HandStage } from './HandStage'
import { AirSacs } from './AirSacs'
import { ArmStage } from './ArmStage'
import { MovementStage } from './MovementStage'
import { SpineDetail } from './SpineDetail'
import { LegsStage } from './LegsStage'
import { BrainStage } from './BrainStage'
import { inkTree, PinLabels, PinProjector } from './kit'

interface Cam { pos: [number, number, number]; target: [number, number, number] }

const CAMS: Record<Stage, Cam> = {
  water: { pos: [0.12, 0, 4.52], target: [0, -0.1, 0] },
  kidneys: { pos: [0, 0.57, 2.32], target: [0, 0.57, 0] },
  ureters: { pos: [0.12, 0.09, 2.57], target: [0, 0, 0] },
  bladder: { pos: [0.12, -0.65, 2.28], target: [0, -0.78, 0] },
  muscular: { pos: [0,1.379,5.03], target: [0,1.379,0] },
  nervous: { pos: [0,1.379,5.03], target: [0,1.379,0] },
  relay: { pos: [0,1.92,3.24], target: [0,1.92,0] },
  pair: { pos: [0,0,3.1], target: [0,0,0] },
  fibers: { pos: [0,0,2.65], target: [0,0,0] },
  core: { pos: [0,0,3.25], target: [0,0,0] },
  synapse: { pos: [0,0,2.75], target: [0,0,0] },
  skeleton: { pos: [0,1.379,5.03], target: [0,1.379,0] },
  skull: { pos: [0.21,0.06,1.27], target: [0,0,0] },
  pelvis: { pos: [0,0.062,1.405], target: [0,-0.095,0] },
  circulation: { pos: [0,1.379,5.03], target: [0,1.379,0] },
  artery: { pos: [0,0.08,3.26], target: [0,0,0] },
  bodyCaps: { pos: [0,0.08,3.26], target: [0,0,0] },
  vein: { pos: [0,0.08,3.26], target: [0,0,0] },
  insideBody: { pos: [0, 1.379, 5.03], target: [0, 1.379, 0] },
  chest: { pos: [0.06, 1.91, 3.24], target: [0, 1.91, 0.08] },
  breathe: { pos: [0.1, 0.12, 3.45], target: [0.0, 0.05, 0] },
  airway: { pos: [0.1, 0.36, 2.91], target: [0, 0.36, 0] },
  airSacs: { pos: [0.12, 0.14, 3.58], target: [0, 0.12, 0] },
  capillary: { pos: [0.2, -0.25, 2.31], target: [0, -0.34, 0.19] },
  diaphragm: { pos: [0.16, -0.45, 3.16], target: [0, -0.19, 0] },
  ribs: { pos: [-1.26, 0.32, 3.12], target: [0, 0.06, 0] },
  lungs: { pos: [-0.25, 0.08, 3.31], target: [0, 0.06, 0] },
  heart: { pos: [0.5, 0.35, 6.0], target: [0, 0.1, 0] },
  eyebrow: { pos: [0.01, 0.12, 1.22], target: [0, 0.064, 0.246] },
  shoulder: { pos: [0.1, 0, 3.55], target: [0, 0, 0] },
  back: { pos: [0, 0.06, 3.74], target: [0, 0.06, 0] },
  vertebra: { pos: [0, 0, 3.78], target: [0, 0, 0] },
  disc: { pos: [0, 0.56, 3.53], target: [0, 0, 0] },
  neck: { pos: [0.47, 0.08, 3.83], target: [0, 0.04, 0] },
  thigh: { pos: [0, 0, 3.81], target: [0, 0, 0] },
  calf: { pos: [-0.1, 0, 3.31], target: [-0.1, -0.15, 0] },
  head: { pos: [0.15, 0.035, 2.14], target: [0, -0.055, 0] },
  brain: { pos: [0.42, 0.3, 4.15], target: [0, -0.12, 0] },
  cerebrum: { pos: [0.83, 0.49, 3.28], target: [0, 0.11, 0] },
  balance: { pos: [0.06, 0.09, 3.45], target: [0, -0.03, 0] },
  spine: { pos: [0.53, 0.59, 4.12], target: [0, 0.08, 0] },
  neuron: { pos: [0.05, 0.16, 3.34], target: [-0.07, 0, 0] },
  eye: { pos: [0.026, 0.01, 1.295], target: [0, -0.025, 0.24] },
  sight: { pos: [0.26, 0.18, 4.23], target: [0.07, 0.0, 0] },
  cornea: { pos: [-0.93, 0.13, 2.34], target: [-0.69, 0, 0] },
  iris: { pos: [0.0, 0.0, 2.95], target: [0, 0, 0] },
  lens: { pos: [-0.06, 0.16, 2.2], target: [-0.24, 0, 0] },
  retina: { pos: [0.52, 0.18, 2.52], target: [0.58, 0, 0] },
  optic: { pos: [0.85, 0.2, 2.26], target: [1.0, 0.08, 0] },
  nose: { pos: [0, -0.136, 1.27], target: [0, -0.064, 0.245] },
  sniff: { pos: [0.16, 0.42, 3.84], target: [0.02, 0.4, 0] },
  holes: { pos: [-0.35, -0.15, 1.35], target: [-0.42, -0.28, 0] },
  passage: { pos: [0.05, 0.08, 1.35], target: [-0.08, 0.02, 0] },
  smell: { pos: [0.08, 0.02, 1.35], target: [0.02, -0.04, 0] },
  scent: { pos: [0.32, 0.62, 2.35], target: [0.28, 0.48, 0] },
  mouth: { pos: [0.01, -0.19, 1.28], target: [0, -0.11, 0.24] },
  chew: { pos: [0.0, 0.02, 2.65], target: [-0.07, -0.102, 0] },
  teeth: { pos: [-0.28, 0.1, 1.6], target: [-0.31, 0.086, 0] },
  tongue: { pos: [-0.17, 0.1, 1.72], target: [-0.16, 0.035, 0] },
  spit: { pos: [-0.32, 0.13, 1.42], target: [-0.33, 0.058, 0.13] },
  swallow: { pos: [0.45, -0.15, 1.93], target: [0.5, -0.28, 0] },
  ear: { pos: [0.04, 0.2, 5.1], target: [0.02, -0.025, 0] },
  canal: { pos: [-0.08, 0.24, 3.6], target: [-0.12, 0, 0] },
  eardrum: { pos: [0.04, 0.1, 2.53], target: [-0.1, 0.04, 0] },
  ossicles: { pos: [0.5, 0.22, 2.15], target: [0.5, 0.11, 0] },
  cochlea: { pos: [0, 0.18, 3.23], target: [0, -0.038, 0] },
  hairCells: { pos: [0,0.26,3.1], target: [0,0,0] },
  nerve: { pos: [0,0.24,3.16], target: [0,0.04,0] },
  soundBrain: { pos: [0,0.03,3.5], target: [0,-0.2,0] },
  rightAtrium: { pos: [-0.35, 0.15, 2.95], target: [-0.39, -0.03, 0.46] },
  rightVentricle: { pos: [-0.12, -0.26, 2.86], target: [-0.32, -0.53, 0.44] },
  leftAtrium: { pos: [0.53, 0.17, 2.94], target: [0.32, 0.04, 0.44] },
  leftVentricle: { pos: [0.33, -0.3, 2.86], target: [0.21, -0.52, 0.44] },
  tummy: { pos: [0.14, 0.12, 4.28], target: [0, 0, 0] },
  pipe: { pos: [-0.03, 0.78, 1.2], target: [0.04, 0.89, 0] },
  stomach: { pos: [0.2, 0.61, 1.87], target: [0.23, 0.64, 0] },
  gallbladder: { pos: [0.22, 0.12, 3.6], target: [0, -0.05, 0] },
  bile: { pos: [0, 0, 3.68], target: [0, 0, 0] },
  pancreas: { pos: [0, 0.25, 4.03], target: [0, 0, 0] },
  villi: { pos: [0.08, 0.24, 4.1], target: [0, 0, 0] },
  liver: { pos: [0.06, 0.13, 4.36], target: [0, -0.02, 0] },
  gut: { pos: [0, -0.08, 2.56], target: [0, -0.26, 0] },
  colon: { pos: [0.14, 0, 3.1], target: [0, -0.33, 0] },
  poop: { pos: [0.06, -0.67, 2.43], target: [0, -1.38, 0] },
  arm: { pos: [0.08, 0.25, 4.45], target: [0, 0, 0] },
  bloodstream: { pos: [0, 0, 4.45], target: [0, 0, 0] },
  redCell: { pos: [0, 0, 3.89], target: [0, 0, 0] },
  whiteCell: { pos: [0, 0, 3.48], target: [0, 0, 0] },
  platelet: { pos: [0, 0, 3.83], target: [0, 0, 0] },
  plasma: { pos: [0, 0, 4.45], target: [0, 0, 0] },
  marrow: { pos: [0, 0, 3.62], target: [0, 0, 0] },
  skin: { pos: [0.22, 0.12, 3.85], target: [0, 0.09, 0] },
  barrier: { pos: [0, 0.88, 2.65], target: [0, 0.5, 0.02] },
  hair: { pos: [-0.4, 0.35, 3.15], target: [-0.45, 0.34, 0.09] },
  goosebumps: { pos: [-0.4, 0.35, 3.15], target: [-0.45, 0.34, 0.09] },
  sweat: { pos: [0.5, 0.32, 2.98], target: [0.45, 0.29, 0.03] },
  fat: { pos: [0, -0.29, 2.74], target: [0, -0.65, 0.08] },
  nail: { pos: [0.2, 0, 3.78], target: [0, 0, 0] },
  hand: { pos: [0.38, 0.06, 4.01], target: [-0.11, 0.02, 0] },
  thumb: { pos: [-1.37, 0.53, 3.81], target: [-0.16, 0.02, 0.11] },
  finger: { pos: [1.86, 0.26, 0.84], target: [0, 0.01, 0.074] },
  touch: { pos: [0.1, 0.38, 3.36], target: [0, 0.21, 0] },
  muscle: { pos: [-0.2, 0.2, 2.85], target: [-0.3, 0.32, 0] },
  bone: { pos: [-0.3, 0.06, 2.75], target: [-0.18, -0.35, 0] },
  armNerve: { pos: [-0.36, 0.3, 3.2], target: [-0.3, 0.28, 0] },
  armBlood: { pos: [-0.12, 0.3, 3.2], target: [-0.3, 0.28, 0] },
  legs: { pos: [0.35, 0.62, 2.72], target: [0, 0.57, 0.02] },
  knee: { pos: [0.2, 0.06, 3.7], target: [0, 0, 0] },
  kneecap: { pos: [0.38, 0.11, 2.48], target: [0.13, 0.04, 0] },
  ankle: { pos: [0.28, 0.24, 3.87], target: [0, 0, 0] },
  heel: { pos: [0.22, 0.18, 3.74], target: [0, 0, 0] },
  toes: { pos: [0.11, 3.28, 0.72], target: [0, 0, 0] },
  arch: { pos: [0.11, 0.47, 3.66], target: [0, 0, 0] },
  foot: { pos: [0.14, 0.18, 3.55], target: [0, 0, 0] },
}

/** Ease that arrives, leans a little past the rest pose, then settles. */
function easeOutBack(u: number) {
  const c1 = 2.2
  const c3 = c1 + 1
  return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2
}

const PULL = 1.2

// Each camera fits its own drawing area. Wide paths need extra horizontal
// room on phones, while the cards and navigation live outside this viewport.
const ASPECT: Partial<Record<Stage, number>> = {
  disc: 1.23, vertebra: 1.16,
  muscular: 0.74, nervous: 0.78, relay: 1.06, pair: 1.18, fibers: 1.52, core: 1.25, synapse: 1.38,
  skeleton: 0.715, circulation: 0.78, skull: 1.06, pelvis: 1.08, artery: 1.38, vein: 1.38, bodyCaps: 1.38,
  bloodstream: 1.48, plasma: 1.48, platelet: 1.44, redCell: 1.3, whiteCell: 1.25,
  ankle: 1.31, toes: 1.22, arch: 1.34, heel: 1.3, skin: 1.24, barrier: 1.28, fat: 1.28, insideBody: 0.78, brain: 1.2, neuron: 1.18, cerebrum: 1.19, airSacs: 1.18, capillary: 1.29, lungs: 1.14, diaphragm: 1.14, touch: 1.32, hand: 1.09, kidneys: 1.49, head: 1.04, eye: 1.08, mouth: 1.03, nose: 1.08, sight: 1.48, ear: 1.41, canal: 1.22, eardrum: 1.42, ossicles: 1.32, cochlea: 1.11,
  hairCells: 1.17, nerve: 1.4, soundBrain: 1.08, chew: 1.19, teeth: 1.16, tongue: 1.18, spit: 1.16, swallow: 1.01,
  stomach: 1.02, gut: 1.23, colon: 1.16, pipe: 0.77, poop: 0.92,
  liver: 1.37, pancreas: 1.43, villi: 1.45, gallbladder: 1.24, bile: 1.21,
  sniff: 1.18, breathe: 1.12, chest: 0.91, arm: 1.2, tummy: 1.08, legs: 1.03,
}

function Rig({ stage, leaving }: { stage: Stage; leaving: boolean }) {
  const controls = useRef<any>(null)
  const { camera } = useThree()
  const goal = useRef({ t: 0, mode: 'in' as 'in' | 'out' })
  const ride = useRef(new THREE.Vector3())
  const cam = CAMS[stage]
  const pos = useMemo(() => new THREE.Vector3(...cam.pos), [cam])
  const target = useMemo(() => new THREE.Vector3(...cam.target), [cam])
  const az0 = Math.atan2(cam.pos[0] - cam.target[0], cam.pos[2] - cam.target[2])
  const placeIn = (distK: number) => {
    camera.position.copy(pos).sub(target).multiplyScalar(distK).add(target)
  }
  useLayoutEffect(() => {
    goal.current.t = 0
    goal.current.mode = 'in'
    placeIn(PULL)
    controls.current?.target.copy(target)
  }, [stage, camera, pos, target])
  useEffect(() => {
    if (!leaving) return
    goal.current.t = 0
    goal.current.mode = 'out'
    ride.current.copy(camera.position).sub(target)
  }, [leaving, camera, target])
  useFrame((state, dt) => {
    const c = controls.current
    if (!c) return
    const { width: w, height: h } = state.size
    const zoom = Math.min(1, w / h / (ASPECT[stage] ?? 0.93))
    if (camera.zoom !== zoom) {
      camera.zoom = zoom
      camera.updateProjectionMatrix()
    }
    const step = useStore.getState().reducedMotion ? 1 : Math.min(dt, 0.12)
    if (goal.current.mode === 'in' && goal.current.t < 1) {
      goal.current.t = Math.min(1, goal.current.t + step / 0.72)
      const distK = PULL + (1 - PULL) * easeOutBack(goal.current.t)
      placeIn(distK)
      c.target.copy(target)
    } else if (goal.current.mode === 'out' && goal.current.t < 1) {
      goal.current.t = Math.min(1, goal.current.t + step / 0.36)
      const u = goal.current.t * goal.current.t
      camera.position.copy(target).addScaledVector(ride.current, 1 + 0.22 * u)
      c.target.copy(target)
    }
    c.update()
  })
  const dist = pos.distanceTo(target)
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      minDistance={dist * 0.7}
      maxDistance={dist * 1.35}
      minAzimuthAngle={az0 - 0.85}
      maxAzimuthAngle={az0 + 0.85}
      minPolarAngle={0.7}
      maxPolarAngle={2.0}
      rotateSpeed={0.6}
    />
  )
}

/** Each click settles the same piece in: a small start, a soft overshoot, then rest. */
function Enter({ children, leaving }: { children: ReactNode; leaving: boolean }) {
  const g = useRef<THREE.Group>(null!)
  const t = useRef(0)
  const outT = useRef(0)
  useFrame((_, dt) => {
    const step = useStore.getState().reducedMotion ? 1 : Math.min(dt, 0.12)
    if (leaving) {
      outT.current = Math.min(1, outT.current + step / 0.36)
      g.current.scale.setScalar(1 - 0.05 * outT.current * outT.current)
      return
    }
    if (outT.current > 0) {
      outT.current = 0
      t.current = 0
    }
    t.current = Math.min(1, t.current + step / 0.62)
    g.current.scale.setScalar(0.94 + 0.06 * easeOutBack(t.current))
  })
  return <group ref={g} scale={0.94}>{children}</group>
}

/** The body clock pauses while a zoom is open, so the close-up keeps blink and breath going. */
function LifeClock({ stage, onSlow }: { stage: Stage; onSlow: () => void }) {
  const last = useRef(0)
  const t = useRef(0)
  const samples = useRef({ n: 0, slow: 0 })
  useFrame(({ clock }, dt) => {
    const step = Math.min(dt, 0.2)
    const action = useZoom.getState().action
    const canSlow = stage === 'capillary' || stage === 'circulation' || stage === 'bodyCaps' || stage === 'artery' || stage === 'vein'
    if (action !== last.current) {
      last.current = action
      if (!canSlow && stage !== 'airSacs') t.current = 0
    }
    // Keep the flow continuous when switching speeds.
    t.current += step * (canSlow && action % 2 ? 0.37 : 1)
    clock.elapsedTime = t.current
    updateLife(step, false)
    const s = samples.current
    if (s.n >= 5 && dt > 0.055) s.slow++
    if (++s.n === 23 && s.slow >= 12) onSlow()
  }, -100)
  return null
}

/** Gives every material in the stage the soft ink edge, once, before it is seen. */
function Inker({ stage }: { stage: Stage }) {
  const { scene } = useThree()
  const done = useRef<{ stage: Stage | null; n: number }>({ stage: null, n: 0 })
  useFrame(() => {
    const d = done.current
    if (d.stage !== stage) {
      d.stage = stage
      d.n = 0
    }
    if (d.n === 0 || d.n === 30) inkTree(scene)
    d.n++
  }, -1)
  return null
}

/** Flags the first frame that actually drew the stage, so the body can hand over without a blank gap. */
function FirstPaint() {
  const n = useRef(0)
  useFrame(() => {
    if (n.current > 2) return
    if (++n.current === 2 && !useZoom.getState().painted) useZoom.setState({ painted: true })
  })
  return null
}

function StageModel({ stage }: { stage: Stage }) {
  const into = useZoom((s) => s.into)
  switch (stage) {
    case 'muscular': return <MuscleMap/>
    case 'pair': return <ElbowPair/>
    case 'fibers': return <FiberBundle/>
    case 'core': return <CurlUp/>
    case 'nervous': case 'relay': return <NerveMap detail={stage === 'relay'}/>
    case 'synapse': return <Synapse/>
    case 'skeleton': return <SkeletonStage/>
    case 'skull': return <SkullStage/>
    case 'pelvis': return <PelvisStage/>
    case 'circulation': return <CirculationStage/>
    case 'artery':
    case 'vein': return <VesselStage vein={stage === 'vein'}/>
    case 'bodyCaps': return <ExchangeStage/>
    case 'insideBody':
      return <InsideBody />
    case 'chest':
      return <ChestStage />
    case 'breathe':
      return <BreatheStage onPart={(s) => into(s)} />
    case 'airSacs':
    case 'capillary':
      return <AirSacs detail={stage === 'capillary'} />
    case 'airway':
    case 'diaphragm':
    case 'ribs':
    case 'lungs':
      return <ChestFocus part={stage} />
    case 'rightAtrium':
    case 'rightVentricle':
    case 'leftAtrium':
    case 'leftVentricle':
    case 'heart':
      return <HeartStage focus={stage} />
    case 'vertebra':
    case 'disc':
      return <SpineDetail stage={stage} />
    case 'shoulder':
    case 'neck':
    case 'back':
    case 'thigh':
    case 'calf':
      return <MovementStage part={stage} />
    case 'eyebrow':
      return <FaceDetail part="eyebrow" onPart={into} />
    case 'head':
      return <HeadStage onPart={into} />
    case 'brain':
    case 'cerebrum':
    case 'spine':
    case 'neuron':
    case 'balance':
      return <BrainStage focus={stage} />
    case 'eye':
      return <FaceDetail part={stage} onPart={into} />
    case 'sight':
      return <SightStage onPart={(s) => into(s)} />
    case 'cornea':
    case 'iris':
    case 'lens':
    case 'retina':
    case 'optic':
      return <EyeFocus part={stage} />
    case 'nose':
      return <FaceDetail part={stage} onPart={into} />
    case 'sniff':
      return <SniffStage onPart={(s) => into(s)} />
    case 'holes':
    case 'passage':
    case 'smell':
    case 'scent':
      return <NoseFocus part={stage} />
    case 'mouth':
      return <FaceDetail part={stage} onPart={into} />
    case 'chew':
      return <ChewStage onPart={(s) => into(s)} />
    case 'teeth':
    case 'tongue':
    case 'spit':
    case 'swallow':
      return <MouthFocus part={stage} />
    case 'ear':
      return <EarStage onPart={(s) => into(s)} />
    case 'canal':
    case 'eardrum':
    case 'ossicles':
    case 'cochlea':
    case 'nerve':
    case 'hairCells':
    case 'soundBrain':
      return <EarFocus part={stage} />
    case 'water':
    case 'kidneys':
    case 'ureters':
    case 'bladder':
      return <WaterStage focus={stage} />
    case 'gallbladder':
    case 'bile':
    case 'pancreas':
    case 'villi':
      return <DigestHelpers focus={stage} />
    case 'liver':
      return <LiverStage />
    case 'pipe':
    case 'stomach':
    case 'gut':
    case 'colon':
    case 'poop':
    case 'tummy':
      return <TummyStage focus={stage} />
    case 'bloodstream':
    case 'redCell':
    case 'whiteCell':
    case 'platelet':
    case 'plasma':
    case 'marrow':
      return <BloodStage focus={stage} />
    case 'skin':
    case 'barrier':
    case 'sweat':
    case 'hair':
    case 'fat':
    case 'nail':
    case 'goosebumps':
      return <SkinStage focus={stage} />
    case 'hand':
    case 'finger':
    case 'thumb':
    case 'touch':
      return <HandStage focus={stage} />
    case 'muscle':
    case 'bone':
    case 'armBlood':
    case 'armNerve':
    case 'arm':
      return <ArmStage focus={stage} />
    case 'knee':
    case 'ankle':
    case 'heel':
    case 'arch':
    case 'toes':
    case 'kneecap':
    case 'foot':
    case 'legs':
      return <LegsStage focus={stage} />
    default:
      return null
  }
}

function themeOf(s: Stage) {
  if (s === 'mouth' || s === 'chew' || s === 'teeth' || s === 'tongue' || s === 'spit' || s === 'swallow') return 'peach'
  if (s === 'nose' || s === 'sniff' || s === 'holes' || s === 'passage' || s === 'smell' || s === 'scent') return 'mint'
  if (s === 'eye' || s === 'sight' || s === 'cornea' || s === 'iris' || s === 'lens' || s === 'retina' || s === 'optic') return 'lilac'
  const p = STAGES[s].part
  if (p === 'blood' || p === 'heart' || p === 'lungs') return 'rose'
  if (p === 'tummy') return 'lemon'
  if (p === 'muscles') return 'peach'
  if (p === 'nerves') return 'lilac'
  if (p === 'arm') return 'lilac'
  if (s === 'legs') return 'sky'
  return 'sky'
}

export function ZoomView() {
  const round = useZoom(s => s.round)
  const path = useZoom(s => s.path)
  const painted = useZoom(s => s.painted)
  const paused = useZoom(s => !!s.tour?.paused)
  const stage = path.at(-1)
  const [held, setHeld] = useState<Stage | undefined>(stage)
  const reduced = useStore(s => s.reducedMotion)
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, 1.6))
  useEffect(() => {
    if (stage) {
      setHeld(stage)
      return
    }
    if (!held) return
    const id = window.setTimeout(() => setHeld(undefined), reduced ? 0 : 270)
    return () => window.clearTimeout(id)
  }, [stage, held, reduced])
  const shown = stage ?? held
  if (!shown) return null
  return (
    <div className={'zoom' + (!stage ? ' zoom-out' : painted ? '' : ' zoom-wait')}
      data-stage={shown} data-clue={round ? (round.solved ? 'solved' : 'asking') : undefined} data-paused={paused} data-reduced={reduced} data-theme={themeOf(shown)}>
      <ZoomHeader path={path} />
      <div className="zoom-viewport">
        {isMap(shown) && <SystemSwitcher stage={shown}/>}
        <div className="zoom-area">
          <Canvas
            className="zoom-canvas"
            dpr={dpr}
            frameloop={paused && painted ? 'never' : 'always'}
            camera={{ fov: 34, near: 0.05, far: 50, position: CAMS[shown].pos }}
            gl={{ antialias: true, alpha: true }}
            onCreated={({ gl, scene, camera }) => {
              if (import.meta.env.DEV) Object.assign(window, { __zscene: scene, __zcam: camera, __zgl: gl })
              gl.localClippingEnabled = true
              gl.toneMapping = THREE.ACESFilmicToneMapping
              gl.toneMappingExposure = 1
            }}
          >
            <hemisphereLight args={['#fff6ea', '#cbd7ff', 1.68]} />
            <directionalLight position={[3, 5, 6]} intensity={2.2} color="#fff1e0" />
            <directionalLight position={[-4, 2.4, 3]} intensity={0.9} color="#d6e2ff" />
            <LifeClock key={shown} stage={shown} onSlow={() => setDpr(d => Math.max(0.83, d * 0.77))} />
            <Inker stage={shown} />
            <Rig stage={shown} leaving={!stage} />
            <Suspense fallback={null}>
              <Enter key={shown} leaving={!stage}>
                <StageModel stage={shown} />
              </Enter>
              <FirstPaint />
            </Suspense>
            <PinProjector />
          </Canvas>
          {shown === 'ear' ? <EarLabels/> : <PinLabels active={highlightedAnswer(round)} />}
        </div>
        {shown === 'ear' && <HearingCaption />}
        {shown === 'soundBrain' && <ListeningGame />}
      </div>
      {round ? <FindIt round={round}/> : <ZoomPanel key={shown} stage={shown} />}
    </div>
  )
}
