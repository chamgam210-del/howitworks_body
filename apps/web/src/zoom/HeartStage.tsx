import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Pin, Trail, ballGeo, beat, mergeParts, toon, tubeGeo } from './kit'

const RED = '#f04a5c'
const MUSCLE = '#e2566e'
const CUT = '#e9637c'
const BLUE = '#4f9cf0'
const LUNG_ART = '#6f7cf0'
const VALVE = '#ffd43b'

/** Plump cartoon heart: inside where < 0. Y is up, z is front-to-back (flatter). */
function heartF(x: number, y: number, z: number) {
  const a = x * x + 2.25 * z * z + y * y - 1
  return a * a * a - x * x * y * y * y - 0.1125 * z * z * y * y * y
}

/** Distance from the middle to the surface along a direction (first crossing, then bisection). */
function heartRadius(dx: number, dy: number, dz: number) {
  let lo = 0
  let hi = 0
  for (let r = 0.05; r < 2; r += 0.05) {
    if (heartF(dx * r, dy * r, dz * r) > 0) {
      hi = r
      break
    }
    lo = r
  }
  if (!hi) return lo
  for (let i = 0; i < 18; i++) {
    const m = (lo + hi) / 2
    if (heartF(dx * m, dy * m, dz * m) > 0) hi = m
    else lo = m
  }
  return (lo + hi) / 2
}

function useHeartGeo() {
  return useMemo(() => {
    const g = new THREE.SphereGeometry(1, 56, 40)
    const p = g.attributes.position
    const v = new THREE.Vector3()
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).normalize()
      const r = heartRadius(v.x, v.y, v.z)
      p.setXYZ(i, v.x * r, v.y * r, v.z * r)
    }
    g.computeVertexNormals()
    return g
  }, [])
}

interface Room {
  at: [number, number]
  rx: number
  ry: number
  rot: number
  wall: string
  floor: string
}

/** Where the open heart is cut, front to back. Rooms are pockets behind this face. */
const CUT_Z = 0.08

const ROOMS: Room[] = [
  { at: [-0.46, 0.36], rx: 0.25, ry: 0.19, rot: 0.1, wall: '#5aa8ff', floor: '#1d4fa8' },
  { at: [-0.28, -0.22], rx: 0.24, ry: 0.36, rot: 0.3, wall: '#5aa8ff', floor: '#1d4fa8' },
  { at: [0.48, 0.36], rx: 0.25, ry: 0.19, rot: -0.1, wall: '#ff6b6b', floor: '#a3182c' },
  { at: [0.3, -0.24], rx: 0.26, ry: 0.38, rot: -0.28, wall: '#ff6b6b', floor: '#a3182c' },
]

function ellipsePath(cx: number, cy: number, rx: number, ry: number, rot: number, n = 32) {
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

/** The solid cut face: the heart's outline at the cut, with the four rooms as holes. */
function useCapGeo() {
  return useMemo(() => {
    const shape = new THREE.Shape()
    const n = 96
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2
      const dx = Math.cos(a)
      const dy = Math.sin(a)
      let lo = 0
      let hi = 0
      for (let r = 0.02; r < 2; r += 0.02) {
        if (heartF(dx * r, dy * r, CUT_Z) > 0) {
          hi = r
          break
        }
        lo = r
      }
      for (let k = 0; k < 16 && hi; k++) {
        const m = (lo + hi) / 2
        if (heartF(dx * m, dy * m, CUT_Z) > 0) hi = m
        else lo = m
      }
      const r = ((lo + hi) / 2) * 0.995
      if (i === 0) shape.moveTo(dx * r, dy * r)
      else shape.lineTo(dx * r, dy * r)
    }
    for (const r of ROOMS) shape.holes.push(ellipsePath(r.at[0], r.at[1], r.rx, r.ry, r.rot))
    const g = new THREE.ShapeGeometry(shape, 1)
    g.translate(0, 0, CUT_Z)
    return g
  }, [])
}

/** Big vessels on top, tubes with round ends. Blue in, blue-violet to the lungs, red out to the body. */
function Vessels() {
  const geos = useMemo(() => {
    const cap = (p: [number, number, number], r: number) => ballGeo(p, r, [12, 8])
    const blue = mergeParts([
      tubeGeo([[-0.56, 0.5, -0.12], [-0.6, 0.95, -0.14], [-0.62, 1.35, -0.14]], 0.13, 16, 14),
      cap([-0.62, 1.35, -0.14], 0.13),
      tubeGeo([[-0.62, -0.25, -0.2], [-0.7, -0.75, -0.22], [-0.74, -1.2, -0.22]], 0.12, 16, 14),
      cap([-0.74, -1.2, -0.22], 0.12),
    ])
    const red = mergeParts([
      tubeGeo([[0.06, 0.55, -0.05], [0.04, 1.05, -0.05], [0.28, 1.38, -0.12], [0.62, 1.22, -0.2], [0.72, 0.8, -0.32]], 0.15, 32, 14),
      cap([0.72, 0.8, -0.32], 0.15),
      ...[[[0.14, 1.28, -0.08], [0.1, 1.6, -0.08]], [[0.32, 1.36, -0.12], [0.34, 1.66, -0.12]], [[0.5, 1.3, -0.16], [0.6, 1.58, -0.16]]].flatMap((ab) => [
        tubeGeo(ab as [number, number, number][], 0.06, 4, 10),
        cap(ab[1] as [number, number, number], 0.06),
      ]),
      tubeGeo([[0.8, 0.55, -0.2], [1.25, 0.62, -0.22]], 0.07, 4, 10),
      cap([1.25, 0.62, -0.22], 0.07),
      tubeGeo([[0.82, 0.36, -0.22], [1.26, 0.34, -0.24]], 0.07, 4, 10),
      cap([1.26, 0.34, -0.24], 0.07),
    ])
    const lung = mergeParts([
      tubeGeo([[-0.12, 0.5, 0.22], [-0.08, 0.92, 0.24], [0.2, 1.12, 0.18], [0.78, 1.08, 0.0]], 0.1, 28, 12),
      cap([0.78, 1.08, 0.0], 0.1),
    ])
    return { blue, red, lung }
  }, [])
  return (
    <group>
      <mesh geometry={geos.blue} material={toon(BLUE)} />
      <mesh geometry={geos.red} material={toon(RED)} />
      <mesh geometry={geos.lung} material={toon(LUNG_ART)} />
    </group>
  )
}

/** Whole cartoon heart (used inside the chest). */
export function ClosedHeart() {
  const geo = useHeartGeo()
  const g = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const b = beat(clock.elapsedTime)
    g.current.scale.set(1 + 0.05 * b, 1 - 0.03 * b, 1 + 0.05 * b)
  })
  const coronary = useMemo(() => tubeGeo([[-0.05, 0.62, 0.62], [-0.18, 0.2, 0.66], [-0.2, -0.3, 0.52], [-0.06, -0.78, 0.22]], 0.025, 24, 6), [])
  return (
    <group ref={g}>
      <group rotation={[0, 0, 0.3]}>
        <mesh geometry={geo} material={toon(RED, { emissiveIntensity: 0.16 })} />
        <mesh geometry={coronary} material={toon('#b8304a')} />
        <Vessels />
      </group>
    </group>
  )
}

function Pocket({ room }: { room: Room }) {
  const { at, rx, ry, rot, wall } = room
  return (
    <mesh position={[at[0], at[1], CUT_Z]} rotation={[0, 0, rot]} scale={[rx, ry, 0.34]} material={toon(wall, { side: THREE.BackSide, roughness: 0.5, clippingPlanes: HEART_CUT })}>
      <sphereGeometry args={[1, 28, 18]} />
    </mesh>
  )
}

/** Two soft yellow flaps that swing open to let blood down, then snap shut. */
function Valve({ at, rot, open }: { at: [number, number]; rot: number; open: { current: number } }) {
  const l = useRef<THREE.Group>(null!)
  const r = useRef<THREE.Group>(null!)
  useFrame(() => {
    const a = 0.1 + open.current * 0.9
    l.current.rotation.z = -a
    r.current.rotation.z = a
  })
  const m = toon(VALVE, { emissiveIntensity: 0.3, roughness: 0.25 })
  const flap = (
    <mesh position={[0, -0.075, 0]} scale={[0.035, 0.08, 0.05]} material={m}>
      <sphereGeometry args={[1, 14, 10]} />
    </mesh>
  )
  return (
    <group position={[at[0], at[1], CUT_Z - 0.02]} rotation={[0, 0, rot]}>
      <group ref={l} position={[-0.075, 0, 0]}>
        {flap}
      </group>
      <group ref={r} position={[0.075, 0, 0]}>
        {flap}
      </group>
    </group>
  )
}

const LOCAL_CUT = new THREE.Plane(new THREE.Vector3(0, 0, -1), CUT_Z)
/** World-space copy of the cut, refreshed from the heart's pose every frame. */
const HEART_CUT = [LOCAL_CUT.clone()]
const FZ = CUT_Z - 0.06

/** Blue blood: in from the body, down through the right rooms, up and out to the lungs. */
const BLUE_PATH: [number, number, number][] = [
  [-0.62, 1.3, -0.1], [-0.56, 0.7, -0.02], [-0.48, 0.4, FZ], [-0.36, 0.1, FZ], [-0.28, -0.2, FZ], [-0.24, -0.42, FZ], [-0.1, -0.2, FZ], [-0.06, 0.4, 0.06], [-0.04, 0.92, 0.24], [0.22, 1.1, 0.18], [0.74, 1.06, 0.02],
]
/** Red blood: in from the lungs, down through the left rooms, up and out the big arch to the body. */
const RED_PATH: [number, number, number][] = [
  [1.2, 0.45, -0.2], [0.72, 0.42, FZ], [0.48, 0.36, FZ], [0.36, 0.08, FZ], [0.3, -0.24, FZ], [0.26, -0.46, FZ], [0.12, -0.2, FZ], [0.08, 0.5, -0.02], [0.06, 1.02, -0.05], [0.3, 1.36, -0.12], [0.64, 1.2, -0.2], [0.72, 0.78, -0.32],
]

/** Cut-open heart: a solid muscle face with four hollow rooms, flapping valves, and blood flowing through. */
export function HeartStage() {
  const geo = useHeartGeo()
  const cap = useCapGeo()
  const g = useRef<THREE.Group>(null!)
  const pose = useRef<THREE.Group>(null!)
  const open = useRef(0)
  const pump = useRef(1)
  useFrame(({ clock }) => {
    const b = beat(clock.elapsedTime)
    g.current.scale.set(1 + 0.04 * b, 1 - 0.025 * b, 1 + 0.04 * b)
    pose.current.updateWorldMatrix(true, false)
    HEART_CUT[0].copy(LOCAL_CUT).applyMatrix4(pose.current.matrixWorld)
    open.current = 1 - Math.min(1, b * 1.4)
    pump.current = 0.55 + 0.45 * Math.min(1, b)
  })
  return (
    <group position={[0, -0.18, 0]}>
      <group ref={g}>
        <group ref={pose} rotation={[0.32, -0.2, 0.1]}>
          <mesh geometry={geo} material={toon(MUSCLE, { clippingPlanes: HEART_CUT, roughness: 0.32 })} />
          <mesh geometry={geo} material={toon('#b23a55', { clippingPlanes: HEART_CUT, side: THREE.BackSide })} />
          <mesh geometry={cap} material={toon(CUT, { roughness: 0.75, emissiveIntensity: 0.05 })} />
          <Vessels />
          {ROOMS.map((room) => (
            <Pocket key={room.at.join()} room={room} />
          ))}
          <Valve at={[-0.38, 0.12]} rot={0.2} open={open} />
          <Valve at={[0.39, 0.1]} rot={-0.2} open={open} />
          <Trail pts={BLUE_PATH} r={0.05} seg={96} color="#1f6fe0" core="#d6ecff" speed={0.2} count={4} tail={2.5} base={0.16} on={pump} />
          <Trail pts={RED_PATH} r={0.05} seg={96} color="#d81b36" core="#ffe0e4" speed={0.2} count={4} tail={2.5} base={0.16} on={pump} phase={1.1} />
          <Pin at={[-0.46, 0.36, CUT_Z]} label="Right atrium" side="left" tone="blue" len={78} />
          <Pin at={[-0.28, -0.22, CUT_Z]} label="Right ventricle" side="left" tone="blue" len={86} />
          <Pin at={[0.48, 0.36, CUT_Z]} label="Left atrium" side="right" tone="red" len={72} />
          <Pin at={[0.3, -0.24, CUT_Z]} label="Left ventricle" side="right" tone="red" len={80} />
        </group>
      </group>
    </group>
  )
}
