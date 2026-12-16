import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { Clickable, Pin, Rod, Trail, Tube, ballGeo, beat, mergeParts, toon, tubeGeo } from './kit'
import { ClosedHeart } from './HeartStage'
import type { Stage } from './zoomStore'

export const SKIN = '#f3c9a8'
export const WALL = '#d4626a'
export const BONE = '#f4ead6'
const LUNG = '#ff6688'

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

const BREATH = 1.3
/** 0 = breathed out, 1 = full breath in. */
const breathAt = (t: number) => 0.5 + 0.5 * Math.sin(t * BREATH)

/** Smooth bony arc from the spine around the side, stopping short of the front so the organs show. */
function ribArc(y: number, R: number, side: 1 | -1, cut: number, drop: number): [number, number, number][] {
  const out: [number, number, number][] = []
  const a0 = Math.PI - 0.16
  const n = 10
  for (let i = 0; i <= n; i++) {
    const u = i / n
    const a = a0 + (cut - a0) * u
    const bulge = 1 + 0.06 * Math.sin(u * Math.PI)
    out.push([side * Math.sin(a) * R * bulge, y - drop * u * u, Math.cos(a) * R * 0.62 - 0.02])
  }
  return out
}

const RIBS = [0.6, 0.42, 0.24, 0.06, -0.12, -0.3].map((y, i) => ({ y, R: 0.62 + Math.min(i, 3) * 0.045 - Math.max(0, i - 3) * 0.03, cut: 0.62 + i * 0.05, drop: 0.12 + i * 0.025 }))

function RibCage({ breath }: { breath: { current: number } }) {
  const cage = useRef<THREE.Group>(null!)
  useFrame(() => {
    const b = breath.current
    if (!cage.current) return
    cage.current.rotation.x = -0.07 * b
    cage.current.scale.set(1 + 0.035 * b, 1, 1 + 0.05 * b)
  })
  const geo = useMemo(() => {
    const parts: THREE.BufferGeometry[] = []
    for (const r of RIBS) {
      for (const side of [-1, 1] as const) {
        const pts = ribArc(r.y, r.R, side, r.cut, r.drop)
        parts.push(tubeGeo(pts, 0.04, 22, 8), ballGeo(pts[pts.length - 1], 0.04, [8, 6]))
      }
    }
    return mergeParts(parts)
  }, [])
  return (
    <group position={[0, 0, -0.32]}>
      <group ref={cage}>
        <mesh geometry={geo} position={[0, 0, 0.32]} material={toon(BONE, { roughness: 0.28 })} />
      </group>
    </group>
  )
}

function Spine() {
  const [bones, discs] = useMemo(() => {
    const b: THREE.BufferGeometry[] = []
    const d: THREE.BufferGeometry[] = []
    for (let i = 0; i < 10; i++) {
      const y = 0.84 - i * 0.165
      const g = new RoundedBoxGeometry(0.15, 0.1, 0.13, 2, 0.04)
      g.translate(0, y, 0)
      b.push(g)
      d.push(ballGeo([0, y - 0.082, 0], [0.065, 0.018, 0.06], [10, 5]))
    }
    return [mergeParts(b), mergeParts(d)]
  }, [])
  return (
    <group position={[0, 0, -0.36]}>
      <mesh geometry={bones} material={toon(BONE, { roughness: 0.3 })} />
      <mesh geometry={discs} material={toon('#9fd6ff', { roughness: 0.3 })} />
    </group>
  )
}

/** Plump lung: rounded top, wide bottom, flatter on the side that faces the heart. */
function useLungGeo(notch: number) {
  return useMemo(() => {
    const g = new THREE.SphereGeometry(1, 28, 18)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i)
      const y = p.getY(i)
      let z = p.getZ(i)
      const w = 0.72 + 0.32 * (1 - (y + 1) / 2) ** 0.6 * (y < 0.6 ? 1 : 0.6) + 0.04
      x *= w
      z *= w
      if (x > 0) x *= 1 - 0.35 * Math.exp(-((y + 0.15) ** 2) / 0.25) * notch
      p.setXYZ(i, x, y, z)
    }
    g.computeVertexNormals()
    return g
  }, [notch])
}

const TRACHEA: [number, number, number][] = [
  [0, 1.05, 0.02],
  [0, 0.78, 0.04],
  [0, 0.5, 0.06],
]
const BRONCHI: [number, number, number][][] = [
  [[0, 0.5, 0.06], [-0.14, 0.38, 0.08], [-0.3, 0.26, 0.12], [-0.38, 0.06, 0.14]],
  [[0, 0.5, 0.06], [0.14, 0.38, 0.08], [0.28, 0.24, 0.12], [0.34, 0.06, 0.14]],
]
const TWIGS: [number, number, number][][] = [
  [[-0.3, 0.26, 0.13], [-0.48, 0.2, 0.2], [-0.56, 0.04, 0.2]],
  [[-0.38, 0.06, 0.15], [-0.48, -0.12, 0.2], [-0.44, -0.26, 0.2]],
  [[-0.38, 0.06, 0.15], [-0.28, -0.14, 0.24], [-0.3, -0.3, 0.2]],
  [[0.28, 0.24, 0.13], [0.44, 0.16, 0.2], [0.5, 0.0, 0.2]],
  [[0.34, 0.06, 0.15], [0.42, -0.14, 0.2], [0.38, -0.26, 0.18]],
]

function Airway() {
  const [pipes, twigs, rings] = useMemo(() => {
    const ringParts = [0.98, 0.9, 0.82, 0.74, 0.66, 0.58].map((y) => {
      const g = new THREE.TorusGeometry(0.072, 0.014, 6, 18)
      g.rotateX(Math.PI / 2)
      g.translate(0, y, 0.03 + (1 - y) * 0.06)
      return g
    })
    return [
      mergeParts([tubeGeo(TRACHEA, 0.07, 12, 12), ...BRONCHI.map((p) => tubeGeo(p, 0.045, 14, 10))]),
      mergeParts(TWIGS.map((p) => tubeGeo(p, 0.022, 8, 6))),
      mergeParts(ringParts),
    ]
  }, [])
  return (
    <group>
      <mesh geometry={pipes} material={toon('#ffc4d2')} />
      <mesh geometry={twigs} material={toon('#ffd3de')} />
      <mesh geometry={rings} material={toon('#ffe2ea', { roughness: 0.3 })} />
    </group>
  )
}

/** The dome under the lungs. It pulls down to breathe in, and that is what fills the lungs. */
function Diaphragm({ breath }: { breath: { current: number } }) {
  const g = useRef<THREE.Group>(null!)
  useFrame(() => {
    if (!g.current) return
    const b = breath.current
    g.current.position.y = -0.56 - 0.06 * b
    g.current.scale.y = 1 - 0.35 * b
  })
  return (
    <group ref={g} position={[0, -0.5, 0]}>
      <mesh scale={[0.64, 0.3, 0.42]} material={toon('#ff5f73', { roughness: 0.3 })}>
        <sphereGeometry args={[1, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
    </group>
  )
}

/** One chest, cut open: spine and ribs around plump lungs, the airway branching in, the heart in front. */
export function ChestCut({ onPart }: { onPart?: (s: Stage) => void }) {
  const go = (s: Stage) => onPart?.(s)
  const lungs = useRef<(THREE.Group | null)[]>([])
  const breath = useRef(0)
  const airDir = useRef(1)
  const heart = useRef<THREE.Group>(null!)
  const leftGeo = useLungGeo(1)
  const rightGeo = useLungGeo(0.3)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const b = breathAt(t)
    breath.current = b
    airDir.current = Math.cos(t * BREATH) >= 0 ? 1 : -1
    lungs.current.forEach((l) => l?.scale.set(1 + 0.07 * b, 1 + 0.09 * b, 1 + 0.07 * b))
    if (heart.current) heart.current.scale.setScalar(0.27 * (1 + 0.07 * beat(t)))
  })
  const lungMat = toon(LUNG, { roughness: 0.55, emissiveIntensity: 0.16 })
  return (
    <group>
      <Spine />
      <Clickable onTap={() => go('lungs')}>
        <group ref={(g) => (lungs.current[0] = g)} position={[0.38, 0.02, 0.06]}>
          <mesh geometry={leftGeo} scale={[-0.3, 0.46, 0.27]} position={[0, -0.04, 0]} material={lungMat} />
        </group>
        <group ref={(g) => (lungs.current[1] = g)} position={[-0.4, 0.04, 0.06]}>
          <mesh geometry={rightGeo} scale={[0.33, 0.47, 0.28]} position={[0, -0.04, 0]} material={lungMat} />
        </group>
        <Airway />
        {BRONCHI.map((b, i) => (
          <Trail key={i} pts={[...TRACHEA, ...b.slice(1)]} r={0.022} seg={32} color="#8fdcff" core="#ffffff" speed={0.45} count={3} tail={5} base={0.0} dir={airDir} xray />
        ))}
      </Clickable>
      <Diaphragm breath={breath} />
      <Clickable onTap={() => go('ribs')}>
        <RibCage breath={breath} />
      </Clickable>
      <Clickable onTap={() => go('heart')}>
        <group ref={heart} position={[0.12, -0.1, 0.3]} rotation={[0, 0, -0.25]} scale={0.27}>
          <ClosedHeart />
        </group>
      </Clickable>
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
      <Pin at={[-0.64, 0.36, 0.1]} label="The ribs" side="left" tone="orange" len={28} onTap={() => onPart('ribs')} />
      <Pin at={[-0.5, -0.12, 0.2]} label="The lungs" side="left" tone="orange" len={34} onTap={() => onPart('lungs')} />
      <Pin at={[0.24, -0.12, 0.42]} label="The heart" side="right" tone="orange" len={40} onTap={() => onPart('heart')} />
    </group>
  )
}

export function ChestFocus({ part }: { part: Extract<Stage, 'ribs' | 'lungs'> }) {
  void part
  return <ChestCut />
}
