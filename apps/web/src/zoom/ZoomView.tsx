import * as THREE from 'three'
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import { STAGES, useZoom, type Stage } from './zoomStore'
import { HeadStage } from './HeadStage'
import { EyeFocus, EyeStage, SightStage } from './EyeStage'
import { NoseFocus, NoseStage, SniffStage } from './NoseStage'
import { ChewStage, MouthFocus, MouthStage } from './MouthStage'
import { EarFocus, EarStage } from './EarStage'
import { speak, stopSpeaking } from '../narration'
import { BreatheStage, ChestFocus, ChestStage } from './ChestStage'
import { HeartStage } from './HeartStage'
import { TummyStage } from './TummyStage'
import { ArmStage } from './ArmStage'
import { inkTree, PinLabels, PinProjector } from './kit'

interface Cam { pos: [number, number, number]; target: [number, number, number] }

const CAMS: Record<Stage, Cam> = {
  chest: { pos: [0.35, 1.5, 1.55], target: [0.02, 1.52, 0.12] },
  breathe: { pos: [0.1, 0.12, 2.7], target: [0.0, 0.05, 0] },
  ribs: { pos: [-0.35, 0.25, 1.45], target: [-0.2, 0.2, 0] },
  lungs: { pos: [-0.25, 0.08, 1.35], target: [-0.25, 0.05, 0] },
  heart: { pos: [0.5, 0.35, 6.0], target: [0, 0.1, 0] },
  head: { pos: [0.72, 0.1, 0.72], target: [0.0, 0.02, 0.0] },
  eye: { pos: [0.28, 0.1, 1.05], target: [0.02, 0.03, 0.16] },
  sight: { pos: [0.05, 0.18, 2.55], target: [-0.08, 0.0, 0] },
  cornea: { pos: [-0.7, 0.15, 1.15], target: [-0.45, 0.0, 0] },
  iris: { pos: [-0.25, 0.12, 1.05], target: [-0.2, 0.0, 0] },
  lens: { pos: [0.0, 0.12, 1.05], target: [0.0, 0.0, 0] },
  retina: { pos: [0.25, 0.18, 1.2], target: [0.15, 0.0, 0] },
  optic: { pos: [0.85, 0.2, 1.15], target: [1.0, 0.08, 0] },
  nose: { pos: [0.18, -0.02, 0.92], target: [0.02, -0.06, 0.26] },
  sniff: { pos: [0.16, 0.28, 3.15], target: [0.02, 0.22, 0] },
  holes: { pos: [-0.35, -0.15, 1.35], target: [-0.42, -0.28, 0] },
  passage: { pos: [0.05, 0.08, 1.35], target: [-0.08, 0.02, 0] },
  smell: { pos: [0.08, 0.02, 1.35], target: [0.02, -0.04, 0] },
  scent: { pos: [0.32, 0.62, 2.35], target: [0.28, 0.48, 0] },
  mouth: { pos: [0.16, -0.1, 0.86], target: [0.02, -0.1, 0.22] },
  chew: { pos: [0.05, 0.05, 2.15], target: [0.0, 0.0, 0] },
  teeth: { pos: [-0.3, 0.08, 1.2], target: [-0.28, 0.04, 0] },
  tongue: { pos: [0.0, 0.02, 1.2], target: [0.05, 0.0, 0] },
  spit: { pos: [0.05, 0.12, 1.1], target: [0.05, 0.06, 0] },
  swallow: { pos: [0.45, -0.15, 1.25], target: [0.5, -0.28, 0] },
  ear: { pos: [0.15, 0.18, 5.1], target: [0.05, 0.0, 0] },
  canal: { pos: [-0.45, 0.95, 3.7], target: [0.0, -0.05, -0.1] },
  eardrum: { pos: [0.7, 0.55, 2.7], target: [0.5, 0.12, 0] },
  ossicles: { pos: [0.55, 0.45, 3.35], target: [0.55, 0.14, 0] },
  cochlea: { pos: [0.05, 0.35, 2.9], target: [0.05, 0.0, 0] },
  nerve: { pos: [0.2, 0.55, 3.15], target: [0.15, 0.1, 0] },
  tummy: { pos: [0.28, 0.42, 6.6], target: [0, 0.28, 0] },
  arm: { pos: [0.35, 0.1, 4.7], target: [-0.05, 0.05, 0] },
}

/** Ease that arrives, leans a little past the rest pose, then settles. */
function easeOutBack(u: number) {
  const c1 = 2.2
  const c3 = c1 + 1
  return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2
}

const PULL = 1.2

/** How far each view slides left to clear the card (1 = full). Faces need room for labels on their left. */
const SHIFT: Partial<Record<Stage, number>> = { head: 0.05, sight: 1.45, optic: 1.35, retina: 1.2 }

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
    const side = w > 760 && w > h
    camera.setViewOffset(w, h, side ? Math.min(180, w * 0.13) * (SHIFT[stage] ?? 1) : 0, side ? 0 : h * 0.14, w, h)
    const step = Math.min(dt, 0.05)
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
    const step = Math.min(dt, 0.05)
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
    case 'chest':
      return <ChestStage onPart={(s) => into(s)} />
    case 'breathe':
      return <BreatheStage onPart={(s) => into(s)} />
    case 'ribs':
    case 'lungs':
      return <ChestFocus part={stage} />
    case 'heart':
      return <HeartStage />
    case 'head':
      return <HeadStage onEye={() => into('eye')} onEar={() => into('ear')} onNose={() => into('nose')} onMouth={() => into('mouth')} />
    case 'eye':
      return <EyeStage onPart={(s) => into(s)} />
    case 'sight':
      return <SightStage onPart={(s) => into(s)} />
    case 'cornea':
    case 'iris':
    case 'lens':
    case 'retina':
    case 'optic':
      return <EyeFocus part={stage} />
    case 'nose':
      return <NoseStage onPart={(s) => into(s)} />
    case 'sniff':
      return <SniffStage onPart={(s) => into(s)} />
    case 'holes':
    case 'passage':
    case 'smell':
    case 'scent':
      return <NoseFocus part={stage} />
    case 'mouth':
      return <MouthStage onPart={(s) => into(s)} />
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
      return <EarFocus part={stage} />
    case 'tummy':
      return <TummyStage />
    case 'arm':
      return <ArmStage />
    default:
      return null
  }
}

function themeOf(s: Stage) {
  if (s === 'mouth' || s === 'chew' || s === 'teeth' || s === 'tongue' || s === 'spit' || s === 'swallow') return 'peach'
  if (s === 'nose' || s === 'sniff' || s === 'holes' || s === 'passage' || s === 'smell' || s === 'scent') return 'mint'
  if (s === 'eye' || s === 'sight' || s === 'cornea' || s === 'iris' || s === 'lens' || s === 'retina' || s === 'optic') return 'lilac'
  const p = STAGES[s].part
  if (p === 'heart' || p === 'lungs') return 'rose'
  if (p === 'tummy') return 'lemon'
  if (p === 'arm') return 'lilac'
  return 'sky'
}

function Trail({ path }: { path: Stage[] }) {
  const jump = useZoom((s) => s.jump)
  return (
    <nav className="ztrail" aria-label="Zoom steps">
      <button type="button" className="ztrail-step done" onClick={() => jump(0)}>
        <span>🧒</span> Whole body
      </button>
      {path.map((s, i) => {
        const last = i === path.length - 1
        return (
          <span key={s} className="ztrail-pair">
            <i className="ztrail-arrow" aria-hidden>›</i>
            <button
              type="button"
              className={'ztrail-step' + (last ? ' current' : ' done')}
              onClick={() => !last && jump(i + 1)}
              aria-current={last ? 'step' : undefined}
            >
              <span>{STAGES[s].emoji}</span> {STAGES[s].crumb}
            </button>
          </span>
        )
      })}
    </nav>
  )
}

export function ZoomView() {
  const path = useZoom((s) => s.path)
  const painted = useZoom((s) => s.painted)
  const back = useZoom((s) => s.back)
  const into = useZoom((s) => s.into)
  const stage = path[path.length - 1]
  const [held, setHeld] = useState<Stage | undefined>(stage)
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    if (stage) {
      setHeld(stage)
      setLeaving(false)
      return
    }
    if (!held) return
    setLeaving(true)
    const id = window.setTimeout(() => {
      setHeld(undefined)
      setLeaving(false)
    }, 380)
    return () => window.clearTimeout(id)
  }, [stage, held])
  const narration: Partial<Record<Stage, [string, string | null]>> = {
    chest: ['lungs', 'chest'],
    breathe: ['lungs', 'breathe'],
    ribs: ['lungs', 'ribs'],
    lungs: ['lungs', 'fill'],
    heart: ['heart', 'pump'],
    eye: ['eye', null],
    sight: ['eye', null],
    cornea: ['eye', 'cornea'],
    iris: ['eye', 'iris'],
    lens: ['eye', 'lens'],
    retina: ['eye', 'retina'],
    optic: ['eye', 'opticnerve'],
    nose: ['nose', null],
    sniff: ['nose', null],
    holes: ['nose', 'holes'],
    passage: ['nose', 'passage'],
    smell: ['nose', 'smell'],
    scent: ['nose', 'scent'],
    mouth: ['mouth', null],
    chew: ['mouth', null],
    teeth: ['mouth', 'teeth'],
    tongue: ['mouth', 'tongue'],
    spit: ['mouth', 'saliva'],
    swallow: ['mouth', 'swallow'],
    ear: ['ears', null],
    canal: ['ears', 'outer'],
    eardrum: ['ears', 'drum'],
    ossicles: ['ears', 'ossicles'],
    cochlea: ['ears', 'cochlea'],
    nerve: ['ears', 'brain'],
  }
  useEffect(() => {
    const clip = stage ? narration[stage] : undefined
    if (!clip) return
    void speak(clip[0], clip[1])
    return () => stopSpeaking()
  }, [stage])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Backspace') back()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [back])
  const shown = stage ?? held
  if (!shown) return null
  const info = STAGES[shown]
  return (
    <div className={'zoom' + (leaving ? ' zoom-out' : '') + (painted ? '' : ' zoom-wait')} data-stage={shown} data-theme={themeOf(shown)}>
      <div className="zbokeh" aria-hidden>
        {Array.from({ length: 9 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <Canvas
        className="zoom-canvas"
        dpr={[1, 2]}
        camera={{ fov: 34, near: 0.05, far: 50, position: CAMS[shown].pos }}
        gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        onCreated={({ gl, scene }) => {
          if (import.meta.env.DEV) (window as any).__zscene = scene
          gl.localClippingEnabled = true
          if (import.meta.env.DEV) (window as any).__zgl = gl
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.0
        }}
      >
        <hemisphereLight args={['#fff6ea', '#b4c8ff', 1.45]} />
        <directionalLight position={[3, 5, 6]} intensity={2.3} color="#fff1e0" />
        <directionalLight position={[-4, 2.4, 3]} intensity={1.0} color="#d6e2ff" />
        <Inker stage={shown} />
        <Rig stage={shown} leaving={leaving} />
        <Suspense fallback={null}>
          <Enter key={shown} leaving={leaving}>
            <StageModel stage={shown} />
          </Enter>
          <FirstPaint />
        </Suspense>
        <PinProjector />
        <ContactShadows key={shown} frames={6} position={[0, -1.45, 0]} opacity={0.25} scale={6} blur={2.8} far={2} color="#4a6a8a" />
      </Canvas>
      <PinLabels />

      <div className="zoom-top">
        <button type="button" className="zback" onClick={back} aria-label="Back one step">
          ◀ <b>Back</b>
        </button>
        <Trail path={path} />
      </div>

      <aside className="zcard" key={shown}>
        <span className="zcard-step">Step {path.length + 1}</span>
        <h2>
          <span aria-hidden>{info.emoji}</span> {info.title}
        </h2>
        <p className="zcard-prompt">{info.prompt}</p>
        <p className="zcard-fact">
          <b>Did you know?</b> {info.fact}
        </p>
        <div className="zcard-actions">
          {narration[shown] ? (
            <button
              type="button"
              className="zbtn"
              onClick={() => {
                const clip = narration[shown]
                if (clip) void speak(clip[0], clip[1])
              }}
            >
              {shown === 'chest' || shown === 'breathe' || shown === 'ribs' || shown === 'lungs' || shown === 'heart' || shown === 'eye' || shown === 'sight' || shown === 'cornea' || shown === 'iris' || shown === 'lens' || shown === 'retina' || shown === 'optic' || shown === 'nose' || shown === 'sniff' || shown === 'holes' || shown === 'passage' || shown === 'smell' || shown === 'scent' || shown === 'mouth' || shown === 'chew' || shown === 'teeth' || shown === 'tongue' || shown === 'spit' || shown === 'swallow'
                ? '▶ Play'
                : '🔊 Hear it'}
            </button>
          ) : null}
          {info.next ? (
            <button type="button" className="zbtn zbtn-go" onClick={() => into(info.next!.stage)}>
              🔍 {info.next.label} ➜
            </button>
          ) : null}
        </div>
      </aside>
    </div>
  )
}
