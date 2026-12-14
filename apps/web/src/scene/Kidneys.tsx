import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { V, hover, unhover, insideTap, Pulses } from './common'

function UrethraSweatBudgetLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const out = part === 'kidneys' && sub === 'out'
  const sweat = part === 'skin' && sub === 'sweat'
  const adh = part === 'kidneys' && sub === 'adh'
  if (!out && !sweat && !adh) return null
  const budget = [V(0, 1.12, 0.12), V(0.03, 1.45, 0.18), V(0.06, 1.72, 0.28), V(0.06, 1.82, 0.34)]
  const team = out || sweat
  return (
    <>
      <Pulses poly={budget} count={team ? 6 : adh ? 5 : 4} speed={out ? 0.17 : sweat ? 0.15 : 0.12} size={0.012} color="#9be7ff" sys="sweat" />
      <Pulses poly={[V(0, 1.12, 0.12), V(0, 1.14, 0.14)]} count={out ? 4 : 2} speed={0.14} size={0.011} color="#e8b4f8" sys="kidneys" phase={0.45} />
    </>
  )
}

function Tube({ pts, r, mat, onClick }: { pts: THREE.Vector3[]; r: number; mat: THREE.Material; onClick?: (e: any) => void }) {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, r, 5, false), [pts, r])
  return <mesh geometry={geo} material={mat} onClick={onClick} onPointerOver={hover} onPointerOut={unhover} />
}

export function Kidneys() {
  const bladder = useRef<THREE.Mesh>(null!)
  const drops = useRef<THREE.InstancedMesh>(null!)
  const kidneyMat = useMemo(() => sysMat('kidneys', '#c678dd', { opacity: 0.92 }), [])
  const tubeMat = useMemo(() => sysMat('kidneys', '#9b59b6', { emissiveIntensity: 0.22 }), [])
  const bladderMat = useMemo(() => sysMat('kidneys', '#e8b4f8', { opacity: 0.85 }), [])
  const dropMat = useMemo(() => sysMat('kidneys', '#a8e6ff', { emissiveIntensity: 0.55 }), [])
  const filterOff = useRef(0)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const pt = useMemo(() => new THREE.Vector3(), [])
  const N = 16
  const leftKidney = V(-0.22, 1.52, -0.12)
  const rightKidney = V(0.2, 1.48, -0.1)
  const bladderPos = V(0, 1.22, 0.06)
  const leftUreter = useMemo(() => [leftKidney, V(-0.12, 1.38, -0.02), V(-0.06, 1.28, 0.04), bladderPos], [leftKidney, bladderPos])
  const rightUreter = useMemo(() => [rightKidney, V(0.1, 1.35, -0.02), V(0.05, 1.26, 0.05), bladderPos], [rightKidney, bladderPos])
  const filterPath = useMemo(
    () => [V(-0.22, 1.58, -0.08), V(-0.22, 1.52, -0.12), V(-0.18, 1.46, -0.1), V(-0.1, 1.38, -0.02), bladderPos],
    [bladderPos],
  )
  const filterCurve = useMemo(() => new THREE.CatmullRomCurve3(filterPath), [filterPath])
  const nephronPts = useMemo(() => {
    const p: THREE.Vector3[] = []
    const c = leftKidney
    for (let i = 0; i < 28; i++) {
      const t = i / 27
      const a = t * Math.PI * 5
      p.push(V(c.x + Math.cos(a) * 0.035 * (1 - t * 0.3), c.y + t * 0.12 - 0.02, c.z + Math.sin(a) * 0.025))
    }
    return p
  }, [leftKidney])
  const nephronMat = useMemo(() => sysMat('kidneys', '#e599f7', { emissiveIntensity: 0.35, opacity: 0.9 }), [])
  const glomMat = useMemo(() => sysMat('vessels', '#ff6b6b', { emissiveIntensity: 0.5 }), [])

  const kidneyTap = insideTap('kidneys', 'kidneys')
  const nephronTap = insideTap('kidneys', 'kidneys', undefined, 'nephron')
  const filterTap = insideTap('kidneys', 'kidneys', undefined, 'filter')
  const bladderTap = insideTap('kidneys', 'kidneys', undefined, 'bladder')
  const peeTap = insideTap('kidneys', 'kidneys', undefined, 'out')
  const adhTap = insideTap('kidneys', 'kidneys', undefined, 'adh')
  const adhSignal = useMemo(
    () => [V(0, 2.84, -0.06), V(-0.12, 2.05, -0.04), V(-0.22, 1.54, -0.1)],
    [],
  )
  const reclaimPath = useMemo(
    () => [V(-0.22, 1.46, -0.1), V(-0.14, 1.58, 0.02), V(-0.06, 1.72, 0.18), V(0.02, 1.78, 0.3)],
    [],
  )
  const adhOn = useStore((s) => s.part === 'kidneys' && s.sub === 'adh')
  const pitPrev = useStore((s) => s.part === 'hormones' && s.sub === 'pituitary')
  const sweatLink = useStore((s) => s.part === 'skin' && s.sub === 'sweat')
  const bladderChip = useStore((s) => s.part === 'kidneys' && s.sub === 'bladder')
  const outChip = useStore((s) => s.part === 'kidneys' && s.sub === 'out')
  const skinAdhBridge = useMemo(
    () => [V(-0.06, 1.72, 0.18), V(-0.02, 1.78, 0.28), V(0.05, 1.82, 0.34)],
    [],
  )

  useFrame((_, dt) => {
    const { part, sub, excite } = useStore.getState()
    const fill = life.bladder
    const s = 0.11 + 0.14 * fill
    bladder.current.scale.set(s * 1.1, s, s * 0.85)
    const adh = part === 'kidneys' && sub === 'adh'
    const plumbing = part === 'kidneys' && (sub === 'bladder' || sub === 'out')
    const sweatPrev = part === 'skin' && sub === 'sweat'
    const adhDim = adh && fill > 0.45
    bladderMat.emissiveIntensity = plumbing
      ? 0.15 + 0.45 * fill + (sub === 'out' ? 0.15 * Math.sin(life.t * 3) : 0)
      : adhDim ? 0.06 + 0.22 * fill : 0.08 + 0.35 * fill
    tubeMat.emissiveIntensity =
      sub === 'out'
        ? 0.28 + 0.2 * Math.sin(life.t * 2.5) + (sweatPrev ? 0.08 : 0)
        : plumbing
          ? 0.22
          : sweatPrev
            ? 0.18 + 0.1 * Math.sin(life.t * 2)
            : 0.15
    const platePrev = part === 'blood' && sub === 'platelets'
    const lymphPrev = part === 'blood' && sub === 'lymph'
    const pitLink = part === 'hormones' && sub === 'pituitary'
    const teach = part === 'kidneys' && (sub === 'filter' || sub === 'nephron' || sub === 'adh')
    const nephOn = part === 'kidneys' && sub === 'nephron'
    const adhNeph = adh || nephOn
    nephronMat.userData.mult = nephOn ? 1 : adh ? 0.42 : 0.08
    if (adh && !nephOn) nephronMat.emissiveIntensity = 0.22 + 0.12 * Math.sin(life.t * 2)
    const capLink = part === 'blood' && sub === 'capillaries'
    const artLink = part === 'blood' && sub === 'arteries'
    const filtOn = part === 'kidneys' && (sub === 'filter' || sub === 'nephron')
    const capJump = excite && (capLink || filtOn || nephOn)
    glomMat.emissiveIntensity = capJump
      ? 0.45 + 0.25 * life.excite + 0.12 * Math.sin(life.t * 4)
      : platePrev && (filtOn || nephOn)
        ? 0.38 + 0.2 * Math.sin(life.t * 3.5)
        : lymphPrev && (filtOn || nephOn)
          ? 0.34 + 0.18 * Math.sin(life.t * 2.8)
          : nephOn || filtOn ? 0.4 + 0.35 * Math.sin(life.t * 3) : capLink ? 0.28 + 0.15 * Math.sin(life.t * 2) : 0.15
    glomMat.userData.mult = nephOn || filtOn || capLink ? 1 : 0.12
    const spd = adh ? 0.35 : teach ? 0.55 : 0.22
    const veinPrev = part === 'blood' && sub === 'veins'
    const filterChip = part === 'kidneys' && sub === 'filter'
    kidneyMat.emissiveIntensity = adh
      ? 0.15 + 0.2 * Math.sin(life.t * 2)
      : artLink && (filtOn || filterChip)
        ? 0.14 + 0.16 * Math.sin(life.t * 2.2) + 0.06 * life.vent
        : veinPrev || filterChip
          ? 0.1 + 0.1 * Math.sin(life.t * 1.6)
          : pitLink ? 0.1 + 0.12 * Math.sin(life.t * 1.8) : 0
    filterOff.current += dt * spd
    for (let i = 0; i < N; i++) {
      let u = (filterOff.current + i / N) % 1
      filterCurve.getPointAt(u, pt)
      dummy.position.copy(pt)
      const pulse = 0.7 + 0.5 * Math.sin(u * Math.PI * 2)
      dummy.scale.setScalar(0.018 * pulse * (teach ? 1.35 : 1))
      dummy.updateMatrix()
      drops.current.setMatrixAt(i, dummy.matrix)
    }
    drops.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      <mesh position={leftKidney} rotation={[0, 0.3, 0.15]} scale={[0.09, 0.14, 0.06]} material={kidneyMat} onClick={nephronTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <Tube pts={nephronPts} r={0.007} mat={nephronMat} onClick={nephronTap} />
      <mesh position={[leftKidney.x + 0.02, leftKidney.y + 0.06, leftKidney.z + 0.02]} scale={0.025} material={glomMat} onClick={nephronTap}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <mesh position={rightKidney} rotation={[0, -0.25, -0.1]} scale={[0.085, 0.13, 0.055]} material={kidneyMat} onClick={kidneyTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <Tube pts={leftUreter} r={0.014} mat={tubeMat} onClick={bladderTap} />
      <Tube pts={rightUreter} r={0.013} mat={tubeMat} onClick={bladderTap} />
      <mesh ref={bladder} position={bladderPos} material={bladderMat} onClick={bladderTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <instancedMesh ref={drops} args={[undefined, undefined, N]} material={dropMat} frustumCulled={false} onClick={filterTap}>
        <icosahedronGeometry args={[1, 0]} />
      </instancedMesh>
      <Pulses curve={filterCurve} count={3} speed={0.15} size={0.014} color="#d0f0ff" sys="kidneys" />
      <mesh position={[0, 1.12, 0.12]} scale={[0.04, 0.06, 0.04]} material={tubeMat} onClick={peeTap}>
        <cylinderGeometry args={[1, 0.7, 1, 5]} />
      </mesh>
      <UrethraSweatBudgetLink />
      {adhOn || sweatLink || pitPrev ? (
        <group onClick={adhTap} onPointerOver={hover} onPointerOut={unhover}>
          {adhOn || pitPrev ? (
            <Pulses poly={adhSignal} count={pitPrev ? 3 : 4} speed={pitPrev ? 0.12 : 0.16} size={0.012} color="#69db7c" sys="hormones" />
          ) : null}
          <Pulses
            poly={reclaimPath}
            count={adhOn ? 6 : sweatLink ? 4 : 2}
            speed={adhOn ? 0.26 : sweatLink ? 0.16 : 0.09}
            size={0.013}
            color="#74c0fc"
            sys="sweat"
          />
          {adhOn || sweatLink ? (
            <Pulses
              poly={skinAdhBridge}
              count={adhOn && sweatLink ? 4 : adhOn ? 3 : 2}
              speed={0.12}
              size={0.011}
              color="#9be7ff"
              sys="sweat"
            />
          ) : null}
        </group>
      ) : null}
    </group>
  )
}