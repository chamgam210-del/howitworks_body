import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { FlowArrows, Pin, Rod, Tube, beat, toon } from './kit'

const DEPTH = 0.5
const BEVEL = 0.16

function heartShape(n = 30) {
  const s = new THREE.Shape()
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2
    const x = (16 * Math.sin(t) ** 3) / 16
    const y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16
    if (i === 0) s.moveTo(x, y)
    else s.lineTo(x, y)
  }
  return s
}

function ellipse(rx: number, ry: number, n = 11) {
  const s = new THREE.Shape()
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2
    if (i === 0) s.moveTo(Math.cos(a) * rx, Math.sin(a) * ry)
    else s.lineTo(Math.cos(a) * rx, Math.sin(a) * ry)
  }
  return s
}

function useHeartGeo() {
  return useMemo(() => {
    const g = new THREE.ExtrudeGeometry(heartShape(), {
      depth: DEPTH,
      bevelEnabled: true,
      bevelThickness: BEVEL,
      bevelSize: 0.12,
      bevelSegments: 2,
      curveSegments: 6,
    })
    g.translate(0, 0, -DEPTH / 2)
    return g
  }, [])
}

const RED = '#ef4d5a'
const DEEP_RED = '#c9364a'
const BLUE = '#4f9cf0'
const PURPLE = '#9d6bd8'

function Vessels() {
  return (
    <group>
      <Rod a={[-0.56, 0.35, -0.05]} b={[-0.56, 1.32, -0.05]} r={0.12} color={BLUE} />
      <Rod a={[-0.6, -0.3, -0.12]} b={[-0.64, -1.3, -0.12]} r={0.12} color={BLUE} />
      <Tube pts={[[0.04, 0.3, 0], [0.02, 0.95, 0], [0.24, 1.26, -0.05], [0.56, 1.12, -0.12], [0.64, 0.7, -0.26]]} r={0.14} color={RED} />
      <Rod a={[0.14, 1.18, -0.02]} b={[0.1, 1.5, -0.02]} r={0.055} color={RED} />
      <Rod a={[0.3, 1.24, -0.06]} b={[0.32, 1.54, -0.06]} r={0.055} color={RED} />
      <Rod a={[0.46, 1.18, -0.1]} b={[0.56, 1.46, -0.1]} r={0.055} color={RED} />
      <Tube pts={[[-0.14, 0.3, 0.2], [-0.08, 0.78, 0.24], [0.2, 1.0, 0.2], [0.72, 0.98, 0.02]]} r={0.09} color={PURPLE} />
      <Rod a={[0.85, 0.5, -0.05]} b={[1.22, 0.56, -0.05]} r={0.065} color={RED} />
      <Rod a={[0.88, 0.32, -0.08]} b={[1.24, 0.3, -0.08]} r={0.065} color={RED} />
      <Rod a={[-0.82, 0.5, -0.1]} b={[-1.16, 0.62, -0.1]} r={0.06} color={RED} />
    </group>
  )
}

/** Whole cartoon heart (used inside the chest). */
export function ClosedHeart() {
  const geo = useHeartGeo()
  const g = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => g.current.scale.setScalar(1 + 0.06 * beat(clock.elapsedTime)))
  return (
    <group ref={g}>
      <group rotation={[0, 0, 0.3]}>
        <mesh geometry={geo} material={toon(RED, { emissive: new THREE.Color('#ff3b4e'), emissiveIntensity: 0.12 })} />
        <mesh position={[-0.3, -0.25, DEPTH / 2 + BEVEL + 0.001]} rotation={[0, 0, 0.5]} material={toon(DEEP_RED)}>
          <boxGeometry args={[0.04, 0.9, 0.01]} />
        </mesh>
        <Vessels />
      </group>
    </group>
  )
}

function Chamber({ at, rx, ry, rot = 0, outer, inner }: { at: [number, number]; rx: number; ry: number; rot?: number; outer: string; inner: string }) {
  const z = DEPTH / 2 + BEVEL
  const [go, gi] = useMemo(() => [new THREE.ShapeGeometry(ellipse(rx, ry)), new THREE.ShapeGeometry(ellipse(rx * 0.72, ry * 0.72))], [rx, ry])
  return (
    <group position={[at[0], at[1], z]} rotation={[0, 0, rot]}>
      <mesh geometry={go} position={[0, 0, 0.004]} material={toon(outer)} />
      <mesh geometry={gi} position={[0, -ry * 0.08, 0.008]} material={toon(inner)} />
    </group>
  )
}

function Valve({ at, open }: { at: [number, number]; open: React.MutableRefObject<number> }) {
  const l = useRef<THREE.Mesh>(null!)
  const r = useRef<THREE.Mesh>(null!)
  useFrame(() => {
    const a = 0.15 + open.current * 0.55
    l.current.rotation.z = Math.PI - a
    r.current.rotation.z = Math.PI + a
  })
  const z = DEPTH / 2 + BEVEL + 0.03
  const m = toon('#ffd43b', { emissive: new THREE.Color('#ffb703'), emissiveIntensity: 0.3 })
  return (
    <group position={[at[0], at[1], z]}>
      <mesh ref={l} position={[-0.06, 0, 0]} material={m}>
        <coneGeometry args={[0.07, 0.2, 3]} />
      </mesh>
      <mesh ref={r} position={[0.06, 0, 0]} material={m}>
        <coneGeometry args={[0.07, 0.2, 3]} />
      </mesh>
    </group>
  )
}

const FZ = DEPTH / 2 + BEVEL + 0.07

/** Cut-open heart: four rooms, valves and flow arrows (stage 3). */
export function HeartStage() {
  const geo = useHeartGeo()
  const g = useRef<THREE.Group>(null!)
  const open = useRef(0)
  useFrame(({ clock }) => {
    const b = beat(clock.elapsedTime)
    g.current.scale.setScalar(1 + 0.035 * b)
    open.current = 1 - Math.min(1, b)
  })
  const mats = useMemo(() => [toon('#b9609f'), toon('#f0645f')], [])
  return (
    <group position={[0, -0.12, 0]}>
      <group ref={g}>
        <group rotation={[0, 0, 0.18]}>
          <mesh geometry={geo} material={mats} />
          <Vessels />
          <Chamber at={[-0.5, 0.26]} rx={0.27} ry={0.22} outer="#66b6ff" inner="#3f8ee6" />
          <Chamber at={[-0.3, -0.34]} rx={0.27} ry={0.38} rot={0.32} outer="#66b6ff" inner="#3f8ee6" />
          <Chamber at={[0.5, 0.26]} rx={0.27} ry={0.22} outer="#ff7b72" inner="#e84a4f" />
          <Chamber at={[0.32, -0.36]} rx={0.3} ry={0.42} rot={-0.3} outer="#ff7b72" inner="#e84a4f" />
          <Valve at={[-0.42, 0.0]} open={open} />
          <Valve at={[0.42, -0.02]} open={open} />
          <FlowArrows color="#1c6fd1" pts={[[-0.56, 0.62, FZ], [-0.52, 0.28, FZ], [-0.4, -0.12, FZ], [-0.3, -0.5, FZ], [-0.12, -0.3, FZ], [-0.1, 0.2, FZ]]} count={3} speed={0.28} />
          <FlowArrows color="#d6223a" pts={[[0.86, 0.42, FZ], [0.52, 0.28, FZ], [0.4, -0.12, FZ], [0.32, -0.56, FZ], [0.12, -0.3, FZ], [0.06, 0.2, FZ]]} count={3} speed={0.28} phase={0.5} />
        </group>
      </group>
      <Pin at={[-0.42, 0.42, FZ]} label="Right atrium" side="left" tone="blue" len={70} />
      <Pin at={[-0.2, -0.4, FZ]} label="Right ventricle" side="left" tone="blue" len={90} />
      <Pin at={[0.52, 0.42, FZ]} label="Left atrium" side="right" tone="red" len={70} />
      <Pin at={[0.42, -0.36, FZ]} label="Left ventricle" side="right" tone="red" len={80} />
    </group>
  )
}
