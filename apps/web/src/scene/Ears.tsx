import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { Pulses, V, hover, unhover, insideTap } from './common'

function Canal({ pts, mat, onClick }: { pts: THREE.Vector3[]; mat: THREE.Material; onClick?: (e: any) => void }) {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.012, 5, false), [pts])
  return <mesh geometry={geo} material={mat} onClick={onClick} onPointerOver={hover} onPointerOut={unhover} />
}

const cochleaBrainPath = [V(-0.33, 2.84, -0.05), V(-0.18, 2.9, -0.07), V(0, 2.94, -0.06)]
const cochleaStemPath = [V(-0.33, 2.84, -0.05), V(-0.22, 2.9, -0.08), V(-0.08, 2.93, -0.07), V(0, 2.94, -0.06)]

function DrumPacemakerRippleDubLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const pace = part === 'heart' && sub === 'pacemaker'
  const drum = part === 'ears' && sub === 'drum'
  if (!pace && !drum) return null
  const dubPath = [V(0.04, 1.98, 0.1), V(0.14, 2.35, 0.1), V(0.32, 2.72, 0.09), V(0.38, 2.8, 0.1)]
  const dubSpd = 0.22 + life.vent * 0.44
  return (
    <>
      <Pulses poly={dubPath} count={pace && drum ? 5 : 4} speed={dubSpd} size={0.013} color="#ffd8a8" sys="heart" phase={0.55} />
      <Pulses poly={dubPath} count={3} speed={dubSpd * 1.04} size={0.012} color="#ffe8cc" sys="ears" phase={0.62} />
    </>
  )
}

function PacemakerDrumLubDubLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const pace = part === 'heart' && sub === 'pacemaker'
  const drum = part === 'ears' && sub === 'drum'
  if (!pace && !drum) return null
  const arc = [V(-0.11, 2.02, 0.12), V(0.06, 2.35, 0.11), V(0.28, 2.68, 0.1), V(0.38, 2.8, 0.1)]
  const lub = 0.23 + life.atria * 0.38
  const dub = 0.2 + life.vent * 0.42
  return (
    <>
      <Pulses poly={arc} count={pace && drum ? 6 : 5} speed={lub} size={0.013} color="#ffe066" sys="heart" phase={0.06} />
      <Pulses poly={arc} count={4} speed={dub} size={0.012} color="#ffd8a8" sys="ears" phase={0.52} />
    </>
  )
}

function DrumPacemakerLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const pace = part === 'heart' && sub === 'pacemaker'
  const drum = part === 'ears' && sub === 'drum'
  if (!pace && !drum) return null
  const path = [V(-0.11, 2.02, 0.12), V(0.02, 2.28, 0.11), V(0.22, 2.62, 0.1), V(0.36, 2.78, 0.08)]
  const lub = 0.24 + life.vent * 0.34 + life.atria * 0.08
  const dub = lub * 1.14 + 0.04
  const team = pace && drum
  return (
    <>
      <Pulses poly={path} count={team ? 6 : pace || drum ? 5 : 4} speed={lub} size={0.013} color="#ffe066" sys="nerves" phase={0.08} />
      <Pulses poly={path} count={team ? 4 : 3} speed={dub} size={0.012} color="#ffd8a8" sys="heart" phase={0.48} />
      <Pulses poly={[V(0.32, 2.78, 0.08), V(0.38, 2.8, 0.1)]} count={team ? 4 : 3} speed={dub * 1.02} size={0.012} color="#ffe8cc" sys="ears" phase={0.52} />
    </>
  )
}

function DrumPacemakerSpinLubLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const pace = part === 'heart' && sub === 'pacemaker'
  const drum = part === 'ears' && sub === 'drum'
  if (!pace && !drum) return null
  const spin = [V(-0.11, 2.02, 0.12), V(0.08, 2.38, 0.1), V(0.28, 2.62, 0.09), V(0.38, 2.78, 0.1), V(0.32, 2.72, 0.08)]
  const lub = 0.22 + life.vent * 0.28 + life.breath * 0.08
  const spinSpd = 0.26 + life.breath * 0.12
  return (
    <>
      <Pulses poly={spin} count={pace && drum ? 7 : 6} speed={lub} size={0.013} color="#ffe066" sys="heart" />
      <Pulses poly={spin} count={5} speed={spinSpd} size={0.012} color="#ffe8cc" sys="ears" phase={0.44} />
    </>
  )
}

function ValvesDrumDubLubLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const valves = part === 'heart' && sub === 'valves'
  const drum = part === 'ears' && sub === 'drum'
  if (!valves && !drum) return null
  const arc = [V(0.06, 1.98, 0.1), V(0.16, 2.38, 0.11), V(0.32, 2.72, 0.09), V(0.38, 2.8, 0.1)]
  const lub = 0.22 + life.vent * 0.34
  const dub = lub * 1.14 + 0.05
  return (
    <>
      <Pulses poly={arc} count={valves && drum ? 6 : 5} speed={lub} size={0.013} color="#ffd8a8" sys="heart" phase={0.1} />
      <Pulses poly={arc} count={4} speed={dub} size={0.012} color="#ffe8cc" sys="ears" phase={0.55} />
    </>
  )
}

function ValveDrumLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const valves = part === 'heart' && sub === 'valves'
  const drum = part === 'ears' && sub === 'drum'
  if (!valves && !drum) return null
  const path = [V(0.08, 2.02, 0.1), V(0.2, 2.45, 0.12), V(0.38, 2.8, 0.1)]
  return (
    <Pulses poly={path} count={valves ? 4 : 3} speed={0.22 + life.vent * 0.35} size={0.012} color="#ffe8cc" sys="ears" />
  )
}

function PacemakerCochleaRipplePhaseLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const pace = part === 'heart' && sub === 'pacemaker'
  const coch = part === 'ears' && sub === 'cochlea'
  if (!pace && !coch) return null
  const phase = [V(-0.11, 2.02, 0.12), V(-0.22, 2.42, 0.02), V(-0.33, 2.84, -0.05)]
  const lub = 0.24 + life.atria * 0.38
  const dub = 0.2 + life.vent * 0.4
  return (
    <>
      <Pulses poly={phase} count={pace && coch ? 6 : 5} speed={lub} size={0.013} color="#ffe066" sys="heart" phase={0.05} />
      <Pulses poly={phase} count={4} speed={dub} size={0.012} color="#ffd8a8" sys="ears" phase={0.58} />
    </>
  )
}

function PacemakerCochleaPhaseLubLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const pace = part === 'heart' && sub === 'pacemaker'
  const coch = part === 'ears' && sub === 'cochlea'
  if (!pace && !coch) return null
  const lubPath = [V(-0.11, 2.02, 0.12), V(-0.18, 2.28, 0.08), V(-0.26, 2.52, 0.02), V(-0.33, 2.84, -0.05)]
  const lub = 0.22 + life.atria * 0.34
  const phase = 0.2 + life.vent * 0.36
  return (
    <>
      <Pulses poly={lubPath} count={pace && coch ? 7 : 6} speed={lub} size={0.013} color="#ffe066" sys="heart" phase={0.06} />
      <Pulses poly={lubPath} count={5} speed={phase} size={0.012} color="#b8f2ff" sys="ears" phase={0.5} />
    </>
  )
}

function DrumCochleaRippleLubLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const drum = part === 'ears' && sub === 'drum'
  const coch = part === 'ears' && sub === 'cochlea'
  if (!drum && !coch) return null
  const ripple = [V(0.38, 2.8, 0.1), V(0.2, 2.72, 0.06), V(-0.08, 2.78, 0.02), V(-0.33, 2.84, -0.05)]
  const lub = 0.2 + life.atria * 0.36 + life.vent * 0.22
  return (
    <>
      <Pulses poly={ripple} count={drum && coch ? 6 : 5} speed={lub} size={0.012} color="#ffe8cc" sys="ears" phase={0.08} />
      <Pulses poly={ripple} count={4} speed={lub * 1.1} size={0.011} color="#b8f2ff" sys="ears" phase={0.42} />
    </>
  )
}

function DrumCochleaDubLubLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const coch = part === 'ears' && sub === 'cochlea'
  const drum = part === 'ears' && sub === 'drum'
  if (!coch && !drum) return null
  const arc = [V(0.36, 2.78, 0.08), V(0.12, 2.72, 0.05), V(-0.15, 2.8, 0.02), V(-0.33, 2.84, -0.05)]
  const lub = 0.22 + life.vent * 0.32
  const dub = lub * 1.14 + 0.04
  return (
    <>
      <Pulses poly={arc} count={coch && drum ? 6 : 5} speed={lub} size={0.012} color="#ffe8cc" sys="ears" phase={0.1} />
      <Pulses poly={arc} count={4} speed={dub} size={0.012} color="#ffd8a8" sys="ears" phase={0.52} />
    </>
  )
}

function CochleaDrumSpinLubLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const coch = part === 'ears' && sub === 'cochlea'
  const drum = part === 'ears' && sub === 'drum'
  if (!coch && !drum) return null
  const spin = [V(-0.33, 2.84, -0.05), V(-0.1, 2.78, 0.04), V(0.22, 2.64, 0.1), V(0.36, 2.78, 0.08)]
  const lub = 0.22 + life.vent * 0.32
  const spinSpd = 0.26 + life.breath * 0.14
  return (
    <>
      <Pulses poly={spin} count={coch && drum ? 6 : 5} speed={lub} size={0.012} color="#ffe8cc" sys="ears" />
      <Pulses poly={spin} count={4} speed={spinSpd} size={0.011} color="#b8f2ff" sys="ears" phase={0.5} />
    </>
  )
}

function CochleaDrumRippleLubLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const coch = part === 'ears' && sub === 'cochlea'
  const drum = part === 'ears' && sub === 'drum'
  const pace = part === 'heart' && sub === 'pacemaker'
  if (!coch && !drum && !pace) return null
  const ripple = [V(-0.33, 2.84, -0.05), V(-0.1, 2.78, 0.04), V(0.22, 2.64, 0.1), V(0.36, 2.78, 0.08)]
  const lub = 0.22 + life.vent * 0.3 + life.atria * 0.1
  return (
    <>
      <Pulses poly={ripple} count={coch && drum ? 6 : 5} speed={lub} size={0.012} color="#ffe8cc" sys="ears" phase={0.12} />
      <Pulses poly={ripple} count={3} speed={lub * 1.08} size={0.011} color="#ffd8a8" sys="heart" phase={0.45} />
    </>
  )
}

function ValvesCochleaDubSpinLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const valves = part === 'heart' && sub === 'valves'
  const coch = part === 'ears' && sub === 'cochlea'
  if (!valves && !coch) return null
  const spin = [V(0.06, 1.98, 0.1), V(-0.02, 2.28, 0.06), V(-0.18, 2.58, 0.02), V(-0.33, 2.84, -0.05)]
  const dubSpd = 0.22 + life.vent * 0.38
  const whirl = 0.26 + life.breath * 0.14
  return (
    <>
      <Pulses poly={spin} count={valves && coch ? 6 : 5} speed={dubSpd} size={0.013} color="#ffd8a8" sys="heart" phase={0.55} />
      <Pulses poly={spin} count={4} speed={whirl} size={0.012} color="#b8f2ff" sys="ears" phase={0.42} />
    </>
  )
}

function CochleaValvesDubWiggleLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const valves = part === 'heart' && sub === 'valves'
  const coch = part === 'ears' && sub === 'cochlea'
  if (!valves && !coch) return null
  const wiggle = [V(0.04, 1.98, 0.1), V(-0.06, 2.32, 0.06), V(-0.22, 2.62, 0.02), V(-0.33, 2.84, -0.05)]
  const dubSpd = 0.21 + life.vent * 0.44
  return (
    <>
      <Pulses poly={wiggle} count={valves && coch ? 6 : 5} speed={dubSpd} size={0.013} color="#ffd8a8" sys="heart" phase={0.54} />
      <Pulses poly={wiggle} count={4} speed={dubSpd * 1.08} size={0.012} color="#b8f2ff" sys="ears" phase={0.58} />
    </>
  )
}

function DrumValvesDubWiggleLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const valves = part === 'heart' && sub === 'valves'
  const drum = part === 'ears' && sub === 'drum'
  if (!valves && !drum) return null
  const dub = [V(0.04, 1.98, 0.1), V(0.18, 2.42, 0.11), V(0.36, 2.78, 0.1)]
  const dubSpd = 0.2 + life.vent * 0.42
  return (
    <>
      <Pulses poly={dub} count={valves && drum ? 5 : 4} speed={dubSpd} size={0.013} color="#ffd8a8" sys="heart" phase={0.56} />
      <Pulses poly={dub} count={3} speed={dubSpd * 1.06} size={0.012} color="#ffe8cc" sys="ears" phase={0.6} />
    </>
  )
}

function CochleaHemispheresLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const sound = useStore((s) => s.sound)
  const cochlea = part === 'ears' && sub === 'cochlea'
  const hemi = part === 'brain' && sub === 'hemispheres'
  if (!cochlea && !hemi && !sound) return null
  const stem = [V(-0.33, 2.84, -0.05), V(-0.18, 2.9, -0.07), V(-0.08, 2.93, -0.065)]
  const left = [V(-0.08, 2.93, -0.065), V(-0.1, 2.94, 0.05), V(-0.12, 2.98, 0.08)]
  const right = [V(-0.08, 2.93, -0.065), V(0.06, 2.94, 0.04), V(0.11, 2.94, 0.04)]
  const jump = excite && (cochlea || hemi)
  const spd = sound ? 0.68 : jump ? 0.52 : cochlea || hemi ? 0.36 : 0.28
  return (
    <>
      <Pulses poly={stem} count={sound ? 7 : jump ? 6 : 5} speed={spd} size={0.013} color="#fff36b" sys="nerves" />
      <Pulses poly={left} count={jump ? 5 : 4} speed={spd * 0.92} size={0.012} color="#ff9ecf" sys="brain" phase={0.14} />
      <Pulses poly={right} count={jump ? 5 : 4} speed={spd * 0.92} size={0.012} color="#9ecbff" sys="brain" phase={0.52} />
    </>
  )
}

function CochleaSoundMapLink() {
  const sound = useStore((s) => s.sound)
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const cochlea = part === 'ears' && sub === 'cochlea'
  const drum = part === 'ears' && sub === 'drum'
  if (!sound && !cochlea && !drum) return null
  const spiral = [V(-0.33, 2.84, -0.05), V(-0.32, 2.855, -0.07), V(-0.31, 2.87, -0.09), V(-0.3, 2.88, -0.06), V(-0.31, 2.86, -0.04)]
  const mapSpd = sound ? 0.72 : cochlea ? 0.38 : drum ? 0.3 : 0.24
  return (
    <>
      <Pulses poly={spiral} count={sound ? 8 : cochlea ? 7 : 5} speed={mapSpd} size={sound ? 0.013 : 0.011} color="#fff36b" sys="ears" />
      <Pulses poly={cochleaStemPath} count={cochlea && !sound ? 6 : sound ? 5 : 4} speed={sound ? 0.68 : 0.36} size={0.012} color="#ffe066" sys="nerves" phase={0.22} />
    </>
  )
}

function useAuditoryCross() {
  const sound = useStore((s) => s.sound)
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const cochlea = part === 'ears' && sub === 'cochlea'
  const earNerve = part === 'ears' && sub === 'brain'
  const balanceEar = part === 'ears' && sub === 'balance'
  const drum = part === 'ears' && sub === 'drum'
  const brainAud =
    part === 'brain' && (sub === 'memory' || sub === 'zaps' || sub === 'hemispheres' || !sub)
  return { sound, cochlea, earNerve, balanceEar, drum, brainAud }
}

function CochleaBrainLink() {
  const { sound, cochlea, earNerve, brainAud } = useAuditoryCross()
  if (!cochlea && !earNerve && !brainAud && !sound) return null
  return (
    <Pulses
      poly={cochleaBrainPath}
      count={sound ? 6 : cochlea || earNerve ? 5 : 3}
      speed={sound ? 0.72 : cochlea || earNerve ? 0.42 : 0.28}
      size={0.014}
      color="#fff36b"
      sys="nerves"
      phase={0.12}
    />
  )
}

function CanalCerebellumCoachLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const ear = part === 'ears' && sub === 'balance'
  const cere = part === 'brain' && sub === 'cerebellum'
  const brainBal = part === 'brain' && sub === 'balance'
  if (!ear && !cere && !brainBal) return null
  const coach = [V(-0.3, 2.86, -0.08), V(-0.18, 2.9, -0.09), V(-0.06, 2.92, -0.06), V(0.02, 2.9, -0.05)]
  const loop = [V(-0.32, 2.85, -0.1), V(-0.3, 2.87, -0.12), V(-0.28, 2.86, -0.08)]
  const jump = excite && ear
  return (
    <>
      <Pulses poly={coach} count={jump ? 7 : ear || cere ? 6 : 5} speed={jump ? 0.38 : ear ? 0.28 : 0.22} size={jump ? 0.014 : 0.013} color="#b197fc" sys="brain" />
      <Pulses poly={loop} count={ear ? 5 : 4} speed={0.2 + life.excite * 0.08} size={0.012} color="#b8f2ff" sys="ears" phase={0.3} />
    </>
  )
}

function CochleaBalanceWeaveSpinLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const coch = part === 'ears' && sub === 'cochlea'
  const bal = part === 'ears' && sub === 'balance'
  if (!coch && !bal) return null
  const weave = [V(-0.33, 2.84, -0.05), V(-0.2, 2.8, 0.02), V(-0.32, 2.87, -0.1), V(-0.31, 2.85, -0.08)]
  const lub = 0.21 + life.vent * 0.3
  const spin = 0.24 + life.breath * 0.16
  return (
    <>
      <Pulses poly={weave} count={coch && bal ? 7 : 6} speed={lub} size={0.012} color="#b8f2ff" sys="ears" phase={0.08} />
      <Pulses poly={weave} count={5} speed={spin} size={0.011} color="#b197fc" sys="ears" phase={0.46} />
    </>
  )
}

function CochleaBalanceLubSpinLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const coch = part === 'ears' && sub === 'cochlea'
  const bal = part === 'ears' && sub === 'balance'
  if (!coch && !bal) return null
  const weave = [V(-0.33, 2.84, -0.05), V(-0.32, 2.87, -0.1), V(-0.31, 2.85, -0.08), V(-0.33, 2.83, -0.06)]
  const lub = 0.22 + life.vent * 0.36
  const spin = 0.26 + life.breath * 0.14
  return (
    <>
      <Pulses poly={weave} count={coch && bal ? 6 : 5} speed={lub} size={0.012} color="#ffe8cc" sys="ears" phase={0.1} />
      <Pulses poly={weave} count={4} speed={spin} size={0.011} color="#b197fc" sys="ears" phase={0.52} />
    </>
  )
}

function DrumBalanceDubSpinLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const drum = part === 'ears' && sub === 'drum'
  const bal = part === 'ears' && sub === 'balance'
  if (!drum && !bal) return null
  const spin = [V(0.36, 2.78, 0.08), V(0.05, 2.76, 0.05), V(-0.28, 2.84, -0.06), V(-0.32, 2.86, -0.08)]
  const dubSpd = 0.22 + life.vent * 0.4
  const whirl = 0.24 + life.breath * 0.16
  return (
    <>
      <Pulses poly={spin} count={drum && bal ? 6 : 5} speed={dubSpd} size={0.013} color="#ffd8a8" sys="ears" phase={0.58} />
      <Pulses poly={spin} count={4} speed={whirl} size={0.012} color="#b197fc" sys="ears" phase={0.4} />
    </>
  )
}

function BalanceDrumDubWeaveLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const drum = part === 'ears' && sub === 'drum'
  const bal = part === 'ears' && sub === 'balance'
  if (!drum && !bal) return null
  const weave = [V(-0.32, 2.86, -0.08), V(-0.1, 2.78, 0.04), V(0.2, 2.68, 0.09), V(0.38, 2.78, 0.1)]
  const lub = 0.2 + life.vent * 0.34
  const weaveSpd = 0.24 + life.breath * 0.14
  return (
    <>
      <Pulses poly={weave} count={drum && bal ? 7 : 6} speed={lub} size={0.013} color="#ffd8a8" sys="ears" phase={0.12} />
      <Pulses poly={weave} count={5} speed={weaveSpd} size={0.012} color="#b197fc" sys="ears" phase={0.48} />
    </>
  )
}

function CochleaBalanceRippleSpinLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const coch = part === 'ears' && sub === 'cochlea'
  const bal = part === 'ears' && sub === 'balance'
  if (!coch && !bal) return null
  const ripple = [V(-0.33, 2.84, -0.05), V(-0.32, 2.87, -0.1), V(-0.31, 2.85, -0.08), V(-0.33, 2.83, -0.06)]
  const lub = 0.2 + life.vent * 0.28 + life.atria * 0.08
  const spin = 0.22 + life.breath * 0.12
  return (
    <>
      <Pulses poly={ripple} count={coch && bal ? 6 : 5} speed={lub} size={0.012} color="#ffe8cc" sys="ears" phase={0.08} />
      <Pulses poly={ripple} count={4} speed={spin} size={0.011} color="#b197fc" sys="ears" phase={0.48} />
    </>
  )
}

function CochleaBalanceSpinLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const cochlea = part === 'ears' && sub === 'cochlea'
  const balance = part === 'ears' && sub === 'balance'
  if (!cochlea && !balance) return null
  const weave = [V(-0.33, 2.84, -0.05), V(-0.32, 2.87, -0.1), V(-0.31, 2.85, -0.08), V(-0.33, 2.83, -0.06)]
  const jump = excite && balance
  const cochleaJump = excite && cochlea && !balance
  const team = cochlea || balance
  return (
    <Pulses
      poly={weave}
      count={jump ? 6 : cochleaJump ? 5 : team ? 5 : 4}
      speed={jump ? 0.42 : cochleaJump ? 0.36 : cochlea ? 0.32 : 0.24}
      size={jump ? 0.011 : 0.012}
      color={jump ? '#b197fc' : '#fff36b'}
      sys="ears"
      phase={0.12}
    />
  )
}

function MemoryCochleaRecallLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const sound = useStore((s) => s.sound)
  const mem = part === 'brain' && sub === 'memory'
  const cochlea = part === 'ears' && sub === 'cochlea'
  if (!mem && !cochlea) return null
  const recall = [V(-0.1, 2.99, 0.04), V(-0.18, 2.94, -0.02), V(-0.28, 2.9, -0.05), V(-0.33, 2.84, -0.05)]
  return (
    <Pulses
      poly={recall}
      count={sound ? 7 : mem || cochlea ? 6 : 4}
      speed={sound ? 0.58 : 0.32}
      size={0.012}
      color="#fff3bf"
      sys="brain"
      phase={0.15}
    />
  )
}

function CochleaBalanceLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const cochlea = part === 'ears' && sub === 'cochlea'
  const balance = part === 'ears' && sub === 'balance'
  const brainBal = part === 'brain' && (sub === 'balance' || sub === 'cerebellum')
  if (!cochlea && !balance && !brainBal) return null
  const loopPath = [V(-0.33, 2.84, -0.05), V(-0.31, 2.86, -0.11), V(-0.3, 2.86, -0.08)]
  return (
    <>
      <Pulses
        poly={loopPath}
        count={balance || brainBal ? 5 : 3}
        speed={balance ? 0.22 + life.excite * 0.12 : 0.16}
        size={0.013}
        color="#b197fc"
        sys="ears"
      />
      {cochlea || balance ? (
        <Pulses poly={cochleaBrainPath} count={3} speed={0.26} size={0.012} color="#fff36b" sys="nerves" phase={0.45} />
      ) : null}
    </>
  )
}

function CochleaAuditoryStem() {
  const { sound, cochlea, earNerve, balanceEar, drum, brainAud } = useAuditoryCross()
  const show = sound || cochlea || earNerve || brainAud || balanceEar || drum
  if (!show) return null
  return (
    <Pulses
      poly={cochleaStemPath}
      count={sound ? 6 : cochlea || earNerve ? 5 : balanceEar ? 3 : brainAud ? 3 : 4}
      speed={sound ? 0.75 : cochlea || earNerve ? 0.52 : balanceEar ? 0.28 : brainAud ? 0.34 : 0.48}
      size={0.015}
      color="#fff36b"
      sys="nerves"
      phase={0.15}
    />
  )
}

export function Ears() {
  const drumL = useRef<THREE.Mesh>(null!)
  const drumR = useRef<THREE.Mesh>(null!)
  const canals = useRef<THREE.Group>(null!)
  const fluidIM = useRef<THREE.InstancedMesh>(null!)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const mat = useMemo(() => sysMat('ears', '#ffd8a8', { opacity: 0.9 }), [])
  const drumMat = useMemo(() => sysMat('ears', '#ffe8cc', { emissiveIntensity: 0.2 }), [])
  const nerveMat = useMemo(() => sysMat('nerves', '#ffe066', { emissiveIntensity: 0.45 }), [])
  const waveMat = useMemo(() => sysMat('ears', '#b8f2ff', { opacity: 0.7, emissiveIntensity: 0.5 }), [])

  const left = [-0.42, 2.82, -0.02] as const
  const right = [0.4, 2.82, -0.02] as const
  const nerveL = useMemo(() => [V(-0.38, 2.8, -0.05), V(-0.28, 2.85, -0.08), V(-0.12, 2.92, -0.1), V(0, 2.95, -0.08)], [])
  const nerveR = useMemo(() => nerveL.map((p) => V(-p.x, p.y, p.z)), [nerveL])
  const canalPts = useMemo(
    () => [
      [V(-0.35, 2.78, -0.06), V(-0.32, 2.86, -0.12), V(-0.28, 2.9, -0.08), V(-0.3, 2.84, -0.04)],
      [V(-0.34, 2.77, -0.04), V(-0.3, 2.83, -0.14), V(-0.26, 2.88, -0.06), V(-0.29, 2.82, -0.02)],
      [V(-0.36, 2.79, -0.03), V(-0.31, 2.85, -0.1), V(-0.27, 2.91, -0.04), V(-0.31, 2.83, 0.0)],
    ],
    [],
  )

  const cochleaTap = insideTap('ears', 'ears', undefined, 'cochlea')
  const outerTap = insideTap('ears', 'ears', undefined, 'outer')
  const drumTap = insideTap('ears', 'ears', undefined, 'drum')
  const balanceTap = insideTap('ears', 'ears', undefined, 'balance')
  const brainTap = insideTap('nerves', 'ears', undefined, 'brain')

  useFrame(() => {
    const st = useStore.getState()
    const brainBal = st.part === 'brain' && st.sub === 'balance'
    const cerePrev = st.part === 'brain' && st.sub === 'cerebellum'
    const cochleaPrev = st.part === 'ears' && st.sub === 'cochlea'
    const balanceChip = st.part === 'ears' && st.sub === 'balance'
    const balanceTeach =
      balanceChip || cochleaPrev || life.excite > 0.35 || brainBal || cerePrev
    const canalMatBoost = brainBal || cerePrev || balanceChip || cochleaPrev
    mat.emissiveIntensity = canalMatBoost ? 0.22 + 0.12 * Math.sin(life.t * 2.5) : 0.15
    const wobble = balanceTeach ? (0.08 + life.excite * 0.12) * Math.sin(life.t * (3.5 + life.excite * 4)) : 0.02 * Math.sin(life.t * 1.4)
    if (canals.current) canals.current.rotation.z = wobble
    waveMat.userData.mult = balanceTeach ? 1 : 0.5
    if (fluidIM.current) {
      for (let i = 0; i < 6; i++) {
        const lag = Math.sin(life.t * (balanceTeach ? 5 : 2) + i * 1.2) * 0.015
        dummy.position.set(-0.32 + lag, 2.86 + (i % 3) * 0.02, -0.1 + (i % 2) * 0.04)
        dummy.scale.setScalar(balanceTeach ? 0.012 : 0.006)
        dummy.updateMatrix()
        fluidIM.current.setMatrixAt(i, dummy.matrix)
      }
      fluidIM.current.instanceMatrix.needsUpdate = true
    }
    const soundOn = st.sound
    const drumTeach = st.part === 'ears' && (st.sub === 'drum' || st.sub === 'ossicles')
    const valvePrev = st.part === 'heart' && st.sub === 'valves'
    const pacePrev = st.part === 'heart' && st.sub === 'pacemaker'
    const listen = soundOn || drumTeach || valvePrev || pacePrev
    const ripple = life.soundRipple * (listen ? 1.65 : 1)
    const valveDrumTeam = valvePrev && drumTeach
    const lubDub = valvePrev || drumTeach ? 0.06 * life.vent + 0.05 * life.atria : 0
    const wiggle = valveDrumTeam ? 0.08 * life.vent * Math.sin(life.t * 8) : 0
    const drum = 0.85 + 0.2 * ripple + wiggle + (soundOn ? lubDub : listen ? lubDub * 1.35 : 0)
    // Keep the authored drum size. A unit scale covers the resting face.
    drumL.current?.scale.setScalar(0.045 * drum)
    drumR.current?.scale.setScalar(0.045 * drum * 0.98)
    waveMat.opacity = 0.35 + 0.4 * ripple
    drumMat.emissiveIntensity = listen
      ? 0.25 + 0.35 * ripple + ((valvePrev || pacePrev) && !soundOn ? 0.15 * life.vent : 0)
      : 0.2
    const cochleaOn = st.part === 'ears' && st.sub === 'cochlea'
    const earBrain = st.part === 'ears' && st.sub === 'brain'
    const brainAud =
      st.part === 'brain' && (st.sub === 'memory' || st.sub === 'zaps' || st.sub === 'hemispheres' || !st.sub)
    nerveMat.emissiveIntensity = soundOn || cochleaOn || earBrain
      ? 0.55 + 0.3 * ripple
      : cochleaOn && !soundOn
        ? 0.5 + 0.18 * Math.sin(life.t * 3.2)
        : brainAud ? 0.38 + 0.15 * Math.sin(life.t * 2.5) : 0.45
  })
  const soundWaves = useStore(
    (s) =>
      s.sound ||
      (s.part === 'ears' && s.sub === 'drum') ||
      (s.part === 'heart' && (s.sub === 'valves' || s.sub === 'pacemaker')),
  )
  const cochleaGlow = useStore(
    (s) =>
      s.sound ||
      (s.part === 'ears' && (s.sub === 'cochlea' || s.sub === 'brain' || s.sub === 'balance')) ||
      (s.part === 'brain' && (s.sub === 'memory' || s.sub === 'zaps' || s.sub === 'hemispheres' || !s.sub)),
  )

  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s < 0 ? left[0] : right[0], left[1], left[2]]}>
          <mesh scale={[0.11, 0.14, 0.06]} rotation={[0, s * 0.4, 0]} material={mat} onClick={outerTap}>
            <icosahedronGeometry args={[1, 1]} />
          </mesh>
          <mesh ref={s < 0 ? drumL : drumR} position={[s * 0.04, 0, -0.02]} scale={0.045} material={drumMat} onClick={drumTap}>
            <sphereGeometry args={[1, 10, 8]} />
          </mesh>
        </group>
      ))}
      <group ref={canals} position={[-0.3, 2.86, -0.08]}>
        {canalPts.map((pts, i) => (
          <Canal key={i} pts={pts} mat={mat} onClick={balanceTap} />
        ))}
      </group>
      <instancedMesh ref={fluidIM} args={[undefined, undefined, 6]} material={waveMat} frustumCulled={false} onClick={balanceTap}>
        <sphereGeometry args={[1, 5, 5]} />
      </instancedMesh>
      <group scale={[-1, 1, 1]} position={[-0.6, 0, 0]}>
        <group position={[-0.3, 2.86, -0.08]}>
          {canalPts.map((pts, i) => (
            <Canal key={'r' + i} pts={pts} mat={mat} onClick={balanceTap} />
          ))}
        </group>
      </group>
      <Pulses poly={nerveL} count={3} speed={0.5} size={0.016} color="#fff36b" sys="nerves" phase={0.1} />
      <Pulses poly={nerveR} count={3} speed={0.5} size={0.016} color="#fff36b" sys="nerves" phase={0.35} />
      <Pulses poly={[V(-0.55, 2.8, 0.15), V(-0.42, 2.82, 0.1), V(-0.38, 2.8, -0.05)]} count={soundWaves ? 6 : 4} speed={soundWaves ? 1.25 : 0.9} size={soundWaves ? 0.014 : 0.012} color="#b8f2ff" sys="ears" />
      {soundWaves ? (
        <Pulses poly={[V(0.55, 2.8, 0.12), V(0.42, 2.82, 0.08), V(0.38, 2.8, -0.04)]} count={5} speed={1.2} size={0.013} color="#b8f2ff" sys="ears" phase={0.2} />
      ) : null}
      <mesh position={[-0.33, 2.84, -0.05]} scale={cochleaGlow ? 0.04 : 0.035} material={nerveMat} onClick={cochleaTap}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <ValveDrumLink />
      <ValvesDrumDubLubLink />
      <CochleaValvesDubWiggleLink />
      <DrumValvesDubWiggleLink />
      <ValvesCochleaDubSpinLink />
      <DrumCochleaRippleLubLink />
      <DrumCochleaDubLubLink />
      <CochleaDrumSpinLubLink />
      <CochleaDrumRippleLubLink />
      <PacemakerCochleaRipplePhaseLink />
      <PacemakerCochleaPhaseLubLink />
      <PacemakerDrumLubDubLink />
      <DrumPacemakerLink />
      <DrumPacemakerSpinLubLink />
      <DrumPacemakerRippleDubLink />
      <CochleaBrainLink />
      <CochleaSoundMapLink />
      <CochleaHemispheresLink />
      <CochleaBalanceLink />
      <CochleaBalanceWeaveSpinLink />
      <CochleaBalanceRippleSpinLink />
      <CochleaBalanceLubSpinLink />
      <DrumBalanceDubSpinLink />
      <BalanceDrumDubWeaveLink />
      <CochleaBalanceSpinLink />
      <MemoryCochleaRecallLink />
      <CanalCerebellumCoachLink />
      <CochleaAuditoryStem />
      <mesh position={[0, 2.94, -0.06]} scale={0.04} material={nerveMat} onClick={brainTap}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
    </group>
  )
}