import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Clickable, Pin, Rod, Tube, toon } from './kit'
import { ClosedHeart } from './HeartStage'
import type { Stage } from './zoomStore'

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

const AIR: [number, number, number][] = [
  [0, 0.82, 0.08],
  [0, 0.48, 0.04],
  [-0.28, 0.18, 0.02],
]

function AirRide() {
  const groups = useRef<(THREE.Group | null)[]>([])
  const curve = useMemo(() => new THREE.CatmullRomCurve3(AIR.map((p) => new THREE.Vector3(...p))), [])
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d7f6ff',
        emissive: new THREE.Color('#8ad8ff'),
        emissiveIntensity: 0.7,
        roughness: 0.35,
      }),
    [],
  )
  useFrame(({ clock }) => {
    const tan = new THREE.Vector3()
    groups.current.forEach((g, i) => {
      if (!g) return
      const u = (clock.elapsedTime * 0.18 + i / 3) % 1
      curve.getPointAt(u, g.position)
      curve.getTangentAt(Math.min(u, 0.999), tan)
      g.rotation.z = Math.atan2(tan.y, tan.x)
    })
  })
  return (
    <>
      {Array.from({ length: 3 }, (_, i) => (
        <group key={i} ref={(g) => (groups.current[i] = g)}>
          <mesh material={mat}>
            <boxGeometry args={[0.16, 0.012, 0.012]} />
          </mesh>
        </group>
      ))}
    </>
  )
}

function ribPts(y: number, reach: number): [number, number, number][] {
  return [
    [-0.08, y, -0.32],
    [-reach, y - 0.04, 0.02],
    [-0.16, y - 0.06, 0.36],
    [0.16, y - 0.06, 0.36],
    [reach * 0.92, y - 0.04, 0.02],
    [0.08, y, -0.32],
  ]
}

/** One chest, cut open. Ribs meet the spine and the breastbone. The airway runs into the lungs. */
export function ChestCut({ onPart }: { onPart?: (s: Stage) => void }) {
  const go = (s: Stage) => onPart?.(s)
  const lungs = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const b = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 1.3)
    if (lungs.current) lungs.current.scale.setScalar(1 + 0.04 * b)
  })
  return (
    <group>
      <Tube pts={[[0, 0.78, -0.32], [0, 0.05, -0.36], [0, -0.62, -0.3]]} r={0.07} color={BONE} radial={6} seg={16} />
      <Clickable onTap={() => go('ribs')}>
        {[0.55, 0.28, 0.0, -0.28].map((y, i) => (
          <Tube key={y} pts={ribPts(y, 0.62 - i * 0.04)} r={0.045} color={BONE} radial={5} seg={18} />
        ))}
        <Tube pts={[[0, 0.5, 0.38], [0, 0.05, 0.4], [0, -0.38, 0.34]]} r={0.05} color={BONE} radial={5} seg={12} />
      </Clickable>
      <Clickable onTap={() => go('lungs')}>
        <Tube pts={AIR} r={0.07} color="#f7c3cf" radial={6} seg={14} />
        <Tube pts={[[0, 0.48, 0.04], [0.26, 0.16, 0.04]]} r={0.055} color="#f7c3cf" radial={5} seg={8} />
        <group ref={lungs}>
          <mesh position={[-0.4, 0.02, 0.02]} scale={[0.32, 0.46, 0.26]} material={toon(LUNG)}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
          <mesh position={[0.34, -0.02, 0.02]} scale={[0.26, 0.4, 0.22]} material={toon(LUNG)}>
            <sphereGeometry args={[1, 16, 12]} />
          </mesh>
        </group>
      </Clickable>
      <Clickable onTap={() => go('heart')}>
        <group position={[0.16, -0.08, 0.18]} scale={0.28}>
          <ClosedHeart />
        </group>
      </Clickable>
      <AirRide />
    </group>
  )
}

/** The same kid, cropped to the chest. */
export function ChestStage({ onPart }: { onPart: (s: Stage) => void }) {
  const { scene } = useGLTF('/models/kid-shell.glb')
  const fitted = useMemo(() => {
    const root = scene.clone(true)
    root.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.castShadow = true
      mesh.frustumCulled = false
    })
    const size = new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3())
    root.scale.setScalar(2.55 / Math.max(size.y, 0.001))
    const box = new THREE.Box3().setFromObject(root)
    root.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2)
    return root
  }, [scene])
  return (
    <group>
      <primitive object={fitted} />
      <Pin at={[0.1, 1.64, 0.24]} label="The heart" side="right" tone="orange" len={36} onTap={() => onPart('heart')} />
      <Pin at={[-0.02, 1.5, 0.22]} label="Look inside" side="left" tone="orange" len={28} onTap={() => onPart('breathe')} />
    </group>
  )
}

export function BreatheStage({ onPart }: { onPart: (s: Stage) => void }) {
  return (
    <group>
      <ChestCut onPart={onPart} />
      <Pin at={[-0.55, 0.3, 0.28]} label="The ribs" side="left" tone="orange" len={22} onTap={() => onPart('ribs')} />
      <Pin at={[-0.4, 0.08, 0.28]} label="The lungs" side="left" tone="orange" len={24} onTap={() => onPart('lungs')} />
      <Pin at={[0.22, -0.02, 0.36]} label="The heart" side="right" tone="orange" len={20} onTap={() => onPart('heart')} />
    </group>
  )
}

export function ChestFocus({ part }: { part: Extract<Stage, 'ribs' | 'lungs'> }) {
  void part
  return <ChestCut />
}
