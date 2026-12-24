import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat, cur, world, heartPlane } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { Pulses, V, hover, unhover, insideTap } from './common'

function Tube({ pts, r, mat, onClick }: { pts: THREE.Vector3[]; r: number; mat: THREE.Material; onClick?: (e: any) => void }) {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, r, 6, false), [pts, r])
  return <mesh geometry={geo} material={mat} onClick={onClick} onPointerOver={hover} onPointerOut={unhover} />
}

function PacemakerPulses({ path }: { path: THREE.Vector3[] }) {
  const paceOn = useStore((s) => s.part === 'heart' && s.sub === 'pacemaker')
  const sigPrev = useStore((s) => s.part === 'nerves' && s.sub === 'signals')
  const link = paceOn || sigPrev
  return (
    <Pulses
      poly={path}
      count={sigPrev && paceOn ? 8 : sigPrev ? 7 : paceOn ? 6 : 4}
      speed={sigPrev ? 0.62 : link ? 0.7 : 0.55}
      size={link ? 0.022 : 0.02}
      color="#ffe066"
      sys="nerves"
    />
  )
}

function PulmonaryLoopHint() {
  const on = useStore((s) => s.part === 'heart' && s.sub === 'circulation')
  if (!on) return null
  return (
  <>
      <Pulses poly={[V(-0.03, 0.06, 0.06), V(-0.1, 0.2, 0.05), V(-0.2, 0.26, 0.0)]} count={4} speed={0.48} size={0.014} color="#4d8dff" sys="heart" />
      <Pulses poly={[V(0.06, 0.06, -0.02), V(0.1, 0.27, -0.04), V(0.18, 0.04, -0.08)]} count={3} speed={0.42} size={0.013} color="#ff2e2e" sys="heart" phase={0.15} />
    </>
  )
}

export function Heart() {
  const g = useRef<THREE.Group>(null!)
  const rv = useRef<THREE.Mesh>(null!)
  const lv = useRef<THREE.Mesh>(null!)
  const ra = useRef<THREE.Mesh>(null!)
  const la = useRef<THREE.Mesh>(null!)
  const ring = useRef<THREE.Mesh>(null!)
  const valveL = useRef<THREE.Mesh>(null!)
  const valveR = useRef<THREE.Mesh>(null!)
  const ringMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ff5d7a', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), [])

  const m = useMemo(
    () => ({
      muscle: sysMat('heart', '#ff3d63', { opacity: 0.88, emissiveIntensity: 0.15, clippingPlanes: [heartPlane] }),
      muscleDark: sysMat('heart', '#e0264f', { opacity: 0.88, clippingPlanes: [heartPlane] }),
      atrium: sysMat('heart', '#ff7a93', { opacity: 0.8, clippingPlanes: [heartPlane] }),
      aorta: sysMat('heart', '#ff2e2e'),
      pulm: sysMat('heart', '#4d8dff'),
      cava: sysMat('heart', '#2f6bff'),
    }),
    []
  )

  const focusPart = useStore((s) => s.part)
  const valveMat = useMemo(
    () => sysMat('heart', '#ffd8a8', { opacity: 0.95, emissiveIntensity: 0.1, clippingPlanes: [heartPlane] }),
    [],
  )

  useFrame(({ camera }) => {
    const st = useStore.getState()
    const sigPrev = st.part === 'nerves' && st.sub === 'signals'
    const p = life.beatT % 1
    const k = THREE.MathUtils.clamp((p - 0.08) / 0.35, 0, 1)
    const beatRing = focusPart === 'body' || focusPart === 'heart'
    ring.current.visible = beatRing && cur.heart * world.peel > 0.3 && k < 1
    ring.current.scale.setScalar(0.1 + k * 0.2)
    ringMat.opacity = (1 - k) * 0.78
    ring.current.quaternion.copy(camera.quaternion)
    const stressRun =
      life.excite > 0.35 &&
      ((st.part === 'hormones' && (st.sub === 'stress' || st.sub === 'adrenal')) || st.part === 'heart')
    const ventBoost = stressRun ? 1 + 0.08 * life.excite : 1
    g.current.scale.setScalar(1.18 * (1 + 0.13 * life.vent * ventBoost + 0.03 * life.atria))
    const v = 1 - 0.34 * life.vent
    const cardiacTeach =
      (st.part === 'heart' && st.sub === 'ventricles') || (st.part === 'muscles' && st.sub === 'cardiac')
    const ventGlow = cardiacTeach ? 0.55 * life.vent + 0.25 * life.atria : 0.55 * life.vent + 0.25 * life.atria
    for (const k of Object.keys(m)) (m as any)[k].userData.glow = ventGlow
    if (cardiacTeach) {
      m.muscle.emissiveIntensity = 0.18 + 0.42 * life.vent
      m.muscleDark.emissiveIntensity = 0.15 + 0.38 * life.vent
    } else {
      m.muscle.emissiveIntensity = 0.15
      m.muscleDark.emissiveIntensity = 0.12
    }
    rv.current.scale.set(0.1 * v, 0.14 * v, 0.1 * v)
    lv.current.scale.set(0.12 * v, 0.17 * v, 0.11 * v)
    const atriaTeach = st.part === 'heart' && st.sub === 'atria'
    const pulmPrev = st.part === 'blood' && st.sub === 'pulmonary'
    const airPrev = st.part === 'lungs' && st.sub === 'airways'
    const diaphPrev = st.part === 'lungs' && st.sub === 'diaphragm'
    const atriaPulm = atriaTeach || pulmPrev || airPrev || diaphPrev
    const artPrev = st.part === 'blood' && st.sub === 'arteries'
    const ventPrev = st.part === 'heart' && st.sub === 'ventricles'
    const valveChip = st.part === 'heart' && st.sub === 'valves'
    const atriaVentTeach = atriaTeach || ventPrev || valveChip
    const ventPulmTeach = ventPrev || pulmPrev
    const vessOn = st.part === 'heart' && st.sub === 'vessels'
    const circChip = st.part === 'heart' && st.sub === 'circulation'
    const circValve = circChip || valveChip
    const ribsPrev = st.part === 'bones' && st.sub === 'ribs'
    if (artPrev || vessOn || ventPrev) {
      m.aorta.emissiveIntensity = 0.32 + 0.28 * life.vent
      m.pulm.emissiveIntensity = ventPulmTeach
        ? 0.26 + 0.24 * life.breath * (life.breath > 0.55 ? 1.15 : 0.92) + 0.14 * life.vent
        : vessOn
          ? 0.28 + 0.22 * life.vent
          : atriaPulm
            ? 0.2 + 0.18 * life.breath + 0.1 * life.atria
            : 0.15
    } else if (circValve || ribsPrev) {
      m.aorta.emissiveIntensity = 0.28 + 0.26 * life.vent + (ribsPrev && !circChip ? 0.08 * life.breath : 0)
      m.pulm.emissiveIntensity = circChip ? 0.2 + 0.16 * life.breath : ribsPrev ? 0.14 + 0.1 * life.vent : 0.12
    } else if (atriaPulm) {
      m.aorta.emissiveIntensity = 0.15
      m.pulm.emissiveIntensity = 0.2 + 0.18 * life.breath + 0.1 * life.atria
    } else {
      m.aorta.emissiveIntensity = 0.15
      m.pulm.emissiveIntensity = 0.12
    }
    if (atriaVentTeach) {
      m.atrium.emissiveIntensity = 0.18 + 0.24 * life.atria + 0.1 * life.vent
    } else if (atriaPulm) {
      m.atrium.emissiveIntensity = 0.16 + 0.2 * life.atria + 0.08 * life.breath
    } else {
      m.atrium.emissiveIntensity = 0.12
    }
    const atriaChip = st.part === 'heart' && st.sub === 'atria'
    const atriaGlow = atriaTeach || pulmPrev || airPrev || diaphPrev || valveChip || (atriaChip && life.breath > 0.45)
    m.atrium.emissiveIntensity = atriaGlow ? 0.22 + 0.35 * life.atria + 0.12 * life.breath : 0.08
    const a = 1 - (atriaGlow ? 0.28 : 0.22) * life.atria
    ra.current.scale.setScalar(0.085 * a)
    la.current.scale.setScalar(0.075 * a)
    const vl = valveL.current
    const vr = valveR.current
    if (vl && vr) {
      const snap = Math.sin(p * Math.PI * 2) > 0.3 ? 0.25 : 1
      vl.rotation.z = snap * 0.55
      vr.rotation.z = -snap * 0.55
      const valvesTeach = st.part === 'heart' && st.sub === 'valves'
      const drumPrev = st.part === 'ears' && st.sub === 'drum'
      const paceVent =
        (st.part === 'heart' && (st.sub === 'pacemaker' || st.sub === 'ventricles' || st.sub === 'valves')) || sigPrev
      const stressCardiacJump =
        life.excite > 0.25 &&
        ((st.part === 'hormones' && (st.sub === 'stress' || st.sub === 'adrenal')) ||
          (st.part === 'muscles' && st.sub === 'cardiac'))
      const sync = st.sound || valvesTeach || drumPrev || paceVent
      if (sync) {
        const lub = 0.35 + 0.65 * life.atria
        const dub = (0.35 + 0.65 * life.vent) * (stressCardiacJump ? 1.18 + life.excite * 0.22 : 1)
        valveMat.emissiveIntensity = Math.max(lub, dub)
        const bump = 1 + 0.12 * lub + 0.1 * dub + (stressCardiacJump ? 0.08 * life.excite : 0)
        vl.scale.y = 0.02 * bump
        vr.scale.y = 0.018 * bump
      } else {
        valveMat.emissiveIntensity = 0.1
        vl.scale.y = 0.02
        vr.scale.y = 0.018
      }
    }
    const paceOn = st.part === 'heart' && st.sub === 'pacemaker'
    const ventChip = st.part === 'heart' && st.sub === 'ventricles'
    saMat.userData.mult = paceOn || sigPrev || ventChip ? 1 : 0.1
    if (saNode.current) {
      const stressPace =
        life.excite > 0.3 &&
        ((st.part === 'hormones' && (st.sub === 'stress' || st.sub === 'adrenal')) || paceOn)
      const rush = (1 + life.excite * 1.2 + life.vent * 0.35) * (stressPace ? 1.55 + life.excite * 0.4 : 1)
      const flash = Math.exp(-((p - 0.05) ** 2) * (72 * rush)) * rush
      saNode.current.scale.setScalar(0.045 + flash * 0.025)
      saMat.emissiveIntensity = paceOn
        ? 0.45 + flash * 0.55
        : sigPrev ? 0.28 + 0.2 * Math.sin(life.t * 3) : 0.1
    }
  })

  const ventTap = insideTap('heart', 'heart', undefined, 'ventricles')
  const atrTap = insideTap('heart', 'heart', undefined, 'atria')
  const pipeTap = insideTap('heart', 'heart', undefined, 'vessels')
  const loopTap = insideTap('vessels', 'heart', undefined, 'circulation')
  const valveTap = insideTap('heart', 'heart', undefined, 'valves')
  const pacemakerTap = insideTap('nerves', 'heart', undefined, 'pacemaker')
  const saNode = useRef<THREE.Mesh>(null!)
  const saMat = useMemo(() => sysMat('nerves', '#ffe066', { emissiveIntensity: 0.65 }), [])
  const pacePath = useMemo(
    () => [V(-0.11, 0.1, 0.0), V(-0.09, 0.02, 0.02), V(-0.05, -0.06, 0.04), V(0.0, -0.05, 0.02), V(0.06, -0.06, 0.0)],
    []
  )
  const aorta = useMemo(() => [V(0.06, 0.06, -0.02), V(0.05, 0.18, -0.02), V(0.1, 0.27, -0.04), V(0.17, 0.2, -0.06), V(0.18, 0.04, -0.08)], [])
  const pa = useMemo(() => [V(-0.03, 0.06, 0.06), V(-0.04, 0.17, 0.05), V(-0.11, 0.25, 0.03), V(-0.2, 0.26, 0.0)], [])
  const pa2 = useMemo(() => [V(-0.04, 0.18, 0.05), V(0.04, 0.25, 0.0), V(0.14, 0.25, -0.02), V(0.22, 0.2, -0.03)], [])
  const cava = useMemo(() => [V(-0.12, 0.1, -0.02), V(-0.13, 0.22, -0.03), V(-0.12, 0.34, -0.03)], [])
  const cavaDown = useMemo(() => [V(-0.12, 0.0, -0.02), V(-0.13, -0.12, -0.03), V(-0.12, -0.24, -0.03)], [])

  return (
    <group ref={g} position={[0.1, 1.98, 0.1]} rotation={[0, 0, -0.15]}>
      <mesh ref={rv} position={[-0.045, -0.04, 0.05]} material={m.muscleDark} onClick={ventTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <mesh ref={lv} position={[0.07, -0.05, 0.0]} rotation={[0, 0, -0.25]} material={m.muscle} onClick={ventTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <mesh ref={ra} position={[-0.11, 0.08, 0.0]} material={m.atrium} onClick={atrTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <mesh ref={la} position={[0.11, 0.1, -0.06]} material={m.atrium} onClick={atrTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <mesh ref={valveL} position={[-0.02, 0.02, 0.04]} rotation={[0.4, 0, 0]} scale={[0.06, 0.02, 0.05]} material={valveMat} onClick={valveTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh ref={valveR} position={[0.04, 0.0, 0.02]} rotation={[0.5, 0.2, 0]} scale={[0.055, 0.018, 0.045]} material={valveMat} onClick={valveTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh ref={saNode} position={[-0.11, 0.1, 0.02]} material={saMat} onClick={pacemakerTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <PacemakerPulses path={pacePath} />
      <PulmonaryLoopHint />
      <Pulses poly={[V(-0.11, 0.1, 0.0), V(-0.09, 0.0, 0.03), V(-0.05, -0.07, 0.05), V(-0.04, 0.1, 0.06), V(-0.1, 0.24, 0.03)]} count={5} speed={0.35} size={0.016} color="#4d8dff" sys="heart" />
      <Pulses poly={[V(0.11, 0.12, -0.06), V(0.1, 0.02, -0.03), V(0.07, -0.08, 0.0), V(0.06, 0.12, -0.02), V(0.09, 0.26, -0.05)]} count={5} speed={0.35} size={0.016} color="#ff2e2e" sys="heart" phase={0.1} />
      <mesh ref={ring} material={ringMat} position={[0.02, 0, 0.1]}>
        <ringGeometry args={[0.8, 1, 32]} />
      </mesh>
      <Tube pts={aorta} r={0.035} mat={m.aorta} onClick={loopTap} />
      <Tube pts={pa} r={0.028} mat={m.pulm} onClick={pipeTap} />
      <Tube pts={pa2} r={0.024} mat={m.pulm} onClick={pipeTap} />
      <Tube pts={cava} r={0.03} mat={m.cava} onClick={pipeTap} />
      <Tube pts={cavaDown} r={0.03} mat={m.cava} onClick={pipeTap} />
    </group>
  )
}
