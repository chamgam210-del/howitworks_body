import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat, world } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { Pulses, V, hover, unhover, insideTap } from './common'

function TeethEnamelGrindFoamLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const teeth = part === 'mouth' && (sub === 'teeth' || sub === 'chew')
  const enamel = part === 'mouth' && sub === 'enamel'
  if (!teeth && !enamel) return null
  const foam = [V(0.07, 2.56, 0.34), V(0.06, 2.52, 0.33), V(0.05, 2.48, 0.32)]
  const c = life.chew
  const spd = c > 0.35 ? 0.12 + c * 0.1 : 0.1
  return (
    <>
      <Pulses poly={foam} count={teeth && enamel ? 6 : 5} speed={spd} size={0.012} color="#fffef8" sys="mouth" />
      <Pulses poly={foam} count={4} speed={spd * 1.04} size={0.011} color="#d8f8ff" sys="mouth" phase={0.42} />
    </>
  )
}

function EnamelTeethShieldGrindLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const enamel = part === 'mouth' && sub === 'enamel'
  const teeth = part === 'mouth' && sub === 'teeth'
  const chew = part === 'mouth' && sub === 'chew'
  if (!enamel && !teeth && !chew) return null
  const shield = [V(0.08, 2.64, 0.36), V(0.07, 2.58, 0.34), V(0.06, 2.52, 0.32)]
  const c = life.chew
  return (
    <>
      <Pulses poly={shield} count={enamel && (teeth || chew) ? 5 : 4} speed={0.1 + c * 0.1} size={0.012} color="#d8f8ff" sys="mouth" />
      <Pulses poly={shield} count={3} speed={0.11} size={0.011} color="#fffef8" sys="mouth" phase={0.4} />
    </>
  )
}

function LymphEnamelTonsilGateLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const lymph = part === 'blood' && sub === 'lymph'
  const enamel = part === 'mouth' && sub === 'enamel'
  if (!lymph && !enamel) return null
  const gate = [V(0.08, 2.64, 0.36), V(0.1, 2.5, 0.32), V(0.08, 2.62, 0.34)]
  return (
    <>
      <Pulses poly={gate} count={lymph && enamel ? 5 : 4} speed={0.11} size={0.012} color="#d8f8ff" sys="mouth" />
      <Pulses poly={gate} count={3} speed={0.09} size={0.011} color="#8ce99a" sys="immune" phase={0.44} />
    </>
  )
}

function EnamelPatrolMouthGateLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const enamel = part === 'mouth' && sub === 'enamel'
  const def = part === 'skin' && sub === 'defense'
  const plate = part === 'blood' && sub === 'platelets'
  if (!enamel && !def && !plate) return null
  const gate = [V(0.08, 2.62, 0.34), V(0.1, 2.48, 0.32), V(0.1, 2.35, 0.28)]
  return (
    <>
      <Pulses poly={gate} count={enamel || def ? 4 : 3} speed={enamel ? 0.11 : 0.09} size={0.012} color="#e7f5ff" sys="mouth" />
      <Pulses poly={gate} count={3} speed={0.1} size={0.011} color="#8ce99a" sys="immune" phase={0.48} />
    </>
  )
}

function EnamelPlateletLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const enamel = part === 'mouth' && sub === 'enamel'
  const plate = part === 'blood' && sub === 'platelets'
  if (!enamel && !plate) return null
  const shield = [V(0.08, 2.66, 0.36), V(0.1, 2.35, 0.3), V(0.11, 2.05, 0.22), V(0.1, 1.94, 0.16)]
  const jump = excite && plate
  return (
    <Pulses
      poly={shield}
      count={jump ? 6 : enamel || plate ? 5 : 3}
      speed={jump ? 0.32 : enamel ? 0.14 : 0.11}
      size={0.012}
      color="#d8f8ff"
      sys="immune"
      phase={0.15}
    />
  )
}

function PatrolChewShieldLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const chew = part === 'mouth' && (sub === 'chew' || sub === 'teeth')
  const def = part === 'skin' && sub === 'defense'
  const plate = part === 'blood' && sub === 'platelets'
  if (!chew && !def && !plate) return null
  const shield = [V(0.1, 2.35, 0.28), V(0.1, 2.48, 0.3), V(0.08, 2.62, 0.34)]
  const jump = excite && (def || plate)
  return (
    <>
      <Pulses poly={shield} count={jump ? 5 : chew || def ? 4 : 3} speed={chew ? 0.12 : 0.1} size={0.012} color="#d8f8ff" sys="mouth" />
      <Pulses poly={shield} count={3} speed={jump ? 0.22 : 0.11} size={0.011} color="#8ce99a" sys="immune" phase={0.42} />
    </>
  )
}

function TongueTeethTasteFoamLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const tongue = part === 'mouth' && sub === 'tongue'
  const teeth = part === 'mouth' && sub === 'teeth'
  if (!tongue && !teeth) return null
  const foam = [V(0.04, 2.52, 0.32), V(0.05, 2.48, 0.31), V(0.06, 2.54, 0.33)]
  const c = life.chew
  const spd = 0.1 + c * 0.13
  return (
    <>
      <Pulses poly={foam} count={tongue && teeth ? 6 : 5} speed={spd} size={0.012} color="#ff6b8a" sys="mouth" />
      <Pulses poly={foam} count={4} speed={spd * 1.04} size={0.011} color="#fffef8" sys="mouth" phase={0.4} />
    </>
  )
}

function TeethTongueGrindGateLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const teeth = part === 'mouth' && sub === 'teeth'
  const tongue = part === 'mouth' && sub === 'tongue'
  const chew = part === 'mouth' && sub === 'chew'
  if (!teeth && !tongue && !chew) return null
  const grind = [V(0.06, 2.55, 0.34), V(0.04, 2.5, 0.32), V(0.02, 2.48, 0.31)]
  const c = life.chew
  return (
    <>
      <Pulses poly={grind} count={(teeth || chew) && tongue ? 5 : 4} speed={0.1 + c * 0.12} size={0.012} color="#fffef8" sys="mouth" />
      <Pulses poly={grind} count={3} speed={0.11} size={0.011} color="#ff6b8a" sys="mouth" phase={0.38} />
    </>
  )
}

function TongueChewTasteGateLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const tongue = part === 'mouth' && sub === 'tongue'
  const chew = part === 'mouth' && (sub === 'chew' || sub === 'teeth')
  if (!tongue && !chew) return null
  const gate = [V(0.04, 2.48, 0.32), V(0.06, 2.55, 0.34), V(0.08, 2.62, 0.34)]
  const chewAmt = life.chew
  return (
    <>
      <Pulses poly={gate} count={tongue && chew ? 5 : 4} speed={0.11 + chewAmt * 0.08} size={0.012} color="#ff6b8a" sys="mouth" />
      <Pulses poly={gate} count={3} speed={0.1} size={0.011} color="#8ce99a" sys="immune" phase={0.42} />
    </>
  )
}

function SalivaTongueWetGateLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const saliva = part === 'mouth' && sub === 'saliva'
  const tongue = part === 'mouth' && sub === 'tongue'
  if (!saliva && !tongue) return null
  const wet = [V(0.05, 2.46, 0.31), V(0.04, 2.5, 0.32), V(0.03, 2.52, 0.33), V(0.02, 2.54, 0.33)]
  const c = life.chew
  const spd = 0.11 + c * 0.08
  return (
    <>
      <Pulses poly={wet} count={saliva && tongue ? 6 : 5} speed={spd} size={0.012} color="#b8f0ff" sys="mouth" />
      <Pulses poly={wet} count={4} speed={spd * 1.03} size={0.011} color="#ffb8d0" sys="mouth" phase={0.4} />
    </>
  )
}

function TongueSalivaFoamGateLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const tongue = part === 'mouth' && sub === 'tongue'
  const saliva = part === 'mouth' && sub === 'saliva'
  if (!tongue && !saliva) return null
  const foam = [V(0.05, 2.46, 0.31), V(0.04, 2.5, 0.32), V(0.03, 2.52, 0.33)]
  const c = life.chew
  return (
    <>
      <Pulses poly={foam} count={tongue && saliva ? 5 : 4} speed={0.11 + c * 0.1} size={0.012} color="#ff6b8a" sys="mouth" />
      <Pulses poly={foam} count={3} speed={0.1} size={0.011} color="#b8f0ff" sys="mouth" phase={0.46} />
    </>
  )
}

function TongueSalivaTasteWetLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const tongue = part === 'mouth' && sub === 'tongue'
  const saliva = part === 'mouth' && sub === 'saliva'
  if (!tongue && !saliva) return null
  const taste = [V(0.06, 2.42, 0.3), V(0.04, 2.48, 0.32), V(0.02, 2.52, 0.33)]
  return (
    <>
      <Pulses poly={taste} count={tongue && saliva ? 5 : 4} speed={0.12} size={0.012} color="#ff6b8a" sys="mouth" />
      <Pulses poly={taste} count={3} speed={0.1} size={0.011} color="#b8f0ff" sys="mouth" phase={0.45} />
    </>
  )
}

function SalivaTeethRinseGateLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const saliva = part === 'mouth' && sub === 'saliva'
  const teeth = part === 'mouth' && (sub === 'teeth' || sub === 'chew')
  if (!saliva && !teeth) return null
  const rinse = [V(0.07, 2.56, 0.34), V(0.06, 2.52, 0.33), V(0.05, 2.48, 0.32)]
  const c = life.chew
  const spd = c > 0.35 ? 0.1 : 0.13 + (saliva ? 0.04 : 0)
  return (
    <>
      <Pulses poly={rinse} count={saliva && teeth ? 5 : 4} speed={spd} size={0.012} color="#b8f0ff" sys="mouth" />
      <Pulses poly={rinse} count={3} speed={spd * 1.05} size={0.011} color="#fffef8" sys="mouth" phase={0.4} />
    </>
  )
}

function EnamelSalivaRinseFoamLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const enamel = part === 'mouth' && sub === 'enamel'
  const saliva = part === 'mouth' && sub === 'saliva'
  if (!enamel && !saliva) return null
  const foam = [V(0.08, 2.62, 0.34), V(0.07, 2.58, 0.33), V(0.06, 2.54, 0.32)]
  const c = life.chew
  const spd = c > 0.35 ? 0.1 : 0.13
  return (
    <>
      <Pulses poly={foam} count={enamel && saliva ? 5 : 4} speed={spd} size={0.012} color="#d8f8ff" sys="mouth" />
      <Pulses poly={foam} count={3} speed={spd * 1.05} size={0.011} color="#b8f0ff" sys="mouth" phase={0.42} />
    </>
  )
}

function SalivaEnamelRinseWetLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const saliva = part === 'mouth' && sub === 'saliva'
  const enamel = part === 'mouth' && sub === 'enamel'
  if (!saliva && !enamel) return null
  const rinse = [V(0.08, 2.64, 0.36), V(0.08, 2.58, 0.34), V(0.07, 2.52, 0.32), V(0.08, 2.62, 0.34)]
  const c = life.chew
  const spd = c < 0.35 ? 0.12 : 0.1
  return (
    <>
      <Pulses poly={rinse} count={saliva && enamel ? 6 : 5} speed={spd} size={0.012} color="#b8f0ff" sys="mouth" />
      <Pulses poly={rinse} count={4} speed={spd * 1.05} size={0.011} color="#d8f8ff" sys="mouth" phase={0.44} />
    </>
  )
}

function SalivaEnamelWetShieldLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const saliva = part === 'mouth' && sub === 'saliva'
  const enamel = part === 'mouth' && sub === 'enamel'
  if (!saliva && !enamel) return null
  const shield = [V(0.08, 2.64, 0.36), V(0.09, 2.55, 0.34), V(0.08, 2.62, 0.34)]
  return (
    <>
      <Pulses poly={shield} count={saliva && enamel ? 5 : 4} speed={0.11} size={0.012} color="#b8f0ff" sys="mouth" />
      <Pulses poly={shield} count={3} speed={0.09} size={0.011} color="#e7f5ff" sys="mouth" phase={0.48} />
    </>
  )
}

function SalivaChewWetFoamLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const saliva = part === 'mouth' && sub === 'saliva'
  const chew = part === 'mouth' && (sub === 'chew' || sub === 'teeth')
  if (!saliva && !chew) return null
  const wet = [V(0.07, 2.6, 0.35), V(0.08, 2.52, 0.33), V(0.07, 2.48, 0.32), V(0.06, 2.44, 0.3)]
  const c = life.chew
  const spd = 0.11 + c * 0.13
  return (
    <>
      <Pulses poly={wet} count={saliva && chew ? 7 : 6} speed={spd} size={0.012} color="#b8f0ff" sys="mouth" />
      <Pulses poly={wet} count={4} speed={spd * 1.06} size={0.011} color="#fffef8" sys="mouth" phase={0.4} />
    </>
  )
}

function ChewTeethBubbleFoamLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const chew = part === 'mouth' && sub === 'chew'
  const teeth = part === 'mouth' && sub === 'teeth'
  if (!chew && !teeth) return null
  const foam = [V(0.07, 2.58, 0.34), V(0.06, 2.54, 0.33), V(0.05, 2.5, 0.32), V(0.05, 2.48, 0.31)]
  const c = life.chew
  const spd = 0.1 + c * 0.14
  return (
    <>
      <Pulses poly={foam} count={chew && teeth ? 7 : 6} speed={spd} size={0.012} color="#b8f0ff" sys="mouth" />
      <Pulses poly={foam} count={4} speed={spd * 1.05} size={0.011} color="#fffef8" sys="mouth" phase={0.38} />
    </>
  )
}

function ChewEnamelWetGrindLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const chew = part === 'mouth' && sub === 'chew'
  const enamel = part === 'mouth' && sub === 'enamel'
  if (!chew && !enamel) return null
  const grind = [V(0.07, 2.6, 0.35), V(0.08, 2.58, 0.34), V(0.08, 2.64, 0.36), V(0.07, 2.52, 0.32)]
  const c = life.chew
  const spd = 0.11 + c * 0.15
  return (
    <>
      <Pulses poly={grind} count={chew && enamel ? 7 : 6} speed={spd} size={0.012} color="#fffef8" sys="mouth" />
      <Pulses poly={grind} count={5} speed={spd * 1.04} size={0.011} color="#d8f8ff" sys="mouth" phase={0.4} />
    </>
  )
}

function ChewTongueGateFoamLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const chew = part === 'mouth' && sub === 'chew'
  const tongue = part === 'mouth' && sub === 'tongue'
  if (!chew && !tongue) return null
  const gate = [V(0.06, 2.58, 0.34), V(0.06, 2.54, 0.33), V(0.05, 2.5, 0.32), V(0.06, 2.56, 0.33)]
  const c = life.chew
  const spd = 0.11 + c * 0.12
  return (
    <>
      <Pulses poly={gate} count={chew && tongue ? 6 : 5} speed={spd} size={0.012} color="#ffb8d0" sys="mouth" />
      <Pulses poly={gate} count={4} speed={spd * 1.04} size={0.011} color="#b8f0ff" sys="mouth" phase={0.4} />
    </>
  )
}

function TongueEnamelTasteRinseLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const tongue = part === 'mouth' && sub === 'tongue'
  const enamel = part === 'mouth' && sub === 'enamel'
  if (!tongue && !enamel) return null
  const rinse = [V(0.06, 2.58, 0.34), V(0.07, 2.62, 0.35), V(0.08, 2.64, 0.36), V(0.07, 2.56, 0.33)]
  const c = life.chew
  const spd = c < 0.35 ? 0.12 : 0.1
  return (
    <>
      <Pulses poly={rinse} count={tongue && enamel ? 6 : 5} speed={spd} size={0.012} color="#ffb8d0" sys="mouth" />
      <Pulses poly={rinse} count={4} speed={spd * 1.05} size={0.011} color="#d8f8ff" sys="mouth" phase={0.42} />
    </>
  )
}

function ChewSalivaBubbleGateLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const chew = part === 'mouth' && (sub === 'chew' || sub === 'teeth')
  const saliva = part === 'mouth' && sub === 'saliva'
  if (!chew && !saliva) return null
  const bubble = [V(0.08, 2.58, 0.34), V(0.07, 2.54, 0.33), V(0.06, 2.5, 0.32), V(0.05, 2.48, 0.31)]
  const c = life.chew
  return (
    <>
      <Pulses poly={bubble} count={chew && saliva ? 6 : 5} speed={0.11 + c * 0.12} size={0.012} color="#b8f0ff" sys="mouth" />
      <Pulses poly={bubble} count={4} speed={0.1 + c * 0.08} size={0.011} color="#8ce99a" sys="mouth" phase={0.44} />
    </>
  )
}

function ChewSalivaWetLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const chew = part === 'mouth' && (sub === 'chew' || sub === 'teeth')
  const saliva = part === 'mouth' && sub === 'saliva'
  if (!chew && !saliva) return null
  const wet = [V(0.06, 2.64, 0.36), V(0.08, 2.52, 0.32), V(0.1, 2.4, 0.28), V(0.1, 2.35, 0.26)]
  return (
    <>
      <Pulses poly={wet} count={chew && saliva ? 6 : 5} speed={chew ? 0.13 + life.chew * 0.06 : 0.1} size={0.012} color="#b8f0ff" sys="mouth" />
      <Pulses poly={wet} count={3} speed={0.09} size={0.01} color="#8ce99a" sys="immune" phase={0.5} />
    </>
  )
}

function BolusToStomach() {
  const chew = useStore((s) => s.part === 'mouth' && (s.sub === 'chew' || s.sub === 'teeth'))
  const stomach = useStore((s) => s.part === 'tummy' && s.sub === 'stomach')
  const gut = useStore((s) => s.part === 'tummy' && s.sub === 'gut')
  const on = chew || stomach || gut
  const path = useMemo(
    () => [V(0.06, 2.64, 0.4), V(0.1, 2.25, 0.32), V(0.12, 1.9, 0.22), V(0.12, 1.64, 0.12)],
    [],
  )
  if (!on) return null
  return (
    <Pulses
      poly={path}
      count={gut ? 7 : stomach ? 6 : 3}
      speed={gut ? 0.16 + life.chew * 0.14 : stomach ? 0.2 + life.chew * 0.12 : 0.1 + life.chew * 0.08}
      size={gut ? 0.022 : stomach ? 0.024 : 0.018}
      color="#ffa94d"
      sys="gut"
    />
  )
}

export function Mouth() {
  const jaw = useRef<THREE.Group>(null!)
  const tongue = useRef<THREE.Mesh>(null!)
  const teethTop = useRef<THREE.Group>(null!)
  const teethBot = useRef<THREE.Group>(null!)
  const toothMat = useMemo(() => sysMat('mouth', '#fffef8', { opacity: 1, emissiveIntensity: 0.08 }), [])
  const gumMat = useMemo(() => sysMat('mouth', '#ff8fab', { opacity: 0.85 }), [])
  const tongueMat = useMemo(() => sysMat('mouth', '#ff6b8a', { emissiveIntensity: 0.18 }), [])
  const spitMat = useMemo(() => sysMat('mouth', '#b8f0ff', { emissiveIntensity: 0.5, opacity: 0.85 }), [])
  const spitIM = useRef<THREE.InstancedMesh>(null!)
  const mouthRoot = useRef<THREE.Group>(null!)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const M = 10

  const teethTap = insideTap('mouth', 'mouth', undefined, 'teeth')
  const tongueTap = insideTap('mouth', 'mouth', undefined, 'tongue')
  const chewTap = insideTap('mouth', 'mouth', undefined, 'chew')
  const salivaTap = insideTap('mouth', 'mouth', undefined, 'saliva')
  const enamelTap = insideTap('mouth', 'mouth', undefined, 'enamel')
  const enamelMat = useMemo(() => sysMat('mouth', '#d8f8ff', { opacity: 0.55, emissiveIntensity: 0.35 }), [])

  useFrame(() => {
    const st = useStore.getState()
    const thyPrev = st.part === 'hormones' && st.sub === 'thyroid'
    const chewOn = st.part === 'mouth' && (st.sub === 'chew' || st.sub === 'teeth')
    const c = chewOn ? life.chew : 0.15 * life.chew
    const open = 0.04 + c * 0.08
    jaw.current.position.y = -0.06 - open
    jaw.current.rotation.x = c * 0.22
    // Keep the authored tongue size. A unit scale turns the hidden tongue into a face-sized hit.
    tongue.current.scale.set(0.07 * (1 + c * 0.15), 0.025 * (1 + c * 0.1), 0.05)
    // Hidden mouth insides must not steal clicks on the resting face.
    const pick = world.peel > 0.35
    if (mouthRoot.current && mouthRoot.current.userData.pick !== pick) {
      mouthRoot.current.userData.pick = pick
      mouthRoot.current.traverse((o) => {
        const mesh = o as THREE.Mesh
        if (mesh.isMesh) mesh.raycast = pick ? THREE.Mesh.prototype.raycast : () => {}
      })
    }
    teethBot.current.position.y = -open * 0.35
    teethTop.current.position.y = open * 0.12
    const stomachPrev = st.part === 'tummy' && st.sub === 'stomach'
    const spitOn = st.part === 'mouth' && (st.sub === 'saliva' || st.sub === 'chew') || stomachPrev
    for (let i = 0; i < M; i++) {
      const ph = (life.t * 0.9 + i * 0.11) % 1
      dummy.position.set((i - M / 2) * 0.015, -0.02 + ph * 0.06, 0.03 + Math.sin(i + life.t * 4) * 0.01)
      dummy.scale.setScalar(spitOn ? 0.008 + c * 0.01 : 0)
      dummy.updateMatrix()
      spitIM.current.setMatrixAt(i, dummy.matrix)
    }
    spitIM.current.instanceMatrix.needsUpdate = true
    const thyLink = st.part === 'hormones' && st.sub === 'thyroid'
    const teethOn = st.part === 'mouth' && st.sub === 'teeth'
    const platePrev = st.part === 'blood' && st.sub === 'platelets'
    toothMat.emissiveIntensity = thyLink || (teethOn && thyPrev) ? 0.14 + 0.12 * Math.sin(life.t * 2.5) : teethOn ? 0.12 : 0.08
    const salivaOn = st.part === 'mouth' && st.sub === 'saliva'
    const tongueOn = st.part === 'mouth' && st.sub === 'tongue'
    tongueMat.emissiveIntensity = salivaOn || tongueOn ? 0.22 + 0.15 * Math.sin(life.t * 2) : 0.18
    const enamelOn = st.part === 'mouth' && st.sub === 'enamel'
    enamelMat.userData.mult = enamelOn ? 1 : platePrev ? 0.72 : thyLink || thyPrev ? 1 : teethOn ? 0.85 : 0.55
    enamelMat.emissiveIntensity = enamelOn
      ? 0.25 + 0.2 * Math.sin(life.t * 2) + (platePrev ? 0.08 : 0)
      : platePrev ? 0.18 + 0.14 * Math.sin(life.t * 2.5) : 0
  })

  const row = (n: number, y: number, s: number) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i - (n - 1) / 2) / (n - 1)
      return [t * 0.14 * s, y, 0.02 + Math.cos(t * Math.PI * 0.7) * 0.015] as [number, number, number]
    })

  return (
    <>
    <TongueTeethTasteFoamLink />
    <TongueEnamelTasteRinseLink />
    <TeethTongueGrindGateLink />
    <TongueChewTasteGateLink />
    <TongueSalivaTasteWetLink />
    <SalivaTongueWetGateLink />
    <TongueSalivaFoamGateLink />
    <EnamelTeethShieldGrindLink />
    <TeethEnamelGrindFoamLink />
    <SalivaEnamelRinseWetLink />
    <SalivaEnamelWetShieldLink />
    <EnamelSalivaRinseFoamLink />
    <SalivaTeethRinseGateLink />
    <LymphEnamelTonsilGateLink />
    <EnamelPatrolMouthGateLink />
    <EnamelPlateletLink />
    <PatrolChewShieldLink />
    <ChewSalivaWetLink />
    <SalivaChewWetFoamLink />
    <ChewTeethBubbleFoamLink />
    <ChewEnamelWetGrindLink />
    <ChewTongueGateFoamLink />
    <ChewSalivaBubbleGateLink />
    <BolusToStomach />
    <group ref={mouthRoot} position={[0, 2.68, 0.36]} rotation={[0.35, 0, 0]}>
      <mesh scale={[0.2, 0.12, 0.1]} material={gumMat} onClick={chewTap}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <group ref={teethTop}>
        {row(8, 0.03, 1).map((p, i) => (
          <group key={'t' + i} position={p}>
            <mesh scale={[0.018, 0.022, 0.014]} material={toothMat} onClick={teethTap}>
              <boxGeometry args={[1, 1, 1]} />
            </mesh>
            <mesh scale={[0.021, 0.025, 0.017]} material={enamelMat} onClick={enamelTap} onPointerOver={hover} onPointerOut={unhover}>
              <boxGeometry args={[1, 1, 1]} />
            </mesh>
          </group>
        ))}
      </group>
      <group ref={jaw}>
        <group ref={teethBot}>
          {row(8, -0.01, 0.95).map((p, i) => (
            <group key={'b' + i} position={p}>
              <mesh scale={[0.017, 0.02, 0.013]} material={toothMat} onClick={teethTap}>
                <boxGeometry args={[1, 1, 1]} />
              </mesh>
              <mesh scale={[0.02, 0.023, 0.016]} material={enamelMat} onClick={enamelTap}>
                <boxGeometry args={[1, 1, 1]} />
              </mesh>
            </group>
          ))}
        </group>
        <mesh ref={tongue} position={[0, -0.035, 0.01]} scale={[0.07, 0.025, 0.05]} material={tongueMat} onClick={tongueTap}>
          <icosahedronGeometry args={[1, 1]} />
        </mesh>
      </group>
      <instancedMesh ref={spitIM} args={[undefined, undefined, M]} material={spitMat} frustumCulled={false} onClick={salivaTap}>
        <icosahedronGeometry args={[1, 0]} />
      </instancedMesh>
    </group>
    </>
  )
}