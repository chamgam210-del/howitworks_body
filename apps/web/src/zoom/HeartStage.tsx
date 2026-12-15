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

function ellipsePath(cx: number, cy: number, rx: number, ry: number, rot: number, n = 14) {
  const path = new THREE.Path()
  const c = Math.cos(rot)
  const s = Math.sin(rot)
  for (let i = 0; i <= n; i++) {
    const a = -(i / n) * Math.PI * 2
    const x = Math.cos(a) * rx
    const y = Math.sin(a) * ry
    const X = x * c - y * s + cx
    const Y = x * s + y * c + cy
    if (i === 0) path.moveTo(X, Y)
    else path.lineTo(X, Y)
  }
  return path
}

interface Room {
  at: [number, number]
  rx: number
  ry: number
  rot: number
  wall: string
  floor: string
}

/** Four rooms, sized to sit inside the heart outline with a muscle wall between them. */
const ROOMS: Room[] = [
  { at: [-0.46, 0.3], rx: 0.22, ry: 0.16, rot: 0, wall: '#3d8eef', floor: '#0c2a66' },
  { at: [-0.28, -0.3], rx: 0.22, ry: 0.3, rot: 0.28, wall: '#3d8eef', floor: '#0c2a66' },
  { at: [0.48, 0.3], rx: 0.22, ry: 0.16, rot: 0, wall: '#ff5c54', floor: '#6a1020' },
  { at: [0.3, -0.32], rx: 0.24, ry: 0.32, rot: -0.26, wall: '#ff5c54', floor: '#6a1020' },
]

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

/** Cut-open shell: the four rooms are real holes, so the front face is a thick rim. */
function useOpenHeartGeo() {
  return useMemo(() => {
    const shape = heartShape()
    for (const r of ROOMS) shape.holes.push(ellipsePath(r.at[0], r.at[1], r.rx, r.ry, r.rot))
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 1,
      curveSegments: 8,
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

/** Front cap of the open heart (extrude depth/2 + small bevel). Rooms sink back from here. */
const FRONT = DEPTH / 2 + 0.06
const PIT = 0.58

function Cavity({ room }: { room: Room }) {
  const { at, rx, ry, rot, wall, floor } = room
  return (
    <group position={[at[0], at[1], 0]} rotation={[0, 0, rot]}>
      <mesh
        position={[0, 0, FRONT - 0.02 - PIT / 2]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[rx * 0.96, PIT, ry * 0.96]}
        material={toon(wall, { side: THREE.BackSide })}
      >
        <cylinderGeometry args={[1, 0.48, 1, 18, 1, true]} />
      </mesh>
      <mesh position={[0, 0, FRONT - PIT + 0.01]} scale={[rx * 0.44, ry * 0.44, 1]} material={toon(floor)}>
        <circleGeometry args={[1, 18]} />
      </mesh>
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
  const z = FRONT - 0.06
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

const FLOW_Z = FRONT - 0.16

/** Cut-open heart: four recessed rooms, valves and flow arrows. */
export function HeartStage() {
  const geo = useOpenHeartGeo()
  const g = useRef<THREE.Group>(null!)
  const open = useRef(0)
  useFrame(({ clock }) => {
    const b = beat(clock.elapsedTime)
    g.current.scale.setScalar(1 + 0.035 * b)
    open.current = 1 - Math.min(1, b)
  })
  const mats = useMemo(
    () => [toon('#c96b90'), toon('#b84e68'), toon('#e87886', { side: THREE.DoubleSide })],
    [],
  )
  return (
    <group position={[0, -0.12, 0]}>
      <group ref={g}>
        <group rotation={[0.42, -0.18, 0.08]}>
          <mesh geometry={geo} material={mats} />
          <Vessels />
          {ROOMS.map((room) => (
            <Cavity key={room.at.join()} room={room} />
          ))}
          <Valve at={[-0.4, 0.02]} open={open} />
          <Valve at={[0.4, 0.0]} open={open} />
          <FlowArrows color="#1c6fd1" pts={[[-0.5, 0.48, FLOW_Z], [-0.46, 0.22, FLOW_Z], [-0.34, -0.05, FLOW_Z], [-0.28, -0.42, FLOW_Z]]} count={3} speed={0.28} />
          <FlowArrows color="#d6223a" pts={[[0.52, 0.48, FLOW_Z], [0.46, 0.18, FLOW_Z], [0.36, -0.08, FLOW_Z], [0.3, -0.46, FLOW_Z]]} count={3} speed={0.28} phase={0.5} />
          <Pin at={[-0.46, 0.3, FRONT - 0.06]} label="Right atrium" side="left" tone="blue" len={78} />
          <Pin at={[-0.28, -0.3, FRONT - 0.08]} label="Right ventricle" side="left" tone="blue" len={86} />
          <Pin at={[0.48, 0.3, FRONT - 0.06]} label="Left atrium" side="right" tone="red" len={72} />
          <Pin at={[0.3, -0.32, FRONT - 0.08]} label="Left ventricle" side="right" tone="red" len={80} />
        </group>
      </group>
    </group>
  )
}
