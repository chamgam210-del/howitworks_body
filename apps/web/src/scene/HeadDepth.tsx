import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat, world } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { Pulses, V, headPortalTap, hover, insideTap, unhover } from './common'

const portalMat = () =>
  sysMat('brain', '#b197fc', {
    opacity: 0.35,
    transparent: true,
    depthWrite: false,
    emissiveIntensity: 0.45,
  })

function SmellAirwaysLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const smell = part === 'lungs' && sub === 'smell'
  const air = part === 'lungs' && sub === 'airways'
  if (!smell && !air) return null
  const path = [V(0, 2.72, 0.36), V(0.02, 2.58, 0.22), V(0.06, 2.38, 0.14), V(0.08, 2.12, 0.1)]
  const spd = 0.16 + life.breath * 0.22
  return <Pulses poly={path} count={smell || air ? 5 : 3} speed={spd} size={0.012} color="#c8f7c5" sys="air" phase={0.1} />
}

function SmellMemoryLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const smell = part === 'lungs' && sub === 'smell'
  const mem = part === 'brain' && sub === 'memory'
  const sensory = part === 'brain' && sub === 'sensory'
  if (!smell && !mem && !sensory) return null
  const sniff = [V(0, 2.72, 0.34), V(0.04, 2.86, 0.18), V(0.1, 2.94, 0.08), V(0.06, 2.98, 0.02)]
  const deep = life.breath > 0.55
  return (
    <>
      <Pulses poly={sniff} count={deep ? 6 : 5} speed={deep ? 0.48 : 0.32} size={0.013} color="#ffe066" sys="nerves" phase={0.15} />
      <Pulses poly={sniff} count={4} speed={0.28} size={0.011} color="#fff3bf" sys="brain" phase={0.42} />
    </>
  )
}

function SensoryEyeEarWeaveLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const sensory = part === 'brain' && sub === 'sensory'
  const eye = part === 'eye'
  const ears = part === 'ears'
  if (!sensory && !eye && !ears) return null
  const weave = [V(-0.13, 2.83, 0.42), V(-0.32, 2.86, 0.12), V(-0.38, 2.82, -0.04), V(0, 2.95, -0.06)]
  return (
    <>
      <Pulses poly={weave} count={sensory ? 6 : 4} speed={0.38} size={0.012} color="#74c0fc" sys="eyeOut" phase={0.08} />
      <Pulses poly={weave} count={sensory ? 5 : 3} speed={0.34} size={0.011} color="#ffc9de" sys="ears" phase={0.35} />
    </>
  )
}

function OssicleDrumCochleaLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const oss = part === 'ears' && sub === 'ossicles'
  const drum = part === 'ears' && sub === 'drum'
  const coch = part === 'ears' && sub === 'cochlea'
  if (!oss && !drum && !coch) return null
  const amp = [V(-0.38, 2.8, -0.02), V(-0.36, 2.81, -0.04), V(-0.33, 2.83, -0.06), V(-0.33, 2.84, -0.05)]
  const ripple = life.soundRipple * (drum || oss ? 1.4 : 1)
  const spd = 0.35 + ripple * 0.55 + (oss ? 0.12 : 0)
  return (
    <>
      <Pulses poly={amp} count={oss || drum ? 6 : 4} speed={spd} size={0.011} color="#ffe8cc" sys="ears" phase={0.1} />
      <Pulses poly={amp} count={coch || oss ? 5 : 3} speed={spd * 0.9} size={0.01} color="#fff36b" sys="nerves" phase={0.4} />
    </>
  )
}

function ChiasmHemisphereLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const chiasm = part === 'eye' && sub === 'chiasm'
  const retina = part === 'eye' && sub === 'retina'
  const hemi = part === 'brain' && sub === 'hemispheres'
  const sensory = part === 'brain' && sub === 'sensory'
  if (!chiasm && !retina && !hemi && !sensory) return null
  const splitL = [V(0, 2.88, 0.1), V(-0.08, 2.92, 0.06), V(-0.12, 2.96, 0.04)]
  const splitR = [V(0, 2.88, 0.1), V(0.08, 2.92, 0.06), V(0.12, 2.96, 0.04)]
  return (
    <>
      <Pulses poly={splitL} count={chiasm || hemi ? 5 : 4} speed={0.36} size={0.012} color="#ff9ecf" sys="brain" />
      <Pulses poly={splitR} count={chiasm || hemi ? 5 : 4} speed={0.36} size={0.012} color="#9ecbff" sys="brain" phase={0.2} />
    </>
  )
}

function FlavorSmellTongueLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const smell = part === 'lungs' && (sub === 'smell' || sub === 'sinuses')
  const tongue = part === 'mouth' && sub === 'tongue'
  const sensory = part === 'brain' && sub === 'sensory'
  if (!smell && !tongue && !sensory) return null
  const path = [V(0, 2.72, 0.36), V(0.02, 2.66, 0.4), V(0.04, 2.62, 0.42), V(0.06, 2.58, 0.38)]
  return (
    <>
      <Pulses poly={path} count={smell && tongue ? 6 : 4} speed={0.32} size={0.012} color="#ffa8c2" sys="mouth" phase={0.1} />
      <Pulses poly={path} count={4} speed={0.28} size={0.011} color="#b2f2bb" sys="air" phase={0.45} />
    </>
  )
}

function SinusHazeLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const sin = part === 'lungs' && sub === 'sinuses'
  const smell = part === 'lungs' && sub === 'smell'
  const air = part === 'lungs' && sub === 'airways'
  if (!sin && !smell && !air) return null
  const haze = [V(0.05, 2.78, 0.28), V(0.03, 2.74, 0.34), V(0, 2.72, 0.36)]
  return <Pulses poly={haze} count={sin || smell ? 5 : 3} speed={0.14 + life.breath * 0.18} size={0.011} color="#96f2d7" sys="air" />
}

function HeadPortals() {
  const mat = useMemo(() => portalMat(), [])
  const refs = useRef<THREE.Mesh[]>([])
  const headFocus = useStore((s) => {
    if (s.part === 'brain' && s.sub === 'sensory') return true
    return s.part === 'eye' || s.part === 'ears' || s.part === 'mouth' || (s.part === 'lungs' && (s.sub === 'smell' || s.sub === 'sinuses')) || (s.part === 'bones' && s.sub === 'skull')
  })

  useFrame(() => {
    const peel = world.peel
    const on = peel > 0.45
    const pulse = headFocus ? 0.55 + 0.25 * Math.sin(life.t * 3.5) : 0.25 + 0.1 * Math.sin(life.t * 2)
    for (const m of refs.current) {
      if (!m) continue
      m.visible = on
      const matObj = m.material as THREE.MeshStandardMaterial
      matObj.opacity = headFocus ? 0.42 : 0.22
      matObj.emissiveIntensity = pulse
    }
  })

  const portals: { pos: [number, number, number]; scale: number; part: Parameters<typeof headPortalTap>[0]; sub?: string; side?: 1 | -1 }[] = [
    { pos: [-0.13, 2.83, 0.4], scale: 0.065, part: 'eye', sub: 'cornea' },
    { pos: [0.13, 2.83, 0.4], scale: 0.065, part: 'eye', sub: 'cornea' },
    { pos: [-0.4, 2.8, 0.02], scale: 0.07, part: 'ears', sub: 'outer', side: -1 },
    { pos: [0.4, 2.8, 0.02], scale: 0.07, part: 'ears', sub: 'outer', side: 1 },
    { pos: [-0.35, 2.81, -0.03], scale: 0.045, part: 'ears', sub: 'ossicles', side: -1 },
    { pos: [0.35, 2.81, -0.03], scale: 0.045, part: 'ears', sub: 'ossicles', side: 1 },
    { pos: [0, 2.88, 0.11], scale: 0.05, part: 'eye', sub: 'chiasm' },
    { pos: [0, 2.72, 0.38], scale: 0.055, part: 'lungs', sub: 'smell' },
    { pos: [0, 2.66, 0.44], scale: 0.05, part: 'mouth', sub: 'tongue' },
    { pos: [0.05, 2.78, 0.3], scale: 0.04, part: 'lungs', sub: 'sinuses' },
    { pos: [-0.05, 2.78, 0.3], scale: 0.04, part: 'lungs', sub: 'sinuses' },
    { pos: [0, 3.02, 0.08], scale: 0.055, part: 'bones', sub: 'skull' },
    { pos: [-0.33, 2.84, -0.05], scale: 0.042, part: 'ears', sub: 'cochlea', side: -1 },
    { pos: [0.1, 2.84, 0.36], scale: 0.035, part: 'eye', sub: 'tears' },
  ]

  return (
    <>
      {portals.map((p, i) => (
        <mesh
          key={p.part + (p.sub ?? '') + i}
          ref={(el) => {
            if (el) refs.current[i] = el
          }}
          position={p.pos}
          scale={p.scale}
          material={mat}
          onClick={headPortalTap(p.part, p.sub, p.side)}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[1, 12, 10]} />
        </mesh>
      ))}
    </>
  )
}

function NoseOlfactory() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('air', '#b2f2bb', { opacity: 0.82, emissiveIntensity: 0.35 }), [])
  const bulb = useMemo(() => sysMat('brain', '#fff3bf', { emissiveIntensity: 0.4 }), [])
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = (part === 'lungs' && sub === 'smell') || (part === 'brain' && sub === 'sensory')
  const sniffTap = insideTap('air', 'lungs', undefined, 'smell')
  const sensoryTap = insideTap('brain', 'brain', undefined, 'sensory')

  useFrame(() => {
    root.current.visible = world.peel > 0.35
    mat.emissiveIntensity = on ? 0.42 + 0.2 * life.breath : 0.12
    mat.userData.mult = on ? 1 : 0.35
    bulb.emissiveIntensity = on ? 0.5 + 0.15 * Math.sin(life.t * 2.5) : 0.15
  })

  return (
    <group ref={root} position={[0, 2.74, 0.3]}>
      <mesh scale={[0.05, 0.04, 0.035]} material={mat} onClick={sniffTap} onPointerOver={hover} onPointerOut={unhover}>
        <sphereGeometry args={[1, 14, 10]} />
      </mesh>
      <mesh position={[0.04, 0.06, -0.12]} scale={0.028} material={bulb} onClick={sensoryTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <SmellAirwaysLink />
      <SmellMemoryLink />
      <SensoryEyeEarWeaveLink />
      <SinusHazeLink />
      <FlavorSmellTongueLink />
    </group>
  )
}

function MiddleEarBones() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ffc9a0', { emissiveIntensity: 0.4 }), [])
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'ossicles' || sub === 'drum' || sub === 'cochlea')
  const ossTap = insideTap('ears', 'ears', undefined, 'ossicles')
  const positions: [number, number, number][] = [
    [-0.37, 2.805, -0.025],
    [-0.35, 2.812, -0.038],
    [-0.332, 2.824, -0.048],
  ]

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    const wiggle = on ? 0.08 + life.soundRipple * 0.14 : 0.02
    mat.emissiveIntensity = on ? 0.45 + wiggle * Math.sin(life.t * 12) : 0.15
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).flatMap((side) =>
        positions.map((pos, i) => (
          <mesh
            key={`${side}-${i}`}
            position={[side * Math.abs(pos[0]), pos[1], pos[2]]}
            scale={0.012 - i * 0.0015}
            material={mat}
            onClick={ossTap}
            onPointerOver={hover}
            onPointerOut={unhover}
          >
            <sphereGeometry args={[1, 10, 8]} />
          </mesh>
        )),
      )}
      <OssicleDrumCochleaLink />
    </group>
  )
}

function OpticChiasmHub() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('nerves', '#fff36b', { emissiveIntensity: 0.5 }), [])
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on =
    (part === 'eye' && (sub === 'chiasm' || sub === 'retina')) ||
    (part === 'brain' && (sub === 'hemispheres' || sub === 'sensory'))
  const chiasmTap = insideTap('nerves', 'eye', undefined, 'chiasm')
  const hemiTap = insideTap('brain', 'brain', undefined, 'hemispheres')

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    mat.emissiveIntensity = on ? 0.6 + 0.2 * Math.sin(life.t * 3.5) : 0.2
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root} position={[0, 2.88, 0.1]}>
      <mesh scale={0.032} material={mat} onClick={chiasmTap} onPointerOver={hover} onPointerOut={unhover}>
        <octahedronGeometry args={[1, 0]} />
      </mesh>
      <mesh position={[0.06, 0.04, -0.06]} scale={0.022} material={mat} onClick={hemiTap} onPointerOver={hover} onPointerOut={unhover}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <ChiasmHemisphereLink />
    </group>
  )
}

function CochleaSpiralNest() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ffb3d9', { emissiveIntensity: 0.45 }), [])
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'ears' && (sub === 'cochlea' || sub === 'ossicles' || sub === 'brain')
  const cochTap = insideTap('ears', 'ears', undefined, 'cochlea')
  const pts = useMemo(() => {
    const rel: [number, number, number][] = []
    for (let i = 0; i < 8; i++) {
      const a = i * 0.55
      rel.push([Math.cos(a) * 0.022, Math.sin(a) * 0.018, -0.05 - i * 0.004])
    }
    return rel
  }, [])

  useFrame(() => {
    root.current.visible = world.peel > 0.4
    const ripple = life.soundRipple
    mat.emissiveIntensity = on ? 0.5 + ripple * 0.35 + 0.1 * Math.sin(life.t * 4) : 0.18
    mat.userData.mult = on ? 1 : 0.45
  })

  return (
    <group ref={root}>
      {([-1, 1] as const).flatMap((side) =>
        pts.map((rel, i) => (
          <mesh
            key={`${side}-${i}`}
            position={[side * 0.33 + rel[0], 2.84 + rel[1], rel[2]]}
            scale={0.014 - i * 0.0008}
            material={mat}
            onClick={cochTap}
            onPointerOver={hover}
            onPointerOut={unhover}
          >
            <sphereGeometry args={[1, 8, 6]} />
          </mesh>
        )),
      )}
    </group>
  )
}

function SinusPockets() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('air', '#96f2d7', { opacity: 0.75, emissiveIntensity: 0.35 }), [])
  const sinTap = insideTap('air', 'lungs', undefined, 'sinuses')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'lungs' && (sub === 'sinuses' || sub === 'smell' || sub === 'airways')

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? 0.4 + 0.15 * life.breath : 0.12
    mat.userData.mult = on ? 1 : 0.35
  })

  return (
    <group ref={root}>
      {([-0.05, 0.05] as const).map((x) => (
        <mesh key={x} position={[x, 2.78, 0.28]} scale={[0.028, 0.022, 0.02]} material={mat} onClick={sinTap} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[1, 10, 8]} />
        </mesh>
      ))}
    </group>
  )
}

function TearBeads() {
  const root = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('eyeOut', '#74c0fc', { opacity: 0.85, emissiveIntensity: 0.4 }), [])
  const tearTap = insideTap('eyeOut', 'eye', undefined, 'tears')
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const on = part === 'eye' && (sub === 'tears' || sub === 'cornea' || sub === 'pupil')
  const blink = life.blink > 0.35

  useFrame(() => {
    root.current.visible = world.peel > 0.38
    mat.emissiveIntensity = on ? (blink ? 0.65 : 0.42) : 0.15
    mat.userData.mult = on ? 1 : 0.4
  })

  return (
    <group ref={root}>
      {([-0.11, 0.11] as const).map((x) => (
        <mesh key={x} position={[x, 2.84, 0.36]} scale={blink && on ? 0.014 : 0.01} material={mat} onClick={tearTap} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
    </group>
  )
}

export function HeadDepth() {
  return (
    <group>
      <HeadPortals />
      <NoseOlfactory />
      <SinusPockets />
      <MiddleEarBones />
      <CochleaSpiralNest />
      <TearBeads />
      <OpticChiasmHub />
    </group>
  )
}