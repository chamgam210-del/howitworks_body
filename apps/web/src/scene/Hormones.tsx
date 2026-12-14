import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { Pulses, V, hover, unhover, insideTap } from './common'

function ThyroidVentricleSqueezeLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const thy = part === 'hormones' && sub === 'thyroid'
  const vent = part === 'heart' && sub === 'ventricles'
  if (!thy && !vent) return null
  const path = [V(0, 2.48, 0.02), V(0.03, 2.22, 0.07), V(0.06, 2.02, 0.11), V(0.06, 1.96, 0.14)]
  const spd = 0.18 + life.vent * 0.3 + life.breath * 0.08
  return (
    <>
      <Pulses poly={path} count={thy && vent ? 6 : 5} speed={spd} size={0.013} color="#ff9de2" sys="hormones" />
      <Pulses poly={[V(0.06, 1.96, 0.14), V(0.08, 1.98, 0.12)]} count={4} speed={spd * 1.05} size={0.012} color="#ff5d7a" sys="heart" phase={0.25} />
    </>
  )
}

function ThyroidCirculationLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const thy = part === 'hormones' && sub === 'thyroid'
  const circ = part === 'heart' && sub === 'circulation'
  const cells = part === 'blood' && sub === 'cells'
  if (!thy && !circ && !cells) return null
  const path = [V(0, 2.48, 0.02), V(0.05, 2.28, 0.06), V(0.08, 2.08, 0.09), V(0.1, 1.98, 0.1)]
  return (
    <>
      <Pulses poly={path} count={thy && circ ? 6 : thy || circ ? 5 : 4} speed={0.18 + life.vent * 0.22} size={0.013} color="#ff9de2" sys="hormones" />
      <Pulses poly={[V(0.1, 1.98, 0.1), V(0.12, 2.02, 0.08)]} count={3} speed={0.24 + life.vent * 0.15} size={0.012} color="#ff6b8a" sys="heart" phase={0.3} />
    </>
  )
}

function MelaninVitaminLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const melanin = part === 'skin' && sub === 'melanin'
  const thy = part === 'hormones' && sub === 'thyroid'
  if (!melanin && !thy) return null
  const path = [V(0.06, 1.82, 0.32), V(0.04, 2.1, 0.22), V(0.02, 2.42, 0.12), V(0, 2.48, 0.02)]
  const sunDerm = [V(0.06, 1.82, 0.32), V(0.05, 1.9, 0.3), V(0.04, 1.98, 0.28)]
  const team = melanin || thy
  return (
    <>
      <Pulses poly={path} count={team ? 5 : 3} speed={melanin ? 0.13 : 0.11} size={0.012} color="#ffc978" sys="hormones" phase={0.4} />
      {team ? (
        <Pulses poly={sunDerm} count={melanin ? 5 : 4} speed={0.12} size={0.011} color="#e8a87c" sys="dermis" phase={0.15} />
      ) : null}
    </>
  )
}

function InsulinThyroidThrottleLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const thy = part === 'hormones' && sub === 'thyroid'
  const panc = part === 'tummy' && sub === 'pancreas'
  if (!thy && !panc) return null
  const path = [V(-0.1, 1.62, 0.2), V(0.02, 1.78, 0.12), V(0.04, 2.2, 0.08), V(0, 2.48, 0.02)]
  const spd = 0.16 + life.vent * 0.14 + (thy ? 0.05 : 0)
  return (
    <>
      <Pulses poly={path} count={thy && panc ? 6 : 5} speed={spd} size={0.013} color="#ffd43b" sys="hormones" />
      <Pulses poly={path} count={4} speed={spd * 0.88} size={0.012} color="#ff9de2" sys="hormones" phase={0.42} />
    </>
  )
}

function ThyroidMouthLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const thy = part === 'hormones' && sub === 'thyroid'
  const teeth = part === 'mouth' && sub === 'teeth'
  const mouth = teeth || (part === 'mouth' && sub === 'chew')
  if (!thy && !mouth) return null
  const path = [V(0, 2.48, 0.02), V(0.03, 2.56, 0.18), V(0.06, 2.64, 0.34)]
  return (
    <Pulses poly={path} count={thy && mouth ? 4 : teeth || thy ? 3 : 2} speed={thy ? 0.16 : teeth ? 0.13 : 0.09} size={0.012} color="#ff9de2" sys="hormones" />
  )
}

function PituitaryGrowthLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const pit = part === 'hormones' && sub === 'pituitary'
  const joints = part === 'bones' && sub === 'joints'
  if (!pit && !joints) return null
  const path = [V(0, 2.84, -0.06), V(0.08, 2.35, 0.02), V(0.18, 1.62, 0.04), V(0.2, 1.22, 0.02)]
  return (
    <Pulses poly={path} count={pit && joints ? 4 : 3} speed={0.1 + (pit ? 0.04 : 0.02)} size={0.012} color="#b8f2ff" sys="hormones" phase={0.55} />
  )
}

function PituitaryAdhLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const pit = part === 'hormones' && sub === 'pituitary'
  const adh = part === 'kidneys' && sub === 'adh'
  if (!pit && !adh) return null
  const path = [V(0, 2.84, -0.06), V(-0.1, 2.35, -0.06), V(-0.2, 1.72, -0.08), V(-0.22, 1.46, -0.1)]
  return (
    <Pulses poly={path} count={pit ? 4 : 3} speed={pit ? 0.18 : 0.12} size={0.012} color="#74c0fc" sys="hormones" />
  )
}

function PituitaryStressLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const up = useMemo(
    () => [V(-0.21, 1.54, -0.08), V(-0.12, 1.95, 0.02), V(-0.05, 2.45, -0.02), V(0, 2.84, -0.06)],
    [],
  )
  const down = useMemo(
    () => [V(0, 2.84, -0.06), V(-0.04, 2.35, -0.02), V(-0.14, 1.88, -0.04), V(-0.21, 1.54, -0.08)],
    [],
  )
  const stress = part === 'hormones' && sub === 'stress'
  const pit = part === 'hormones' && sub === 'pituitary'
  if (!stress && !pit) return null
  if (excite) return null
  const dual = pit && stress
  return (
    <>
      <Pulses poly={up} count={dual ? 6 : 4} speed={0.14} size={0.013} color="#69db7c" sys="hormones" phase={0.5} />
      <Pulses poly={down} count={dual ? 5 : 3} speed={0.11} size={0.012} color="#8ce99a" sys="hormones" phase={0.72} />
    </>
  )
}

function MessengersThyroidLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const msg = part === 'hormones' && sub === 'messengers'
  const thy = part === 'hormones' && sub === 'thyroid'
  if (!msg && !thy) return null
  const broadcast = [V(0, 2.84, -0.06), V(0.04, 2.66, 0.01), V(0.02, 2.54, 0.02), V(0, 2.48, 0.02)]
  return (
    <>
      <Pulses poly={broadcast} count={msg && thy ? 6 : 5} speed={msg ? 0.22 : 0.16} size={0.013} color="#ffe066" sys="hormones" />
      <Pulses poly={broadcast} count={4} speed={0.18} size={0.012} color="#ff9de2" sys="hormones" phase={0.38} />
    </>
  )
}

export function Hormones() {
  const adrenalL = useRef<THREE.Mesh>(null!)
  const adrenalR = useRef<THREE.Mesh>(null!)
  const mat = useMemo(() => sysMat('hormones', '#c77dff', { opacity: 0.9, emissiveIntensity: 0.25 }), [])
  const thyMat = useMemo(() => sysMat('hormones', '#ff9de2', { emissiveIntensity: 0.3 }), [])
  const dropMat = useMemo(() => sysMat('hormones', '#ffe066', { emissiveIntensity: 0.55, opacity: 0.85 }), [])
  const drops = useRef<THREE.InstancedMesh>(null!)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const N = 14
  const off = useRef(0)

  const pitTap = insideTap('hormones', 'hormones', undefined, 'pituitary')
  const thyTap = insideTap('hormones', 'hormones', undefined, 'thyroid')
  const adrTap = insideTap('hormones', 'hormones', undefined, 'adrenal')
  const msgTap = insideTap('hormones', 'hormones', undefined, 'messengers')
  const stressTap = insideTap('hormones', 'hormones', undefined, 'stress')

  const paths = useMemo(
    () => [
      [V(0, 2.82, -0.04), V(0.15, 2.5, 0.1), V(0.4, 2.0, 0.15), V(0.2, 1.5, 0.1)],
      [V(0, 2.82, -0.04), V(-0.2, 2.2, 0.05), V(-0.35, 1.7, 0.0)],
      [V(-0.22, 1.52, -0.1), V(-0.1, 1.85, 0.05), V(0, 2.4, 0.0)],
    ],
    [],
  )
  useFrame((_, dt) => {
    const st = useStore.getState()
    const pancLink = st.part === 'tummy' && st.sub === 'pancreas'
    const rush = st.excite && (st.part === 'hormones' || pancLink) ? 2.2 : 1
    const cellsLink = st.part === 'blood' && st.sub === 'cells'
    const teach =
      (st.part === 'hormones' && (st.sub === 'messengers' || st.sub === 'stress')) || pancLink || cellsLink
    const stressCalm = st.part === 'hormones' && st.sub === 'stress' && !st.excite
    const pitCalm = st.part === 'hormones' && st.sub === 'pituitary' && !st.excite
    const calm = stressCalm || pitCalm
    dropMat.userData.mult = teach || calm ? 1 : 0.6
    off.current += dt * (teach ? 0.45 : 0.18) * rush
    for (let i = 0; i < N; i++) {
      const path = paths[i % paths.length]
      const u = (off.current + i / N) % 1
      const seg = Math.min(Math.floor(u * (path.length - 1)), path.length - 2)
      const t = (u * (path.length - 1)) % 1
      dummy.position.lerpVectors(path[seg], path[seg + 1], t)
      dummy.scale.setScalar((teach ? 0.014 : 0.009) * (1 + 0.3 * Math.sin(i + life.t * 3)))
      dummy.updateMatrix()
      drops.current.setMatrixAt(i, dummy.matrix)
    }
    drops.current.instanceMatrix.needsUpdate = true
    const adhLink = st.part === 'kidneys' && st.sub === 'adh'
    const pitTeach = st.part === 'hormones' && st.sub === 'pituitary'
    const growthLink = st.part === 'bones' && st.sub === 'joints'
    const adrenalBurst =
      st.part === 'hormones' && (st.sub === 'stress' || st.sub === 'adrenal') && st.excite
    mat.emissiveIntensity = adrenalBurst
      ? 0.45 + 0.35 * life.bounce
      : pitCalm || (pitTeach && stressCalm)
        ? 0.34 + 0.18 * Math.sin(life.t * 2.2)
        : adhLink || pitTeach
          ? 0.32 + 0.2 * Math.sin(life.t * 2.5)
          : growthLink
            ? 0.28 + 0.14 * Math.sin(life.t * 1.8)
            : 0.25
    const s = 1 + (st.excite ? 0.25 * life.bounce : 0.05 * Math.sin(life.t * 2))
    const ad = adrenalBurst ? 1.35 : 1
    if (adrenalL.current) adrenalL.current.scale.setScalar(0.04 * s * ad)
    if (adrenalR.current) adrenalR.current.scale.setScalar(0.038 * s * ad)
    const mouthLink = st.part === 'mouth' && (st.sub === 'teeth' || st.sub === 'chew')
    const teethLink = st.part === 'mouth' && st.sub === 'teeth'
    const melaninLink = st.part === 'skin' && st.sub === 'melanin'
    const thyOn = st.part === 'hormones' && st.sub === 'thyroid'
    const circPrev = st.part === 'heart' && st.sub === 'circulation'
    const cellsPrev = st.part === 'blood' && st.sub === 'cells'
    const metaCross = thyOn || circPrev || cellsPrev
    const msgOn = st.part === 'hormones' && st.sub === 'messengers'
    thyMat.emissiveIntensity = metaCross && thyOn
      ? 0.38 + 0.26 * Math.sin(life.t * 2.8) + (circPrev || cellsPrev ? 0.08 * life.vent : 0)
      : thyOn || teethLink ? 0.34 + 0.24 * Math.sin(life.t * 2.5) : melaninLink ? 0.32 + 0.18 * Math.sin(life.t * 2.2) : mouthLink ? 0.32 + 0.2 * Math.sin(life.t * 2.2) : 0.3
    thyMat.userData.mult = thyOn || mouthLink || melaninLink || circPrev || cellsPrev || msgOn ? 1 : 0.75
    if (msgOn && thyOn) thyMat.emissiveIntensity = Math.max(thyMat.emissiveIntensity, 0.4 + 0.2 * Math.sin(life.t * 3))
    else if (msgOn && !thyOn) thyMat.emissiveIntensity = 0.32 + 0.14 * Math.sin(life.t * 2.4)
    if (msgOn) dropMat.emissiveIntensity = thyOn ? 0.65 + 0.15 * Math.sin(life.t * 2.5) : 0.58 + 0.12 * Math.sin(life.t * 2.2)
  })

  return (
    <group>
      <mesh position={[0, 2.84, -0.06]} scale={0.035} material={mat} onClick={pitTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <mesh position={[0, 2.48, 0.02]} scale={[0.09, 0.05, 0.06]} material={thyMat} onClick={thyTap} onPointerOver={hover} onPointerOut={unhover}>
        <torusGeometry args={[1, 0.35, 6, 16]} />
      </mesh>
      <mesh ref={adrenalL} position={[-0.21, 1.54, -0.08]} material={mat} onClick={adrTap}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <mesh ref={adrenalR} position={[0.19, 1.5, -0.09]} material={mat} onClick={adrTap}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <instancedMesh ref={drops} args={[undefined, undefined, N]} material={dropMat} frustumCulled={false} onClick={msgTap}>
        <icosahedronGeometry args={[1, 0]} />
      </instancedMesh>
      <Pulses poly={paths[0]} count={3} speed={0.2} size={0.012} color="#ffd8ff" sys="hormones" />
      <PituitaryStressLink />
      <MessengersThyroidLink />
      <ThyroidMouthLink />
      <MelaninVitaminLink />
      <PituitaryAdhLink />
      <PituitaryGrowthLink />
      <ThyroidCirculationLink />
      <ThyroidVentricleSqueezeLink />
      <InsulinThyroidThrottleLink />
      <mesh position={[0.1, 1.98, 0.2]} scale={0.025} material={thyMat} onClick={stressTap}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
    </group>
  )
}