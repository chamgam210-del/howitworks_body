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

function HeadPortals() {
  const mat = useMemo(() => portalMat(), [])
  const refs = useRef<THREE.Mesh[]>([])
  const show = useStore((s) => s.part === 'brain' && s.sub === 'sensory')

  useFrame(() => {
    const peel = world.peel
    const on = peel > 0.45
    const pulse = show ? 0.55 + 0.25 * Math.sin(life.t * 3.5) : 0.25 + 0.1 * Math.sin(life.t * 2)
    for (const m of refs.current) {
      if (!m) continue
      m.visible = on
      const matObj = m.material as THREE.MeshStandardMaterial
      matObj.opacity = show ? 0.42 : 0.22
      matObj.emissiveIntensity = pulse
    }
  })

  const portals: { pos: [number, number, number]; scale: number; part: Parameters<typeof headPortalTap>[0]; sub?: string; side?: 1 | -1 }[] = [
    { pos: [-0.13, 2.83, 0.4], scale: 0.065, part: 'eye', sub: 'cornea' },
    { pos: [0.13, 2.83, 0.4], scale: 0.065, part: 'eye', sub: 'cornea' },
    { pos: [-0.4, 2.8, 0.02], scale: 0.07, part: 'ears', sub: 'outer', side: -1 },
    { pos: [0.4, 2.8, 0.02], scale: 0.07, part: 'ears', sub: 'outer', side: 1 },
    { pos: [0, 2.72, 0.38], scale: 0.055, part: 'lungs', sub: 'smell' },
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
    </group>
  )
}

export function HeadDepth() {
  return (
  <group>
      <HeadPortals />
      <NoseOlfactory />
    </group>
  )
}