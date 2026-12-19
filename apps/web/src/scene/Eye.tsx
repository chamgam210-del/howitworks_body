import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { shellMat, sysMat, clipPlane } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { Pulses, V, hover, unhover, insideTap, outsideTap } from './common'

const R = 0.054
const SKIN_LID = '#fad8d3'

function OpticNervePulses({ curve }: { curve: THREE.CatmullRomCurve3 }) {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const retina = part === 'eye' && sub === 'retina'
  const mem = part === 'brain' && sub === 'memory'
  const jump = excite && (retina || mem)
  const steady = retina || mem
  return (
    <Pulses
      curve={curve}
      count={jump ? 6 : steady ? 5 : 3}
      speed={jump ? 0.85 + life.excite * 0.4 : steady ? 0.36 : 0.5}
      size={jump ? 0.008 : 0.006}
      color="#fff36b"
      sys="nerves"
    />
  )
}

function ReflexPupilStemBlinkLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const reflex = part === 'nerves' && sub === 'reflex'
  const pupil = part === 'eye' && sub === 'pupil'
  if (!reflex && !pupil) return null
  const stem = [V(0, 2.35, -0.04), V(0.1, 2.42, 0.06), V(0.28, 2.5, 0.12), V(0.42, 2.05, 0.14)]
  const blink = life.blink > 0.32
  return (
    <Pulses poly={stem} count={blink ? 5 : 4} speed={blink ? 1.1 : 0.45} size={0.012} color="#fff36b" sys="nerves" phase={0.2} />
  )
}

function PupilReflexStemDubLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const reflex = part === 'nerves' && sub === 'reflex'
  const pupil = part === 'eye' && sub === 'pupil'
  if (!reflex && !pupil) return null
  const dub = [V(0, 2.35, -0.04), V(0.14, 2.44, 0.08), V(0.32, 2.52, 0.12), V(0.42, 2.05, 0.14)]
  const hit = life.blink > 0.32 && life.vent > 0.4
  const spd = hit ? 0.55 + life.vent * 0.35 : 0.38
  return (
    <>
      <Pulses poly={dub} count={hit ? 6 : 5} speed={spd} size={0.012} color="#fff36b" sys="nerves" phase={0.12} />
      <Pulses poly={dub} count={4} speed={spd * 1.08} size={0.011} color="#ffd8a8" sys="heart" phase={0.55} />
    </>
  )
}

function ReflexPupilLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const reflex = part === 'nerves' && sub === 'reflex'
  const pupil = part === 'eye' && sub === 'pupil'
  if (!reflex && !pupil) return null
  const arc = [V(0.42, 2.05, 0.14), V(0.15, 2.42, 0.16), V(-0.38, 2.78, 0.2)]
  const jump = excite && reflex
  return (
    <Pulses
      poly={arc}
      count={jump ? 6 : reflex || pupil ? 5 : 3}
      speed={jump ? 1.4 : reflex ? 0.75 : 0.5}
      size={jump ? 0.014 : 0.011}
      color="#fff36b"
      sys="nerves"
      phase={0.1}
    />
  )
}

function FlashRetinaMemoryLink() {
  const flash = useStore((s) => s.flash)
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const retina = part === 'eye' && sub === 'retina'
  const mem = part === 'brain' && sub === 'memory'
  if (!flash && !retina && !mem) return null
  const glare = [V(-0.38, 2.78, 0.34), V(-0.38, 2.78, 0.2), V(-0.28, 2.84, 0.12), V(-0.22, 2.88, 0.1)]
  const memory = [V(-0.22, 2.88, 0.1), V(-0.14, 2.94, 0.06), V(-0.1, 2.99, 0.04)]
  return (
    <>
      <Pulses poly={glare} count={flash ? 7 : retina ? 5 : 3} speed={flash ? 0.88 : 0.42} size={flash ? 0.014 : 0.011} color="#fff9db" sys="eyeIn" />
      {mem || flash || retina ? (
        <Pulses poly={memory} count={flash ? 6 : 4} speed={flash ? 0.72 : 0.36} size={0.012} color="#fff3bf" sys="brain" phase={0.2} />
      ) : null}
    </>
  )
}

function FlashPupilCorneaLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const flash = useStore((s) => s.flash)
  if (!flash || part !== 'eye') return null
  const pupil = sub === 'pupil'
  const cornea = sub === 'cornea'
  const lens = sub === 'lens'
  if (!pupil && !cornea && !lens) return null
  const path = [V(0, 0, R + 0.38), V(0, 0, R * 1.02), V(0, 0, R * 0.55)]
  return (
    <Pulses
      poly={path}
      count={5}
      speed={0.65}
      size={0.011}
      color="#fff9db"
      sys="eyeOut"
      phase={0.08}
    />
  )
}

function PacemakerPupilLubBlinkLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const pace = part === 'heart' && sub === 'pacemaker'
  const pupil = part === 'eye' && sub === 'pupil'
  if (!pace && !pupil) return null
  const lub = [V(-0.11, 2.02, 0.12), V(-0.2, 2.35, 0.1), V(-0.32, 2.68, 0.12), V(-0.38, 2.78, 0.18)]
  const lubSpd = 0.24 + life.vent * 0.32 + life.atria * 0.1
  const blink = life.blink > 0.32
  return (
    <>
      <Pulses poly={lub} count={pace && pupil ? 6 : 5} speed={lubSpd} size={0.013} color="#ffe066" sys="heart" phase={0.1} />
      <Pulses poly={lub} count={blink ? 5 : 4} speed={blink ? 0.85 : lubSpd * 0.92} size={0.012} color="#e599f7" sys="eyeIn" phase={0.48} />
    </>
  )
}

function StressPupilSprintBlinkLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const stress = part === 'hormones' && (sub === 'stress' || sub === 'adrenal')
  const pupil = part === 'eye' && sub === 'pupil'
  if (!stress && !pupil) return null
  const sprint = [V(-0.21, 1.54, -0.08), V(-0.16, 2.0, 0.06), V(-0.38, 2.78, 0.18)]
  const jump = excite && (stress || pupil)
  const blink = life.blink > 0.32
  const spd = jump ? 0.55 + life.excite * 0.3 : blink ? 1.0 : 0.2
  return (
    <Pulses
      poly={sprint}
      count={jump ? 6 : blink ? 5 : 4}
      speed={spd}
      size={0.013}
      color="#e599f7"
      sys="hormones"
      phase={0.15}
    />
  )
}

function PupilStressArcBlinkLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const stress = part === 'hormones' && (sub === 'stress' || sub === 'adrenal')
  const pupil = part === 'eye' && sub === 'pupil'
  if (!stress && !pupil) return null
  const arc = [V(-0.38, 2.78, 0.18), V(-0.28, 2.55, 0.1), V(-0.21, 1.54, -0.08)]
  const jump = excite && (stress || pupil)
  const blink = life.blink > 0.32
  const spd = jump && blink ? 0.72 + life.excite * 0.28 : jump ? 0.48 : blink ? 0.9 : 0.22
  return (
    <>
      <Pulses poly={arc} count={jump && blink ? 7 : jump ? 6 : 5} speed={spd} size={0.013} color="#e599f7" sys="hormones" />
      <Pulses poly={arc} count={4} speed={spd * 0.95} size={0.012} color="#fff36b" sys="eyeIn" phase={0.46} />
    </>
  )
}

function AdrenalPupilLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const adrenal = part === 'hormones' && (sub === 'adrenal' || sub === 'stress')
  const pupil = part === 'eye' && sub === 'pupil'
  if (!adrenal && !pupil) return null
  const path = [V(-0.21, 1.54, -0.08), V(-0.14, 2.05, 0.08), V(-0.1, 2.45, 0.14), V(-0.38, 2.78, 0.18)]
  const jump = excite && adrenal
  return (
    <Pulses
      poly={path}
      count={jump ? 6 : adrenal ? 5 : 4}
      speed={jump ? 0.42 + life.excite * 0.28 : 0.14}
      size={0.013}
      color="#e599f7"
      sys="hormones"
      phase={0.18}
    />
  )
}

function RetinaCorneaRayLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const retina = part === 'eye' && sub === 'retina'
  const cornea = part === 'eye' && sub === 'cornea'
  const lens = part === 'eye' && sub === 'lens'
  if (!retina && !cornea && !lens) return null
  const backRay = [V(0, 0, -R * 0.93), V(0, 0, R * 0.05), V(0, 0, R * 0.44), V(0, 0, R + 0.38)]
  const steady = retina || cornea || lens
  return (
    <Pulses
      poly={backRay}
      count={steady ? 5 : 3}
      speed={retina ? 0.42 : 0.34}
      size={0.01}
      color="#fff9db"
      sys="eyeOut"
      phase={0.22}
    />
  )
}

function CorneaLensLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const cornea = part === 'eye' && sub === 'cornea'
  const lens = part === 'eye' && sub === 'lens'
  const retina = part === 'eye' && sub === 'retina'
  const flash = useStore((s) => s.flash)
  if (!cornea && !lens && !retina && !flash) return null
  const bend = [V(0, 0, R + 0.42), V(0, 0, R * 0.78), V(0, 0, R * 0.44)]
  const focus = [V(0, 0, R * 0.44), V(0, 0, R * 0.05), V(0, 0, -R * 0.93)]
  const steady = cornea || lens || retina
  return (
    <>
      <Pulses
        poly={bend}
        count={flash ? 6 : steady ? 5 : 4}
        speed={flash ? 0.85 : steady ? 0.42 : 0.28}
        size={flash ? 0.013 : 0.01}
        color="#fff6b0"
        sys="eyeIn"
        phase={0.2}
      />
      {steady || flash ? (
        <Pulses
          poly={focus}
          count={flash ? 7 : steady ? 6 : 3}
          speed={flash ? 0.78 : steady ? 0.52 : 0.35}
          size={flash ? 0.012 : 0.01}
          color="#ffe14a"
          sys="eyeIn"
          phase={0.35}
        />
      ) : null}
    </>
  )
}

function EyeRays() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const flash = useStore((s) => s.flash)
  const cornea = part === 'eye' && sub === 'cornea'
  const lens = part === 'eye' && sub === 'lens'
  const cross = cornea || lens
  const rays = useMemo(
    () => [0.075, 0, -0.075].map((y) => [V(0, y * 2.4, R + 0.5), V(0, y * 0.55, R * 0.48), V(0, 0, -R * 0.93)]),
    [],
  )
  const centerRay = useMemo(
    () => [V(0, 0, R + 0.52), V(0, 0, R * 0.44), V(0, 0, -R * 0.93), V(0, 0, -R * 0.95)] as [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3],
    [],
  )
  const on = flash || cross || (part === 'eye' && (!sub || sub === 'pupil'))
  if (!on) return null
  return (
    <>
      {rays.map((r, i) => (
        <Pulses
          key={i}
          poly={r}
          count={flash ? 5 : cross ? 5 : 3}
          speed={flash ? 0.72 : cross ? 0.55 : 0.45}
          size={flash ? 0.014 : cross ? 0.012 : 0.011}
          color="#ffe14a"
          sys="eyeIn"
          phase={i * 0.13}
        />
      ))}
      {cross || flash ? (
        <Pulses poly={centerRay} count={flash ? 6 : 5} speed={flash ? 0.68 : 0.48} size={0.012} color="#fff9db" sys="eyeIn" phase={0.08} />
      ) : null}
    </>
  )
}

function RayLine({ pts, mat }: { pts: THREE.Vector3[]; mat: THREE.Material }) {
  const geo = useMemo(() => {
    const path = new THREE.CurvePath<THREE.Vector3>()
    for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]))
    return new THREE.TubeGeometry(path, 12, 0.005, 4, false)
  }, [pts])
  return <mesh geometry={geo} material={mat} />
}

export function Eye({ x }: { x: number }) {
  const ball = useRef<THREE.Group>(null!)
  const lid = useRef<THREE.Mesh>(null!)
  const lash = useRef<THREE.Group>(null!)
  const pupil = useRef<THREE.Mesh>(null!)
  const lensRef = useRef<THREE.Mesh>(null!)

  const m = useMemo(() => {
    const clip = { clippingPlanes: [clipPlane] }
    return {
      sclera: sysMat('eyeOut', '#fffaf8', { ...clip, flatShading: false, emissiveIntensity: 0.05, roughness: 0.23 }),
      iris: sysMat('eyeOut', '#3d8fd4', { ...clip, flatShading: false, emissiveIntensity: 0.06, roughness: 0.32, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      pupil: sysMat('eyeOut', '#10121c', { ...clip, flatShading: false, emissiveIntensity: 0, roughness: 0.2, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }),
      lid: shellMat(SKIN_LID, { roughness: 0.64, clearcoat: 0.15, sheen: 0.32 }),
      outer: shellMat('#fffaf6', { sheen: 0.32, sheenColor: new THREE.Color('#ffece6'), roughness: 0.3, clearcoat: 0.12 }),
      lens: sysMat('eyeIn', '#42c8ff', { opacity: 0.85, roughness: 0.1, emissiveIntensity: 0.3 }),
      cornea: sysMat('eyeOut', '#d8f8ff', { opacity: 0.4, emissiveIntensity: 0.25, roughness: 0.08 }),
      ray: sysMat('eyeIn', '#ffe14a', { opacity: 0.55, emissiveIntensity: 0.9 }),
      retina: sysMat('eyeIn', '#ff9f43', { emissiveIntensity: 0.2 }),
      fovea: sysMat('eyeIn', '#ffe066', { emissiveIntensity: 0.6 }),
    }
  }, [])

  const nerve = useMemo(() => {
    return new THREE.CatmullRomCurve3([V(0, 0, -R * 0.95), V(-x * 0.3, 0.01, -0.22), V(-x * 0.85, 0.02, -0.42)])
  }, [x])
  const nerveGeo = useMemo(() => new THREE.TubeGeometry(nerve, 8, 0.02, 5, false), [nerve])
  const nerveMat = useMemo(() => sysMat('nerves', '#ffd43b', { emissiveIntensity: 0.3 }), [])

  useFrame((_, dt) => {
    const st = useStore.getState()
    const g = life.gaze
    ball.current.rotation.set(-g[1] * 0.5, g[0] * 0.7, 0)
    const reflexPrev = st.part === 'nerves' && st.sub === 'reflex'
    const reflexJump = reflexPrev && st.excite
    // R19: slightly stronger lid tug while Eyes are the focused part.
    const eyeTeach = st.part === 'eye'
    const blinkBoost = eyeTeach
      ? 1.3
      : reflexPrev
        ? 1.25 + (reflexJump ? 0.35 * life.excite : 0)
        : 1
    const blinkAmt = Math.min(1, life.blink * blinkBoost)
    lid.current.rotation.x = -1.1 + (1.1 + 0.5) * blinkAmt
    if (lash.current) {
      lash.current.position.y = 0.012 - blinkAmt * 0.028
      lash.current.rotation.x = -blinkAmt * 0.18
    }
    const corneaTeach = st.part === 'eye' && st.sub === 'cornea'
    const pupilTeach = st.part === 'eye' && st.sub === 'pupil'
    const hormStress = st.part === 'hormones' && (st.sub === 'stress' || st.sub === 'adrenal')
    const adrenalChip = hormStress
    const stressDilate = adrenalChip && st.excite
    const stressPrev = adrenalChip && !st.excite
    const globalEye = st.part !== 'eye'
    const target = st.flash
      ? 0.32
      : stressDilate
        ? 0.5 + 0.12 * life.bounce
        : pupilTeach && st.excite
          ? 0.48 + 0.08 * life.bounce
          : pupilTeach
            ? 0.7 + (stressPrev ? 0.04 : 0)
            : adrenalChip && globalEye && st.excite
              ? 0.52 + 0.1 * life.bounce
              : adrenalChip && globalEye
                ? 0.8 + 0.04 * Math.sin(life.t * 2)
                : corneaTeach
                  ? 0.88
                  : 0.95 + 0.05 * Math.sin(life.t * 1.2)
    const s = pupil.current.scale.x + (target - pupil.current.scale.x) * (1 - Math.exp(-dt * 5))
    pupil.current.scale.setScalar(s)
    pupil.current.position.z = R * 1.022 * (1 - s)
    const lensOn = st.part === 'eye' && st.sub === 'lens'
    const lensCross = lensOn || corneaTeach
    const corneaCross = corneaTeach || lensOn
    const teachRay = st.part === 'eye' && (!st.sub || st.sub === 'cornea' || st.sub === 'lens' || st.sub === 'pupil')
    const rayOn = st.flash || teachRay || pupilTeach
    m.lens.emissiveIntensity =
      st.flash && lensOn ? 0.62 + 0.25 * Math.sin(life.t * 8)
      : st.flash ? 0.5
      : lensCross ? 0.4 + 0.14 * Math.sin(life.t * 1.8) : 0.3
    m.ray.userData.mult = rayOn ? (st.flash ? 1.2 : lensCross && corneaCross ? 0.95 : pupilTeach ? 0.42 : 0.85) : 0.15
    m.cornea.userData.mult = corneaCross ? 1 : pupilTeach ? 0.78 : 0.55
    m.cornea.emissiveIntensity = st.flash ? 0.45 : corneaCross ? 0.4 + (lensOn ? 0.06 * Math.sin(life.t * 2) : 0) : pupilTeach ? 0.3 : 0.2
    m.iris.emissiveIntensity =
      stressDilate ? 0.28 + 0.2 * Math.sin(life.t * 6)
      : adrenalChip && globalEye && !st.excite ? 0.18 + 0.12 * Math.sin(life.t * 2.5)
      : pupilTeach || stressPrev ? 0.15 + 0.1 * Math.sin(life.t * 2) : 0.08 + 0.03 * life.breath
    lensRef.current.scale.z =
      st.flash ? 0.58 + 0.08 * Math.sin(life.t * 6) : 0.45 + (lensOn ? 0.12 * Math.sin(life.t * 1.5) : 0)
    if (st.flash && lensOn) {
      m.ray.userData.mult = 1.35
      m.cornea.emissiveIntensity = 0.52
    }
    const retinaOn = st.part === 'eye' && st.sub === 'retina'
    const hemiPrev = st.part === 'brain' && st.sub === 'hemispheres'
    const memPrev = st.part === 'brain' && st.sub === 'memory'
    const flashMem = st.flash && (retinaOn || memPrev)
    const retinaJump = st.excite && (retinaOn || memPrev || hemiPrev)
    const focusTeach = corneaTeach || lensOn || retinaOn
    m.retina.emissiveIntensity = flashMem
      ? 0.55 + 0.25 * Math.sin(life.t * 8)
      : retinaJump
        ? 0.42 + 0.25 * life.excite
        : retinaOn || memPrev || hemiPrev
          ? 0.28 + 0.12 * Math.sin(life.t * 2)
          : focusTeach
            ? 0.24 + 0.1 * Math.sin(life.t * 1.8)
            : 0.2
    m.fovea.emissiveIntensity = flashMem
      ? 0.85 + 0.15 * Math.sin(life.t * 9)
      : focusTeach
        ? 0.72 + 0.22 * Math.sin(life.t * 2.5)
        : retinaOn
          ? 0.65 + 0.15 * Math.sin(life.t * 2)
          : 0.6
    nerveMat.emissiveIntensity = flashMem
      ? 0.68 + 0.2 * Math.sin(life.t * 7)
      : retinaJump
        ? 0.55 + 0.3 * Math.sin(life.t * 6)
        : retinaOn || memPrev || hemiPrev
          ? 0.48 + 0.12 * Math.sin(life.t * 2.5)
          : 0.3
    if (st.flash && (pupilTeach || corneaTeach)) {
      m.iris.emissiveIntensity = Math.max(m.iris.emissiveIntensity, 0.35 + 0.2 * Math.sin(life.t * 8))
    }
  })

  return (
    <group position={[x, 0.008, 0.31]} scale={[1.08, 0.94, 0.82]}>
      <group ref={ball}>
        <mesh onClick={outsideTap('eye')} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[R, 28, 20]} />
          <primitive object={m.outer} attach="material" />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} onClick={insideTap('eyeOut', 'eye', undefined, 'cornea')} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[R * 1.015, 20, 10, 0, Math.PI * 2, 0, 0.38]} />
          <primitive object={m.cornea} attach="material" />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} onClick={insideTap('eyeOut', 'eye', undefined, 'pupil')} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[R * 1.012, 24, 8, 0, Math.PI * 2, 0, 0.82]} />
          <primitive object={m.iris} attach="material" />
        </mesh>
        <mesh ref={pupil} rotation={[Math.PI / 2, 0, 0]}>
          <sphereGeometry args={[R * 1.022, 20, 6, 0, Math.PI * 2, 0, 0.42]} />
          <primitive object={m.pupil} attach="material" />
        </mesh>

        <mesh ref={lensRef} position={[0, 0, R * 0.42]} scale={[1.1, 1.1, 0.5]} onClick={insideTap('eyeIn', 'eye', undefined, 'lens')} onPointerOver={hover} onPointerOut={unhover}>
          <icosahedronGeometry args={[R * 0.42, 1]} />
          <primitive object={m.lens} attach="material" />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} onClick={insideTap('eyeIn', 'eye', undefined, 'retina')} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[R * 0.955, 14, 8, 0, Math.PI * 2, 0, 1.15]} />
          <primitive object={m.retina} attach="material" />
        </mesh>
        <mesh position={[0, 0, -R * 0.93]} rotation={[-Math.PI / 2, 0, 0]} onClick={insideTap('eyeIn', 'eye', undefined, 'fovea')} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[R * 0.95, 10, 6, 0, Math.PI * 2, 0, 0.22]} />
          <primitive object={m.fovea} attach="material" />
        </mesh>
        <CorneaLensLink />
        <RetinaCorneaRayLink />
        <StressPupilSprintBlinkLink />
        <PupilStressArcBlinkLink />
        <PacemakerPupilLubBlinkLink />
        <AdrenalPupilLink />
        <ReflexPupilStemBlinkLink />
        <PupilReflexStemDubLink />
        <ReflexPupilLink />
        <FlashRetinaMemoryLink />
        <FlashPupilCorneaLink />
        <EyeRays />
      </group>
      <mesh geometry={nerveGeo} onClick={insideTap('nerves', 'eye', undefined, 'retina')}>
        <primitive object={nerveMat} attach="material" />
      </mesh>
      <OpticNervePulses curve={nerve} />
      <mesh position={[0.04, 0.045, R * 1.03]}>
        <sphereGeometry args={[0.014, 10, 8]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
      <mesh position={[-0.032, -0.01, R * 1.02]}>
        <sphereGeometry args={[0.008, 8, 6]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} opacity={0.85} transparent />
      </mesh>
      <mesh ref={lid} position={[0, 0.0, 0]} rotation={[-1.1, 0, 0]}>
        <sphereGeometry args={[R * 1.1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <primitive object={m.lid} attach="material" />
      </mesh>
      <mesh position={[0, -0.028, R * 1.01]} rotation={[0.22, 0, 0]} scale={[1.05, 0.42, 0.88]}>
        <sphereGeometry args={[R * 1.05, 16, 8, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.22]} />
        <primitive object={m.lid} attach="material" />
      </mesh>
      <group ref={lash} position={[0, 0.04, R * 1.02]}>
        {[-0.038, -0.02, 0.016, 0.038].map((lx, i) => (
          <mesh key={i} position={[lx, 0, 0]} rotation={[0.35, x * 0.04, lx * 2.2]} scale={[0.55, 0.9, 0.45]}>
            <capsuleGeometry args={[0.003, 0.022, 3, 6]} />
            <meshStandardMaterial color="#2a1810" roughness={0.85} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
