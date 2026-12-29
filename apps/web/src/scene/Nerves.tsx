import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { Pulses, V, hover, unhover, insideTap } from './common'

function SpinalReflexBlinkCoachLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const reflex = part === 'nerves' && sub === 'reflex'
  const spinal = part === 'nerves' && (sub === 'spinal' || sub === 'myelin')
  const pupil = part === 'eye' && sub === 'pupil'
  if (!reflex && !spinal && !pupil) return null
  const coach = [V(0, 2.35, -0.04), V(0.12, 2.42, 0.08), V(0.28, 2.52, 0.14)]
  const blink = life.blink > 0.32
  const jump = excite && reflex
  return (
    <Pulses
      poly={coach}
      count={blink || jump ? 5 : 4}
      speed={blink ? 1.15 : jump ? 0.98 : spinal ? 0.48 : 0.55}
      size={0.012}
      color="#fff36b"
      sys="nerves"
      phase={0.18}
    />
  )
}

function ReflexZapsFastLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const reflex = part === 'nerves' && sub === 'reflex'
  const zaps = part === 'brain' && sub === 'zaps'
  if (!reflex && !zaps) return null
  const arc = [V(0, 2.1, -0.08), V(0.04, 2.5, -0.07), V(0.1, 2.88, -0.06)]
  const jump = excite && (reflex || zaps)
  return (
    <Pulses
      poly={arc}
      count={jump ? 6 : reflex || zaps ? 4 : 3}
      speed={jump ? 1.35 + life.excite * 0.25 : reflex ? 0.88 : zaps ? 0.42 : 0.35}
      size={jump ? 0.014 : 0.012}
      color="#fff3bf"
      sys="brain"
      phase={0.15}
    />
  )
}

function ZapsMemoryMotorLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const zaps = part === 'brain' && sub === 'zaps'
  const mem = part === 'brain' && sub === 'memory'
  const arm = part === 'arm' && sub === 'muscles'
  if (!zaps && !mem && !arm) return null
  const spark = [V(0.08, 2.9, -0.06), V(0, 2.95, 0.02), V(-0.1, 2.99, 0.04)]
  const motor = [V(-0.1, 2.99, 0.04), V(0.18, 2.55, 0.05), V(0.45, 2.15, 0.08)]
  const jump = excite && (zaps || mem)
  return (
    <>
      <Pulses poly={spark} count={jump ? 5 : zaps || mem ? 4 : 3} speed={jump ? 0.55 : zaps ? 0.38 : 0.28} size={0.013} color="#fff3bf" sys="brain" />
      {mem || arm || zaps ? (
        <Pulses poly={motor} count={jump ? 6 : mem || arm ? 5 : 3} speed={jump ? 0.62 : arm ? 0.45 : 0.32} size={0.012} color="#fff3bf" sys="brain" phase={0.14} />
      ) : null}
    </>
  )
}

function SignalsPupilSprintDubLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const sig = part === 'nerves' && sub === 'signals'
  const pupil = part === 'eye' && sub === 'pupil'
  if (!sig && !pupil) return null
  const dub = [V(0.1, 2.88, -0.05), V(0.22, 2.72, 0.04), V(0.38, 2.52, 0.1), V(0.42, 2.05, 0.14)]
  const jump = excite && sig
  const spd = jump ? 0.85 + life.excite * 0.25 : 0.38 + life.vent * 0.28
  return (
    <>
      <Pulses poly={dub} count={jump ? 7 : 5} speed={spd} size={0.013} color="#fff36b" sys="nerves" phase={0.1} />
      <Pulses poly={dub} count={4} speed={spd * 1.1} size={0.012} color="#ffd8a8" sys="heart" phase={0.55} />
    </>
  )
}

function StressSignalsSprintArcLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const stress = part === 'hormones' && (sub === 'stress' || sub === 'adrenal')
  const sig = part === 'nerves' && sub === 'signals'
  if (!stress && !sig) return null
  const arc = [V(0.1, 2.88, -0.05), V(0.04, 2.55, -0.07), V(0.0, 2.35, -0.05), V(0.12, 2.05, 0.08), V(0.32, 1.82, 0.02)]
  const jump = excite && (stress || sig)
  const spd = jump ? 0.72 + life.excite * 0.26 : 0.34
  return (
    <>
      <Pulses poly={arc} count={jump ? 7 : 5} speed={spd} size={0.013} color="#e599f7" sys="hormones" phase={0.1} />
      <Pulses poly={arc} count={4} speed={spd * 1.08} size={0.012} color="#fff36b" sys="nerves" phase={0.52} />
    </>
  )
}

function SignalsStressDubArcLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const stress = part === 'hormones' && (sub === 'stress' || sub === 'adrenal')
  const sig = part === 'nerves' && sub === 'signals'
  if (!stress && !sig) return null
  const dub = [V(0.08, 2.85, -0.05), V(0.04, 2.55, -0.06), V(0.0, 2.35, -0.05), V(-0.05, 2.1, 0.02), V(-0.21, 1.54, -0.08)]
  const jump = excite && (stress || sig)
  const lub = 0.26 + life.vent * 0.32
  const spd = jump ? lub * 1.15 + life.excite * 0.2 : lub * 0.9
  return (
    <>
      <Pulses poly={dub} count={jump ? 7 : 5} speed={spd} size={0.013} color="#fff36b" sys="nerves" phase={0.1} />
      <Pulses poly={dub} count={4} speed={spd * 0.95} size={0.012} color="#e599f7" sys="hormones" phase={0.5} />
    </>
  )
}

function ReflexSignalsStemSprintLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const sig = part === 'nerves' && sub === 'signals'
  const reflex = part === 'nerves' && sub === 'reflex'
  if (!sig && !reflex) return null
  const sprint = [V(0.1, 2.88, -0.05), V(0.06, 2.62, -0.06), V(0.02, 2.42, -0.04), V(0, 2.35, -0.05), V(0.08, 2.15, -0.05)]
  const jump = excite && (sig || reflex)
  const spd = jump ? 0.78 + life.excite * 0.22 : 0.36
  return (
    <>
      <Pulses poly={sprint} count={jump ? 7 : 5} speed={spd} size={0.014} color="#fff36b" sys="nerves" />
      <Pulses poly={sprint} count={4} speed={spd * 1.12} size={0.012} color="#ffec99" sys="nerves" phase={0.48} />
    </>
  )
}

function SignalsReflexStemArcLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const sig = part === 'nerves' && sub === 'signals'
  const reflex = part === 'nerves' && sub === 'reflex'
  if (!sig && !reflex) return null
  const stem = [V(0.1, 2.88, -0.05), V(0.05, 2.55, -0.07), V(0, 2.35, -0.05)]
  const arc = [V(0, 2.35, -0.05), V(0.08, 2.2, -0.06), V(0.48, 1.62, 0.12)]
  const jump = excite && reflex
  return (
    <>
      <Pulses poly={stem} count={sig && reflex ? 6 : 5} speed={sig ? 0.42 : 0.28} size={0.014} color="#fff36b" sys="nerves" />
      <Pulses poly={arc} count={jump ? 5 : 4} speed={jump ? 0.75 : 0.35} size={0.012} color="#fff3bf" sys="nerves" phase={0.22} />
    </>
  )
}

function SignalsSpinalStemSplitLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const sig = part === 'nerves' && sub === 'signals'
  const spinal = part === 'nerves' && (sub === 'spinal' || sub === 'myelin')
  if (!sig && !spinal) return null
  const stem = [V(0.1, 2.88, -0.05), V(0.05, 2.5, -0.08), V(0, 2.35, -0.05), V(0, 2.28, -0.04)]
  const branch = [V(0, 2.35, -0.05), V(-0.04, 2.2, -0.07), V(-0.06, 2.05, -0.08)]
  return (
    <>
      <Pulses poly={stem} count={sig && spinal ? 6 : 5} speed={sig ? 0.45 : 0.22} size={0.014} color="#fff36b" sys="nerves" />
      <Pulses poly={branch} count={4} speed={0.18} size={0.012} color="#ffec99" sys="nerves" phase={0.35} />
    </>
  )
}

function ZapsSignalsStemLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const zaps = part === 'brain' && sub === 'zaps'
  const sig = part === 'nerves' && sub === 'signals'
  if (!zaps && !sig) return null
  const down = [V(0.1, 2.88, -0.05), V(0.05, 2.45, -0.08), V(0, 2.1, -0.08)]
  const up = [V(0, 2.1, -0.08), V(0, 2.55, -0.09), V(0, 2.92, -0.1)]
  return (
    <>
      <Pulses poly={down} count={sig ? 5 : 4} speed={sig ? 0.42 : 0.3} size={0.014} color="#fff36b" sys="nerves" />
      <Pulses poly={up} count={zaps ? 4 : 3} speed={zaps ? 0.36 : 0.24} size={0.012} color="#fff3bf" sys="brain" phase={0.4} />
    </>
  )
}

export function Nerves() {
  const cord = useRef<THREE.Mesh>(null!)
  const mat = useMemo(() => sysMat('nerves', '#ffe066', { emissiveIntensity: 0.35 }), [])
  const nodeMat = useMemo(() => sysMat('nerves', '#fff3bf', { emissiveIntensity: 0.55 }), [])

  const myelinMat = useMemo(() => sysMat('nerves', '#f1f3f5', { opacity: 0.92, emissiveIntensity: 0.12 }), [])
  const myelinTap = insideTap('nerves', 'nerves', undefined, 'myelin')
  const spineTap = insideTap('nerves', 'nerves', undefined, 'spinal')
  const signalTap = insideTap('nerves', 'nerves', undefined, 'signals')
  const reflexTap = insideTap('nerves', 'nerves', undefined, 'reflex')

  const cordPts = useMemo(() => Array.from({ length: 12 }, (_, i) => V(0, 2.5 - i * 0.09, -0.1 + Math.sin(i * 0.4) * 0.02)), [])
  const reflexPath = useMemo(
    () => [V(0.5, 1.6, 0.1), V(0.35, 1.75, 0.05), V(0.1, 1.95, -0.05), V(0, 2.1, -0.08), V(0.08, 1.85, 0.0), V(0.45, 1.65, 0.08)],
    [],
  )
  const reflexTeach = useStore((s) => s.part === 'nerves' && s.sub === 'reflex')
  const armReflex = useStore(
    (s) => s.part === 'arm' && s.excite && (s.sub === 'nerves' || s.sub === 'muscles'),
  )
  const armNerveChip = useStore((s) => s.part === 'arm' && s.sub === 'nerves')
  const reflexJump = useStore((s) => s.excite && s.part === 'nerves' && s.sub === 'reflex')
  const soundStem = useStore((s) => s.sound)
  const brainZaps = useStore((s) => s.part === 'brain' && s.sub === 'zaps')
  const signals = useStore((s) => s.part === 'nerves' && s.sub === 'signals')
  const neuralLink = brainZaps || signals
  const stressJump = useStore(
    (s) => s.excite && s.part === 'hormones' && (s.sub === 'stress' || s.sub === 'adrenal'),
  )

  useFrame(() => {
    const st = useStore.getState()
    const spinePrev = st.part === 'bones' && st.sub === 'spine'
    const stressBurst =
      st.excite && st.part === 'hormones' && (st.sub === 'stress' || st.sub === 'adrenal')
    const flash = stressBurst ? 0.42 + 0.3 * Math.sin(life.t * 7)
      : st.part === 'nerves' && st.sub === 'signals' ? 0.35 + 0.25 * Math.sin(life.t * 5)
      : st.part === 'brain' && st.sub === 'zaps' ? 0.28 + 0.2 * Math.sin(life.t * 4.5) : 0.15
    mat.emissiveIntensity = spinePrev ? 0.22 + 0.15 * Math.sin(life.t * 2.5) : flash
    const touchLink = st.part === 'skin' && st.sub === 'touch'
    const myelinOn = st.part === 'nerves' && (st.sub === 'myelin' || st.sub === 'spinal')
    const cordTeach = myelinOn || spinePrev
    const spinalArc = (st.part === 'nerves' && st.sub === 'reflex') || spinePrev
    myelinMat.userData.mult = cordTeach || touchLink || spinalArc ? 1 : 0.12
    myelinMat.emissiveIntensity = touchLink
      ? 0.2 + 0.15 * Math.sin(life.t * 3)
      : spinalArc ? 0.18 + 0.1 * Math.sin(life.t * 2.5)
      : myelinOn ? 0.16 + 0.08 * Math.sin(life.t * 2) : 0.12
    if (cord.current) cord.current.scale.x = 1 + 0.08 * Math.sin(life.t * 2.2)
    const reflexFlash =
      (st.part === 'nerves' && st.sub === 'reflex') ||
      (st.part === 'arm' && st.excite && (st.sub === 'nerves' || st.sub === 'muscles'))
    nodeMat.emissiveIntensity = reflexFlash ? 0.65 + 0.25 * Math.sin(life.t * 8) : 0.55
  })

  return (
    <group>
      {cordPts.map((p, i) => (
        <group key={i} position={p}>
          <mesh scale={[0.02, 0.04, 0.02]} material={mat} onClick={spineTap} onPointerOver={hover} onPointerOut={unhover}>
            <boxGeometry args={[1, 1, 1]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.055, 0.055, 1]} material={myelinMat} onClick={myelinTap}>
            <torusGeometry args={[1, 0.22, 4, 8]} />
          </mesh>
        </group>
      ))}
      <mesh ref={cord} position={[0, 2.05, -0.08]} scale={[0.045, 0.35, 0.045]} material={nodeMat} onClick={spineTap}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <Pulses
        poly={[V(0, 2.92, -0.1), V(0, 2.4, -0.09), V(0, 1.8, -0.08), V(0, 1.2, -0.07)]}
        count={neuralLink ? 6 : 4}
        speed={neuralLink ? 0.72 : 0.55}
        size={neuralLink ? 0.02 : 0.018}
        color="#fff36b"
        sys="nerves"
      />
      {neuralLink || stressJump ? (
        <Pulses
          poly={[V(0.08, 2.9, -0.06), V(0.1, 2.88, -0.05), V(0.12, 2.5, -0.07)]}
          count={stressJump ? 4 : 3}
          speed={stressJump ? 0.95 : 0.85}
          size={0.014}
          color="#fff36b"
          sys="brain"
        />
      ) : null}
      <Pulses poly={[V(0.55, 2.1, 0.05), V(0.2, 2.15, 0), V(-0.55, 2.1, 0.05)]} count={3} speed={0.7} size={0.014} color="#ffd43b" sys="nerves" phase={0.2} />
      {soundStem ? (
        <Pulses poly={[V(-0.33, 2.84, -0.05), V(-0.12, 2.92, -0.08), V(0, 2.94, -0.06)]} count={2} speed={0.35} size={0.012} color="#ffe066" sys="nerves" />
      ) : null}
      {reflexTeach || armReflex || armNerveChip ? (
        <Pulses
          poly={reflexPath}
          count={armReflex ? 8 : reflexJump ? 7 : armNerveChip ? 5 : 4}
          speed={armReflex ? 3.1 : reflexJump ? 2.6 : armNerveChip ? 1.55 : 1.15}
          size={armReflex ? 0.022 : 0.016}
          color="#ffec99"
          sys="nerves"
          phase={0.4}
        />
      ) : null}
      <mesh position={[0.48, 1.62, 0.12]} scale={0.03} material={nodeMat} onClick={reflexTap}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <mesh position={[0.1, 2.88, -0.05]} scale={0.035} material={nodeMat} onClick={signalTap}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <StressSignalsSprintArcLink />
      <SignalsStressDubArcLink />
      <SignalsPupilSprintDubLink />
      <ReflexSignalsStemSprintLink />
      <SignalsReflexStemArcLink />
      <SignalsSpinalStemSplitLink />
      <ZapsSignalsStemLink />
      <ZapsMemoryMotorLink />
      <ReflexZapsFastLink />
      <SpinalReflexBlinkCoachLink />
    </group>
  )
}