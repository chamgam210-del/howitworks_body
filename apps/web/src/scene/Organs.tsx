import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat, world } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { Heart } from './Heart'
import { Blood } from './Blood'
import { Kidneys } from './Kidneys'
import { Ears } from './Ears'
import { Mouth } from './Mouth'
import { Skin } from './Skin'
import { Nerves } from './Nerves'
import { Hormones } from './Hormones'
import { Muscles } from './Muscles'
import { Pulses, V, hover, unhover, insideTap } from './common'

function Tube({ pts, r, mat, seg = 16, rad = 5, onClick }: { pts: THREE.Vector3[]; r: number; mat: THREE.Material; seg?: number; rad?: number; onClick?: (e: any) => void }) {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, rad, false), [pts, r, seg, rad])
  return <mesh geometry={geo} material={mat} onClick={onClick} onPointerOver={hover} onPointerOut={unhover} />
}

function Ribcage() {
  const g = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ribs', '#fff0c0', { opacity: 1 }), [])
  const rows = useMemo(
    () => Array.from({ length: 7 }, (_, i) => ({ y: 2.22 - i * 0.085, rx: 0.34 + Math.sin((i / 6) * Math.PI * 0.8) * 0.1, rz: 0.2 + Math.sin((i / 6) * Math.PI * 0.8) * 0.06 })),
    []
  )
  const gap = 0.32
  useFrame(() => {
    const st = useStore.getState()
    const ribsOn = st.part === 'bones' && st.sub === 'ribs'
    const diaphPrev = st.part === 'lungs' && st.sub === 'diaphragm'
    const airPrev = st.part === 'lungs' && st.sub === 'airways'
    const atriaPrev = st.part === 'heart' && st.sub === 'atria'
    const circPrev = st.part === 'heart' && st.sub === 'circulation'
    const ventPrev = st.part === 'heart' && st.sub === 'ventricles'
    const vessPrev = st.part === 'heart' && st.sub === 'vessels'
    const teach = ribsOn || diaphPrev || airPrev || circPrev || atriaPrev || vessPrev || ventPrev
    const b = life.breath * (teach ? 1.45 : 1)
    const pump = circPrev || vessPrev ? 1 + 0.04 * life.vent + (vessPrev && !circPrev ? 0.02 * life.atria : 0) : 1
    const lift = teach ? 0.05 * b : 0
    g.current.scale.set((1 + 0.06 * b + lift) * pump, (1 + 0.02 * b + lift * 0.4) * pump, (1 + 0.1 * b + lift * 0.8) * pump)
    mat.userData.mult = teach ? 1 : 0.92
    const cageInhale = ribsOn || diaphPrev || airPrev || atriaPrev
    mat.emissiveIntensity = circPrev
      ? 0.12 + 0.18 * life.vent + 0.06 * life.breath
      : cageInhale ? 0.08 + 0.14 * life.breath + (airPrev && !ribsOn ? 0.04 : 0) : 0
    // The sternum sits in front of the resting face. Skip it until the chest is peeled.
    const pick = world.peel > 0.35
    if (g.current.userData.pick !== pick) {
      g.current.userData.pick = pick
      g.current.traverse((o) => {
        const mesh = o as THREE.Mesh
        if (mesh.isMesh) mesh.raycast = pick ? THREE.Mesh.prototype.raycast : () => {}
      })
    }
  })
  const tap = insideTap('ribs', 'bones', undefined, 'ribs')
  return (
    <group ref={g} position={[0, 0, -0.02]}>
      {rows.map((r, i) => (
        <group key={i} position={[0, r.y, 0]} scale={[r.rx, 1, r.rz]} rotation={[0, 0, 0]}>
          <group rotation={[Math.PI / 2, 0, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2 + gap]} material={mat} onClick={tap} onPointerOver={hover} onPointerOut={unhover}>
              <torusGeometry args={[1, 0.03, 4, 20, Math.PI * 2 - gap * 2]} />
            </mesh>
          </group>
        </group>
      ))}
      <mesh position={[0, 2.0, 0.215]} material={mat} onClick={tap}>
        <boxGeometry args={[0.08, 0.4, 0.035]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.26, 2.27, 0.14]} rotation={[0, -s * 0.5, s * 1.4]} material={mat}>
          <cylinderGeometry args={[0.018, 0.018, 0.5, 5]} />
        </mesh>
      ))}
    </group>
  )
}

function Skeleton() {
  const kneeL = useRef<THREE.Group>(null!)
  const kneeR = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('spine', '#fff3c4'), [])
  const mat2 = useMemo(() => sysMat('spine', '#9bd7ff'), [])
  const skull = useMemo(() => sysMat('skull', '#f4f1ff', { opacity: 1 }), [])
  const bone = useMemo(() => sysMat('limbBones', '#fff3c4'), [])
  const joint = useMemo(() => sysMat('limbBones', '#ffe08a'), [])
  const nerveM = useMemo(() => sysMat('nerves', '#ffd43b', { emissiveIntensity: 0.3 }), [])
  const verts = useMemo(() => Array.from({ length: 13 }, (_, i) => ({ y: 2.5 - i * 0.092, z: -0.13 - Math.sin((i / 12) * Math.PI) * 0.04 })), [])
  const cord = useMemo(() => verts.map((v) => V(0, v.y, v.z + 0.045)), [verts])
  const cordCurve = useMemo(() => new THREE.CatmullRomCurve3(cord), [cord])
  const marrowMat = useMemo(() => sysMat('vessels', '#ff6b6b', { emissiveIntensity: 0.4 }), [])
  const synovMat = useMemo(() => sysMat('limbBones', '#74ffea', { emissiveIntensity: 0.4, opacity: 0.85 }), [])
  useFrame(() => {
    const st = useStore.getState()
    const a = st.part === 'arm' ? 0.04 : 1
    bone.userData.mult = a
    joint.userData.mult = a
    const hemiPrev = st.part === 'brain' && (st.sub === 'hemispheres' || !st.sub)
    const hemiOn = st.part === 'brain' && st.sub === 'hemispheres'
    const memOn = st.part === 'brain' && st.sub === 'memory'
    const memPrev = memOn
    const cochHemi = st.part === 'ears' && st.sub === 'cochlea'
    const zapPrev = (st.part === 'brain' && st.sub === 'zaps') || (st.part === 'nerves' && st.sub === 'signals')
    const skullOn = st.part === 'bones' && st.sub === 'skull'
    skull.emissiveIntensity =
      skullOn && memOn
        ? 0.14 + 0.2 * Math.sin(life.t * 2.4)
        : skullOn && hemiOn
          ? 0.12 + 0.18 * Math.sin(life.t * 2.2)
          : zapPrev
          ? 0.14 + 0.22 * Math.sin(life.t * (skullOn ? 5.5 : 4.5))
          : hemiPrev || memPrev || cochHemi
            ? 0.08 + 0.1 * Math.sin(life.t * 1.8)
            : 0
    const veinLeg = st.part === 'blood' && st.sub === 'veins'
    const legsOn = st.part === 'bones' && st.sub === 'legs'
    const legPump = (legsOn || veinLeg) && st.excite
    const swingBase = legsOn ? 0.35 + 0.25 * Math.sin(life.t * 2.2) : 0.12 + 0.08 * Math.sin(life.t * 1.1)
    const swing = swingBase + (legPump ? 0.12 * life.excite * Math.sin(life.t * 5) : 0)
    if (kneeL.current) kneeL.current.rotation.x = swing
    if (kneeR.current) kneeR.current.rotation.x = swing * 0.92
    const marrow = st.part === 'bones' && st.sub === 'marrow'
    const cellsLink = st.part === 'blood' && st.sub === 'cells'
    const capPrev = st.part === 'blood' && st.sub === 'capillaries'
    const marrowJump = st.excite && (marrow || cellsLink)
    marrowMat.emissiveIntensity = marrowJump
      ? 0.5 + 0.35 * life.excite + 0.2 * Math.sin(life.t * 5)
      : marrow || cellsLink ? 0.35 + 0.35 * Math.sin(life.t * 3) : 0.15
    const platePrev = st.part === 'blood' && st.sub === 'platelets'
    marrowMat.userData.mult = marrow || cellsLink || platePrev || capPrev ? 1 : 0.28
    if (platePrev && !marrow && !cellsLink) {
      marrowMat.emissiveIntensity = 0.28 + 0.2 * Math.sin(life.t * 2.8)
    } else if (capPrev && !marrow && !cellsLink) {
      marrowMat.emissiveIntensity = 0.32 + 0.22 * Math.sin(life.t * 2.6)
    }
    const joints = st.part === 'bones' && st.sub === 'joints'
    const smoothPrev = st.part === 'muscles' && st.sub === 'smooth'
    const pitGrowth = st.part === 'hormones' && st.sub === 'pituitary'
    synovMat.userData.mult = joints || smoothPrev || pitGrowth ? 1 : 0.12
    synovMat.emissiveIntensity = pitGrowth && joints
      ? 0.42 + 0.18 * Math.sin(life.t * 1.6)
      : smoothPrev ? 0.35 + 0.15 * Math.sin(life.t * 2.5) : joints ? 0.4 : pitGrowth ? 0.22 + 0.12 * Math.sin(life.t * 1.4) : 0.12
    const spinalPrev = st.part === 'nerves' && (st.sub === 'spinal' || st.sub === 'myelin')
    if (spinalPrev) mat.emissiveIntensity = Math.max(mat.emissiveIntensity ?? 0, 0.1 + 0.08 * Math.sin(life.t * 2))
  })
  const jointsTap = insideTap('limbBones', 'bones', undefined, 'joints')
  const skullTap = insideTap('skull', 'bones', undefined, 'skull')
  const spineTap = insideTap('spine', 'bones', undefined, 'spine')
  const legTap = insideTap('limbBones', 'bones', undefined, 'legs')
  const marrowTap = insideTap('limbBones', 'bones', undefined, 'marrow')
  return (
    <group>
      <mesh position={[0, 2.86, -0.06]} scale={[1, 0.96, 1.04]} material={skull} onClick={skullTap}>
        <icosahedronGeometry args={[0.4, 1]} />
      </mesh>
      <mesh position={[0, 2.5, 0.06]} scale={[0.85, 0.5, 0.75]} material={skull}>
        <icosahedronGeometry args={[0.22, 0]} />
      </mesh>
      {verts.map((v, i) => (
        <mesh key={i} position={[0, v.y, v.z]} material={i % 2 ? mat : mat2} onClick={spineTap} onPointerOver={hover} onPointerOut={unhover}>
          <cylinderGeometry args={[0.055 + i * 0.002, 0.058 + i * 0.002, 0.07, 6]} />
        </mesh>
      ))}
      <Tube pts={cord} r={0.014} mat={nerveM} />
      <Pulses curve={cordCurve} count={4} speed={0.7} size={0.022} sys="nerves" />
      <mesh position={[0, 1.27, -0.06]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.7, 1]} material={mat}>
        <torusGeometry args={[0.22, 0.06, 5, 8]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={'sh' + s} position={[s * 0.22, 2.38, 0.04]} scale={0.038} material={synovMat} onClick={jointsTap} onPointerOver={hover} onPointerOut={unhover}>
          <icosahedronGeometry args={[1, 0]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.2, 0, 0]}>
          <mesh position={[0, 0.95, 0]} material={bone} onClick={legTap}><cylinderGeometry args={[0.04, 0.034, 0.52, 6]} /></mesh>
          <mesh position={[0, 0.95, 0]} scale={0.55} material={marrowMat} onClick={marrowTap}><cylinderGeometry args={[0.04, 0.034, 0.4, 6]} /></mesh>
          <mesh position={[0, 1.22, 0]} material={joint}><icosahedronGeometry args={[0.065, 0]} /></mesh>
          <mesh position={[0, 1.22, 0.02]} scale={0.042} material={synovMat} onClick={jointsTap} onPointerOver={hover} onPointerOut={unhover}>
            <icosahedronGeometry args={[1, 0]} />
          </mesh>
          <group ref={s < 0 ? kneeL : kneeR} position={[0, 0.68, 0.01]}>
            <mesh position={[0, 0, 0]} material={joint}><icosahedronGeometry args={[0.058, 0]} /></mesh>
            <mesh position={[0, 0, 0.02]} scale={0.04} material={synovMat} onClick={jointsTap} onPointerOver={hover} onPointerOut={unhover}>
              <icosahedronGeometry args={[1, 0]} />
            </mesh>
            <mesh position={[0, -0.23, 0]} material={bone} onClick={legTap}><cylinderGeometry args={[0.03, 0.026, 0.45, 6]} /></mesh>
            <mesh position={[0, -0.46, -0.02]} material={joint}><icosahedronGeometry args={[0.045, 0]} /></mesh>
            <mesh position={[0, -0.56, 0.06]} material={bone}><boxGeometry args={[0.1, 0.05, 0.2]} /></mesh>
          </group>
        </group>
      ))}
    </group>
  )
}

function LegMuscles() {
  const mat = useMemo(() => sysMat('muscles', '#ff6b6b'), [])
  useFrame(() => {
    const st = useStore.getState()
    mat.userData.mult = st.part === 'arm' ? 0.04 : 1
    const veinLeg = st.part === 'blood' && st.sub === 'veins'
    const legs = st.part === 'bones' && st.sub === 'legs'
    mat.emissiveIntensity =
      veinLeg || legs ? 0.12 + 0.18 * life.vent + (st.excite && (veinLeg || legs) ? 0.15 * life.excite : 0) : 0
  })
  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.2, 0, 0]}>
          <mesh position={[0, 0.95, 0.03]} scale={[0.09, 0.28, 0.085]} material={mat}><icosahedronGeometry args={[1, 1]} /></mesh>
          <mesh position={[0, 0.42, -0.03]} scale={[0.065, 0.2, 0.07]} material={mat}><icosahedronGeometry args={[1, 1]} /></mesh>
        </group>
      ))}
    </group>
  )
}

function Lungs() {
  const l = useRef<THREE.Mesh>(null!)
  const r = useRef<THREE.Mesh>(null!)
  const sacs = useRef<THREE.Group[]>([])
  const mat = useMemo(() => sysMat('lungs', '#ff8fb3', { opacity: 0.9 }), [])
  const sacMat = useMemo(() => sysMat('lungs', '#ffd1e0', { opacity: 1, emissiveIntensity: 0.2 }), [])
  const airMat = useMemo(() => sysMat('air', '#b9ecff', { emissiveIntensity: 0.4 }), [])
  const tracheaPts = useMemo(() => [V(0, 2.55, -0.01), V(0, 2.3, -0.01), V(0, 2.1, 0.0)], [])
  const bronchi = useMemo(
    () => [-1, 1].map((s) => [V(0, 2.1, 0.0), V(s * 0.1, 2.04, 0.0), V(s * 0.18, 1.94, 0.0), V(s * 0.21, 1.78, 0.0)]),
    []
  )
  const curves = useMemo(() => bronchi.map((b) => new THREE.CatmullRomCurve3([tracheaPts[0], tracheaPts[1], ...b])), [bronchi, tracheaPts])
  const airIM = useRef<THREE.InstancedMesh>(null!)
  const o2IM = useRef<THREE.InstancedMesh>(null!)
  const co2IM = useRef<THREE.InstancedMesh>(null!)
  const off = useRef(0)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const pt = useMemo(() => new THREE.Vector3(), [])
  const N = 12
  const capMat = useMemo(() => sysMat('vessels', '#74c0fc', { emissiveIntensity: 0.35, opacity: 0.85 }), [])
  const o2Mat = useMemo(() => sysMat('air', '#74ffda', { emissiveIntensity: 0.55 }), [])
  const co2Mat = useMemo(() => sysMat('air', '#ffc078', { emissiveIntensity: 0.45 }), [])
  const capSites = useMemo(
    () =>
      [-1, 1].flatMap((s) => [
        [s * 0.28, 1.76, 0.06] as [number, number, number],
        [s * 0.3, 1.88, -0.02] as [number, number, number],
      ]),
    []
  )

  useFrame((_, dt) => {
    const st = useStore.getState()
    const exchange = st.part === 'lungs' && (st.sub === 'sacs' || st.sub === 'surfactant' || st.sub === 'type2' || st.sub === 'type1' || st.sub === 'macrophage' || st.sub === 'lamellar' || st.sub === 'bloodair' || st.sub === 'endothelium' || st.sub === 'basement' || st.sub === 'pericyte' || st.sub === 'tightjunc' || st.sub === 'claudin' || st.sub === 'occludin' || st.sub === 'zo1' || st.sub === 'actinlink' || st.sub === 'vinculin' || st.sub === 'talin' || st.sub === 'integrin' || st.sub === 'collagen' || st.sub === 'laminin' || st.sub === 'nidogen' || st.sub === 'perlecan' || st.sub === 'heparan' || st.sub === 'sulfation' || st.sub === 'fgfbind' || st.sub === 'fgfr' || st.sub === 'rasmapk' || st.sub === 'erk' || st.sub === 'creb' || st.sub === 'fos' || st.sub === 'jun' || st.sub === 'ap1' || st.sub === 'txnprog' || st.sub === 'matrixgene' || st.sub === 'collsyn' || st.sub === 'fibassemble' || st.sub === 'crosslink' || st.sub === 'basesheet' || st.sub === 'sheetseal' || st.sub === 'sealclamp' || st.sub === 'edgeglue' || st.sub === 'rimweld' || st.sub === 'seamcure' || st.sub === 'flexskin' || st.sub === 'gaspass' || st.sub === 'o2lane' || st.sub === 'transferok' || st.sub === 'crosscheck' || st.sub === 'barrierok' || st.sub === 'exchangefix' || st.sub === 'airbloodfix' || st.sub === 'planelock' || st.sub === 'gasready' || st.sub === 'o2ready' || st.sub === 'breathok' || st.sub === 'inhalego' || st.sub === 'fillready' || st.sub === 'airin' || st.sub === 'cyclearm')
    const pulmLink = st.part === 'blood' && st.sub === 'pulmonary'
    const sacsPrev = st.part === 'lungs' && (st.sub === 'sacs' || st.sub === 'surfactant' || st.sub === 'type2' || st.sub === 'type1' || st.sub === 'macrophage' || st.sub === 'lamellar' || st.sub === 'bloodair' || st.sub === 'endothelium' || st.sub === 'basement' || st.sub === 'pericyte' || st.sub === 'tightjunc' || st.sub === 'claudin' || st.sub === 'occludin' || st.sub === 'zo1' || st.sub === 'actinlink' || st.sub === 'vinculin' || st.sub === 'talin' || st.sub === 'integrin' || st.sub === 'collagen' || st.sub === 'laminin' || st.sub === 'nidogen' || st.sub === 'perlecan' || st.sub === 'heparan' || st.sub === 'sulfation' || st.sub === 'fgfbind' || st.sub === 'fgfr' || st.sub === 'rasmapk' || st.sub === 'erk' || st.sub === 'creb' || st.sub === 'fos' || st.sub === 'jun' || st.sub === 'ap1' || st.sub === 'txnprog' || st.sub === 'matrixgene' || st.sub === 'collsyn' || st.sub === 'fibassemble' || st.sub === 'crosslink' || st.sub === 'basesheet' || st.sub === 'sheetseal' || st.sub === 'sealclamp' || st.sub === 'edgeglue' || st.sub === 'rimweld' || st.sub === 'seamcure' || st.sub === 'flexskin')
    const gasJump = st.excite && (exchange || pulmLink)
    const preview = st.part === 'lungs' && st.sub !== 'sacs'
    const airFull = st.part === 'lungs' && (st.sub === 'airways' || st.sub === 'bronchioles' || st.sub === 'alveolarduct')
    const ribsAir = st.part === 'bones' && st.sub === 'ribs'
    const mouthBreath = st.part === 'mouth' && (st.sub === 'chew' || st.sub === 'saliva')
    const adrenalAir =
      st.part === 'hormones' && (st.sub === 'stress' || st.sub === 'adrenal') || st.part === 'lungs' && (st.sub === 'airways' || st.sub === 'bronchioles' || st.sub === 'alveolarduct')
    const airPrev =
      (st.part === 'lungs' && st.sub !== 'airways' && st.sub !== 'bronchioles' && st.sub !== 'alveolarduct') ||
      (st.part === 'heart' && st.sub === 'circulation') ||
      mouthBreath ||
      adrenalAir
    const circSacs = st.part === 'heart' && st.sub === 'circulation'
    airMat.userData.mult = airFull ? 1 : ribsAir ? 0.68 : airPrev ? (mouthBreath ? 0.55 : adrenalAir && !airFull ? 0.7 : 0.62) : 0.28
    if (adrenalAir && st.excite) airMat.emissiveIntensity = 0.42 + 0.25 * life.excite
    airMat.emissiveIntensity = airFull ? 0.42 : circSacs && airFull ? 0.4 : airPrev ? (mouthBreath ? 0.3 : circSacs ? 0.36 : 0.34) : 0.15
    const capVis = exchange ? 1 : sacs && circSacs ? 0.65 : pulmLink ? 0.55 : circSacs ? 0.42 : preview ? 0.38 : 0.18
    if (circSacs && !exchange) {
      o2Mat.userData.mult = Math.max(o2Mat.userData.mult as number, 0.32)
      co2Mat.userData.mult = Math.max(co2Mat.userData.mult as number, 0.28)
    }
    capMat.userData.mult = capVis
    o2Mat.userData.mult = exchange ? 1 : pulmLink || sacsPrev ? 0.48 : preview ? 0.3 : 0
    co2Mat.userData.mult = exchange ? 1 : pulmLink || sacsPrev ? 0.42 : preview ? 0.28 : 0
    o2Mat.emissiveIntensity = gasJump ? 0.72 + 0.2 * Math.sin(life.t * 6) : 0.55
    co2Mat.emissiveIntensity = gasJump ? 0.58 + 0.18 * Math.sin(life.t * 5.5) : 0.45
    const stressRun =
      life.excite > 0.35 &&
      ((st.part === 'hormones' && (st.sub === 'stress' || st.sub === 'adrenal')) ||
        st.part === 'heart' ||
        st.part === 'lungs')
    if (stressRun) {
      mat.emissiveIntensity = 0.12 + 0.2 * life.breath + 0.1 * life.excite
    }
    const b = life.breath
    const breathBoost = stressRun ? 1 + 0.12 * life.excite : 1
    l.current.scale.set(0.17 * (1 + 0.32 * b * breathBoost), 0.31 * (1 + 0.22 * b * breathBoost), 0.15 * (1 + 0.4 * b * breathBoost))
    r.current.scale.set(0.17 * (1 + 0.32 * b * breathBoost), 0.31 * (1 + 0.22 * b * breathBoost), 0.15 * (1 + 0.4 * b * breathBoost))
    sacs.current.forEach((s) => s && s.scale.setScalar(0.72 + 0.75 * b))
    sacMat.emissiveIntensity = 0.08 + 0.45 * b
    sacMat.opacity = 0.45 + 0.5 * b
    off.current += life.flow * dt * 0.28
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < N; i++) {
        let u = (off.current + i / N + k * 0.07) % 1
        if (u < 0) u += 1
        curves[k].getPointAt(u, pt)
        dummy.position.copy(pt)
        dummy.scale.setScalar((0.35 + 0.65 * b) * (0.8 + 0.4 * Math.sin(i * 3)))
        dummy.updateMatrix()
        airIM.current.setMatrixAt(k * N + i, dummy.matrix)
      }
    }
    airIM.current.instanceMatrix.needsUpdate = true
    const pulmDiaph = st.part === 'blood' && st.sub === 'pulmonary'
    const diaphTeach =
      (st.part === 'lungs' && st.sub === 'diaphragm') ||
      (st.part === 'muscles' && st.sub === 'smooth') ||
      pulmDiaph
    const diaphJump = st.excite && diaphTeach
    diaphragmMat.emissiveIntensity = diaphTeach
      ? 0.35 + 0.35 * b + (diaphJump ? 0.22 * life.excite : 0)
      : 0.15
    if (diaphragm.current) {
      const drop = 0.08 * b + (diaphJump ? 0.05 * life.excite * Math.sin(life.t * 6) : 0)
      const spread = 1 + (diaphJump ? 0.1 * life.excite : 0)
      diaphragm.current.position.y = 1.68 - drop
      diaphragm.current.scale.set((0.52 + 0.12 * b) * spread, 1, (0.38 + 0.1 * b) * spread)
    }
    if (o2IM.current && co2IM.current && (exchange || preview || pulmLink)) {
      const t = life.t
      const spd = gasJump ? 3.2 : 1
      for (let i = 0; i < 4; i++) {
        const [cx, cy, cz] = capSites[i % capSites.length]
        const phase = t * 1.8 * spd + i * 1.1
        const slide = (0.03 + 0.04 * (0.5 + 0.5 * Math.sin(phase))) * (gasJump ? 1.35 : 1)
        dummy.position.set(cx + Math.sin(phase) * 0.012, cy + Math.cos(phase * 0.7) * 0.01, cz + slide * (1 - b * 0.3))
        dummy.scale.setScalar((0.85 + 0.2 * b) * (gasJump ? 1.2 : 1))
        dummy.updateMatrix()
        o2IM.current.setMatrixAt(i, dummy.matrix)
        dummy.position.set(cx - Math.sin(phase) * 0.01, cy, cz - slide * (0.6 + b * 0.4))
        dummy.scale.setScalar((0.75 + 0.15 * Math.sin(phase)) * (gasJump ? 1.15 : 1))
        dummy.updateMatrix()
        co2IM.current.setMatrixAt(i, dummy.matrix)
      }
      o2IM.current.instanceMatrix.needsUpdate = true
      co2IM.current.instanceMatrix.needsUpdate = true
    }
  })

  const diaphragm = useRef<THREE.Mesh>(null!)
  const diaphragmMat = useMemo(() => sysMat('muscles', '#ff8787', { opacity: 0.75 }), [])
  const lungTap = insideTap('lungs', 'lungs')
  const airTap = insideTap('air', 'lungs', undefined, 'airways')
  const bronchiHitMat = useMemo(() => sysMat('air', '#b9ecff', { opacity: 0.001, transparent: true }), [])
  const sacTap = insideTap('lungs', 'lungs', undefined, 'sacs')
  const diaphragmTap = insideTap('muscles', 'lungs', undefined, 'diaphragm')
  const sacPos = useMemo(
    () => [-1, 1].flatMap((s) => [[0.28, 1.76, 0.06], [0.3, 1.88, -0.03], [0.14, 1.66, 0.05], [0.18, 1.62, -0.05], [0.31, 2.0, 0.07]].map(([x, y, z]) => [s * x, y, z] as [number, number, number])),
    []
  )

  return (
    <group>
      <mesh ref={l} position={[-0.22, 1.95, 0.0]} material={mat} onClick={lungTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <mesh ref={r} position={[0.23, 1.93, 0.0]} material={mat} onClick={lungTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <Tube pts={tracheaPts} r={0.04} mat={airMat} onClick={airTap} />
      {bronchi.map((b, i) => (
        <group key={i}>
          <Tube pts={b} r={0.052} mat={bronchiHitMat} onClick={airTap} />
          <Tube pts={b} r={0.028} mat={airMat} onClick={airTap} />
        </group>
      ))}
      {sacPos.map((p, i) => (
        <group key={i} position={p} ref={(g) => (sacs.current[i] = g!)}>
          <mesh material={sacMat} onClick={sacTap} onPointerOver={hover} onPointerOut={unhover}>
            <icosahedronGeometry args={[0.04, 1]} />
          </mesh>
        </group>
      ))}
      <instancedMesh ref={airIM} args={[undefined, undefined, N * 2]} frustumCulled={false} material={sacMat}>
        <icosahedronGeometry args={[0.014, 0]} />
      </instancedMesh>
      {capSites.map((p, i) => (
        <mesh key={`cap-${i}`} position={p} rotation={[Math.PI / 2, 0, i * 0.4]} material={capMat} scale={[0.055, 0.055, 1]} onClick={sacTap} onPointerOver={hover} onPointerOut={unhover}>
          <torusGeometry args={[1, 0.12, 5, 10]} />
        </mesh>
      ))}
      <instancedMesh ref={o2IM} args={[undefined, undefined, 4]} frustumCulled={false} material={o2Mat}>
        <sphereGeometry args={[0.012, 5, 5]} />
      </instancedMesh>
      <instancedMesh ref={co2IM} args={[undefined, undefined, 4]} frustumCulled={false} material={co2Mat}>
        <sphereGeometry args={[0.011, 5, 5]} />
      </instancedMesh>
      <mesh ref={diaphragm} rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.68, 0.05]} material={diaphragmMat} onClick={diaphragmTap} onPointerOver={hover} onPointerOut={unhover}>
        <circleGeometry args={[1, 24]} />
      </mesh>
    </group>
  )
}

function Brain() {
  const ref = useRef<THREE.Mesh>(null!)
  const mat = useMemo(() => sysMat('brain', '#ff9ecf', { emissiveIntensity: 0.18 }), [])
  const geo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 2)
    const p = g.attributes.position
    const v = new THREE.Vector3()
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      const n = 1 + 0.07 * Math.sin(v.x * 7) * Math.sin(v.y * 6 + v.z * 3) + 0.04 * Math.sin(v.z * 9)
      v.multiplyScalar(n)
      p.setXYZ(i, v.x, v.y, v.z)
    }
    g.computeVertexNormals()
    return g.toNonIndexed()
  }, [])
  const mem = useRef<THREE.Mesh>(null!)
  const cere = useRef<THREE.Mesh>(null!)
  const hemiL = useRef<THREE.Mesh>(null!)
  const hemiR = useRef<THREE.Mesh>(null!)
  const hemiLMat = useMemo(() => sysMat('brain', '#ff9ecf', { opacity: 0.55, emissiveIntensity: 0.2 }), [])
  const hemiRMat = useMemo(() => sysMat('brain', '#9ecbff', { opacity: 0.55, emissiveIntensity: 0.2 }), [])
  const cereMat = useMemo(() => sysMat('brain', '#b197fc', { emissiveIntensity: 0.25 }), [])
  useFrame(() => {
    const st = useStore.getState()
    const s = 1 + 0.012 * Math.sin(life.t * 2.1)
    const memChip = st.part === 'brain' && st.sub === 'memory'
    const retinaPrev = st.part === 'eye' && st.sub === 'retina'
    const hemiChip = st.part === 'brain' && st.sub === 'hemispheres'
    const cochHemiPrev = st.part === 'ears' && st.sub === 'cochlea'
    const retinaHemi = retinaPrev || hemiChip || cochHemiPrev
    const retinaJump = st.excite && (retinaPrev || memChip || hemiChip)
    const motorLearn = st.part === 'arm' && st.sub === 'muscles' && (life.flex > 0.25 || st.excite)
    const memHot = memChip || motorLearn || retinaPrev || hemiChip
    const memPulse = memHot ? 1 + 0.12 * Math.sin(life.t * (retinaJump ? 7 : 4.5)) : 1
    ref.current.scale.set(0.31 * s * memPulse, 0.25 * s * memPulse, 0.29 * s * memPulse)
    if (mem.current) mem.current.visible = memHot
    sparkMat.emissiveIntensity = retinaJump ? 0.85 + 0.2 * life.excite
      : motorLearn ? 0.75 + 0.25 * life.flex
      : memChip || retinaPrev ? 0.65 : 0.4
    const hemiOn = st.part === 'brain' && st.sub === 'hemispheres'
    const zapSym =
      (st.part === 'brain' && (st.sub === 'zaps' || st.sub === 'hemispheres')) ||
      (st.part === 'nerves' && st.sub === 'signals')
    const skullPrev = st.part === 'bones' && st.sub === 'skull'
    const skullMem = skullPrev || memChip
    const memHemiCross = memChip || hemiOn
    const retinaHemiCross = retinaHemi || memHemiCross
    hemiLMat.userData.mult = hemiOn || skullMem || memChip || retinaPrev ? 1 : 0
    hemiRMat.userData.mult = hemiOn || skullMem || memChip || retinaPrev ? 1 : 0
    const hemiFlash = zapSym ? 0.32 + 0.18 * Math.sin(life.t * (st.part === 'brain' && st.sub === 'zaps' ? 5.5 : 4)) : 0
    const memHemiGlow = memHemiCross ? 0.26 + 0.14 * Math.sin(life.t * (memChip ? 4 : 3)) : 0
    const retinaHemiGlow = retinaHemiCross && !memHemiCross ? 0.24 + 0.16 * Math.sin(life.t * (retinaJump ? 5.5 : 3.2)) : 0
    hemiLMat.emissiveIntensity = skullPrev
      ? 0.28 + 0.12 * Math.sin(life.t * 2)
      : zapSym ? hemiFlash : memHemiCross ? memHemiGlow : retinaHemiGlow || 0.2
    hemiRMat.emissiveIntensity = skullPrev
      ? 0.28 + 0.12 * Math.sin(life.t * 2.2)
      : zapSym ? hemiFlash * 0.98 : memHemiCross ? memHemiGlow * 0.95 : retinaHemiGlow * 0.95 || 0.2
    const earBal = st.part === 'ears' && st.sub === 'balance'
    const balChip = st.part === 'brain' && st.sub === 'balance'
    const reflexPrev = st.part === 'nerves' && st.sub === 'reflex'
    const reflexJump = st.excite && reflexPrev
    const cereOn =
      st.part === 'brain' && (st.sub === 'cerebellum' || st.sub === 'balance' || life.excite > 0.3) ||
      earBal ||
      reflexPrev
    cereMat.userData.mult = cereOn ? 1 : 0.5
    if (cere.current) {
      const sway = balChip || earBal ? 1.35 : reflexPrev ? 1.2 : 1
      const reflexRate = reflexJump ? 6.5 : reflexPrev ? 4.2 : 4
      cere.current.rotation.z = cereOn
        ? Math.sin(life.t * (reflexPrev ? reflexRate : 4)) * 0.08 * (1 + life.excite + (reflexJump ? 0.35 : 0)) * sway
        : 0
      cere.current.scale.setScalar(0.055 * (cereOn ? 1 + 0.15 * Math.sin(life.t * 3) * sway : 1))
    }
    cereMat.emissiveIntensity = balChip || earBal ? 0.35 + 0.2 * Math.sin(life.t * 3) : cereOn ? 0.28 : 0.15
    const sensoryChip = st.part === 'brain' && st.sub === 'sensory'
    const smellPrev = st.part === 'lungs' && st.sub === 'smell'
    const neuralFlash =
      (st.part === 'brain' && st.sub === 'zaps') || (st.part === 'nerves' && st.sub === 'signals')
    mat.emissiveIntensity = sensoryChip || smellPrev
      ? 0.28 + 0.14 * Math.sin(life.t * 3.2)
      : neuralFlash
        ? 0.22 + 0.12 * Math.sin(life.t * 4)
        : 0.12
  })
  const tap = insideTap('brain', 'brain')
  const sensoryTap = insideTap('brain', 'brain', undefined, 'sensory')
  const memTap = insideTap('brain', 'brain', undefined, 'memory')
  const balTap = insideTap('brain', 'brain', undefined, 'balance')
  const hemiTap = insideTap('brain', 'brain', undefined, 'hemispheres')
  const cereTap = insideTap('brain', 'brain', undefined, 'cerebellum')
  const zapTap = insideTap('brain', 'brain', undefined, 'zaps')
  const sparkMat = useMemo(() => sysMat('brain', '#fff3bf', { emissiveIntensity: 0.65 }), [])
  const zaps = useMemo(() => [[-0.18, 0.1, 0.1, 0.1, 0.3, 0.0], [0.2, 0.0, 0.1, -0.1, 0.3, -0.1]], [])
  const zapOn = useStore((s) => s.part === 'brain' && s.sub === 'zaps')
  const sigPrev = useStore((s) => s.part === 'nerves' && s.sub === 'signals')
  const neuralFlash = zapOn || sigPrev
  return (
    <group position={[0, 2.92, -0.1]}>
      <mesh ref={ref} geometry={geo} material={mat} onClick={tap} onPointerOver={hover} onPointerOut={unhover} />
      <mesh ref={hemiL} position={[-0.1, 0.02, 0.05]} scale={[0.14, 0.18, 0.2]} material={hemiLMat} onClick={hemiTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <mesh ref={hemiR} position={[0.11, 0.02, 0.04]} scale={[0.14, 0.18, 0.2]} material={hemiRMat} onClick={hemiTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <mesh ref={mem} position={[-0.12, 0.08, 0.12]} scale={0.045} material={sparkMat} onClick={memTap}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <mesh position={[0.02, 0.1, 0.2]} scale={0.038} material={sparkMat} onClick={sensoryTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <mesh ref={cere} position={[0.08, -0.06, -0.14]} material={cereMat} onClick={cereTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      {zaps.map((z, i) => (
        <group key={i} onClick={zapTap} onPointerOver={hover} onPointerOut={unhover}>
          <Pulses
            poly={[V(z[0], z[1], z[2]), V(z[3], z[4], z[5]), V(-z[0], z[1] - 0.1, -z[2])]}
            count={neuralFlash ? 4 : 2}
            speed={neuralFlash ? 1.05 : 0.8}
            size={neuralFlash ? 0.022 : 0.02}
            color="#fff36b"
            sys="brain"
            phase={i * 0.3}
          />
        </group>
      ))}
    </group>
  )
}

const pancreasPts = [V(-0.1, 1.62, 0.2), V(0.02, 1.58, 0.15), V(-0.14, 1.66, 0.18)]
const insulinBridge = [
  V(-0.1, 1.62, 0.2),
  V(0.08, 1.88, 0.14),
  V(0.22, 2.15, 0.08),
  V(0, 2.84, -0.06),
]

function PlateletFilterLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const plate = part === 'blood' && sub === 'platelets'
  const filt = part === 'kidneys' && (sub === 'filter' || sub === 'nephron')
  const art = part === 'blood' && sub === 'arteries'
  if (!plate && !filt && !art) return null
  const path = [V(0.1, 1.94, 0.14), V(-0.02, 1.74, 0.02), V(-0.16, 1.58, -0.08), V(-0.2, 1.56, -0.08)]
  const jump = excite && plate
  const pressure = [V(-0.2, 1.56, -0.08), V(0.02, 1.72, 0.04), V(0.14, 1.98, 0.02)]
  return (
    <>
      <Pulses
        poly={path}
        count={jump ? 6 : plate || filt ? 5 : 3}
        speed={jump ? 0.28 : plate ? 0.14 : 0.11}
        size={0.013}
        color="#ffd43b"
        sys="immune"
        phase={0.2}
      />
      {filt || art ? (
        <Pulses poly={pressure} count={filt && art ? 5 : 4} speed={0.2 + life.vent * 0.16} size={0.012} color="#ff6b6b" sys="vessels" phase={0.45} />
      ) : null}
    </>
  )
}

function AirwaysCirculationLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const air = part === 'lungs' && sub === 'airways'
  const circ = part === 'heart' && sub === 'circulation'
  if (!air && !circ) return null
  const wind = [V(0, 2.58, -0.02), V(0.04, 2.38, 0.04), V(0.08, 2.12, 0.08), V(0.1, 1.98, 0.12)]
  const pulmLeg = [V(0.1, 1.98, 0.12), V(0.02, 1.92, 0.06), V(-0.12, 1.88, 0.02), V(-0.22, 1.9, 0.0)]
  const spd = 0.14 + life.breath * 0.2
  return (
    <>
      <Pulses poly={wind} count={air || circ ? 5 : 3} speed={spd} size={0.013} color="#b9ecff" sys="air" />
      <Pulses poly={pulmLeg} count={4} speed={spd * 0.9} size={0.012} color="#6eb5ff" sys="vessels" phase={0.35} />
    </>
  )
}

function HemispheresZapsLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const hemi = part === 'brain' && sub === 'hemispheres'
  const zaps = part === 'brain' && sub === 'zaps'
  const sig = part === 'nerves' && sub === 'signals'
  if (!hemi && !zaps && !sig) return null
  const left = [V(-0.1, 2.94, 0.05), V(-0.14, 2.98, 0.1), V(-0.12, 3.02, 0.12)]
  const right = [V(0.11, 2.94, 0.04), V(0.15, 2.98, 0.09), V(0.13, 3.02, 0.11)]
  const flash = zaps || sig
  const spd = flash ? 0.85 : hemi ? 0.42 : 0.32
  return (
    <>
      <Pulses poly={left} count={flash ? 5 : 3} speed={spd} size={flash ? 0.015 : 0.013} color="#fff36b" sys="brain" />
      <Pulses poly={right} count={flash ? 5 : 3} speed={spd} size={flash ? 0.015 : 0.013} color="#fff36b" sys="brain" phase={0.48} />
    </>
  )
}

function BladderAdhLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const bladder = part === 'kidneys' && sub === 'bladder'
  const adh = part === 'kidneys' && sub === 'adh'
  if (!bladder && !adh) return null
  const path = [V(-0.2, 1.54, -0.1), V(-0.1, 1.4, 0.0), V(0, 1.28, 0.06), V(0, 1.22, 0.06)]
  return (
    <Pulses
      poly={path}
      count={bladder && adh ? 6 : bladder || adh ? 5 : 3}
      speed={adh ? 0.11 : 0.09 + life.bladder * 0.06}
      size={0.012}
      color={adh ? '#74c0fc' : '#e8b4f8'}
      sys="kidneys"
      phase={0.25}
    />
  )
}

function GlomerulusCapillaryLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const filterOn = part === 'kidneys' && (sub === 'filter' || sub === 'nephron')
  const capOn = part === 'blood' && sub === 'capillaries'
  if (!filterOn && !capOn) return null
  const path = [V(-0.2, 1.58, -0.08), V(-0.05, 1.65, 0.05), V(0.15, 1.72, 0.1), V(0.28, 1.74, 0.12)]
  return (
    <Pulses poly={path} count={filterOn || capOn ? 4 : 2} speed={filterOn || capOn ? 0.18 : 0.1} size={0.012} color="#ffa8a8" sys="vessels" />
  )
}

function NephronCapillaryNutrientLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const capOn = part === 'blood' && sub === 'capillaries'
  const nephOn = part === 'kidneys' && (sub === 'nephron' || sub === 'filter')
  if (!capOn && !nephOn) return null
  const wastePath = [V(0.28, 1.74, 0.12), V(0.08, 1.62, 0.06), V(-0.1, 1.6, -0.02), V(-0.2, 1.58, -0.08)]
  const jump = excite && (capOn || nephOn)
  return (
    <Pulses
      poly={wastePath}
      count={jump ? 6 : 3}
      speed={jump ? 0.42 + life.excite * 0.22 : 0.09}
      size={jump ? 0.014 : 0.011}
      color={jump ? '#69db7c' : '#8ce99a'}
      sys="vessels"
      phase={0.35}
    />
  )
}

function RibSpineStackRecallLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const ribs = part === 'bones' && sub === 'ribs'
  const spine = part === 'bones' && sub === 'spine'
  if (!ribs && !spine) return null
  const stack = [V(0, 2.02, 0.19), V(0, 1.85, -0.04), V(0, 1.55, -0.07), V(0, 1.35, -0.06)]
  const spd = 0.12 + life.breath * 0.18
  return (
    <>
      <Pulses poly={stack} count={ribs && spine ? 6 : 5} speed={spd} size={0.013} color="#e3f9ff" sys="ribs" />
      <Pulses poly={stack} count={4} speed={spd * 0.95} size={0.012} color="#ffe066" sys="spine" phase={0.28} />
    </>
  )
}

function RibsMemoryCageRecallLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const ribs = part === 'bones' && sub === 'ribs'
  const mem = part === 'brain' && sub === 'memory'
  if (!ribs && !mem) return null
  const cage = [V(0, 2.02, 0.19), V(0, 2.35, -0.02), V(-0.06, 2.72, 0.02), V(-0.1, 2.96, 0.05)]
  const mid = life.breath > 0.48 && life.breath < 0.58
  const spd = 0.14 + life.breath * 0.2 + (mid ? 0.05 : 0)
  return (
    <>
      <Pulses poly={cage} count={ribs && mem ? 7 : 6} speed={spd} size={0.013} color="#e3f9ff" sys="ribs" />
      <Pulses poly={cage} count={5} speed={spd * 0.94} size={0.012} color="#fff3bf" sys="brain" phase={0.32} />
    </>
  )
}

function RibAirwayLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const ribs = part === 'bones' && sub === 'ribs'
  const air = part === 'lungs' && sub === 'airways'
  if (!ribs && !air) return null
  const path = [V(0, 2.02, 0.19), V(0, 2.22, 0.08), V(0, 2.42, -0.01), V(0, 2.52, -0.01)]
  const cage = [V(-0.22, 2.12, 0.14), V(-0.08, 2.28, 0.1), V(0, 2.38, 0.02), V(0.08, 2.28, 0.1), V(0.22, 2.12, 0.14)]
  const spd = 0.12 + life.breath * 0.22
  return (
    <>
      <Pulses poly={path} count={ribs || air ? 6 : 4} speed={spd} size={0.013} color="#b9ecff" sys="air" />
      <Pulses poly={cage} count={ribs || air ? 5 : 3} speed={spd * (life.breath > 0.55 ? 1.05 : 0.92)} size={0.012} color="#e3f9ff" sys="ribs" phase={0.25} />
    </>
  )
}

function BilePancreasLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const bile = part === 'tummy' && sub === 'bile'
  const panc = part === 'tummy' && sub === 'pancreas'
  if (!bile && !panc) return null
  const path = [V(-0.18, 1.68, 0.12), V(-0.14, 1.64, 0.14), V(-0.1, 1.62, 0.2), V(0.02, 1.58, 0.15)]
  const duo = [V(0.02, 1.58, 0.15), V(0.04, 1.56, 0.1), V(0.06, 1.54, 0.08)]
  const team = bile || panc
  return (
    <>
      <Pulses poly={path} count={team ? 6 : 4} speed={bile ? 0.17 : panc ? 0.14 : 0.11} size={0.013} color="#ffe066" sys="gut" />
      <Pulses poly={duo} count={team ? 5 : 3} speed={0.15} size={0.012} color="#ffd43b" sys="hormones" phase={0.25} />
      {team ? <Pulses poly={pancreasPts} count={4} speed={0.12} size={0.011} color="#fff3bf" sys="gut" phase={0.5} /> : null}
    </>
  )
}

function StomachBileLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const stomach = part === 'tummy' && sub === 'stomach'
  const bile = part === 'tummy' && sub === 'bile'
  const liver = part === 'tummy' && sub === 'liver'
  if (!stomach && !bile && !liver) return null
  const path = [V(-0.18, 1.68, 0.12), V(-0.1, 1.64, 0.1), V(-0.02, 1.58, 0.08), V(0.04, 1.56, 0.06)]
  return (
    <Pulses
      poly={path}
      count={bile ? 5 : stomach ? 4 : 2}
      speed={bile ? 0.18 : stomach ? 0.12 : 0.08}
      size={0.013}
      color="#ffe066"
      sys="gut"
    />
  )
}

function SkullZapsLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const skull = part === 'bones' && sub === 'skull'
  const zaps = part === 'brain' && sub === 'zaps'
  const sig = part === 'nerves' && sub === 'signals'
  if (!skull && !zaps && !sig) return null
  const crest = [V(0, 2.86, -0.06), V(0.04, 2.9, -0.02), V(0.02, 2.92, 0.04)]
  const flash = zaps || sig
  return (
    <>
      <Pulses poly={crest} count={flash ? 6 : skull ? 5 : 3} speed={flash ? 0.78 : skull ? 0.34 : 0.28} size={flash ? 0.015 : 0.012} color="#fff36b" sys="nerves" phase={0.06} />
      {skull || flash ? (
        <Pulses poly={[V(-0.06, 2.88, -0.04), V(-0.04, 2.9, 0.0)]} count={3} speed={0.42} size={0.011} color="#ffe066" sys="brain" phase={0.4} />
      ) : null}
    </>
  )
}

function SkullMemoryHelmetRecallLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const skull = part === 'bones' && sub === 'skull'
  const mem = part === 'brain' && sub === 'memory'
  if (!skull && !mem) return null
  const recall = [V(0, 2.86, -0.06), V(-0.06, 2.92, 0.02), V(-0.12, 3.0, 0.1)]
  return (
    <>
      <Pulses poly={recall} count={skull && mem ? 6 : 5} speed={mem ? 0.15 : 0.11} size={0.012} color="#fff3bf" sys="brain" />
      <Pulses poly={recall} count={4} speed={0.12} size={0.011} color="#fff0c0" sys="limbBones" phase={0.4} />
    </>
  )
}

function SkullHemispheresHelmetSplitLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const skull = part === 'bones' && sub === 'skull'
  const hemi = part === 'brain' && sub === 'hemispheres'
  if (!skull && !hemi) return null
  const left = [V(-0.12, 2.98, 0.1), V(-0.1, 2.9, -0.04), V(-0.08, 2.86, -0.06)]
  const right = [V(0.11, 2.94, 0.04), V(0.08, 2.88, -0.05), V(0.06, 2.86, -0.06)]
  return (
    <>
      <Pulses poly={left} count={skull && hemi ? 5 : 4} speed={0.14} size={0.012} color="#ff9ecf" sys="brain" />
      <Pulses poly={right} count={4} speed={0.14} size={0.012} color="#9ecbff" sys="brain" phase={0.5} />
    </>
  )
}

function SkullBrainLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const skull = part === 'bones' && sub === 'skull'
  const hemi = part === 'brain' && sub === 'hemispheres'
  const mem = part === 'brain' && sub === 'memory'
  const brainRoot = part === 'brain' && !sub
  if (!skull && !hemi && !brainRoot && !mem) return null
  const path = [V(0, 2.86, -0.06), V(0, 2.92, -0.08), V(0.02, 2.98, 0.02)]
  const memPath = [V(0, 2.86, -0.06), V(-0.08, 2.94, 0.04), V(-0.12, 3.0, 0.1)]
  return (
    <>
      <Pulses poly={path} count={hemi || brainRoot ? 4 : 3} speed={hemi ? 0.16 : 0.11} size={0.012} color="#ff9ecf" sys="brain" />
      {mem || skull ? (
        <Pulses poly={memPath} count={mem ? 5 : 3} speed={mem ? 0.14 : 0.1} size={0.012} color="#fff3bf" sys="brain" phase={0.35} />
      ) : null}
    </>
  )
}

function AdrenalAirwayLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const adrenal = part === 'hormones' && (sub === 'stress' || sub === 'adrenal')
  const air = part === 'lungs' && sub === 'airways'
  if (!adrenal && !air) return null
  const path = [V(-0.21, 1.54, -0.08), V(0.05, 2.15, 0.02), V(0, 2.35, 0.08), V(0, 2.55, -0.01)]
  const jump = excite && adrenal
  return (
    <Pulses poly={path} count={jump ? 6 : adrenal ? 4 : 3} speed={jump ? 0.38 + life.excite * 0.2 : 0.16} size={0.013} color="#e599f7" sys="air" />
  )
}

function JointsSmoothLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const joints = part === 'bones' && sub === 'joints'
  const smooth = part === 'muscles' && sub === 'smooth'
  if (!joints && !smooth) return null
  const path = [V(0.2, 1.22, 0.04), V(0.12, 1.38, 0.12), V(0.04, 1.52, 0.18), V(0, 1.58, 0.2)]
  return (
    <Pulses poly={path} count={joints ? 4 : 3} speed={joints ? 0.14 : 0.1} size={0.012} color="#74ffea" sys="muscles" />
  )
}

function SpineMemoryCanalRecallLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const spine = part === 'bones' && sub === 'spine'
  const mem = part === 'brain' && sub === 'memory'
  if (!spine && !mem) return null
  const canal = [V(0, 2.35, -0.04), V(0, 2.1, -0.06), V(0, 1.75, -0.08), V(0, 1.5, -0.06)]
  const jump = excite && mem
  return (
    <>
      <Pulses poly={canal} count={spine && mem ? 6 : 5} speed={jump ? 0.48 : mem ? 0.22 : 0.16} size={0.012} color="#fff3bf" sys="brain" />
      <Pulses poly={canal} count={4} speed={0.14} size={0.011} color="#ffe066" sys="spine" phase={0.35} />
    </>
  )
}

function SpineSpinalLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const spine = part === 'bones' && sub === 'spine'
  const spinal = part === 'nerves' && (sub === 'spinal' || sub === 'myelin')
  if (!spine && !spinal) return null
  const path = [V(0, 2.35, 0.0), V(0, 2.1, -0.06), V(0, 1.8, -0.08), V(0, 1.45, -0.07)]
  return (
    <Pulses poly={path} count={spinal ? 5 : 3} speed={spinal ? 0.22 : 0.12} size={0.012} color="#ffe066" sys="nerves" />
  )
}

function ValveCirculationLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const valves = part === 'heart' && sub === 'valves'
  const circ = part === 'heart' && sub === 'circulation'
  if (!valves && !circ) return null
  const systemic = [V(0.04, 1.98, 0.1), V(0.1, 2.04, 0.07), V(0.16, 2.1, 0.05), V(0.14, 2.12, 0.04)]
  const lub = 0.24 + life.vent * 0.36
  return (
    <>
      <Pulses poly={systemic} count={valves && circ ? 6 : 5} speed={lub} size={0.014} color="#ff5d7a" sys="heart" />
      <Pulses poly={[V(0.02, 1.99, 0.11), V(0.04, 1.98, 0.1)]} count={3} speed={lub * 1.06} size={0.013} color="#ffd8a8" sys="heart" phase={0.14} />
    </>
  )
}

function MemoryHemispheresLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const sound = useStore((s) => s.sound)
  const mem = part === 'brain' && sub === 'memory'
  const hemi = part === 'brain' && sub === 'hemispheres'
  if (!mem && !hemi) return null
  const spark = [V(-0.12, 2.98, 0.1), V(-0.1, 2.94, 0.05)]
  const left = [V(-0.12, 2.98, 0.1), V(-0.11, 2.96, 0.06), V(-0.1, 2.94, 0.05)]
  const right = [V(-0.08, 2.98, 0.1), V(0.02, 2.96, 0.05), V(0.11, 2.94, 0.04)]
  const cross = [V(-0.1, 2.94, 0.05), V(-0.02, 2.96, 0.05), V(0.11, 2.94, 0.04)]
  const jump = excite && (mem || hemi)
  const recall = mem || hemi
  return (
    <>
      {mem ? <Pulses poly={spark} count={jump ? 4 : 3} speed={jump ? 0.55 : 0.32} size={0.012} color="#fff3bf" sys="brain" /> : null}
      <Pulses poly={left} count={jump ? 5 : recall ? 4 : 3} speed={jump ? 0.48 : sound ? 0.38 : 0.28} size={0.012} color="#ff9ecf" sys="brain" phase={0.1} />
      <Pulses poly={right} count={jump ? 5 : recall ? 4 : 3} speed={jump ? 0.48 : sound ? 0.38 : 0.28} size={0.012} color="#9ecbff" sys="brain" phase={0.52} />
      {recall ? (
        <Pulses poly={cross} count={jump ? 4 : 3} speed={0.26} size={0.011} color="#fff3bf" sys="brain" phase={0.35} />
      ) : null}
    </>
  )
}

function ValvePacemakerLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const valves = part === 'heart' && sub === 'valves'
  const pace = part === 'heart' && sub === 'pacemaker'
  if (!valves && !pace) return null
  const saToValve = [V(-0.11, 2.02, 0.12), V(-0.05, 2.0, 0.13), V(0.0, 1.99, 0.11), V(0.04, 1.98, 0.1)]
  const dub = 0.22 + life.vent * 0.4 + life.atria * 0.08
  return (
    <>
      <Pulses poly={saToValve} count={valves && pace ? 5 : 4} speed={dub} size={0.014} color="#ffe066" sys="nerves" phase={0.05} />
      <Pulses poly={[V(0.04, 1.98, 0.1), V(0.02, 2.0, 0.11)]} count={3} speed={dub * 1.12} size={0.013} color="#ffd8a8" sys="heart" phase={0.18} />
    </>
  )
}

function PacemakerValvesDubPhaseLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const valves = part === 'heart' && sub === 'valves'
  const pace = part === 'heart' && sub === 'pacemaker'
  if (!valves && !pace) return null
  const lub = [V(-0.11, 2.02, 0.12), V(-0.07, 2.04, 0.1), V(-0.05, 2.05, 0.09)]
  const dub = [V(0.04, 1.98, 0.1), V(0.08, 2.0, 0.08), V(0.1, 2.02, 0.06)]
  const lubSpd = 0.24 + life.atria * 0.42
  const dubSpd = 0.2 + life.vent * 0.44
  return (
    <>
      <Pulses poly={lub} count={valves && pace ? 5 : 4} speed={lubSpd} size={0.013} color="#ffe066" sys="nerves" phase={0.04} />
      <Pulses poly={dub} count={4} speed={dubSpd} size={0.013} color="#ffd8a8" sys="heart" phase={0.58} />
    </>
  )
}

function RibAtriaCageFillLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const ribs = part === 'bones' && sub === 'ribs'
  const atria = part === 'heart' && sub === 'atria'
  if (!ribs && !atria) return null
  const fill = [V(0, 2.12, 0.18), V(-0.03, 2.09, 0.12), V(-0.05, 2.06, 0.09), V(-0.06, 2.06, 0.08)]
  const spd = 0.14 + life.breath * 0.22 + life.atria * 0.14
  return (
    <>
      <Pulses poly={fill} count={ribs && atria ? 6 : 5} speed={spd} size={0.013} color="#fff0c0" sys="ribs" />
      <Pulses poly={fill} count={4} speed={spd * 1.05} size={0.012} color="#ff9ab8" sys="heart" phase={0.3} />
    </>
  )
}

function StressCardiacLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const stress = part === 'hormones' && (sub === 'stress' || sub === 'adrenal')
  const cardiac = part === 'muscles' && sub === 'cardiac'
  const jump = excite && (stress || cardiac)
  if (!stress && !cardiac && !jump) return null
  const path = [V(0.08, 2.05, 0.18), V(0.1, 1.92, 0.2), V(0.1, 1.78, 0.22)]
  const spd = jump ? 0.5 + life.excite * 0.35 + life.vent * 0.2 : stress ? 0.18 : 0.14
  return (
    <>
      <Pulses poly={path} count={jump ? 7 : stress || cardiac ? 4 : 2} speed={spd} size={jump ? 0.016 : 0.013} color="#ff6b8a" sys="heart" />
      {jump ? (
        <Pulses poly={path} count={5} speed={spd * 1.08} size={0.014} color="#ff5d7a" sys="muscles" phase={0.42} />
      ) : null}
    </>
  )
}

function CirculationPulmonaryLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const circ = part === 'heart' && sub === 'circulation'
  const pulm = part === 'blood' && sub === 'pulmonary'
  if (!circ && !pulm) return null
  const lungLoop = [V(0.06, 1.95, 0.14), V(-0.12, 2.05, 0.08), V(-0.26, 1.88, 0.04), V(-0.22, 1.9, 0.0)]
  const bodyLoop = [V(0.1, 1.98, 0.1), V(0.16, 2.05, 0.06), V(0.14, 2.12, 0.04)]
  const breathSpd = 0.16 + life.breath * 0.14 + life.vent * 0.1
  return (
    <>
      <Pulses poly={lungLoop} count={circ || pulm ? 5 : 3} speed={breathSpd} size={0.013} color="#4d8dff" sys="vessels" />
      <Pulses poly={bodyLoop} count={4} speed={breathSpd * 0.92} size={0.012} color="#ff6b6b" sys="heart" phase={0.35} />
    </>
  )
}

function CerebellumReflexLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const cere = part === 'brain' && sub === 'cerebellum'
  const reflex = part === 'nerves' && sub === 'reflex'
  const armMove = part === 'arm' && (sub === 'muscles' || sub === 'nerves')
  if (!cere && !reflex && !armMove) return null
  const path = [V(0.06, 2.84, -0.22), V(0.22, 2.48, 0.02), V(0.4, 2.15, 0.06), V(0.48, 1.62, 0.12)]
  const jump = excite && (reflex || cere || armMove)
  return (
    <Pulses
      poly={path}
      count={jump ? 6 : cere || reflex ? 4 : 3}
      speed={jump ? 1.65 + life.excite * 0.4 : reflex ? 0.95 : cere ? 0.26 : 0.18}
      size={jump ? 0.015 : 0.013}
      color="#b197fc"
      sys="brain"
      phase={0.1}
    />
  )
}

function PacemakerVentricleLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const pace = part === 'heart' && sub === 'pacemaker'
  const vent = part === 'heart' && sub === 'ventricles'
  if (!pace && !vent) return null
  const saToVent = [V(-0.11, 2.02, 0.12), V(-0.07, 1.99, 0.15), V(-0.02, 1.97, 0.17), V(0.06, 1.96, 0.14)]
  const lub = 0.28 + life.vent * 0.32 + life.atria * 0.12
  return (
    <>
      <Pulses poly={saToVent} count={pace && vent ? 6 : pace || vent ? 5 : 3} speed={lub} size={0.015} color="#ffe066" sys="nerves" />
      <Pulses poly={[V(0.06, 1.96, 0.14), V(0.1, 1.98, 0.1), V(0.12, 1.99, 0.08)]} count={4} speed={lub * 1.05} size={0.014} color="#ff5d7a" sys="heart" phase={0.12} />
    </>
  )
}

function NephronAdhTubuleRingLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const neph = part === 'kidneys' && sub === 'nephron'
  const adh = part === 'kidneys' && sub === 'adh'
  if (!neph && !adh) return null
  const tubule = [V(-0.2, 1.52, -0.08), V(-0.16, 1.6, 0.02), V(-0.12, 1.66, 0.1), V(-0.08, 1.7, 0.14)]
  const spd = 0.13 + life.bladder * 0.12 + (adh ? 0.05 : 0)
  return (
    <>
      <Pulses poly={tubule} count={neph && adh ? 6 : 5} speed={spd} size={0.012} color="#74c0fc" sys="kidneys" />
      <Pulses poly={tubule} count={4} speed={spd * 0.9} size={0.011} color="#63e6be" sys="kidneys" phase={0.48} />
    </>
  )
}

function NephronAdhReclaimLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const neph = part === 'kidneys' && sub === 'nephron'
  const adh = part === 'kidneys' && sub === 'adh'
  if (!neph && !adh) return null
  const path = [V(-0.2, 1.52, -0.08), V(-0.16, 1.58, 0.04), V(-0.1, 1.66, 0.14), V(-0.06, 1.72, 0.18)]
  return (
    <Pulses poly={path} count={neph && adh ? 6 : neph || adh ? 5 : 3} speed={adh ? 0.18 : 0.14} size={0.012} color="#74c0fc" sys="kidneys" phase={0.25} />
  )
}

function NephronAdhTubuleReclaimLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const neph = part === 'kidneys' && sub === 'nephron'
  const adh = part === 'kidneys' && sub === 'adh'
  if (!neph && !adh) return null
  const tubule = [V(-0.2, 1.52, -0.08), V(-0.17, 1.58, 0.0), V(-0.14, 1.64, 0.08), V(-0.1, 1.68, 0.12), V(-0.06, 1.72, 0.16)]
  const reclaim = life.bladder < 0.45 && life.vent > 0.4
  const spd = 0.12 + life.bladder * 0.08 + (reclaim ? 0.08 : 0) + (adh ? 0.04 : 0)
  return (
    <>
      <Pulses poly={tubule} count={neph && adh ? 7 : 6} speed={spd} size={0.012} color="#63e6be" sys="kidneys" />
      <Pulses poly={tubule} count={5} speed={spd * 0.92} size={0.011} color="#74c0fc" sys="kidneys" phase={0.46} />
    </>
  )
}

function FilterNephronPressureCoilLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const filt = part === 'kidneys' && sub === 'filter'
  const neph = part === 'kidneys' && sub === 'nephron'
  if (!filt && !neph) return null
  const coil = [V(-0.2, 1.56, -0.08), V(-0.18, 1.64, 0.02), V(-0.14, 1.7, 0.1), V(-0.1, 1.74, 0.14)]
  const spd = 0.16 + life.vent * 0.24
  return (
    <>
      <Pulses poly={coil} count={filt && neph ? 6 : 5} speed={spd} size={0.013} color="#c678dd" sys="kidneys" />
      <Pulses poly={coil} count={4} speed={spd * 1.05} size={0.012} color="#ff6b6b" sys="vessels" phase={0.28} />
    </>
  )
}

function AdhFilterCoilRingLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const filt = part === 'kidneys' && sub === 'filter'
  const adh = part === 'kidneys' && sub === 'adh'
  if (!filt && !adh) return null
  const ring = [V(-0.2, 1.56, -0.08), V(-0.17, 1.64, 0.0), V(-0.13, 1.7, 0.08), V(-0.1, 1.74, 0.12)]
  const spd = 0.14 + life.vent * 0.16 + life.bladder * 0.1
  return (
    <>
      <Pulses poly={ring} count={filt && adh ? 6 : 5} speed={spd} size={0.013} color="#c678dd" sys="kidneys" />
      <Pulses poly={ring} count={4} speed={spd * 0.9} size={0.011} color="#74c0fc" sys="kidneys" phase={0.5} />
    </>
  )
}

function AdhFilterReclaimCoilLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const filt = part === 'kidneys' && sub === 'filter'
  const adh = part === 'kidneys' && sub === 'adh'
  if (!filt && !adh) return null
  const coil = [V(-0.2, 1.56, -0.08), V(-0.18, 1.62, 0.02), V(-0.15, 1.66, 0.08), V(-0.12, 1.7, 0.12), V(-0.1, 1.74, 0.14)]
  const reclaim = life.vent > 0.42 && life.bladder < 0.48
  const spd = 0.13 + life.vent * 0.18 + (reclaim ? 0.06 : 0) + life.bladder * 0.06
  return (
    <>
      <Pulses poly={coil} count={filt && adh ? 7 : 6} speed={spd} size={0.013} color="#74c0fc" sys="kidneys" />
      <Pulses poly={coil} count={5} speed={spd * 0.92} size={0.012} color="#c678dd" sys="kidneys" phase={0.44} />
    </>
  )
}

function FilterAdhCoachRingLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const filt = part === 'kidneys' && sub === 'filter'
  const adh = part === 'kidneys' && sub === 'adh'
  if (!filt && !adh) return null
  const ring = [V(-0.2, 1.56, -0.08), V(-0.18, 1.62, 0.02), V(-0.14, 1.68, 0.1), V(-0.1, 1.72, 0.14)]
  const spd = 0.13 + life.bladder * 0.1 + (adh ? 0.06 : 0)
  return (
    <>
      <Pulses poly={ring} count={filt && adh ? 6 : 5} speed={spd} size={0.012} color="#c678dd" sys="kidneys" />
      <Pulses poly={ring} count={4} speed={spd * 0.9} size={0.011} color="#74c0fc" sys="kidneys" phase={0.48} />
    </>
  )
}

function AdhNephronReclaimCoachLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const neph = part === 'kidneys' && sub === 'nephron'
  const adh = part === 'kidneys' && sub === 'adh'
  const filter = part === 'kidneys' && sub === 'filter'
  if (!neph && !adh && !filter) return null
  const coach = [V(-0.22, 1.48, -0.1), V(-0.18, 1.55, -0.02), V(-0.14, 1.62, 0.06), V(-0.1, 1.68, 0.12)]
  const spd = 0.12 + life.bladder * 0.08 + (adh ? 0.05 : 0)
  return (
    <>
      <Pulses poly={coach} count={neph && adh ? 5 : 4} speed={spd} size={0.012} color="#74c0fc" sys="kidneys" />
      <Pulses poly={coach} count={3} speed={spd * 0.88} size={0.011} color="#63e6be" sys="kidneys" phase={0.5} />
    </>
  )
}

function HemispheresSpinalLRHighwayLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const hemi = part === 'brain' && sub === 'hemispheres'
  const spinal = part === 'nerves' && (sub === 'spinal' || sub === 'myelin')
  const sig = part === 'nerves' && sub === 'signals'
  if (!hemi && !spinal && !sig) return null
  const left = [V(-0.12, 2.98, 0.1), V(-0.08, 2.7, -0.02), V(-0.04, 2.45, -0.06), V(0, 2.28, -0.04)]
  const right = [V(0.11, 2.94, 0.04), V(0.06, 2.65, -0.03), V(0.03, 2.42, -0.07), V(0, 2.28, -0.04)]
  const spd = hemi ? 0.28 : spinal ? 0.22 : 0.18
  return (
    <>
      <Pulses poly={left} count={hemi && spinal ? 5 : 4} speed={spd} size={0.012} color="#ff9ecf" sys="brain" phase={0.1} />
      <Pulses poly={right} count={hemi && spinal ? 5 : 4} speed={spd} size={0.012} color="#9ecbff" sys="brain" phase={0.52} />
    </>
  )
}

function ReflexSpinalLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const reflex = part === 'nerves' && sub === 'reflex'
  const spinal = part === 'nerves' && (sub === 'spinal' || sub === 'myelin')
  const spine = part === 'bones' && sub === 'spine'
  if (!reflex && !spinal && !spine) return null
  const arc = [V(0.48, 1.62, 0.12), V(0.22, 1.88, -0.04), V(0.08, 2.05, -0.08), V(0, 2.28, -0.04), V(0, 2.4, 0.0)]
  const jump = excite && reflex
  return (
    <Pulses
      poly={arc}
      count={jump ? 7 : reflex ? 5 : spinal ? 4 : 3}
      speed={jump ? 2.2 : reflex ? 1.2 : spinal ? 0.22 : 0.14}
      size={reflex ? 0.015 : 0.012}
      color="#ffec99"
      sys="nerves"
      phase={0.15}
    />
  )
}

function PacemakerStressLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const pace = part === 'heart' && sub === 'pacemaker'
  const stress = part === 'hormones' && (sub === 'stress' || sub === 'adrenal')
  const jump = excite && (pace || stress)
  if (!pace && !stress && !jump) return null
  const path = [V(-0.11, 2.08, 0.12), V(-0.08, 2.35, 0.02), V(-0.04, 2.72, -0.04)]
  return (
    <Pulses poly={path} count={jump ? 7 : pace ? 4 : 2} speed={jump ? 0.55 + life.excite * 0.35 : 0.2} size={jump ? 0.016 : 0.013} color="#fff36b" sys="nerves" />
  )
}

function StressHeartLungLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const stress = part === 'hormones' && (sub === 'stress' || sub === 'adrenal')
  const heart = part === 'heart'
  const lung = part === 'lungs'
  const jump = excite && (stress || heart || lung)
  if (!stress && !jump) return null
  const heartPath = [V(0.1, 1.98, 0.2), V(0.12, 2.1, 0.14), V(0.08, 2.02, 0.1)]
  const lungPath = [V(0.1, 1.98, 0.18), V(0.22, 1.82, 0.06), V(0.28, 1.76, 0.06)]
  return (
    <>
      <Pulses poly={heartPath} count={jump ? 6 : 3} speed={jump ? 0.45 + life.excite * 0.3 : 0.14} size={0.013} color="#ff6b8a" sys="heart" />
      <Pulses poly={lungPath} count={jump ? 5 : 3} speed={jump ? 0.4 + life.breath * 0.25 : 0.12} size={0.013} color="#ff9ab8" sys="lungs" />
    </>
  )
}

function RibDiaphragmLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const ribs = part === 'bones' && sub === 'ribs'
  const diaph = part === 'lungs' && sub === 'diaphragm'
  if (!ribs && !diaph) return null
  const path = [V(0, 2.12, 0.18), V(0, 1.95, 0.12), V(0, 1.68, 0.06)]
  return (
    <Pulses
      poly={path}
      count={ribs ? 4 : 3}
      speed={0.14 + life.breath * 0.18}
      size={0.013}
      color="#fff0c0"
      sys="ribs"
    />
  )
}

function BileLiverLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const bile = part === 'tummy' && sub === 'bile'
  const liver = part === 'tummy' && sub === 'liver'
  if (!bile && !liver) return null
  const path = [V(-0.18, 1.68, 0.12), V(-0.14, 1.7, 0.08), V(-0.08, 1.72, 0.02)]
  return (
    <Pulses poly={path} count={bile ? 4 : 2} speed={bile ? 0.16 : 0.09} size={0.013} color="#ffe066" sys="gut" />
  )
}

function BalanceEarBrainLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const brain = part === 'brain' && sub === 'balance'
  const cere = part === 'brain' && sub === 'cerebellum'
  const ear = part === 'ears' && sub === 'balance'
  if (!brain && !ear && !cere) return null
  const path = [V(0.08, 2.86, -0.24), V(-0.12, 2.87, -0.16), V(-0.3, 2.86, -0.08)]
  const jump = excite && (brain || ear || cere)
  return (
    <Pulses
      poly={path}
      count={jump ? 6 : brain || cere ? 4 : 3}
      speed={jump ? 0.34 + life.excite * 0.2 : 0.2 + life.excite * 0.1}
      size={jump ? 0.015 : 0.013}
      color="#b197fc"
      sys="brain"
    />
  )
}

function RetinaHemispheresLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const retina = part === 'eye' && sub === 'retina'
  const hemi = part === 'brain' && sub === 'hemispheres'
  if (!retina && !hemi) return null
  const optic = [V(-0.38, 2.78, 0.18), V(-0.28, 2.84, 0.12), V(-0.2, 2.88, 0.08)]
  const left = [V(-0.2, 2.88, 0.08), V(-0.14, 2.92, 0.06), V(-0.1, 2.94, 0.05)]
  const right = [V(-0.18, 2.88, 0.08), V(0.02, 2.92, 0.05), V(0.11, 2.94, 0.04)]
  const jump = excite && (retina || hemi)
  const steady = retina || hemi
  return (
    <>
      <Pulses poly={optic} count={jump ? 7 : steady ? 5 : 3} speed={jump ? 0.65 : steady ? 0.34 : 0.26} size={0.013} color="#fff3bf" sys="nerves" />
      <Pulses poly={left} count={jump ? 6 : 4} speed={jump ? 0.52 : 0.3} size={0.012} color="#ff9ecf" sys="brain" phase={0.12} />
      <Pulses poly={right} count={jump ? 6 : 4} speed={jump ? 0.52 : 0.3} size={0.012} color="#9ecbff" sys="brain" phase={0.54} />
    </>
  )
}

function RibCirculationLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const ribs = part === 'bones' && sub === 'ribs'
  const circ = part === 'heart' && sub === 'circulation'
  if (!ribs && !circ) return null
  const path = [V(0, 2.06, 0.19), V(0.04, 2.02, 0.15), V(0.08, 1.99, 0.12), V(0.1, 1.98, 0.1)]
  const spd = 0.18 + life.vent * 0.28 + life.breath * 0.12
  return (
    <>
      <Pulses poly={path} count={ribs && circ ? 6 : 5} speed={spd} size={0.013} color="#ff6b8a" sys="heart" />
      <Pulses poly={path} count={4} speed={spd * 0.88} size={0.012} color="#fff0c0" sys="ribs" phase={0.32} />
    </>
  )
}

function VentricleRibsCagePumpLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const vent = part === 'heart' && sub === 'ventricles'
  const ribs = part === 'bones' && sub === 'ribs'
  if (!vent && !ribs) return null
  const cage = [V(0, 2.1, 0.19), V(0.02, 2.04, 0.17), V(0.04, 1.99, 0.14), V(0.06, 1.96, 0.14)]
  const spd = 0.22 + life.vent * 0.36 + life.breath * 0.08
  return (
    <>
      <Pulses poly={cage} count={vent && ribs ? 6 : 5} speed={spd} size={0.014} color="#ff5d7a" sys="heart" />
      <Pulses poly={cage} count={4} speed={spd * 0.9} size={0.013} color="#fff0c0" sys="ribs" phase={0.28} />
    </>
  )
}

function CirculationRibsSternumPumpLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const ribs = part === 'bones' && sub === 'ribs'
  const circ = part === 'heart' && sub === 'circulation'
  if (!ribs && !circ) return null
  const sternum = [V(0, 2.2, 0.2), V(0, 2.14, 0.19), V(0, 2.08, 0.18), V(0, 2.02, 0.16)]
  const spd = 0.2 + life.vent * 0.34 + life.breath * 0.1
  return (
    <>
      <Pulses poly={sternum} count={ribs && circ ? 6 : 5} speed={spd} size={0.014} color="#ff5d7a" sys="heart" />
      <Pulses poly={sternum} count={4} speed={spd * 0.92} size={0.013} color="#fff0c0" sys="ribs" phase={0.22} />
    </>
  )
}

function VentricleCirculationSurgeEchoLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const vent = part === 'heart' && sub === 'ventricles'
  const circ = part === 'heart' && sub === 'circulation'
  if (!vent && !circ) return null
  const surge = [V(0.06, 1.96, 0.14), V(0.1, 1.98, 0.1), V(0.14, 2.06, 0.06), V(0.12, 2.1, 0.04)]
  const spd = 0.22 + life.vent * 0.4 + life.breath * 0.08
  return (
    <>
      <Pulses poly={surge} count={vent && circ ? 6 : 5} speed={spd} size={0.014} color="#ff5d7a" sys="heart" />
      <Pulses poly={surge} count={4} speed={spd * 0.94} size={0.013} color="#6eb5ff" sys="heart" phase={0.26} />
    </>
  )
}

function VentricleCirculationVentReturnLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const vent = part === 'heart' && sub === 'ventricles'
  const circ = part === 'heart' && sub === 'circulation'
  if (!vent && !circ) return null
  const ret = [V(0.12, 2.1, 0.04), V(0.08, 2.04, 0.08), V(0.02, 1.98, 0.12), V(-0.04, 1.96, 0.14), V(-0.1, 2.02, 0.1)]
  const spd = 0.16 + life.atria * 0.32 + (1 - life.vent) * 0.14 + life.breath * 0.1
  return (
    <>
      <Pulses poly={ret} count={vent && circ ? 7 : 6} speed={spd} size={0.013} color="#6eb5ff" sys="heart" />
      <Pulses poly={ret} count={5} speed={spd * 1.04} size={0.012} color="#ff5d7a" sys="heart" phase={0.3} />
    </>
  )
}

function CirculationVentricleSurgeReturnLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const circ = part === 'heart' && sub === 'circulation'
  const vent = part === 'heart' && sub === 'ventricles'
  if (!circ && !vent) return null
  const surge = [V(0.14, 2.08, 0.06), V(0.1, 2.0, 0.1), V(0.04, 1.97, 0.13), V(-0.02, 1.96, 0.14)]
  const spd = 0.2 + life.vent * 0.34 + life.atria * 0.2 + life.breath * 0.08
  return (
    <>
      <Pulses poly={surge} count={circ && vent ? 7 : 6} speed={spd} size={0.014} color="#ff5d7a" sys="heart" />
      <Pulses poly={surge} count={5} speed={spd * 0.96} size={0.013} color="#6eb5ff" sys="heart" phase={0.26} />
    </>
  )
}

function NephronFilterPressureCoilLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const neph = part === 'kidneys' && sub === 'nephron'
  const filt = part === 'kidneys' && sub === 'filter'
  if (!neph && !filt) return null
  const coil = [V(-0.2, 1.54, -0.08), V(-0.18, 1.62, 0.02), V(-0.15, 1.68, 0.1), V(-0.12, 1.72, 0.13), V(-0.08, 1.74, 0.14)]
  const spd = 0.15 + life.vent * 0.28
  return (
    <>
      <Pulses poly={coil} count={neph && filt ? 7 : 6} speed={spd} size={0.013} color="#63e6be" sys="kidneys" />
      <Pulses poly={coil} count={4} speed={spd * 1.06} size={0.012} color="#ff6b6b" sys="vessels" phase={0.32} />
    </>
  )
}

function SpineMemoryCanalRecallNestLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const spine = part === 'bones' && sub === 'spine'
  const mem = part === 'brain' && sub === 'memory'
  if (!spine && !mem) return null
  const canal = [V(0, 2.28, -0.04), V(0, 2.05, -0.06), V(0, 1.78, -0.08), V(0, 1.55, -0.07)]
  const spd = 0.13 + life.breath * 0.14 + (mem ? 0.05 : 0)
  return (
    <>
      <Pulses poly={canal} count={spine && mem ? 7 : 6} speed={spd} size={0.012} color="#fff3bf" sys="brain" />
      <Pulses poly={canal} count={4} speed={spd * 0.92} size={0.011} color="#ffe066" sys="spine" phase={0.4} />
    </>
  )
}

function ValvesPacemakerDubPhaseLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const valves = part === 'heart' && sub === 'valves'
  const pace = part === 'heart' && sub === 'pacemaker'
  if (!valves && !pace) return null
  const lub = [V(-0.11, 2.02, 0.12), V(-0.07, 2.04, 0.1), V(-0.04, 2.02, 0.11)]
  const dub = [V(0.04, 1.98, 0.1), V(0.08, 2.0, 0.08), V(0.1, 2.02, 0.06)]
  const lubSpd = 0.24 + life.atria * 0.4
  const dubSpd = 0.2 + life.vent * 0.46
  return (
    <>
      <Pulses poly={lub} count={valves && pace ? 5 : 4} speed={lubSpd} size={0.013} color="#ffd8a8" sys="heart" phase={0.06} />
      <Pulses poly={dub} count={4} speed={dubSpd} size={0.013} color="#ffe066" sys="nerves" phase={0.58} />
    </>
  )
}

function BladderOutHoldDrainLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const bladder = part === 'kidneys' && sub === 'bladder'
  const out = part === 'kidneys' && sub === 'out'
  if (!bladder && !out) return null
  const hold = [V(0, 1.28, 0.06), V(0, 1.22, 0.08), V(0, 1.16, 0.1), V(0, 1.12, 0.12)]
  const draining = life.bladderT % 1 >= 0.55
  const spd = 0.1 + life.bladder * 0.18 + (draining ? 0.12 : 0)
  return (
    <>
      <Pulses poly={hold} count={bladder && out ? 6 : 5} speed={spd} size={0.012} color="#e8b4f8" sys="kidneys" />
      <Pulses poly={hold} count={4} speed={spd * 0.9} size={0.011} color="#b197fc" sys="kidneys" phase={0.45} />
    </>
  )
}

function HemispheresSkullHelmetSplitLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const hemi = part === 'brain' && sub === 'hemispheres'
  const skull = part === 'bones' && sub === 'skull'
  if (!hemi && !skull) return null
  const split = [V(-0.1, 2.94, 0.08), V(0, 2.9, -0.02), V(0.1, 2.94, 0.06), V(0, 2.86, -0.06)]
  const spd = 0.13 + life.breath * 0.12
  return (
    <>
      <Pulses poly={split} count={hemi && skull ? 6 : 5} speed={spd} size={0.012} color="#fff0c0" sys="limbBones" />
      <Pulses poly={split} count={4} speed={spd * 0.96} size={0.011} color="#ff9ecf" sys="brain" phase={0.22} />
      <Pulses poly={split} count={4} speed={spd * 0.98} size={0.011} color="#9ecbff" sys="brain" phase={0.58} />
    </>
  )
}

function FilterOutPurpleDrainLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const filt = part === 'kidneys' && (sub === 'filter' || sub === 'nephron')
  const out = part === 'kidneys' && sub === 'out'
  if (!filt && !out) return null
  const drain = [V(-0.2, 1.56, -0.08), V(-0.12, 1.42, 0.0), V(-0.04, 1.28, 0.08), V(0, 1.14, 0.12)]
  const draining = life.bladderT % 1 >= 0.55
  const spd = 0.12 + life.bladder * 0.12 + (draining ? 0.1 : 0)
  return (
    <>
      <Pulses poly={drain} count={filt && out ? 6 : 5} speed={spd} size={0.012} color="#c678dd" sys="kidneys" />
      <Pulses poly={drain} count={4} speed={spd * 0.88} size={0.011} color="#9b59b6" sys="kidneys" phase={0.5} />
    </>
  )
}

function HemispheresSkullSplitCrestLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const hemi = part === 'brain' && sub === 'hemispheres'
  const skull = part === 'bones' && sub === 'skull'
  if (!hemi && !skull) return null
  const left = [V(-0.12, 2.98, 0.1), V(-0.1, 2.9, -0.02), V(-0.08, 2.86, -0.06)]
  const right = [V(0.11, 2.94, 0.04), V(0.08, 2.88, -0.05), V(0.06, 2.86, -0.06)]
  const crest = [V(0, 2.86, -0.06), V(-0.06, 2.92, 0.02), V(0.06, 2.92, 0.02)]
  const spd = 0.14 + life.breath * 0.1
  return (
    <>
      <Pulses poly={left} count={hemi && skull ? 5 : 4} speed={spd} size={0.012} color="#ff9ecf" sys="brain" />
      <Pulses poly={right} count={4} speed={spd} size={0.012} color="#9ecbff" sys="brain" phase={0.5} />
      <Pulses poly={crest} count={3} speed={spd * 0.95} size={0.011} color="#fff0c0" sys="limbBones" phase={0.35} />
    </>
  )
}

function ReflexStressBlinkDubLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const reflex = part === 'nerves' && sub === 'reflex'
  const stress = part === 'hormones' && (sub === 'stress' || sub === 'adrenal')
  if (!reflex && !stress) return null
  const dub = [V(0.42, 1.64, 0.12), V(0.12, 1.88, 0.02), V(-0.21, 1.54, -0.08)]
  const blink = life.blink > 0.32
  const jump = excite && (reflex || stress)
  const lub = 0.24 + life.vent * 0.3
  const spd = jump ? 0.95 : blink ? 0.88 : lub * 1.1
  return (
    <>
      <Pulses poly={dub} count={jump ? 7 : blink ? 6 : 5} speed={spd} size={0.013} color="#ffec99" sys="nerves" phase={0.52} />
      <Pulses poly={dub} count={4} speed={lub} size={0.012} color="#e599f7" sys="hormones" phase={0.1} />
    </>
  )
}

function ReflexStressBlinkArcLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const reflex = part === 'nerves' && sub === 'reflex'
  const stress = part === 'hormones' && (sub === 'stress' || sub === 'adrenal')
  if (!reflex && !stress) return null
  const arc = [V(0.38, 1.7, 0.1), V(0.1, 1.92, 0.02), V(-0.2, 2.15, -0.04), V(-0.21, 1.54, -0.08)]
  const blink = life.blink > 0.32
  const jump = excite && (reflex || stress)
  const spd = jump && blink ? 0.82 + life.excite * 0.24 : jump ? 0.52 : blink ? 0.75 : 0.28
  return (
    <>
      <Pulses poly={arc} count={jump && blink ? 7 : jump ? 6 : 5} speed={spd} size={0.013} color="#fff36b" sys="nerves" />
      <Pulses poly={arc} count={4} speed={spd * 0.94} size={0.012} color="#e599f7" sys="hormones" phase={0.48} />
    </>
  )
}

function RibsSkullCageHelmetLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const ribs = part === 'bones' && sub === 'ribs'
  const skull = part === 'bones' && sub === 'skull'
  if (!ribs && !skull) return null
  const cage = [V(0, 2.08, 0.14), V(0, 2.35, 0.06), V(0, 2.6, 0.08)]
  const mid = life.breath > 0.48 && life.breath < 0.55
  const spd = 0.13 + life.breath * 0.17 + (mid ? 0.04 : 0)
  return (
    <>
      <Pulses poly={cage} count={ribs && skull ? 7 : 6} speed={spd} size={0.013} color="#e3f9ff" sys="ribs" />
      <Pulses poly={cage} count={5} speed={spd * 0.95} size={0.012} color="#fff0c0" sys="limbBones" phase={0.34} />
    </>
  )
}

function SkullRibsHelmetCageLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const skull = part === 'bones' && sub === 'skull'
  const ribs = part === 'bones' && sub === 'ribs'
  if (!skull && !ribs) return null
  const cage = [V(0, 2.65, 0.08), V(0, 2.35, 0.06), V(0, 2.08, 0.14), V(0, 1.85, 0.02)]
  const mid = life.breath > 0.48 && life.breath < 0.58
  const spd = 0.13 + life.breath * 0.18 + (mid ? 0.04 : 0)
  return (
    <>
      <Pulses poly={cage} count={skull && ribs ? 7 : 6} speed={spd} size={0.013} color="#fff0c0" sys="limbBones" />
      <Pulses poly={cage} count={5} speed={spd * 0.96} size={0.012} color="#e3f9ff" sys="ribs" phase={0.34} />
    </>
  )
}

function FilterBladderDrainRingLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const filt = part === 'kidneys' && (sub === 'filter' || sub === 'nephron')
  const bladder = part === 'kidneys' && sub === 'bladder'
  if (!filt && !bladder) return null
  const drain = [V(-0.2, 1.56, -0.08), V(-0.14, 1.46, -0.02), V(-0.06, 1.34, 0.04), V(0, 1.28, 0.06), V(-0.08, 1.4, -0.02)]
  const draining = life.bladderT % 1 >= 0.55
  const spd = 0.11 + life.bladder * 0.14 + (draining ? 0.1 : 0)
  return (
    <>
      <Pulses poly={drain} count={filt && bladder ? 6 : 5} speed={spd} size={0.012} color="#c678dd" sys="kidneys" />
      <Pulses poly={drain} count={4} speed={spd * 0.9} size={0.011} color="#e8b4f8" sys="kidneys" phase={0.5} />
    </>
  )
}

function MemorySkullCrestRecallLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const mem = part === 'brain' && sub === 'memory'
  const skull = part === 'bones' && sub === 'skull'
  if (!mem && !skull) return null
  const crest = [V(-0.12, 3.0, 0.1), V(-0.08, 2.94, 0.04), V(0, 2.86, -0.06), V(0, 2.82, -0.06)]
  const spd = mem ? 0.16 : 0.12
  return (
    <>
      <Pulses poly={crest} count={mem && skull ? 6 : 5} speed={spd} size={0.012} color="#fff3bf" sys="brain" />
      <Pulses poly={crest} count={4} speed={spd * 0.95} size={0.011} color="#fff0c0" sys="limbBones" phase={0.38} />
    </>
  )
}

function PacemakerReflexLubSprintLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const reflex = part === 'nerves' && sub === 'reflex'
  const pace = part === 'heart' && sub === 'pacemaker'
  if (!reflex && !pace) return null
  const sprint = [V(-0.11, 2.02, 0.12), V(0.1, 1.9, 0.02), V(0.42, 1.64, 0.12)]
  const jump = excite && (reflex || pace)
  const lub = 0.26 + life.vent * 0.34
  const spd = jump ? lub * 1.2 + life.excite * 0.22 : lub
  return (
    <>
      <Pulses poly={sprint} count={jump ? 7 : 5} speed={spd} size={0.014} color="#ffe066" sys="heart" />
      <Pulses poly={sprint} count={4} speed={spd * 0.95} size={0.013} color="#ffec99" sys="nerves" phase={0.48} />
    </>
  )
}

function ReflexPacemakerBlinkLubLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const reflex = part === 'nerves' && sub === 'reflex'
  const pace = part === 'heart' && sub === 'pacemaker'
  if (!reflex && !pace) return null
  const lub = [V(0.48, 1.62, 0.12), V(0.22, 1.88, 0.02), V(-0.06, 2.02, 0.12), V(-0.11, 2.02, 0.12)]
  const blink = life.blink > 0.32
  const jump = excite && reflex
  const spd = jump ? 1.4 : blink ? 0.95 : 0.24 + life.vent * 0.32
  return (
    <>
      <Pulses poly={lub} count={jump ? 7 : blink ? 6 : 5} speed={spd} size={0.014} color="#ffec99" sys="nerves" phase={0.12} />
      <Pulses poly={lub} count={4} speed={spd * 1.04} size={0.013} color="#ffe066" sys="heart" phase={0.5} />
    </>
  )
}

function AtriaCirculationFillEchoLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const atria = part === 'heart' && sub === 'atria'
  const circ = part === 'heart' && sub === 'circulation'
  if (!atria && !circ) return null
  const fill = [V(-0.22, 1.9, 0.02), V(-0.14, 1.98, 0.06), V(-0.08, 2.04, 0.08), V(0.02, 2.06, 0.1)]
  const spd = 0.14 + life.atria * 0.34 + life.breath * 0.18
  return (
    <>
      <Pulses poly={fill} count={atria && circ ? 6 : 5} speed={spd} size={0.013} color="#ff9ab8" sys="heart" />
      <Pulses poly={fill} count={4} speed={spd * 1.02} size={0.012} color="#6eb5ff" sys="heart" phase={0.32} />
    </>
  )
}

function CirculationAtriaReturnSurgeLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const circ = part === 'heart' && sub === 'circulation'
  const atria = part === 'heart' && sub === 'atria'
  if (!circ && !atria) return null
  const ret = [V(-0.24, 1.88, 0.02), V(-0.16, 1.96, 0.05), V(-0.1, 2.02, 0.08), V(-0.04, 2.06, 0.1), V(0.0, 2.08, 0.1)]
  const surge = life.breath > 0.55 && life.atria > 0.42
  const spd = 0.15 + life.atria * 0.36 + life.breath * 0.22 + (surge ? 0.06 : 0)
  return (
    <>
      <Pulses poly={ret} count={circ && atria ? 7 : 6} speed={spd} size={0.014} color="#6eb5ff" sys="heart" />
      <Pulses poly={ret} count={5} speed={spd * 1.05} size={0.013} color="#ff9ab8" sys="heart" phase={0.28} />
    </>
  )
}

function AtriaCirculationEchoReturnLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const circ = part === 'heart' && sub === 'circulation'
  const atria = part === 'heart' && sub === 'atria'
  if (!circ && !atria) return null
  const echo = [V(-0.22, 1.9, 0.02), V(-0.14, 1.96, 0.04), V(-0.08, 2.02, 0.07), V(-0.02, 2.06, 0.09), V(0.06, 2.08, 0.1)]
  const mid = life.breath > 0.52 && life.breath < 0.58 && life.atria > 0.42 && life.vent < 0.48
  const spd = 0.14 + life.atria * 0.32 + life.breath * 0.2 + (mid ? 0.05 : 0)
  return (
    <>
      <Pulses poly={echo} count={circ && atria ? 7 : 6} speed={spd} size={0.013} color="#ff9ab8" sys="heart" phase={0.08} />
      <Pulses poly={echo} count={5} speed={spd * 1.04} size={0.012} color="#6eb5ff" sys="heart" phase={0.38} />
    </>
  )
}

function MemoryHemispheresRecallSplitLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const mem = part === 'brain' && sub === 'memory'
  const hemi = part === 'brain' && sub === 'hemispheres'
  if (!mem && !hemi) return null
  const split = [V(-0.11, 2.96, 0.06), V(-0.02, 2.98, 0.04), V(0.08, 2.96, 0.05)]
  const jump = excite && (mem || hemi)
  const spd = jump ? 0.52 : 0.26
  return (
    <>
      <Pulses poly={split} count={jump ? 6 : 5} speed={spd} size={0.012} color="#fff3bf" sys="brain" />
      <Pulses poly={split} count={4} speed={spd * 0.94} size={0.011} color="#ff9ecf" sys="brain" phase={0.18} />
      <Pulses poly={split} count={4} speed={spd * 0.96} size={0.011} color="#9ecbff" sys="brain" phase={0.55} />
    </>
  )
}

function NephronOutTubuleDrainLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const neph = part === 'kidneys' && sub === 'nephron'
  const out = part === 'kidneys' && sub === 'out'
  if (!neph && !out) return null
  const tubule = [V(-0.2, 1.52, -0.08), V(-0.12, 1.42, 0.0), V(-0.04, 1.32, 0.06), V(0, 1.22, 0.1), V(0, 1.14, 0.12)]
  const draining = life.bladderT % 1 >= 0.55
  const spd = 0.11 + life.bladder * 0.14 + (draining ? 0.1 : 0)
  return (
    <>
      <Pulses poly={tubule} count={neph && out ? 6 : 5} speed={spd} size={0.012} color="#63e6be" sys="kidneys" />
      <Pulses poly={tubule} count={4} speed={spd * 0.88} size={0.011} color="#b197fc" sys="kidneys" phase={0.42} />
    </>
  )
}

function BladderAdhHoldRingLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const bladder = part === 'kidneys' && sub === 'bladder'
  const adh = part === 'kidneys' && sub === 'adh'
  if (!bladder && !adh) return null
  const ring = [V(-0.2, 1.54, -0.1), V(-0.14, 1.42, 0.0), V(-0.04, 1.3, 0.06), V(0, 1.26, 0.06), V(-0.08, 1.36, -0.02)]
  const spd = 0.12 + life.bladder * 0.16 + (adh ? 0.05 : 0)
  return (
    <>
      <Pulses poly={ring} count={bladder && adh ? 6 : 5} speed={spd} size={0.012} color="#e8b4f8" sys="kidneys" />
      <Pulses poly={ring} count={4} speed={spd * 0.88} size={0.011} color="#74c0fc" sys="kidneys" phase={0.52} />
    </>
  )
}

function BladderAdhHoldReclaimLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const bladder = part === 'kidneys' && sub === 'bladder'
  const adh = part === 'kidneys' && sub === 'adh'
  if (!bladder && !adh) return null
  const hold = [V(-0.2, 1.54, -0.1), V(-0.12, 1.4, 0.02), V(-0.04, 1.28, 0.08), V(0, 1.24, 0.1)]
  const reclaim = life.bladder > 0.42 && life.bladder < 0.58
  const spd = 0.11 + life.bladder * 0.14 + (reclaim ? 0.07 : 0)
  return (
    <>
      <Pulses poly={hold} count={bladder && adh ? 7 : 6} speed={spd} size={0.012} color="#e8b4f8" sys="kidneys" />
      <Pulses poly={hold} count={5} speed={spd * 0.9} size={0.011} color="#74c0fc" sys="kidneys" phase={0.44} />
    </>
  )
}

function SkullSpineCrestStackLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const skull = part === 'bones' && sub === 'skull'
  const spine = part === 'bones' && sub === 'spine'
  if (!skull && !spine) return null
  const crest = [V(0, 2.86, -0.06), V(0, 2.45, -0.06), V(0, 2.05, -0.07), V(0, 1.55, -0.07)]
  const spd = 0.13 + life.breath * 0.14
  return (
    <>
      <Pulses poly={crest} count={skull && spine ? 6 : 5} speed={spd} size={0.013} color="#fff0c0" sys="limbBones" />
      <Pulses poly={crest} count={4} speed={spd * 0.96} size={0.012} color="#ffe066" sys="spine" phase={0.3} />
    </>
  )
}

function SpineSkullStackHelmetLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const skull = part === 'bones' && sub === 'skull'
  const spine = part === 'bones' && sub === 'spine'
  if (!skull && !spine) return null
  const stack = [V(0, 1.35, -0.06), V(0, 1.75, -0.06), V(0, 2.2, -0.04), V(0, 2.65, 0.08)]
  const mid = life.breath > 0.45 && life.breath < 0.58
  const spd = 0.12 + life.breath * 0.16 + (mid ? 0.04 : 0)
  return (
    <>
      <Pulses poly={stack} count={skull && spine ? 7 : 6} speed={spd} size={0.013} color="#ffe066" sys="spine" />
      <Pulses poly={stack} count={5} speed={spd * 0.94} size={0.012} color="#fff0c0" sys="limbBones" phase={0.32} />
    </>
  )
}

function VesselsVentricleWaveSurgeLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const vess = part === 'heart' && sub === 'vessels'
  const vent = part === 'heart' && sub === 'ventricles'
  if (!vess && !vent) return null
  const wave = [V(-0.14, 2.0, 0.06), V(-0.08, 1.99, 0.1), V(0.02, 1.97, 0.14), V(0.08, 1.96, 0.12)]
  const spd = 0.18 + life.atria * 0.26 + life.vent * 0.32 + life.breath * 0.12
  return (
    <>
      <Pulses poly={wave} count={vess && vent ? 6 : 5} speed={spd} size={0.013} color="#6eb5ff" sys="vessels" />
      <Pulses poly={wave} count={4} speed={spd * 1.04} size={0.012} color="#ff5d7a" sys="heart" phase={0.24} />
    </>
  )
}

function AdhOutCoolDrainLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const adh = part === 'kidneys' && sub === 'adh'
  const out = part === 'kidneys' && sub === 'out'
  const sweat = part === 'skin' && sub === 'sweat'
  if (!adh && !out && !sweat) return null
  const drain = [V(-0.2, 1.54, -0.1), V(-0.1, 1.4, 0.0), V(0, 1.24, 0.08), V(0, 1.14, 0.12)]
  const draining = life.bladderT % 1 >= 0.55
  const spd = 0.11 + life.bladder * 0.1 + (draining || sweat ? 0.08 : 0)
  return (
    <>
      <Pulses poly={drain} count={adh && (out || sweat) ? 6 : 5} speed={spd} size={0.012} color="#74c0fc" sys="kidneys" />
      <Pulses poly={drain} count={4} speed={spd * 0.92} size={0.011} color="#8cecff" sys="kidneys" phase={0.5} />
    </>
  )
}

function SkullMemoryHelmetCrestLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const skull = part === 'bones' && sub === 'skull'
  const mem = part === 'brain' && sub === 'memory'
  if (!skull && !mem) return null
  const crest = [V(0, 2.86, -0.06), V(-0.06, 2.92, 0.02), V(-0.1, 2.98, 0.08), V(-0.12, 3.0, 0.1)]
  const spd = mem ? 0.15 : 0.11
  return (
    <>
      <Pulses poly={crest} count={skull && mem ? 6 : 5} speed={spd} size={0.012} color="#fff0c0" sys="limbBones" />
      <Pulses poly={crest} count={4} speed={spd * 0.95} size={0.011} color="#fff3bf" sys="brain" phase={0.38} />
    </>
  )
}

function PacemakerStressSprintDubLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const pace = part === 'heart' && sub === 'pacemaker'
  const stress = part === 'hormones' && (sub === 'stress' || sub === 'adrenal')
  if (!pace && !stress) return null
  const dub = [V(-0.21, 1.54, -0.08), V(-0.16, 1.82, 0.0), V(-0.12, 2.0, 0.1), V(-0.11, 2.02, 0.12)]
  const jump = excite && (pace || stress)
  const lub = 0.24 + life.vent * 0.34
  const dubSpd = jump ? 0.58 + life.excite * 0.3 : lub * 1.12
  return (
    <>
      <Pulses poly={dub} count={jump ? 7 : 5} speed={lub} size={0.013} color="#ffe066" sys="heart" phase={0.08} />
      <Pulses poly={dub} count={4} speed={dubSpd} size={0.012} color="#e599f7" sys="hormones" phase={0.55} />
    </>
  )
}

function VesselsAtriaReturnWaveLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const vess = part === 'heart' && sub === 'vessels'
  const atria = part === 'heart' && sub === 'atria'
  if (!vess && !atria) return null
  const wave = [V(-0.22, 1.9, 0.02), V(-0.14, 2.0, 0.06), V(-0.08, 2.04, 0.08), V(-0.06, 2.06, 0.08)]
  const spd = 0.15 + life.atria * 0.3 + life.breath * 0.12
  return (
    <>
      <Pulses poly={wave} count={vess && atria ? 6 : 5} speed={spd} size={0.013} color="#6eb5ff" sys="vessels" />
      <Pulses poly={wave} count={4} speed={spd * 1.04} size={0.012} color="#ff9ab8" sys="heart" phase={0.18} />
    </>
  )
}

function VesselsAtriaWaveReturnLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const vess = part === 'heart' && sub === 'vessels'
  const atria = part === 'heart' && sub === 'atria'
  if (!vess && !atria) return null
  const ret = [V(-0.26, 1.86, 0.02), V(-0.18, 1.94, 0.05), V(-0.12, 2.0, 0.07), V(-0.06, 2.05, 0.09), V(0.02, 2.07, 0.1)]
  const mid = life.breath > 0.55 && life.atria > 0.44 && life.vent < 0.46
  const spd = 0.14 + life.atria * 0.34 + life.breath * 0.18 + (mid ? 0.05 : 0)
  return (
    <>
      <Pulses poly={ret} count={vess && atria ? 7 : 6} speed={spd} size={0.013} color="#6eb5ff" sys="vessels" phase={0.06} />
      <Pulses poly={ret} count={5} speed={spd * 1.03} size={0.012} color="#ff9ab8" sys="heart" phase={0.36} />
    </>
  )
}

function StressPacemakerSprintLubLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const pace = part === 'heart' && sub === 'pacemaker'
  const stress = part === 'hormones' && (sub === 'stress' || sub === 'adrenal')
  if (!pace && !stress) return null
  const lub = [V(-0.11, 2.02, 0.12), V(-0.08, 2.04, 0.1), V(-0.06, 2.05, 0.09)]
  const jump = excite && (pace || stress)
  const spd = jump ? 0.58 + life.excite * 0.32 : 0.22 + life.atria * 0.38
  return (
    <Pulses poly={lub} count={jump ? 6 : pace || stress ? 4 : 3} speed={spd} size={jump ? 0.015 : 0.013} color="#ff6b8a" sys="heart" phase={0.1} />
  )
}

function MemorySpinalRecallCoachLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const mem = part === 'brain' && sub === 'memory'
  const spinal = part === 'nerves' && (sub === 'spinal' || sub === 'myelin')
  const spine = part === 'bones' && sub === 'spine'
  if (!mem && !spinal && !spine) return null
  const coach = [V(-0.1, 2.99, 0.04), V(0, 2.55, -0.07), V(0, 2.35, -0.05), V(0, 2.28, -0.04)]
  const jump = excite && mem
  return (
    <>
      <Pulses poly={coach} count={jump ? 5 : mem || spinal ? 4 : 3} speed={jump ? 0.52 : mem ? 0.3 : 0.2} size={0.012} color="#fff3bf" sys="brain" />
      <Pulses poly={coach} count={3} speed={0.16} size={0.011} color="#ffec99" sys="nerves" phase={0.42} />
    </>
  )
}

function RetinaMemoryLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const retina = part === 'eye' && sub === 'retina'
  const mem = part === 'brain' && sub === 'memory'
  if (!retina && !mem) return null
  const path = [V(-0.38, 2.78, 0.18), V(-0.22, 2.88, 0.1), V(-0.12, 2.96, 0.05), V(-0.1, 2.99, 0.04)]
  const jump = excite && (retina || mem)
  const steady = retina || mem
  return (
    <Pulses
      poly={path}
      count={jump ? 7 : steady ? 6 : 3}
      speed={jump ? 0.62 + life.excite * 0.35 : steady ? 0.34 : 0.28}
      size={jump ? 0.016 : 0.013}
      color="#fff3bf"
      sys="brain"
    />
  )
}

function TouchMyelinLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const touch = part === 'skin' && sub === 'touch'
  const myelin = part === 'nerves' && (sub === 'myelin' || sub === 'spinal')
  if (!touch && !myelin) return null
  const path = [V(-0.08, 1.88, 0.3), V(-0.04, 2.05, 0.18), V(0, 2.35, -0.06)]
  return (
    <Pulses poly={path} count={touch ? 4 : 2} speed={touch ? 0.2 : 0.11} size={0.012} color="#f1f3f5" sys="nerves" />
  )
}

function CirculationSacsLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const circ = part === 'heart' && sub === 'circulation'
  const sacs = part === 'lungs' && sub === 'sacs'
  if (!circ && !sacs) return null
  const path = [V(0.1, 1.98, 0.12), V(0.05, 1.92, 0.08), V(0.22, 1.78, 0.06), V(0.28, 1.76, 0.06)]
  return (
    <Pulses poly={path} count={circ ? 4 : 3} speed={0.16 + life.breath * 0.12} size={0.013} color="#74ffda" sys="lungs" />
  )
}

function BladderOutLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const bladder = part === 'kidneys' && sub === 'bladder'
  const out = part === 'kidneys' && sub === 'out'
  if (!bladder && !out) return null
  const path = [V(0, 1.22, 0.06), V(0, 1.16, 0.1), V(0, 1.12, 0.12)]
  return (
    <Pulses poly={path} count={out ? 4 : 3} speed={out ? 0.18 : 0.1} size={0.012} color="#e8b4f8" sys="kidneys" />
  )
}

function MouthAirwayLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const mouth = part === 'mouth' && (sub === 'chew' || sub === 'saliva')
  const air = part === 'lungs' && sub === 'airways'
  if (!mouth && !air) return null
  const path = [V(0.06, 2.64, 0.36), V(0.04, 2.45, 0.2), V(0, 2.35, 0.08), V(0, 2.55, -0.01)]
  return (
    <Pulses poly={path} count={mouth ? 4 : 2} speed={mouth ? 0.15 + life.breath * 0.1 : 0.08} size={0.012} color="#b9ecff" sys="air" />
  )
}

function SalivaStomachLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const saliva = part === 'mouth' && (sub === 'saliva' || sub === 'chew')
  const stomach = part === 'tummy' && sub === 'stomach'
  if (!saliva && !stomach) return null
  const path = [V(0.06, 2.64, 0.38), V(0.1, 2.2, 0.28), V(0.12, 1.64, 0.12)]
  return (
    <Pulses poly={path} count={saliva ? 3 : 2} speed={saliva ? 0.11 : 0.07} size={0.012} color="#b8f0ff" sys="mouth" />
  )
}

function ArteryHeartLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const art = part === 'blood' && sub === 'arteries'
  const vess = part === 'heart' && sub === 'vessels'
  if (!art && !vess) return null
  const path = [V(0.14, 2.12, 0.06), V(0.16, 2.05, 0.04), V(0.14, 1.98, 0.02)]
  return (
    <Pulses poly={path} count={art ? 5 : 3} speed={0.28 + life.vent * 0.15} size={0.014} color="#ff4a4a" sys="vessels" />
  )
}

function ArteryVentricleLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const art = part === 'blood' && sub === 'arteries'
  const vent = part === 'heart' && sub === 'ventricles'
  const cardiac = part === 'muscles' && sub === 'cardiac'
  if (!art && !vent && !cardiac) return null
  const path = [V(0.14, 1.98, 0.02), V(0.13, 1.99, 0.08), V(0.11, 2.0, 0.14), V(0.1, 1.98, 0.18)]
  const jump = excite && (art || cardiac)
  return (
    <Pulses
      poly={path}
      count={jump ? 8 : vent && art ? 6 : vent || art || cardiac ? 5 : 3}
      speed={jump ? 0.52 + life.vent * 0.35 + life.excite * 0.2 : 0.32 + life.vent * 0.22}
      size={jump ? 0.017 : 0.015}
      color="#ff5d7a"
      sys="heart"
    />
  )
}

function DiaphragmSmoothLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const lung = part === 'lungs' && sub === 'diaphragm'
  const smooth = part === 'muscles' && sub === 'smooth'
  if (!lung && !smooth) return null
  const path = [V(0, 1.56, 0.18), V(0, 1.62, 0.12), V(0, 1.68, 0.06)]
  const bellyPath = [V(0.08, 1.58, 0.2), V(0.04, 1.62, 0.16), V(0, 1.68, 0.06)]
  const jump = excite && (lung || smooth)
  const breathSpd = 0.14 + life.breath * 0.24
  return (
    <>
      <Pulses
        poly={path}
        count={jump ? 5 : lung || smooth ? 4 : 3}
        speed={jump ? 0.32 + life.breath * 0.22 : breathSpd}
        size={jump ? 0.016 : 0.013}
        color="#ff8787"
        sys="muscles"
      />
      {smooth || lung ? (
        <Pulses poly={bellyPath} count={3} speed={breathSpd * 0.92} size={0.012} color="#ffa8a8" sys="muscles" phase={0.5} />
      ) : null}
    </>
  )
}

function AlveolarPulmonaryLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const sacs = part === 'lungs' && sub === 'sacs'
  const pulm = part === 'blood' && sub === 'pulmonary'
  if (!sacs && !pulm) return null
  const lungSide = [V(0.28, 1.76, 0.06), V(0.08, 1.85, 0.05), V(-0.08, 1.92, 0.06)]
  const jump = excite && (sacs || pulm)
  const steady = sacs || pulm
  const breathSpd = 0.16 + life.breath * 0.12
  return (
    <>
      <Pulses
        poly={lungSide}
        count={jump ? 6 : steady ? 5 : 2}
        speed={jump ? 0.42 : steady ? breathSpd : 0.14}
        size={jump ? 0.015 : 0.012}
        color="#74ffda"
        sys="air"
      />
      <Pulses
        poly={[V(-0.08, 1.92, 0.06), V(0.05, 1.88, 0.04), V(0.28, 1.76, 0.06)]}
        count={jump ? 5 : steady ? 4 : 2}
        speed={jump ? 0.38 : steady ? breathSpd * 0.9 : 0.11}
        size={0.012}
        color="#ffc078"
        sys="air"
      />
      {steady ? (
        <Pulses
          poly={[V(0.22, 1.78, 0.05), V(0.24, 1.8, 0.04), V(0.26, 1.82, 0.05)]}
          count={3}
          speed={breathSpd * 0.75}
          size={0.01}
          color="#74c0fc"
          sys="vessels"
          phase={0.6}
        />
      ) : null}
    </>
  )
}

function AtriaAirwayLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const atria = part === 'heart' && sub === 'atria'
  const air = part === 'lungs' && sub === 'airways'
  if (!atria && !air) return null
  const windToHeart = [V(0, 2.58, -0.02), V(0, 2.38, 0.06), V(0.02, 2.15, 0.1), V(-0.05, 2.04, 0.08)]
  const returnInhale = [V(-0.05, 2.04, 0.08), V(-0.1, 2.0, 0.06), V(-0.12, 1.96, 0.04)]
  const spd = 0.15 + life.breath * 0.26 + life.atria * 0.12
  return (
    <>
      <Pulses poly={windToHeart} count={atria && air ? 6 : 5} speed={spd} size={0.013} color="#b9ecff" sys="air" />
      <Pulses poly={returnInhale} count={4} speed={spd * (life.breath > 0.55 ? 1.05 : 0.88)} size={0.012} color="#ff9ab8" sys="heart" phase={0.18} />
    </>
  )
}

function ValveAtriaBackpressureLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const atria = part === 'heart' && sub === 'atria'
  const valves = part === 'heart' && sub === 'valves'
  if (!atria && !valves) return null
  const back = [V(0.06, 1.96, 0.14), V(0.02, 2.0, 0.12), V(-0.04, 2.05, 0.09), V(-0.06, 2.06, 0.08)]
  const dub = 0.2 + life.vent * 0.38 + life.atria * 0.1
  const rise = life.vent > 0.48 ? 1.06 : 0.88
  return (
    <>
      <Pulses poly={back} count={atria && valves ? 5 : 4} speed={dub * rise} size={0.013} color="#ffd8a8" sys="heart" phase={0.55} />
      <Pulses poly={back} count={3} speed={dub * 0.92} size={0.012} color="#ff9ab8" sys="heart" phase={0.72} />
    </>
  )
}

function DiaphragmAtriaInhaleLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const atria = part === 'heart' && sub === 'atria'
  const diaph = part === 'lungs' && sub === 'diaphragm'
  if (!atria && !diaph) return null
  const path = [V(0, 1.68, 0.06), V(-0.02, 1.86, 0.07), V(-0.05, 2.04, 0.08)]
  const spd = 0.14 + life.breath * 0.26 + life.atria * 0.14
  return (
    <Pulses
      poly={path}
      count={atria && diaph ? 6 : 5}
      speed={spd * (life.breath > 0.55 ? 1.1 : 0.9)}
      size={0.013}
      color="#b9ecff"
      sys="air"
      phase={0.2}
    />
  )
}

function AtriaVentricleFillSurgeLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const atria = part === 'heart' && sub === 'atria'
  const vent = part === 'heart' && sub === 'ventricles'
  if (!atria && !vent) return null
  const surge = [V(-0.1, 2.06, 0.08), V(-0.05, 2.02, 0.1), V(0.02, 1.98, 0.14), V(0.08, 1.96, 0.12)]
  const spd = 0.2 + life.atria * 0.34 + life.vent * 0.3 + life.breath * 0.1
  return (
    <>
      <Pulses poly={surge} count={atria && vent ? 6 : 5} speed={spd} size={0.014} color="#ff9ab8" sys="heart" />
      <Pulses poly={surge} count={4} speed={spd * 1.08} size={0.013} color="#ff5d7a" sys="heart" phase={0.22} />
    </>
  )
}

function AtriaVentricleFillWaveLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const atria = part === 'heart' && sub === 'atria'
  const vent = part === 'heart' && sub === 'ventricles'
  if (!atria && !vent) return null
  const wave = [V(-0.08, 2.05, 0.09), V(-0.04, 2.02, 0.11), V(0.0, 1.99, 0.13), V(0.04, 1.97, 0.14)]
  const spd = 0.18 + life.atria * 0.28 + life.breath * 0.16 + (1 - life.vent) * 0.08
  return (
    <>
      <Pulses poly={wave} count={atria && vent ? 7 : 6} speed={spd} size={0.013} color="#ff9ab8" sys="heart" phase={0.08} />
      <Pulses poly={wave} count={5} speed={spd * 1.05} size={0.012} color="#ffb3c7" sys="heart" phase={0.42} />
    </>
  )
}

function FilterBladderPurpleHoldLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const filt = part === 'kidneys' && (sub === 'filter' || sub === 'nephron')
  const bladder = part === 'kidneys' && sub === 'bladder'
  if (!filt && !bladder) return null
  const hold = [V(-0.2, 1.56, -0.08), V(-0.14, 1.46, -0.02), V(-0.06, 1.34, 0.04), V(0, 1.28, 0.06)]
  const mid = life.bladder > 0.38 && life.bladder < 0.52
  const spd = 0.11 + life.bladder * 0.14 + (mid ? 0.06 : 0)
  return (
    <>
      <Pulses poly={hold} count={filt && bladder ? 7 : 6} speed={spd} size={0.012} color="#c678dd" sys="kidneys" />
      <Pulses poly={hold} count={5} speed={spd * 0.9} size={0.011} color="#b197fc" sys="kidneys" phase={0.42} />
    </>
  )
}

function FilterBladderCoilDrainLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const filt = part === 'kidneys' && (sub === 'filter' || sub === 'nephron')
  const bladder = part === 'kidneys' && sub === 'bladder'
  if (!filt && !bladder) return null
  const coil = [V(-0.2, 1.54, -0.1), V(-0.16, 1.48, -0.04), V(-0.1, 1.4, 0.02), V(-0.04, 1.32, 0.06), V(0, 1.28, 0.06), V(-0.06, 1.38, 0.0)]
  const spd = 0.1 + life.bladder * 0.15 + life.vent * 0.06
  return (
    <>
      <Pulses poly={coil} count={filt && bladder ? 7 : 6} speed={spd} size={0.012} color="#b197fc" sys="kidneys" />
      <Pulses poly={coil} count={4} speed={spd * 0.88} size={0.011} color="#63e6be" sys="kidneys" phase={0.48} />
    </>
  )
}

function MemorySkullCrestRecallNestLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const mem = part === 'brain' && sub === 'memory'
  const skull = part === 'bones' && sub === 'skull'
  if (!mem && !skull) return null
  const crest = [V(0, 2.86, -0.06), V(-0.06, 2.94, 0.04), V(-0.1, 2.99, 0.08), V(-0.12, 3.0, 0.1)]
  const spd = 0.12 + life.breath * 0.14 + (mem ? 0.04 : 0)
  return (
    <>
      <Pulses poly={crest} count={mem && skull ? 7 : 6} speed={spd} size={0.012} color="#fff3bf" sys="brain" />
      <Pulses poly={crest} count={5} speed={spd * 0.94} size={0.011} color="#fff0c0" sys="limbBones" phase={0.32} />
    </>
  )
}

function NephronBladderTubuleDrainLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const neph = part === 'kidneys' && sub === 'nephron'
  const bladder = part === 'kidneys' && sub === 'bladder'
  if (!neph && !bladder) return null
  const tubule = [V(-0.2, 1.52, -0.08), V(-0.14, 1.46, -0.02), V(-0.06, 1.36, 0.04), V(0, 1.3, 0.06)]
  const spd = 0.11 + life.bladder * 0.16 + (life.bladderT % 1 >= 0.55 ? 0.08 : 0)
  return (
    <>
      <Pulses poly={tubule} count={neph && bladder ? 6 : 5} speed={spd} size={0.012} color="#63e6be" sys="kidneys" />
      <Pulses poly={tubule} count={4} speed={spd * 0.9} size={0.011} color="#e8b4f8" sys="kidneys" phase={0.48} />
    </>
  )
}

function SpineMemoryCanalCrestLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const spine = part === 'bones' && sub === 'spine'
  const mem = part === 'brain' && sub === 'memory'
  if (!spine && !mem) return null
  const crest = [V(-0.1, 2.99, 0.04), V(-0.04, 2.65, -0.05), V(0, 2.28, -0.04), V(0, 1.72, -0.08)]
  const jump = excite && mem
  const spd = jump ? 0.46 : 0.14 + life.breath * 0.14
  return (
    <>
      <Pulses poly={crest} count={spine && mem ? 6 : 5} speed={spd} size={0.012} color="#fff3bf" sys="brain" />
      <Pulses poly={crest} count={4} speed={spd * 0.92} size={0.011} color="#ffe066" sys="spine" phase={0.36} />
    </>
  )
}

function StressReflexSprintLubLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const stress = part === 'hormones' && (sub === 'stress' || sub === 'adrenal')
  const reflex = part === 'nerves' && sub === 'reflex'
  if (!stress && !reflex) return null
  const sprint = [V(-0.21, 1.54, -0.08), V(0.08, 1.82, 0.0), V(0.42, 1.64, 0.12)]
  const jump = excite && (stress || reflex)
  const spd = jump ? 0.62 + life.excite * 0.28 : 0.22 + life.vent * 0.28
  return (
    <>
      <Pulses poly={sprint} count={jump ? 7 : 5} speed={spd} size={jump ? 0.015 : 0.013} color="#e599f7" sys="hormones" phase={0.1} />
      <Pulses poly={sprint} count={4} speed={spd * 1.05} size={0.012} color="#ffec99" sys="nerves" phase={0.48} />
    </>
  )
}

function AtriaVentricleFillLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const atria = part === 'heart' && sub === 'atria'
  const vent = part === 'heart' && sub === 'ventricles'
  if (!atria && !vent) return null
  const fill = [V(-0.06, 2.06, 0.08), V(-0.03, 2.0, 0.12), V(0.02, 1.98, 0.15), V(0.06, 1.96, 0.14)]
  const spd = 0.24 + life.atria * 0.3 + life.vent * 0.22
  return (
    <>
      <Pulses poly={fill} count={atria && vent ? 6 : 5} speed={spd} size={0.014} color="#ff9ab8" sys="heart" />
      <Pulses poly={fill} count={4} speed={spd * 1.06} size={0.013} color="#ff5d7a" sys="heart" phase={0.18} />
    </>
  )
}

function StressVentSurgeLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const stress = part === 'hormones' && (sub === 'stress' || sub === 'adrenal')
  const vent = part === 'heart' && sub === 'ventricles'
  const pulm = part === 'blood' && sub === 'pulmonary'
  if (!stress && !vent && !pulm) return null
  const surge = [V(0.08, 2.02, 0.16), V(0.04, 1.98, 0.12), V(-0.12, 1.94, 0.06), V(-0.22, 1.9, 0.02)]
  const jump = excite && (stress || vent || pulm)
  const spd = jump ? 0.46 + life.excite * 0.28 + life.vent * 0.15 : stress ? 0.18 : 0.14 + life.vent * 0.24
  return (
    <Pulses poly={surge} count={jump ? 7 : stress || vent || pulm ? 5 : 3} speed={spd} size={jump ? 0.015 : 0.012} color="#ff8787" sys="heart" />
  )
}

function SignalsVentricleLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const sig = part === 'nerves' && sub === 'signals'
  const vent = part === 'heart' && sub === 'ventricles'
  const pace = part === 'heart' && sub === 'pacemaker'
  if (!sig && !vent && !pace) return null
  const path = [V(0, 2.35, -0.06), V(-0.05, 2.18, 0.02), V(-0.03, 2.02, 0.1), V(0.06, 1.96, 0.14)]
  const lub = 0.28 + life.vent * 0.34 + life.atria * 0.1
  return (
    <>
      <Pulses poly={path} count={sig && (vent || pace) ? 7 : sig || vent ? 6 : 4} speed={sig ? 0.52 : lub} size={0.014} color="#fff36b" sys="nerves" />
      <Pulses poly={[V(0.06, 1.96, 0.14), V(0.1, 1.98, 0.1)]} count={vent ? 4 : 3} speed={lub * 1.05} size={0.013} color="#ff5d7a" sys="heart" phase={0.22} />
    </>
  )
}

function AtriaPulmonaryLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const atria = part === 'heart' && sub === 'atria'
  const pulm = part === 'blood' && sub === 'pulmonary'
  if (!atria && !pulm) return null
  const toLungs = [V(-0.22, 1.9, 0.0), V(-0.1, 2.08, 0.05), V(0.0, 2.08, 0.1), V(0.06, 1.95, 0.14)]
  const returnPath = [V(-0.28, 1.9, 0.03), V(-0.18, 2.02, 0.06), V(-0.06, 2.1, 0.08), V(0.14, 2.1, 0.05)]
  const inhale = 0.28 + life.breath * 0.28 + life.atria * 0.22
  const steady = atria || pulm
  return (
    <>
      <Pulses poly={toLungs} count={steady ? 5 : 3} speed={inhale} size={0.013} color="#6eb5ff" sys="vessels" />
      <Pulses
        poly={returnPath}
        count={atria && pulm ? 6 : steady ? 5 : 3}
        speed={inhale * (life.breath > 0.55 ? 1.08 : 0.92)}
        size={0.014}
        color="#ff9ab8"
        sys="heart"
        phase={0.2}
      />
    </>
  )
}

function SignalsPacemakerLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const signals = part === 'nerves' && sub === 'signals'
  const pace = part === 'heart' && sub === 'pacemaker'
  if (!signals && !pace) return null
  const path = [V(0, 2.35, -0.06), V(-0.06, 2.2, 0.04), V(-0.1, 2.08, 0.1), V(-0.11, 2.02, 0.12)]
  return (
    <Pulses poly={path} count={signals ? 6 : 4} speed={signals ? 0.58 : pace ? 0.48 : 0.35} size={0.014} color="#fff36b" sys="nerves" />
  )
}

function StomachVeinReturnLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const stomach = part === 'tummy' && sub === 'stomach'
  const veins = part === 'blood' && sub === 'veins'
  if (!stomach && !veins) return null
  const path = [
    V(0.02, 1.5, 0.07), V(-0.04, 1.62, 0.04), V(-0.09, 1.8, 0.0), V(-0.12, 2.02, -0.02), V(-0.12, 2.2, -0.03),
  ]
  const slow = 0.07 + life.vent * 0.05 + (stomach && veins ? 0.03 : 0)
  return (
    <Pulses poly={path} count={stomach && veins ? 6 : 5} speed={slow} size={0.012} color="#74c0fc" sys="vessels" phase={0.18} />
  )
}

function VentriclePulmonaryInhaleLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const vent = part === 'heart' && sub === 'ventricles'
  const pulm = part === 'blood' && sub === 'pulmonary'
  if (!vent && !pulm) return null
  const surge = [V(0.06, 1.96, 0.14), V(-0.04, 1.94, 0.1), V(-0.18, 1.92, 0.04), V(-0.26, 1.9, 0.02)]
  const oxygenReturn = [V(-0.28, 1.9, 0.03), V(-0.14, 2.04, 0.08), V(0.04, 2.08, 0.1)]
  const inhale = 0.3 + life.breath * 0.32 + life.vent * 0.26
  const breathGate = life.breath > 0.55 ? 1.1 : 0.88
  return (
    <>
      <Pulses poly={surge} count={vent && pulm ? 7 : 6} speed={inhale * breathGate} size={0.014} color="#4d8dff" sys="vessels" />
      <Pulses poly={oxygenReturn} count={5} speed={inhale * 0.92} size={0.013} color="#ff9ab8" sys="heart" phase={0.22} />
    </>
  )
}

function PeristalsisVeinLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const gut = part === 'tummy' && (sub === 'gut' || sub === 'stomach')
  const smooth = part === 'muscles' && sub === 'smooth'
  const veins = part === 'blood' && sub === 'veins'
  if (!gut && !smooth && !veins) return null
  const path = [
    V(0.04, 1.54, 0.08), V(-0.02, 1.62, 0.04), V(-0.08, 1.74, 0.0), V(-0.11, 1.92, -0.02), V(-0.12, 2.18, -0.03),
  ]
  const slow = 0.08 + (gut || smooth ? 0.04 : 0.06) + life.vent * 0.06
  return (
    <Pulses poly={path} count={veins && (gut || smooth) ? 6 : gut || veins ? 5 : 4} speed={slow} size={0.012} color="#74c0fc" sys="vessels" phase={0.22} />
  )
}

function ChewGutPeristalsisLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const chew = part === 'mouth' && (sub === 'chew' || sub === 'teeth')
  const gut = part === 'tummy' && (sub === 'gut' || sub === 'stomach')
  if (!chew && !gut) return null
  const path = [
    V(0.06, 2.64, 0.38), V(0.12, 1.64, 0.12), V(0.08, 1.58, 0.08), V(0.02, 1.52, 0.06), V(-0.06, 1.48, 0.07),
  ]
  return (
    <Pulses
      poly={path}
      count={gut ? 5 : chew ? 4 : 3}
      speed={gut ? 0.14 + life.chew * 0.1 : 0.09 + life.chew * 0.06}
      size={0.016}
      color="#7bd34a"
      sys="gut"
    />
  )
}

function CardiacPulmonaryJumpLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const cardiac = part === 'muscles' && sub === 'cardiac'
  const pulm = part === 'blood' && sub === 'pulmonary'
  if (!cardiac && !pulm) return null
  const path = [V(0.1, 1.98, 0.18), V(-0.02, 2.02, 0.12), V(-0.18, 1.92, 0.05)]
  const jump = excite && (cardiac || pulm)
  const spd = jump ? 0.5 + life.excite * 0.28 : 0.22
  return (
    <>
      <Pulses poly={path} count={jump ? 7 : 5} speed={spd} size={jump ? 0.015 : 0.012} color="#ff5d7a" sys="heart" />
      <Pulses poly={path} count={jump ? 6 : 4} speed={spd * 0.9} size={0.012} color="#4d8dff" sys="vessels" phase={0.38} />
    </>
  )
}

function CardiacMuscleBridge() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on =
    (part === 'muscles' && sub === 'cardiac') || (part === 'heart' && sub === 'ventricles')
  if (!on) return null
  const path = [V(0.12, 1.98, 0.16), V(0.12, 1.99, 0.12), V(0.1, 1.98, 0.1)]
  return <Pulses poly={path} count={4} speed={0.35 + life.vent * 0.2} size={0.014} color="#ff5d7a" sys="muscles" />
}

function MotorMemoryLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const armSkill = part === 'arm' && sub === 'muscles'
  const mem = part === 'brain' && sub === 'memory'
  if (!armSkill && !mem) return null
  const path = [V(0.48, 2.12, 0.08), V(0.28, 2.45, 0.02), V(0.02, 2.82, -0.04), V(-0.1, 2.99, 0.04)]
  const jump = excite && (armSkill || mem)
  return (
    <Pulses
      poly={path}
      count={jump ? 7 : armSkill || mem ? 5 : 3}
      speed={jump ? 0.75 + life.flex * 0.4 + life.excite * 0.2 : armSkill ? 0.5 + life.flex * 0.3 : mem ? 0.32 : 0.28}
      size={jump ? 0.016 : 0.013}
      color="#fff3bf"
      sys="brain"
    />
  )
}

function InsulinSmoothWaveLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const panc = part === 'tummy' && sub === 'pancreas'
  const smooth = part === 'muscles' && sub === 'smooth'
  const gut = part === 'tummy' && (sub === 'gut' || sub === 'stomach')
  if (!panc && !smooth && !gut) return null
  const belly = [V(-0.1, 1.62, 0.2), V(0.04, 1.58, 0.14), V(0.14, 1.64, 0.1), V(0.24, 1.72, 0.1)]
  const spd = 0.12 + life.breath * 0.1 + (gut ? 0.04 : 0)
  return (
    <>
      <Pulses poly={belly} count={panc && (smooth || gut) ? 6 : 5} speed={spd} size={0.012} color="#ffd43b" sys="hormones" />
      <Pulses poly={belly} count={4} speed={spd * 0.85} size={0.011} color="#ff8787" sys="muscles" phase={0.38} />
    </>
  )
}

function PancreasInsulinLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const panc = part === 'tummy' && sub === 'pancreas'
  const msg = part === 'hormones' && sub === 'messengers'
  const stressRun = part === 'hormones' && sub === 'stress' && excite
  if (!panc && !msg && !stressRun) return null
  const steady = (panc || msg) && !excite
  const spd = excite ? 0.52 : steady ? 0.32 : 0.34
  const n = excite ? 5 : steady ? 4 : 3
  return (
    <>
      <Pulses poly={pancreasPts} count={n} speed={spd} size={0.018} color="#ffd43b" sys="hormones" />
      <Pulses poly={insulinBridge} count={excite ? 4 : panc || msg ? 3 : 2} speed={spd * 0.88} size={0.014} color="#ffe066" sys="hormones" />
    </>
  )
}

function Gut() {
  const stomach = useRef<THREE.Mesh>(null!)
  const liver = useRef<THREE.Mesh>(null!)
  const pancreas = useRef<THREE.Mesh>(null!)
  const links = useRef<THREE.InstancedMesh>(null!)
  const mat = useMemo(() => sysMat('gut', '#ffa94d'), [])
  const liverMat = useMemo(() => sysMat('gut', '#c97b4a', { opacity: 0.88 }), [])
  const pancreasMat = useMemo(() => sysMat('gut', '#ffe066', { opacity: 0.9, emissiveIntensity: 0.2 }), [])
  const hormoneMat = useMemo(() => sysMat('hormones', '#ffd43b', { emissiveIntensity: 0.45 }), [])
  const linkMat = useMemo(() => sysMat('gut', '#ffffff', { emissive: new THREE.Color('#aa6a20') }), [])
  const pts = useMemo(() => {
    const p: THREE.Vector3[] = []
    for (let r = 0; r < 6; r++) {
      const y = 1.58 - r * 0.055
      const dir = r % 2 ? -1 : 1
      for (let i = 0; i <= 6; i++) p.push(V(dir * (-0.2 + (i / 6) * 0.4), y + Math.sin(i * 1.3 + r) * 0.01, 0.07 + Math.sin(i + r) * 0.02))
    }
    return p
  }, [])
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts), [pts])
  const N = 90
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const pt = useMemo(() => new THREE.Vector3(), [])
  const tan = useMemo(() => new THREE.Vector3(), [])
  const c1 = useMemo(() => new THREE.Color('#ffd166'), [])
  const c2 = useMemo(() => new THREE.Color('#ffb4a2'), [])
  const tmpC = useMemo(() => new THREE.Color(), [])
  const burpOn = useStore((s) => s.part === 'tummy' && s.sub === 'stomach' && s.excite)
  const periPreview = useStore((s) => s.part === 'tummy' && (s.sub === 'stomach' || s.sub === 'gut'))
  useFrame((_, dt) => {
    const st = useStore.getState()
    const burp = st.part === 'tummy' && st.sub === 'stomach' && st.excite
    const s = 1 + 0.08 * Math.sin(life.t * 1.6) + (burp ? 0.12 * life.excite * Math.abs(Math.sin(life.t * 7.5)) : 0)
    stomach.current.scale.set(0.15 * s, 0.1 / s, 0.1)
    if (liver.current) liver.current.scale.set(0.22 + 0.02 * Math.sin(life.t * 1.2), 0.14, 0.16)
    if (pancreas.current) pancreas.current.scale.set(0.09 + 0.01 * Math.sin(life.t * 1.8), 0.05, 0.07)
    const pancSub = st.part === 'tummy' && st.sub === 'pancreas'
    const bileCross = st.part === 'tummy' && st.sub === 'bile'
    const hormLink = st.part === 'hormones' && st.sub === 'messengers'
    const pancTeach = pancSub || hormLink || bileCross
    pancreasMat.emissiveIntensity = pancTeach ? 0.35 + 0.2 * Math.sin(life.t * 3) : 0.12
    hormoneMat.userData.mult = pancTeach ? 1 : 0.15
    if (pancreas.current && pancSub && st.excite) {
      pancreas.current.scale.set(
        0.09 + 0.02 * life.excite * Math.sin(life.t * 5),
        0.05 + 0.01 * life.excite,
        0.07 + 0.01 * life.excite,
      )
    }
    const bileOn = st.part === 'tummy' && st.sub === 'bile'
    const liverOn = st.part === 'tummy' && st.sub === 'liver'
    const stomachBile = st.part === 'tummy' && st.sub === 'stomach'
    const pancBile = st.part === 'tummy' && st.sub === 'pancreas'
    bileMat.userData.mult = bileOn ? 1 : liverOn ? 0.5 : stomachBile || pancBile ? 0.55 : 0.1
    gallMat.userData.mult = bileOn ? 1 : liverOn ? 0.7 : stomachBile ? 0.65 : 0.35
    liverMat.emissiveIntensity = liverOn
      ? 0.18 + 0.15 * Math.sin(life.t * 2)
      : bileOn ? 0.14 + 0.1 * Math.sin(life.t * 1.8) : stomachBile ? 0.1 + 0.08 * Math.sin(life.t * 1.6) : 0
    if (gall.current) {
      const gs = bileOn ? 1 + 0.06 * Math.sin(life.t * 2) : liverOn ? 1 + 0.03 * Math.sin(life.t * 1.5) : 1
      gall.current.scale.set(0.06 * gs + 0.008 * Math.sin(life.t * 1.4), 0.09 * gs, 0.05 * gs)
    }
    if (bileIM.current && (bileOn || liverOn || stomachBile || pancBile)) {
      const spd = bileOn ? 0.15 : pancBile ? 0.12 : stomachBile ? 0.1 : 0.08
      bileOff.current = (bileOff.current + dt * spd) % 1
      for (let i = 0; i < 8; i++) {
        const u = ((bileOff.current + i * 0.11) % 0.35) / 0.35
        curve.getPointAt(u * 0.35 + 0.05, pt)
        dummy.position.copy(pt)
        const bead = bileOn ? 0.022 : pancBile ? 0.02 : stomachBile ? 0.018 : 0.016
        dummy.scale.setScalar(bead + 0.01 * Math.sin(i + life.t * 4))
        dummy.updateMatrix()
        bileIM.current.setMatrixAt(i, dummy.matrix)
      }
      bileIM.current.instanceMatrix.needsUpdate = true
    }
    const gutFull = st.part === 'tummy' && st.sub === 'gut'
    const capGutPrev = st.part === 'blood' && st.sub === 'capillaries'
    const stomachPrev = st.part === 'tummy' && st.sub === 'stomach'
    const bolusPrev = st.part === 'mouth' && (st.sub === 'chew' || st.sub === 'teeth')
    const salivaPrev = st.part === 'mouth' && (st.sub === 'saliva' || st.sub === 'chew')
    const tummy = st.part === 'tummy'
    mat.emissiveIntensity =
      stomachPrev && salivaPrev ? 0.28 + 0.14 * Math.sin(life.t * 2.6)
      : stomachPrev || bolusPrev ? 0.22 + 0.12 * Math.sin(life.t * 2.4)
      : salivaPrev ? 0.16 + 0.08 * Math.sin(life.t * 2)
      : 0.08
    const waveSpd = gutFull ? 4.65 : stomachPrev ? 3.95 : tummy ? 3.25 : 3.2
    const chewGut = bolusPrev && (gutFull || stomachPrev)
    linkMat.emissiveIntensity = gutFull
      ? 0.45 + 0.18 * Math.sin(life.t * 2) + (chewGut ? 0.1 * life.chew : 0) + (capGutPrev ? 0.08 : 0)
      : stomachPrev
        ? 0.38 + 0.12 * Math.sin(life.t * 2) + (bolusPrev ? 0.08 * life.chew : 0) + (capGutPrev ? 0.06 : 0)
        : tummy
          ? 0.3
          : capGutPrev
            ? 0.22 + 0.1 * Math.sin(life.t * 1.8)
            : 0.2
    linkMat.userData.mult = gutFull ? 1 : stomachPrev ? 0.7 : capGutPrev ? 0.62 : bolusPrev ? 0.55 : tummy ? 0.45 : 0.35
    const sqDepth = stomachPrev ? 0.52 : gutFull ? 0.5 : 0.45
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N
      curve.getPointAt(u, pt)
      curve.getTangentAt(u, tan)
      dummy.position.copy(pt)
      dummy.quaternion.setFromUnitVectors(V(0, 1, 0), tan)
      const squeeze = 0.5 + 0.5 * Math.sin(i * 0.55 - life.t * waveSpd)
      const r = 0.032 * (1.15 - sqDepth * squeeze)
      dummy.scale.set(r * 1.3, 0.0235 * (0.9 + 0.5 * squeeze), r * 1.3)
      dummy.updateMatrix()
      links.current.setMatrixAt(i, dummy.matrix)
      tmpC.copy(i % 2 ? c1 : c2)
      links.current.setColorAt(i, tmpC)
    }
    links.current.instanceMatrix.needsUpdate = true
    if (links.current.instanceColor) links.current.instanceColor.needsUpdate = true
  })
  const tap = insideTap('gut', 'tummy')
  const liverTap = insideTap('gut', 'tummy', undefined, 'liver')
  const pancreasTap = insideTap('gut', 'tummy', undefined, 'pancreas')
  const bileTap = insideTap('gut', 'tummy', undefined, 'bile')
  const gall = useRef<THREE.Mesh>(null!)
  const bileIM = useRef<THREE.InstancedMesh>(null!)
  const bileMat = useMemo(() => sysMat('gut', '#ffe066', { emissiveIntensity: 0.4, opacity: 0.9 }), [])
  const gallMat = useMemo(() => sysMat('gut', '#9ae66e', { opacity: 0.85 }), [])
  const bileOff = useRef(0)
  return (
    <group>
      <mesh ref={liver} position={[-0.08, 1.72, 0.02]} rotation={[0, 0.2, 0.15]} material={liverMat} onClick={liverTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <mesh ref={stomach} position={[0.12, 1.64, 0.08]} rotation={[0, 0, 0.5]} material={mat} onClick={tap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <mesh ref={gall} position={[-0.18, 1.68, 0.12]} rotation={[0.1, 0.2, -0.2]} material={gallMat} onClick={bileTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <mesh ref={pancreas} position={[-0.1, 1.62, 0.2]} rotation={[0.2, -0.3, 0.4]} material={pancreasMat} onClick={pancreasTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <instancedMesh ref={bileIM} args={[undefined, undefined, 8]} material={bileMat} frustumCulled={false} onClick={bileTap}>
        <sphereGeometry args={[1, 5, 5]} />
      </instancedMesh>
      <instancedMesh ref={links} args={[undefined, undefined, N]} material={linkMat} frustumCulled={false} onClick={tap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 1]} />
      </instancedMesh>
      <Pulses curve={curve} count={periPreview ? 6 : 4} speed={periPreview ? 0.11 : 0.06} size={periPreview ? 0.021 : 0.016} color="#7bd34a" sys="gut" />
      {burpOn ? (
        <Pulses
          poly={[V(0.12, 1.64, 0.08), V(0.1, 1.92, 0.16), V(0.07, 2.28, 0.26), V(0.05, 2.55, 0.32)]}
          count={4}
          speed={0.14 + life.excite * 0.12}
          size={0.022}
          color="#f8f9fa"
          sys="gut"
        />
      ) : null}
    </group>
  )
}

export function Organs() {
  return (
    <group>
      <Skeleton />
      <LegMuscles />
      <Ribcage />
      <Lungs />
      <Heart />
      <Blood />
      <Brain />
      <PancreasInsulinLink />
      <InsulinSmoothWaveLink />
      <GlomerulusCapillaryLink />
      <PlateletFilterLink />
      <NephronCapillaryNutrientLink />
      <StomachBileLink />
      <BilePancreasLink />
      <RibSpineStackRecallLink />
      <SkullRibsHelmetCageLink />
      <RibsSkullCageHelmetLink />
      <RibsMemoryCageRecallLink />
      <RibAirwayLink />
      <RibCirculationLink />
      <VentricleRibsCagePumpLink />
      <CirculationRibsSternumPumpLink />
      <VesselsAtriaReturnWaveLink />
      <VesselsAtriaWaveReturnLink />
      <VesselsVentricleWaveSurgeLink />
      <AtriaCirculationFillEchoLink />
      <AtriaCirculationEchoReturnLink />
      <CirculationAtriaReturnSurgeLink />
      <VentricleCirculationSurgeEchoLink />
      <VentricleCirculationVentReturnLink />
      <CirculationVentricleSurgeReturnLink />
      <SpineMemoryCanalRecallLink />
      <SpineMemoryCanalRecallNestLink />
      <SpineMemoryCanalCrestLink />
      <SkullSpineCrestStackLink />
      <SpineSkullStackHelmetLink />
      <FilterNephronPressureCoilLink />
      <NephronFilterPressureCoilLink />
      <FilterBladderDrainRingLink />
      <FilterBladderPurpleHoldLink />
      <FilterBladderCoilDrainLink />
      <FilterOutPurpleDrainLink />
      <AdhFilterCoilRingLink />
      <AdhFilterReclaimCoilLink />
      <FilterAdhCoachRingLink />
      <AdhNephronReclaimCoachLink />
      <HemispheresSpinalLRHighwayLink />
      <StressPacemakerSprintLubLink />
      <StressReflexSprintLubLink />
      <ReflexStressBlinkDubLink />
      <ReflexStressBlinkArcLink />
      <MemorySpinalRecallCoachLink />
      <SkullBrainLink />
      <SkullHemispheresHelmetSplitLink />
      <HemispheresSkullHelmetSplitLink />
      <HemispheresSkullSplitCrestLink />
      <SkullMemoryHelmetRecallLink />
      <SkullMemoryHelmetCrestLink />
      <MemorySkullCrestRecallLink />
      <MemorySkullCrestRecallNestLink />
      <SkullZapsLink />
      <StressHeartLungLink />
      <AdrenalAirwayLink />
      <JointsSmoothLink />
      <SpineSpinalLink />
      <PacemakerStressLink />
      <PacemakerStressSprintDubLink />
      <PacemakerVentricleLink />
      <ValvePacemakerLink />
      <PacemakerValvesDubPhaseLink />
      <ValvesPacemakerDubPhaseLink />
      <RibAtriaCageFillLink />
      <ValveCirculationLink />
      <MemoryHemispheresLink />
      <MemoryHemispheresRecallSplitLink />
      <StressCardiacLink />
      <CirculationPulmonaryLink />
      <AirwaysCirculationLink />
      <HemispheresZapsLink />
      <BladderAdhLink />
      <BladderAdhHoldRingLink />
      <BladderAdhHoldReclaimLink />
      <AdhOutCoolDrainLink />
      <CerebellumReflexLink />
      <NephronAdhTubuleRingLink />
      <NephronBladderTubuleDrainLink />
      <NephronOutTubuleDrainLink />
      <NephronAdhReclaimLink />
      <NephronAdhTubuleReclaimLink />
      <ReflexSpinalLink />
      <PacemakerReflexLubSprintLink />
      <ReflexPacemakerBlinkLubLink />
      <RibDiaphragmLink />
      <DiaphragmSmoothLink />
      <ArteryHeartLink />
      <ArteryVentricleLink />
      <BileLiverLink />
      <BalanceEarBrainLink />
      <RetinaMemoryLink />
      <RetinaHemispheresLink />
      <TouchMyelinLink />
      <CirculationSacsLink />
      <BladderOutLink />
      <BladderOutHoldDrainLink />
      <MouthAirwayLink />
      <SalivaStomachLink />
      <AlveolarPulmonaryLink />
      <AtriaPulmonaryLink />
      <AtriaVentricleFillLink />
      <AtriaVentricleFillSurgeLink />
      <AtriaVentricleFillWaveLink />
      <ValveAtriaBackpressureLink />
      <DiaphragmAtriaInhaleLink />
      <AtriaAirwayLink />
      <SignalsPacemakerLink />
      <SignalsVentricleLink />
      <StressVentSurgeLink />
      <ChewGutPeristalsisLink />
      <PeristalsisVeinLink />
      <StomachVeinReturnLink />
      <VentriclePulmonaryInhaleLink />
      <CardiacMuscleBridge />
      <CardiacPulmonaryJumpLink />
      <MotorMemoryLink />
      <Gut />
      <Kidneys />
      <Ears />
      <Mouth />
      <Skin />
      <Nerves />
      <Hormones />
      <Muscles />
    </group>
  )
}
