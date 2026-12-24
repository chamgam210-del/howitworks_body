import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat, world } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { Pulses, V, hover, unhover, insideTap } from './common'

const LV = V(0.17, 1.98, 0.09)
const RA = V(0.0, 2.08, 0.1)
const RV = V(0.06, 1.95, 0.14)
const LA = V(0.2, 2.08, 0.05)

interface Circuit { out: THREE.Vector3[]; back: THREE.Vector3[]; pulm?: boolean; n: number; r: number }

function mirror(pts: THREE.Vector3[]) {
  return pts.map((p) => V(-p.x, p.y, p.z))
}

const circuits: Circuit[] = (() => {
  const head: Circuit = {
    n: 14, r: 0.02,
    out: [LV, V(0.13, 2.25, 0.07), V(0.06, 2.5, 0.04), V(0.05, 2.8, 0.0), V(0.02, 3.08, -0.02)],
    back: [V(-0.06, 3.05, -0.02), V(-0.06, 2.75, 0.0), V(-0.05, 2.45, 0.04), V(-0.04, 2.25, 0.08), RA],
  }
  const legR: Circuit = {
    n: 16, r: 0.02,
    out: [LV, V(0.14, 1.7, 0.0), V(0.14, 1.35, -0.02), V(0.2, 0.95, 0.0), V(0.2, 0.55, 0.0), V(0.2, 0.2, 0.04)],
    back: [V(0.15, 0.2, 0.04), V(0.15, 0.55, 0.0), V(0.15, 0.95, 0.0), V(0.05, 1.35, 0.0), V(0.0, 1.7, 0.05), RA],
  }
  const legL: Circuit = {
    n: 16, r: 0.02,
    out: [LV, V(0.1, 1.7, 0.0), V(-0.12, 1.35, -0.02), V(-0.2, 0.95, 0.0), V(-0.2, 0.55, 0.0), V(-0.2, 0.2, 0.04)],
    back: [V(-0.15, 0.2, 0.04), V(-0.15, 0.55, 0.0), V(-0.15, 0.95, 0.0), V(-0.05, 1.35, 0.0), V(-0.0, 1.7, 0.06), RA],
  }
  const armR: Circuit = {
    n: 8, r: 0.016,
    out: [LV, V(0.15, 2.26, 0.05), V(0.36, 2.24, 0.0), V(0.56, 2.14, 0.0)],
    back: [V(0.55, 2.1, 0.0), V(0.34, 2.18, 0.0), V(0.05, 2.22, 0.07), RA],
  }
  const armL: Circuit = {
    n: 8, r: 0.016,
    out: [LV, V(0.1, 2.29, 0.05), V(-0.3, 2.27, 0.0), V(-0.56, 2.14, 0.0)],
    back: [V(-0.55, 2.1, 0.0), V(-0.34, 2.18, 0.0), V(-0.1, 2.2, 0.07), RA],
  }
  const lungR: Circuit = {
    pulm: true, n: 12, r: 0.02,
    out: [RV, V(0.05, 2.2, 0.14), V(-0.1, 2.2, 0.1), V(-0.22, 2.1, 0.05), V(-0.28, 1.9, 0.03)],
    back: [V(-0.22, 1.9, 0.0), V(-0.18, 2.08, 0.0), V(-0.0, 2.18, 0.02), LA],
  }
  const lungL: Circuit = {
    pulm: true, n: 10, r: 0.02,
    out: [RV, V(0.1, 2.22, 0.14), V(0.24, 2.15, 0.1), V(0.3, 2.0, 0.05), V(0.3, 1.82, 0.04)],
    back: [V(0.24, 1.82, 0.0), V(0.26, 2.0, 0.0), V(0.24, 2.1, 0.0), LA],
  }
  void mirror
  return [head, legR, legL, armR, armL, lungR, lungL]
})()

const red = new THREE.Color('#ff3030')
const blue = new THREE.Color('#3a70ff')
const tmpC = new THREE.Color()

function CircuitView({ c }: { c: Circuit }) {
  const artTap = insideTap('vessels', 'blood', undefined, 'arteries')
  const veinTap = insideTap('vessels', 'blood', undefined, 'veins')
  const pulmTap = insideTap('vessels', 'blood', undefined, 'pulmonary')
  const circTap = insideTap('vessels', 'heart', undefined, 'circulation')
  const cellTap = insideTap('vessels', 'blood', undefined, 'cells')
  const im = useRef<THREE.InstancedMesh>(null!)
  const phase = useRef(Math.random())
  const N = c.n * 2
  const full = useMemo(() => new THREE.CatmullRomCurve3([...c.out, ...c.back], false, 'centripetal'), [c])
  const outGeo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c.out, false, 'centripetal'), 24, c.r * 0.45, 5, false), [c])
  const backGeo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c.back, false, 'centripetal'), 24, c.r * 0.45, 5, false), [c])
  const m = useMemo(() => {
    const warm = c.pulm ? '#6eb5ff' : '#ff7070'
  return {
      a: sysMat('vessels', c.pulm ? '#4d8dff' : '#ff4a4a', { opacity: 0.62, emissiveIntensity: 0.26 }),
      b: sysMat('vessels', c.pulm ? '#ff4a4a' : '#4d8dff', { opacity: 0.62, emissiveIntensity: 0.26 }),
      cell: sysMat('vessels', warm, { opacity: 0.92, emissiveIntensity: 0.55, roughness: 0.2, flatShading: false }),
    }
  }, [c])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const pt = useMemo(() => new THREE.Vector3(), [])
  useFrame((_, dt) => {
    if (world.peel < 0.08) {
      im.current.visible = false
      return
    }
    im.current.visible = true
    const st = useStore.getState()
    const pulmFocus = st.part === 'blood' && st.sub === 'pulmonary'
    const atriaPrev = st.part === 'heart' && st.sub === 'atria'
    const artFocus = st.part === 'blood' && st.sub === 'arteries'
    const cardiacPrev = st.part === 'muscles' && st.sub === 'cardiac'
    const ventPrev = st.part === 'heart' && st.sub === 'ventricles'
    const heartVess = st.part === 'heart' && st.sub === 'vessels'
    const veinFocus = st.part === 'blood' && st.sub === 'veins'
    const adhVein = st.part === 'kidneys' && st.sub === 'adh'
    const nephVein = st.part === 'kidneys' && (st.sub === 'nephron' || st.sub === 'filter')
    const legsJump = st.excite && (veinFocus || (st.part === 'bones' && st.sub === 'legs'))
    const sacsJump = st.excite && (pulmFocus || (st.part === 'lungs' && st.sub === 'sacs'))
    const marrowLink = st.part === 'bones' && st.sub === 'marrow'
    const cellsFocus = st.part === 'blood' && st.sub === 'cells'
    const circTeach = st.part === 'heart' && st.sub === 'circulation'
    const gutPeri = st.part === 'tummy' && (st.sub === 'gut' || st.sub === 'stomach')
    const smoothPeri = st.part === 'muscles' && st.sub === 'smooth'
    const thyMeta = st.part === 'hormones' && st.sub === 'thyroid'
    const sacsPrev = st.part === 'lungs' && st.sub === 'sacs'
    const cardiacPulmJump = st.excite && c.pulm && (pulmFocus || cardiacPrev)
    const pulmMult = c.pulm
      ? (pulmFocus ? 1 : cardiacPulmJump ? 0.95 : atriaPrev ? 0.74 : circTeach ? 0.72 : cardiacPrev ? 0.75 : sacsPrev ? 0.7 : 1)
      : circTeach ? 0.82 : sacsPrev ? 0.78 : 1
    const artMult = !c.pulm && (artFocus || heartVess || ventPrev || cardiacPrev)
      ? (artFocus ? 1 : ventPrev || cardiacPrev ? 0.86 : 0.78)
      : 1
    m.a.userData.mult = pulmMult * artMult
    const cardiacRush = st.excite && (cardiacPrev || artFocus)
    if (!c.pulm && (artFocus || heartVess || ventPrev || cardiacPrev)) {
      m.a.emissiveIntensity = 0.26 + 0.32 * life.vent + (cardiacRush ? 0.22 * life.excite : 0)
    } else if (!c.pulm) {
      m.a.emissiveIntensity = 0.26
    }
    m.cell.userData.mult = c.pulm && (circTeach || sacsPrev) && !pulmFocus && !sacsJump ? 0.85 : 1
    const armRush =
      st.excite && ((st.part === 'arm' && st.sub === 'blood') || (st.part === 'blood' && st.sub === 'arteries'))
    const cardiacRushCells = st.excite && (cardiacPrev || artFocus)
    const veinMult =
      !c.pulm &&
      (veinFocus || adhVein || nephVein || (st.part === 'bones' && st.sub === 'legs') || gutPeri || smoothPeri)
        ? veinFocus ? 1 : adhVein ? 0.78 : nephVein ? 0.82 : gutPeri || smoothPeri ? 0.76 : 0.72
        : 1
    m.b.userData.mult = pulmMult * veinMult
    if (
      !c.pulm &&
      (veinFocus || adhVein || nephVein || (st.part === 'bones' && st.sub === 'legs') || gutPeri || smoothPeri)
    ) {
      m.b.emissiveIntensity =
        0.26 + 0.28 * life.vent + (legsJump ? 0.2 * life.excite : 0) +
        (adhVein || nephVein ? 0.12 * Math.sin(life.t * 2) : 0) + (nephVein ? 0.06 : 0) +
        (gutPeri || smoothPeri ? 0.1 * Math.sin(life.t * 1.4) : 0)
    } else if (!c.pulm) {
      m.b.emissiveIntensity = 0.26
    }
    const marrowCellsJump = st.excite && (cellsFocus || marrowLink)
    const mealSlow = veinFocus ? 0.68 + 0.24 * (0.5 + 0.5 * Math.sin(life.t * 0.42)) : gutPeri || smoothPeri ? 0.85 : 1
    const metaRush = cellsFocus && (thyMeta || circTeach) ? 1.25 + 0.2 * life.vent : 1
    const rush =
      (1 + life.vent * 3.4 + life.beat * 1.0 + life.excite * 1.6 + (c.pulm && sacsJump ? 2.2 : 0) +
        (armRush && !c.pulm ? 1.8 : 0) + (cardiacRushCells && !c.pulm ? 2.1 : 0) + (legsJump && !c.pulm ? 1.5 : 0) +
        (marrowCellsJump ? 2 : 0)) *
      mealSlow *
      metaRush
    if (cellsFocus || marrowLink) {
      m.cell.emissiveIntensity = marrowCellsJump ? 0.82 + 0.15 * life.excite
        : marrowLink && cellsFocus ? 0.75
        : marrowLink || cellsFocus ? 0.65 : 0.55
    } else if (!c.pulm && (artFocus || heartVess || ventPrev || cardiacPrev)) {
      m.cell.emissiveIntensity =
        cardiacRushCells ? 0.72 + 0.18 * life.excite
        : artFocus || ventPrev || cardiacPrev ? 0.62 + (ventPrev || cardiacPrev ? 0.08 * life.vent : 0)
        : 0.55
    } else {
      m.cell.emissiveIntensity = 0.55
    }
    phase.current += Math.min(dt, 0.05) * 0.21 * rush
    for (let i = 0; i < N; i++) {
      const u = (phase.current + i / N) % 1
      full.getPointAt(u, pt)
      dummy.position.copy(pt)
      const nearHeart = Math.min(Math.abs(u - 0.05), Math.abs(u - 0.98))
      const beatPop = 1 + 0.4 * life.vent * Math.exp(-(nearHeart * nearHeart) * 120)
      dummy.scale.setScalar((1 + 0.42 * Math.sin(u * Math.PI * 2 * 3 + i)) * beatPop)
      dummy.updateMatrix()
      im.current.setMatrixAt(i, dummy.matrix)
      const s = THREE.MathUtils.smoothstep(u, 0.42, 0.58)
      if (c.pulm) tmpC.copy(blue).lerp(red, s)
      else tmpC.copy(red).lerp(blue, s)
      im.current.setColorAt(i, tmpC)
    }
    im.current.instanceMatrix.needsUpdate = true
    if (im.current.instanceColor) im.current.instanceColor.needsUpdate = true
  })
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const heartCirc = part === 'heart' && sub === 'circulation'
  const onOut = c.pulm ? (heartCirc ? circTap : pulmTap) : artTap
  const onBack = c.pulm ? (heartCirc ? circTap : pulmTap) : veinTap
  return (
    <>
      <mesh geometry={outGeo} material={m.a} onClick={onOut} onPointerOver={hover} onPointerOut={unhover} />
      <mesh geometry={backGeo} material={m.b} onClick={onBack} onPointerOver={hover} onPointerOut={unhover} />
      <instancedMesh ref={im} args={[undefined, undefined, N]} material={m.cell} frustumCulled={false} onClick={cellTap}>
        <dodecahedronGeometry args={[c.r * 0.95, 0]} />
      </instancedMesh>
    </>
  )
}

function ImmuneTraffic() {
  const wbc = useRef<THREE.InstancedMesh>(null!)
  const plt = useRef<THREE.InstancedMesh>(null!)
  const germ = useRef<THREE.Mesh>(null!)
  const wMat = useMemo(() => sysMat('immune', '#69db7c', { emissiveIntensity: 0.5, opacity: 0.95 }), [])
  const pMat = useMemo(() => sysMat('vessels', '#ffd43b', { emissiveIntensity: 0.4, opacity: 0.9 }), [])
  const germMat = useMemo(() => sysMat('vessels', '#ff4d6d', { emissiveIntensity: 0.65, opacity: 0.95 }), [])
  const curve = useMemo(() => new THREE.CatmullRomCurve3(circuits[0].out.concat(circuits[0].back), false, 'centripetal'), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const pt = useMemo(() => new THREE.Vector3(), [])
  const phase = useRef(0)
  const tap = insideTap('vessels', 'blood', undefined, 'platelets')
  const NW = 6
  const NP = 5
  useFrame((_, dt) => {
    const st = useStore.getState()
    const plate = st.part === 'blood' && st.sub === 'platelets'
    const enamelPrev = st.part === 'mouth' && st.sub === 'enamel'
    const marrowPrev = st.part === 'bones' && st.sub === 'marrow'
    const lymphPrev = st.part === 'blood' && st.sub === 'lymph'
    const skinDef = st.part === 'skin' && st.sub === 'defense'
    const on = plate || skinDef || marrowPrev || lymphPrev
    const dim = skinDef && !plate && !st.excite && !marrowPrev && !lymphPrev
    const chase = st.excite && (plate || skinDef) && life.excite > 0.25
    wMat.userData.mult = on ? (dim ? 0.55 : lymphPrev && !plate && !skinDef ? 0.45 : 1) : 0
    pMat.userData.mult = plate
      ? 1
      : lymphPrev && (skinDef || st.excite)
        ? 0.42
        : lymphPrev
          ? 0.38
          : enamelPrev
            ? 0.65
            : marrowPrev
              ? 0.5
              : skinDef && st.excite
                ? 0.75
                : skinDef
                  ? 0.35
                  : 0
    if (enamelPrev || plate) pMat.emissiveIntensity = plate ? 0.4 + (st.excite ? 0.2 : 0) : 0.32 + 0.12 * Math.sin(life.t * 2.5)
    germMat.userData.mult = chase ? 1 : 0
    if (!on || !wbc.current || !plt.current) return
    const rush = 1 + life.excite * (chase ? 4.5 : 2.2) + life.vent * 0.5
    phase.current += dt * 0.18 * rush
    if (chase && germ.current) {
      const gu = (phase.current + 0.14) % 1
      curve.getPointAt(gu, pt)
      germ.current.position.copy(pt)
      germ.current.scale.setScalar(0.022 + 0.008 * Math.sin(life.t * 8))
    }
    for (let i = 0; i < NW; i++) {
      const lag = chase && i === 0 ? 0 : i / NW
      const u = (phase.current + lag) % 1
      curve.getPointAt(u, pt)
      dummy.position.copy(pt)
      const lead = chase && i === 0
      dummy.scale.setScalar((lead ? 0.038 : 0.028) + 0.01 * Math.sin(life.t * 4 + i))
      dummy.updateMatrix()
      wbc.current.setMatrixAt(i, dummy.matrix)
    }
    for (let i = 0; i < NP; i++) {
      const u = (phase.current * 0.7 + i * 0.17) % 1
      curve.getPointAt(u, pt)
      dummy.position.copy(pt)
      dummy.rotation.set(Math.PI / 2, 0, life.t + i)
      dummy.scale.set(0.04, 0.04, 0.008)
      dummy.updateMatrix()
      plt.current.setMatrixAt(i, dummy.matrix)
    }
    wbc.current.instanceMatrix.needsUpdate = true
    plt.current.instanceMatrix.needsUpdate = true
  })
  return (
    <>
      <mesh ref={germ} material={germMat} frustumCulled={false} onClick={tap}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <instancedMesh ref={wbc} args={[undefined, undefined, NW]} material={wMat} frustumCulled={false} onClick={tap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 0]} />
      </instancedMesh>
      <instancedMesh ref={plt} args={[undefined, undefined, NP]} material={pMat} frustumCulled={false} onClick={tap}>
        <cylinderGeometry args={[1, 1, 0.2, 6]} />
      </instancedMesh>
    </>
  )
}

function VeinGutPostMealLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const veins = part === 'blood' && sub === 'veins'
  const gut = part === 'tummy' && (sub === 'gut' || sub === 'stomach')
  const panc = part === 'tummy' && sub === 'pancreas'
  if (!veins && !gut && !panc) return null
  const meal = [V(0.2, 1.72, 0.1), V(0.05, 1.78, 0.06), V(-0.1, 1.88, 0.0), V(-0.14, 2.05, 0.02)]
  const team = veins || gut || panc
  return (
    <>
      <Pulses poly={meal} count={team ? 6 : 4} speed={0.1 + (gut || panc ? 0.05 : 0.03)} size={0.012} color="#4d8dff" sys="vessels" phase={0.18} />
      <Pulses poly={[V(0.1, 1.64, 0.1), V(0.04, 1.7, 0.08), V(-0.02, 1.78, 0.05)]} count={gut || panc ? 5 : 3} speed={0.12} size={0.011} color="#ffa94d" sys="gut" phase={0.42} />
    </>
  )
}

function FilterArteryPressureLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const filt = part === 'kidneys' && (sub === 'filter' || sub === 'nephron')
  const art = part === 'blood' && sub === 'arteries'
  if (!filt && !art) return null
  const pressure = [V(-0.2, 1.56, -0.08), V(-0.08, 1.68, 0.0), V(0.06, 1.86, 0.05), V(0.14, 1.98, 0.02)]
  return (
    <>
      <Pulses poly={pressure} count={filt && art ? 6 : 5} speed={0.22 + life.vent * 0.2} size={0.013} color="#ff6b6b" sys="vessels" />
      <Pulses poly={[V(-0.2, 1.56, -0.08), V(-0.22, 1.52, -0.1)]} count={4} speed={0.16} size={0.012} color="#c678dd" sys="kidneys" phase={0.32} />
    </>
  )
}

function GutCapillaryWasteLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const gut = part === 'tummy' && (sub === 'gut' || sub === 'stomach')
  const cap = part === 'blood' && sub === 'capillaries'
  const veins = part === 'blood' && sub === 'veins'
  if (!gut && !cap && !veins) return null
  const absorb = [V(0.14, 1.64, 0.1), V(0.22, 1.72, 0.1), V(0.28, 1.74, 0.12)]
  const waste = [V(0.28, 1.74, 0.12), V(0.12, 1.66, 0.08), V(-0.04, 1.62, 0.06)]
  const team = gut || cap
  return (
    <>
      <Pulses poly={absorb} count={team ? 6 : 4} speed={gut ? 0.14 : 0.11} size={0.012} color="#ffa94d" sys="gut" />
      <Pulses poly={waste} count={cap || veins || gut ? 5 : 3} speed={0.12} size={0.011} color="#69db7c" sys="vessels" phase={0.32} />
    </>
  )
}

function VesselVeinsReturnWaveEchoLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const vess = part === 'heart' && sub === 'vessels'
  const veins = part === 'blood' && sub === 'veins'
  if (!vess && !veins) return null
  const echo = [V(-0.22, 1.9, 0.02), V(-0.16, 1.96, 0.04), V(-0.1, 2.0, 0.06), V(-0.06, 2.04, 0.08)]
  const spd = 0.14 + life.atria * 0.26 + life.breath * 0.1
  return (
    <>
      <Pulses poly={echo} count={vess && veins ? 6 : 5} speed={spd} size={0.013} color="#6eb5ff" sys="vessels" phase={0.12} />
      <Pulses poly={echo} count={4} speed={spd * 0.98} size={0.012} color="#4d8dff" sys="vessels" phase={0.38} />
    </>
  )
}

function VeinAtriaEchoSurgeLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const veins = part === 'blood' && sub === 'veins'
  const atria = part === 'heart' && sub === 'atria'
  if (!veins && !atria) return null
  const surge = [V(-0.24, 1.88, 0.02), V(-0.14, 2.0, 0.05), V(-0.06, 2.05, 0.08), V(0.0, 2.08, 0.1)]
  const spd = 0.16 + life.atria * 0.34 + life.breath * 0.2
  return (
    <>
      <Pulses poly={surge} count={veins && atria ? 7 : 6} speed={spd} size={0.014} color="#4d8dff" sys="vessels" />
      <Pulses poly={surge} count={5} speed={spd * 1.06} size={0.013} color="#ff9ab8" sys="heart" phase={0.28} />
    </>
  )
}

function VeinAtriaReturnWaveEchoLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const veins = part === 'blood' && sub === 'veins'
  const atria = part === 'heart' && sub === 'atria'
  if (!veins && !atria) return null
  const echo = [V(-0.22, 1.9, 0.02), V(-0.1, 2.02, 0.06), V(-0.04, 2.06, 0.08), V(0.0, 2.08, 0.1)]
  const spd = 0.14 + life.atria * 0.28 + life.breath * 0.08
  return (
    <>
      <Pulses poly={echo} count={veins && atria ? 6 : 5} speed={spd} size={0.013} color="#4d8dff" sys="vessels" phase={0.1} />
      <Pulses poly={echo} count={4} speed={spd * 1.02} size={0.012} color="#ff9ab8" sys="heart" phase={0.35} />
    </>
  )
}

function CirculationVeinsRootEchoLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const circ = part === 'heart' && sub === 'circulation'
  const veins = part === 'blood' && sub === 'veins'
  if (!circ && !veins) return null
  const root = [V(-0.22, 1.9, 0.02), V(-0.12, 1.98, 0.05), V(-0.06, 2.04, 0.08), V(-0.04, 2.06, 0.08)]
  const spd = 0.13 + life.atria * 0.24 + life.breath * 0.14
  return (
    <>
      <Pulses poly={root} count={circ && veins ? 6 : 5} speed={spd} size={0.013} color="#6eb5ff" sys="heart" />
      <Pulses poly={root} count={4} speed={spd * 1.02} size={0.012} color="#4d8dff" sys="vessels" phase={0.3} />
    </>
  )
}

function VeinCirculationReturnRootLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const veins = part === 'blood' && sub === 'veins'
  const circ = part === 'heart' && sub === 'circulation'
  if (!veins && !circ) return null
  const root = [V(-0.22, 1.9, 0.02), V(-0.14, 1.95, 0.06), V(-0.08, 2.0, 0.08), V(-0.06, 2.06, 0.08)]
  const spd = 0.14 + life.atria * 0.22 + life.breath * 0.1
  return (
    <>
      <Pulses poly={root} count={veins && circ ? 6 : 5} speed={spd} size={0.013} color="#4d8dff" sys="vessels" />
      <Pulses poly={root} count={4} speed={spd * 0.95} size={0.012} color="#6eb5ff" sys="heart" phase={0.25} />
    </>
  )
}

function VeinsCirculationRootSurgeLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const veins = part === 'blood' && sub === 'veins'
  const circ = part === 'heart' && sub === 'circulation'
  if (!veins && !circ) return null
  const surge = [V(-0.24, 1.88, 0.02), V(-0.16, 1.96, 0.05), V(-0.1, 2.02, 0.08), V(-0.04, 2.06, 0.1), V(0.04, 2.08, 0.1)]
  const hit = life.breath > 0.58 && life.atria > 0.45 && life.vent > 0.42
  const spd = 0.15 + life.atria * 0.32 + life.breath * 0.2 + (hit ? 0.06 : 0)
  return (
    <>
      <Pulses poly={surge} count={veins && circ ? 7 : 6} speed={spd} size={0.014} color="#4d8dff" sys="vessels" phase={0.08} />
      <Pulses poly={surge} count={5} speed={spd * 1.04} size={0.013} color="#6eb5ff" sys="heart" phase={0.38} />
    </>
  )
}

function ArteriesVentricleAorticSurgeLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const art = part === 'blood' && sub === 'arteries'
  const vent = part === 'heart' && sub === 'ventricles'
  if (!art && !vent) return null
  const surge = [V(0.1, 1.98, 0.1), V(0.1, 2.0, 0.12), V(0.12, 2.04, 0.14), V(0.13, 2.08, 0.12)]
  const hit = life.vent > 0.48 && life.atria > 0.42
  const spd = 0.18 + life.vent * 0.34 + (hit ? 0.06 : 0)
  return (
    <>
      <Pulses poly={surge} count={art && vent ? 7 : 6} speed={spd} size={0.015} color="#ff4a4a" sys="vessels" />
      <Pulses poly={surge} count={5} speed={spd * 1.03} size={0.014} color="#ff5d7a" sys="heart" phase={0.28} />
    </>
  )
}

function ArteryCirculationAorticRootLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const art = part === 'blood' && sub === 'arteries'
  const circ = part === 'heart' && sub === 'circulation'
  if (!art && !circ) return null
  const root = [V(0.1, 1.98, 0.1), V(0.12, 2.02, 0.08), V(0.14, 2.08, 0.06), V(0.14, 2.12, 0.04)]
  const spd = 0.24 + life.vent * 0.32
  return (
    <>
      <Pulses poly={root} count={art && circ ? 6 : 5} speed={spd} size={0.014} color="#ff5d7a" sys="heart" />
      <Pulses poly={root} count={4} speed={spd * 0.94} size={0.013} color="#ff4a4a" sys="vessels" phase={0.3} />
    </>
  )
}

function ArteryCapillaryMeshLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const art = part === 'blood' && sub === 'arteries'
  const cap = part === 'blood' && sub === 'capillaries'
  if (!art && !cap) return null
  const leg = [V(0.14, 1.98, 0.02), V(0.18, 1.9, 0.05), V(0.24, 1.82, 0.09), V(0.28, 1.74, 0.12)]
  return (
    <>
      <Pulses poly={leg} count={art || cap ? 6 : 4} speed={0.24 + life.vent * 0.2} size={0.014} color="#ff4a4a" sys="vessels" />
      <Pulses poly={leg} count={5} speed={0.15 + life.vent * 0.1} size={0.011} color="#ffa8a8" sys="vessels" phase={0.28} />
    </>
  )
}

function CapillaryStomachMeshLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const stomach = part === 'tummy' && sub === 'stomach'
  const cap = part === 'blood' && sub === 'capillaries'
  if (!stomach && !cap) return null
  const mesh = [V(0.1, 1.62, 0.1), V(0.18, 1.66, 0.09), V(0.26, 1.72, 0.11), V(0.28, 1.74, 0.12)]
  return (
    <>
      <Pulses poly={mesh} count={stomach && cap ? 6 : 5} speed={0.13 + life.vent * 0.08} size={0.012} color="#ffa8a8" sys="vessels" />
      <Pulses poly={mesh} count={4} speed={0.11} size={0.011} color="#ffa94d" sys="gut" phase={0.38} />
    </>
  )
}

function CapillarySmoothLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const cap = part === 'blood' && sub === 'capillaries'
  const smooth = part === 'muscles' && sub === 'smooth'
  const gut = part === 'tummy' && (sub === 'gut' || sub === 'stomach')
  if (!cap && !smooth && !gut) return null
  const belly = [V(0.04, 1.54, 0.08), V(0.12, 1.62, 0.08), V(0.22, 1.72, 0.1), V(0.28, 1.74, 0.12)]
  const spd = 0.12 + (smooth || gut ? 0.06 : 0.04)
  return (
    <>
      <Pulses poly={belly} count={cap && (smooth || gut) ? 6 : 5} speed={spd} size={0.012} color="#ffa8a8" sys="vessels" />
      <Pulses poly={belly} count={4} speed={spd * 0.85} size={0.011} color="#7bd34a" sys="gut" phase={0.35} />
    </>
  )
}

function LymphSalivaLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const lymph = part === 'blood' && sub === 'lymph'
  const saliva = part === 'mouth' && (sub === 'saliva' || sub === 'chew')
  if (!lymph && !saliva) return null
  const tonsil = [V(0.08, 2.64, 0.36), V(0.1, 2.48, 0.3), V(0.11, 2.15, 0.24), V(0.12, 1.92, 0.26)]
  const gateLoop = [V(0.11, 2.15, 0.24), V(0.1, 2.48, 0.3), V(0.08, 2.64, 0.36), V(0.09, 2.52, 0.32)]
  const steady = lymph || saliva
  return (
    <>
      <Pulses poly={tonsil} count={lymph && saliva ? 6 : 5} speed={saliva ? 0.14 : 0.11} size={0.012} color="#b8f0ff" sys="mouth" />
      <Pulses poly={tonsil} count={4} speed={0.1} size={0.011} color="#8ce99a" sys="immune" phase={0.42} />
      {steady ? (
        <Pulses poly={gateLoop} count={lymph && saliva ? 5 : 4} speed={0.09} size={0.01} color="#8ce99a" sys="immune" phase={0.65} />
      ) : null}
    </>
  )
}

function LymphDefenseLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const lymph = part === 'blood' && sub === 'lymph'
  const def = part === 'skin' && sub === 'defense'
  const plate = part === 'blood' && sub === 'platelets'
  if (!lymph && !def && !plate) return null
  const path = [V(0.12, 1.92, 0.26), V(0.14, 1.88, 0.22), V(0.12, 1.85, 0.25)]
  return (
    <Pulses poly={path} count={lymph && plate ? 5 : lymph ? 4 : plate ? 3 : 3} speed={lymph ? 0.14 : plate ? 0.12 : 0.11} size={0.012} color="#8ce99a" sys="immune" />
  )
}

function PatrolLymphSteadyLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const plate = part === 'blood' && sub === 'platelets'
  const lymph = part === 'blood' && sub === 'lymph'
  const def = part === 'skin' && sub === 'defense'
  if (!plate && !lymph && !def) return null
  const path = [V(0.08, 1.95, 0.12), V(0.1, 1.9, 0.18), V(0.12, 1.88, 0.24), V(-0.15, 1.85, 0.25)]
  const nodeLoop = [V(-0.15, 1.85, 0.25), V(-0.08, 1.92, 0.22), V(0.06, 1.9, 0.14), V(0.08, 1.95, 0.12)]
  const hot = (plate && lymph) || (lymph && def) || (plate && def)
  return (
    <>
      <Pulses
        poly={path}
        count={hot ? 6 : 5}
        speed={0.11 + (lymph ? 0.05 : 0) + (hot ? 0.04 : 0)}
        size={0.012}
        color="#69db7c"
        sys="immune"
        phase={0.3}
      />
      {lymph || plate || def ? (
        <Pulses poly={nodeLoop} count={hot ? 5 : 4} speed={0.1 + (lymph && plate ? 0.05 : 0)} size={0.011} color="#b8ff7a" sys="immune" phase={0.55} />
      ) : null}
    </>
  )
}

function LymphFlow() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const tap = insideTap('immune', 'blood', undefined, 'lymph')
  const paths = useMemo(
    () => [
      [V(0.2, 0.55, 0.04), V(0.16, 1.0, 0.06), V(0.18, 1.72, 0.22)],
      [V(-0.2, 0.55, 0.04), V(-0.1, 1.05, 0.08), V(-0.15, 1.85, 0.25)],
      [V(0.5, 1.68, 0.12), V(0.32, 1.9, 0.18), V(0.12, 2.05, 0.2)],
    ],
    [],
  )
  const lymph = part === 'blood' && sub === 'lymph'
  const capPrev = part === 'blood' && sub === 'capillaries'
  const skinDef = part === 'skin' && sub === 'defense'
  if (!lymph && !skinDef && !capPrev) return null
  const count = lymph ? 5 : capPrev ? 2 : skinDef ? 5 : 2
  const speed = lymph ? 0.18 : capPrev ? 0.07 : skinDef ? 0.13 : 0.07
  const size = capPrev ? 0.01 : 0.013
  return (
    <group onClick={tap} onPointerOver={hover} onPointerOut={unhover}>
      {paths.map((poly, i) => (
        <Pulses key={i} poly={poly} count={count} speed={speed + i * 0.02} size={size} color="#b8ff7a" sys="immune" />
      ))}
    </group>
  )
}

function VeinNephronFilterLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const veins = part === 'blood' && sub === 'veins'
  const neph = part === 'kidneys' && (sub === 'nephron' || sub === 'filter')
  if (!veins && !neph) return null
  const path = [
    V(-0.22, 1.46, -0.1), V(-0.14, 1.58, -0.02), V(-0.08, 1.7, 0.08), V(-0.02, 1.82, 0.12), V(0.06, 1.95, 0.12),
  ]
  return (
    <Pulses poly={path} count={neph && veins ? 6 : neph || veins ? 5 : 3} speed={neph ? 0.14 : 0.11} size={0.012} color="#74c0fc" sys="vessels" phase={0.15} />
  )
}

function VeinAdhReclaimLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const veins = part === 'blood' && sub === 'veins'
  const adh = part === 'kidneys' && sub === 'adh'
  if (!veins && !adh) return null
  const path = [V(-0.2, 1.72, -0.08), V(-0.08, 1.82, 0.02), V(0.05, 1.95, 0.12), V(0.08, 2.02, 0.14)]
  return (
    <Pulses poly={path} count={adh ? 5 : veins ? 4 : 3} speed={adh ? 0.15 : 0.11} size={0.012} color="#74c0fc" sys="vessels" phase={0.2} />
  )
}

function VeinLegPumpLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const veins = part === 'blood' && sub === 'veins'
  const legs = part === 'bones' && sub === 'legs'
  if (!veins && !legs) return null
  const path = [V(0.2, 0.95, 0.04), V(0.12, 1.45, 0.06), V(0.08, 1.85, 0.08), V(0.05, 2.05, 0.1)]
  const jump = excite && (veins || legs)
  return (
    <Pulses
      poly={path}
      count={jump ? 5 : veins ? 3 : 2}
      speed={jump ? 0.38 : 0.14}
      size={0.013}
      color="#4d8dff"
      sys="vessels"
    />
  )
}

function ArmBloodArteryLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const arm = part === 'arm' && sub === 'blood'
  const art = part === 'blood' && sub === 'arteries'
  if (!arm && !art) return null
  const path = [V(0.12, 1.98, 0.1), V(0.28, 2.08, 0.07), V(0.42, 2.12, 0.05), V(0.5, 2.14, 0.04)]
  const jump = excite && (arm || art)
  return (
    <Pulses
      poly={path}
      count={jump ? 6 : arm ? 4 : 2}
      speed={jump ? 0.45 + life.vent * 0.2 : 0.18}
      size={0.014}
      color="#ff4a4a"
      sys="vessels"
    />
  )
}

function DefensePatrolLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const plate = part === 'blood' && sub === 'platelets'
  const def = part === 'skin' && sub === 'defense'
  if (!plate && !def) return null
  const path = [V(0.14, 1.9, 0.22), V(0.16, 1.82, 0.16), V(0.1, 1.78, 0.12), V(0.06, 1.85, 0.1)]
  const jump = excite && (plate || def)
  return (
    <Pulses
      poly={path}
      count={jump ? 5 : plate ? 3 : 2}
      speed={jump ? 0.35 : 0.12}
      size={0.013}
      color="#69db7c"
      sys="immune"
    />
  )
}

function MarrowCapillaryFactoryLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const marrow = part === 'bones' && sub === 'marrow'
  const cap = part === 'blood' && sub === 'capillaries'
  const cells = part === 'blood' && sub === 'cells'
  if (!marrow && !cap && !cells) return null
  const path = [V(0.2, 0.95, 0.02), V(0.22, 1.32, 0.04), V(0.26, 1.68, 0.09), V(0.28, 1.74, 0.12)]
  const jump = excite && (marrow || cap)
  return (
    <>
      <Pulses poly={path} count={jump ? 6 : marrow || cap ? 5 : 4} speed={jump ? 0.26 : 0.12} size={0.012} color="#ffd43b" sys="vessels" />
      <Pulses poly={path} count={4} speed={0.1} size={0.011} color="#ffa8a8" sys="vessels" phase={0.38} />
    </>
  )
}

function MarrowPlateletLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const marrow = part === 'bones' && sub === 'marrow'
  const plate = part === 'blood' && sub === 'platelets'
  if (!marrow && !plate) return null
  const path = [V(0.2, 0.95, 0.02), V(0.15, 1.28, 0.03), V(0.1, 1.62, 0.06), V(0.08, 1.9, 0.1)]
  const jump = excite && (marrow || plate)
  const factory = [V(0.2, 0.95, 0.02), V(0.18, 1.05, 0.02), V(0.16, 1.15, 0.025)]
  return (
    <>
      <Pulses
        poly={path}
        count={jump ? 7 : marrow && plate ? 6 : plate ? 5 : 4}
        speed={jump ? 0.32 + life.excite * 0.22 : plate ? 0.15 : 0.11}
        size={jump ? 0.015 : 0.012}
        color="#ffd43b"
        sys="vessels"
        phase={0.2}
      />
      {marrow || jump ? (
        <Pulses poly={factory} count={jump ? 4 : 3} speed={jump ? 0.28 : 0.14} size={0.011} color="#ff6b6b" sys="vessels" phase={0.45} />
      ) : null}
    </>
  )
}

function LymphFilterLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const lymph = part === 'blood' && sub === 'lymph'
  const filt = part === 'kidneys' && (sub === 'filter' || sub === 'nephron')
  if (!lymph && !filt) return null
  const path = [V(-0.12, 1.88, 0.24), V(-0.16, 1.72, 0.08), V(-0.2, 1.58, -0.08)]
  return (
    <Pulses poly={path} count={lymph && filt ? 5 : 4} speed={lymph ? 0.13 : 0.1} size={0.012} color="#8ce99a" sys="immune" phase={0.18} />
  )
}

function MarrowBloodLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const marrow = part === 'bones' && sub === 'marrow'
  const cells = part === 'blood' && sub === 'cells'
  const plate = part === 'blood' && sub === 'platelets'
  if (!marrow && !cells && !plate) return null
  const jump = excite && (marrow || cells)
  const path = [V(0.2, 0.95, 0.02), V(0.16, 1.38, 0.04), V(0.11, 1.72, 0.08), V(0.08, 1.95, 0.12)]
  return (
    <Pulses
      poly={path}
      count={jump ? 7 : marrow ? 5 : cells ? 4 : plate ? 3 : 2}
      speed={jump ? 0.38 + life.excite * 0.25 : marrow ? 0.2 : plate ? 0.11 : 0.13}
      size={jump ? 0.016 : 0.014}
      color="#ff6b6b"
      sys="vessels"
    />
  )
}

function AdrenalStressNerveLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const path = useMemo(
    () => [V(-0.2, 1.54, -0.08), V(-0.06, 1.88, -0.07), V(0, 2.18, -0.09), V(0, 2.48, -0.09)],
    [],
  )
  const burst = excite && part === 'hormones' && (sub === 'stress' || sub === 'adrenal')
  const nervePrev = part === 'nerves' && sub === 'signals'
  const stressPrev = part === 'hormones' && (sub === 'stress' || sub === 'adrenal') && !excite
  if (!burst && !nervePrev && !stressPrev) return null
  return (
    <>
      <Pulses
        poly={path}
        count={burst ? 5 : nervePrev ? 3 : 2}
        speed={burst ? 0.5 : nervePrev ? 0.14 : 0.1}
        size={burst ? 0.016 : 0.012}
        color="#e599f7"
        sys="hormones"
      />
      {burst || nervePrev ? (
        <Pulses
          poly={[V(0, 2.48, -0.09), V(0, 2.72, -0.08), V(0.04, 2.88, -0.07)]}
          count={burst ? 4 : 2}
          speed={burst ? 0.68 : 0.15}
          size={0.014}
          color="#fff36b"
          sys="nerves"
        />
      ) : null}
    </>
  )
}

function CortisolSurge() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const paths = useMemo(
    () => [
      [V(-0.21, 1.54, -0.08), V(-0.06, 1.82, 0.04), V(0.13, 2.25, 0.07), V(0.17, 1.98, 0.09)],
      [V(0.19, 1.5, -0.09), V(0.12, 1.78, 0.02), V(0.06, 1.95, 0.14), V(0.06, 1.95, 0.14)],
    ],
    [],
  )
  const burst = part === 'hormones' && (sub === 'stress' || sub === 'adrenal') && excite
  const preview = part === 'hormones' && (sub === 'stress' || sub === 'adrenal') && !excite
  if (!burst && !preview) return null
  const airwayPath = [V(-0.21, 1.54, -0.08), V(0.02, 2.2, 0.04), V(0, 2.48, -0.02)]
  return (
    <>
      {paths.map((poly, i) => (
        <Pulses
          key={i}
          poly={poly}
          count={burst ? 5 : 2}
          speed={burst ? 0.42 + i * 0.05 : 0.08}
          size={burst ? 0.015 : 0.01}
          color="#e599f7"
          sys="hormones"
        />
      ))}
      {burst ? (
        <Pulses poly={airwayPath} count={5} speed={0.36 + life.excite * 0.15} size={0.012} color="#b9ecff" sys="air" />
      ) : null}
    </>
  )
}

function HormonePlasmaPreview() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const poly = useMemo(
    () => [V(0.13, 2.25, 0.07), V(0.15, 2.0, 0.12), V(0.05, 1.8, 0.1), V(-0.04, 1.75, 0.08)],
    [],
  )
  const cells = part === 'blood' && sub === 'cells'
  const msg = part === 'hormones' && sub === 'messengers'
  if (!cells && !msg) return null
  const jump = excite && (cells || msg)
  return (
    <Pulses
      poly={poly}
      count={jump ? 5 : cells && !msg ? 2 : 4}
      speed={jump ? 0.38 : cells ? 0.09 : 0.18}
      size={jump ? 0.016 : cells ? 0.011 : 0.014}
      color="#ffe066"
      sys="hormones"
    />
  )
}

function PulmonaryDiaphragmDomeLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const pulm = part === 'blood' && sub === 'pulmonary'
  const diaph = part === 'lungs' && sub === 'diaphragm'
  if (!pulm && !diaph) return null
  const dome = [V(-0.22, 1.9, 0.02), V(-0.1, 1.8, 0.05), V(0, 1.68, 0.06)]
  const spd = 0.16 + life.breath * 0.24 + life.vent * 0.1
  const gate = life.breath > 0.55 ? 1.08 : 0.9
  return (
    <>
      <Pulses poly={dome} count={pulm && diaph ? 6 : 5} speed={spd * gate} size={0.013} color="#4d8dff" sys="vessels" />
      <Pulses poly={dome} count={4} speed={spd * 0.94} size={0.012} color="#b9ecff" sys="air" phase={0.36} />
    </>
  )
}

function CapillaryMesh() {
  const im = useRef<THREE.InstancedMesh>(null!)
  const mat = useMemo(() => sysMat('vessels', '#ffa8a8', { opacity: 0.35, emissiveIntensity: 0.25 }), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const sites = useMemo(
    () => [
      [0.28, 1.74, 0.12], [-0.26, 1.7, 0.1], [0.22, 2.35, 0.05], [-0.18, 1.42, 0.08],
      [0.45, 1.55, 0.05], [-0.38, 2.0, 0.06], [0.12, 2.88, -0.02], [0.5, 1.68, 0.15],
    ] as [number, number, number][],
    []
  )
  const tap = insideTap('vessels', 'blood', undefined, 'capillaries')
  useFrame(() => {
    const st = useStore.getState()
    const on = st.part === 'blood' && st.sub === 'capillaries'
    const artPrev = st.part === 'blood' && st.sub === 'arteries'
    const smoothPrev = st.part === 'muscles' && st.sub === 'smooth'
    const gutPrev = st.part === 'tummy' && (st.sub === 'gut' || st.sub === 'stomach')
    const filterLink = st.part === 'kidneys' && (st.sub === 'filter' || st.sub === 'nephron')
    const nephron = st.part === 'kidneys' && st.sub === 'nephron'
    const capJump = st.excite && (on || filterLink || nephron)
    mat.userData.mult = on ? 1 : artPrev ? 0.72 : smoothPrev || gutPrev ? 0.68 : filterLink ? 0.52 : 0.12
    mat.emissiveIntensity = capJump
      ? 0.34 + 0.2 * life.excite + 0.1 * Math.sin(life.t * 4)
      : on && (artPrev || smoothPrev || gutPrev)
        ? 0.34 + 0.14 * Math.sin(life.t * 2.2)
        : nephron || on
          ? 0.28 + 0.15 * Math.sin(life.t * 2.5)
          : filterLink
            ? 0.22
            : artPrev || smoothPrev || gutPrev
              ? 0.22 + 0.1 * Math.sin(life.t * 1.8)
              : 0.15
    if (!im.current) return
    const t = life.t
    for (let i = 0; i < sites.length; i++) {
      const [x, y, z] = sites[i]
      const wobble = 0.018 + 0.012 * Math.sin(t * 2.4 + i)
      dummy.position.set(x + Math.sin(t + i) * wobble, y, z + Math.cos(t * 1.3 + i) * wobble)
      dummy.scale.set(wobble * 2.2, wobble * 0.6, wobble * 2.2)
      dummy.rotation.y = t * 0.5 + i
      dummy.updateMatrix()
      im.current.setMatrixAt(i, dummy.matrix)
    }
    im.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={im} args={[undefined, undefined, sites.length]} material={mat} frustumCulled={false} onClick={tap} onPointerOver={hover} onPointerOut={unhover}>
      <torusGeometry args={[1, 0.22, 4, 8]} />
    </instancedMesh>
  )
}

export function Blood() {
  const root = useRef<THREE.Group>(null!)
  useFrame(() => {
    if (root.current) root.current.visible = world.peel > 0.07
  })
  return (
    <group ref={root}>
      {circuits.map((c, i) => (
        <CircuitView key={i} c={c} />
      ))}
      <CapillaryMesh />
      <VesselVeinsReturnWaveEchoLink />
      <VeinAtriaReturnWaveEchoLink />
      <VeinAtriaEchoSurgeLink />
      <CirculationVeinsRootEchoLink />
      <VeinCirculationReturnRootLink />
      <VeinsCirculationRootSurgeLink />
      <ArteriesVentricleAorticSurgeLink />
      <ArteryCirculationAorticRootLink />
      <ArteryCapillaryMeshLink />
      <FilterArteryPressureLink />
      <VeinGutPostMealLink />
      <GutCapillaryWasteLink />
      <CapillaryStomachMeshLink />
      <CapillarySmoothLink />
      <LymphSalivaLink />
      <HormonePlasmaPreview />
      <CortisolSurge />
      <AdrenalStressNerveLink />
      <MarrowBloodLink />
      <MarrowPlateletLink />
      <MarrowCapillaryFactoryLink />
      <LymphFilterLink />
      <DefensePatrolLink />
      <ArmBloodArteryLink />
      <VeinLegPumpLink />
      <VeinAdhReclaimLink />
      <VeinNephronFilterLink />
      <LymphDefenseLink />
      <PatrolLymphSteadyLink />
      <PulmonaryDiaphragmDomeLink />
      <LymphFlow />
      <ImmuneTraffic />
    </group>
  )
}
