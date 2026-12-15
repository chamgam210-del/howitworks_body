import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clickable, Pin, Rod, Tube, toon } from './kit'
import { ClosedHeart } from './HeartStage'

export const SKIN = '#f3c9a8'
export const WALL = '#d4626a'
export const BONE = '#f4ead6'
const LUNG = '#f39aa0'

/** Torso shell with an open window in front (gap in radians, centred on +z). */
export function TorsoShell({
  gap = 1.9, top = 0.95, bottom = -0.95, rx = 1.05, rz = 0.64, skin = SKIN, wall = WALL,
}: { gap?: number; top?: number; bottom?: number; rx?: number; rz?: number; skin?: string; wall?: string }) {
  const h = top - bottom
  const [outer, inner] = useMemo(() => {
    const mk = (r: number, rTop: number) => {
      const g = new THREE.CylinderGeometry(rTop, r * 0.92, h, 16, 3, true, gap / 2, Math.PI * 2 - gap)
      g.scale(1, 1, rz / rx)
      g.translate(0, (top + bottom) / 2, 0)
      return g
    }
    return [mk(rx, rx * 1.02), mk(rx * 0.96, rx * 0.98)]
  }, [gap, h, top, bottom, rx, rz])
  return (
    <group>
      <mesh geometry={outer} material={toon(skin, { side: THREE.FrontSide })} />
      <mesh geometry={inner} material={toon(wall, { side: THREE.BackSide })} />
    </group>
  )
}

function Rib({ y, r, rz, front, drop, side, color }: { y: number; r: number; rz: number; front: number; drop: number; side: 1 | -1; color: string }) {
  const pts = useMemo(() => {
    const out: [number, number, number][] = []
    const a0 = Math.PI * 0.9
    for (let i = 0; i <= 7; i++) {
      const a = a0 + (front - a0) * (i / 7)
      out.push([side * Math.sin(a) * r, y - drop * (i / 7) ** 1.5, Math.cos(a) * rz])
    }
    return out
  }, [y, r, rz, front, drop, side])
  return <Tube pts={pts} r={0.045} color={color} radial={5} seg={16} />
}

export function Ribs({ count = 6, top = 0.62, step = 0.2, color = BONE }: { count?: number; top?: number; step?: number; color?: string }) {
  return (
    <group>
      {Array.from({ length: count }, (_, i) => {
        const y = top - i * step
        const r = 0.8 + Math.min(i, 3) * 0.05
        const front = 0.34 + i * 0.07
        return ([-1, 1] as const).map((s) => <Rib key={i + '' + s} y={y} r={r} rz={r * 0.6} front={front} drop={0.12 + i * 0.03} side={s} color={color} />)
      })}
    </group>
  )
}

function Lungs() {
  const geo = useMemo(() => new THREE.IcosahedronGeometry(1, 1), [])
  const g = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const b = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 1.4)
    g.current.scale.set(1 + 0.04 * b, 1 + 0.05 * b, 1 + 0.04 * b)
  })
  return (
    <group ref={g}>
      {([-1, 1] as const).map((s) => (
        <mesh key={s} geometry={geo} position={[s * 0.44, 0.08, -0.02]} scale={[0.34, 0.62, 0.36]} rotation={[0, 0, s * -0.08]} material={toon(LUNG)} />
      ))}
    </group>
  )
}

export function MannequinHead({ y = 1.62, skin = SKIN, hair = '#8a5a3c' }: { y?: number; skin?: string; hair?: string }) {
  return (
    <group position={[0, y, 0]}>
      <mesh scale={[0.48, 0.58, 0.5]} material={toon(skin)}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <mesh position={[0, 0.16, -0.04]} scale={[0.52, 0.48, 0.54]} material={toon(hair)}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
    </group>
  )
}

export function Shoulders({ y = 0.86, skin = SKIN }: { y?: number; skin?: string }) {
  return (
    <group>
      <Rod a={[0, y - 0.05, 0]} b={[0, y + 0.4, 0]} r={0.22} color={skin} radial={8} />
      {([-1, 1] as const).map((s) => (
        <group key={s}>
          <mesh position={[s * 1.0, y - 0.04, 0]} scale={[0.32, 0.26, 0.3]} material={toon(skin)}>
            <icosahedronGeometry args={[1, 1]} />
          </mesh>
          <Rod a={[s * 1.12, y - 0.08, 0]} b={[s * 1.28, y - 1.4, 0.02]} r={0.21} color={skin} radial={7} />
        </group>
      ))}
    </group>
  )
}

/** Stage 2: torso cutaway with ribs, lungs and the heart called out. */
export function ChestStage({ onHeart }: { onHeart: () => void }) {
  const heartAt: [number, number, number] = [0.1, -0.06, 0.26]
  return (
    <group position={[0, -0.05, 0]}>
      <MannequinHead />
      <Shoulders />
      <TorsoShell />
      <mesh position={[0, -0.62, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.6, 1]} material={toon('#b84a57')}>
        <circleGeometry args={[1.0, 16]} />
      </mesh>
      <Lungs />
      <group>
        {Array.from({ length: 6 }, (_, i) => (
          <mesh key={i} position={[0, 0.88 - i * 0.075, 0.05]} material={toon('#8ec5e8')}>
            <cylinderGeometry args={[0.075, 0.075, 0.05, 8]} />
          </mesh>
        ))}
        <Rod a={[0, 0.48, 0.05]} b={[-0.22, 0.3, 0.04]} r={0.055} color="#8ec5e8" />
        <Rod a={[0, 0.48, 0.05]} b={[0.22, 0.3, 0.04]} r={0.055} color="#8ec5e8" />
      </group>
      <Clickable onTap={onHeart}>
        <group position={heartAt} scale={0.32}>
          <ClosedHeart />
        </group>
      </Clickable>
      <Ribs />
      <Rod a={[-0.08, 0.86, 0.5]} b={[-0.9, 0.82, 0.12]} r={0.05} color={BONE} radial={6} />
      <Rod a={[0.08, 0.86, 0.5]} b={[0.9, 0.82, 0.12]} r={0.05} color={BONE} radial={6} />
      <mesh position={[0, 0.76, 0.5]} material={toon(BONE)}>
        <boxGeometry args={[0.2, 0.18, 0.08]} />
      </mesh>
      <mesh position={[0.02, -0.5, 0.48]} rotation={[0.2, 0, 0]} material={toon(BONE)}>
        <coneGeometry args={[0.1, 0.22, 4]} />
      </mesh>
      <Pin at={[-0.72, 0.4, 0.3]} label="Rib cage" side="left" tone="teal" len={60} />
      <Pin at={[0.48, 0.42, 0.25]} label="Lungs" side="right" tone="teal" len={60} />
      <Pin at={[0.34, -0.02, 0.45]} label="Heart" hint="Tap to explore" side="right" tone="orange" onTap={onHeart} len={80} />
    </group>
  )
}
