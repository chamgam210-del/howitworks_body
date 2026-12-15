import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Clickable, Pin, Tube, toon } from './kit'
import type { Stage } from './zoomStore'

const HEAD_Y = 2.28

const CLEAR = '#d7f3ff'
const COLOR = '#3aa0e0'
const LENS = '#9fd4ff'
const BACK = '#ffb15a'
const NERVE = '#ffe08a'

const LIGHT: [number, number, number][] = [
  [-1.55, 0.12, 0.28],
  [-0.9, 0.04, 0.2],
  [-0.4, 0.0, 0.16],
  [0.05, -0.02, 0.14],
  [0.55, 0.0, 0.12],
]
const SIGNAL: [number, number, number][] = [
  [0.62, 0.02, 0.16],
  [0.95, 0.12, 0.16],
  [1.28, 0.22, 0.14],
]

function ride(
  curve: THREE.CatmullRomCurve3,
  groups: { current: (THREE.Group | null)[] },
  count: number,
  speed: number,
  clock: number,
) {
  const tan = new THREE.Vector3()
  groups.current.forEach((g, i) => {
    if (!g) return
    const u = (clock * speed + i / count) % 1
    curve.getPointAt(u, g.position)
    curve.getTangentAt(Math.min(u, 0.999), tan)
    g.rotation.z = Math.atan2(tan.y, tan.x)
  })
}

/** One thin ray of light. The shine points along +X. */
function RayMark() {
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffe14a',
        emissive: new THREE.Color('#ffb000'),
        emissiveIntensity: 0.85,
        roughness: 0.3,
      }),
    [],
  )
  return (
    <mesh material={mat}>
      <boxGeometry args={[0.32, 0.012, 0.012]} />
    </mesh>
  )
}

function ZapMark() {
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffe56a',
        emissive: new THREE.Color('#ffd000'),
        emissiveIntensity: 0.9,
        roughness: 0.35,
      }),
    [],
  )
  return (
    <group>
      <mesh position={[-0.03, 0.02, 0]} rotation={[0, 0, 0.7]} material={mat}>
        <boxGeometry args={[0.12, 0.016, 0.016]} />
      </mesh>
      <mesh position={[0.035, 0.014, 0]} rotation={[0, 0, -0.75]} material={mat}>
        <boxGeometry args={[0.11, 0.016, 0.016]} />
      </mesh>
      <mesh position={[0.09, -0.01, 0]} rotation={[0, 0, 0.45]} material={mat}>
        <boxGeometry args={[0.09, 0.016, 0.016]} />
      </mesh>
    </group>
  )
}

function LightRide({
  pts,
  count = 3,
  speed = 0.18,
  size = 1,
}: {
  pts: [number, number, number][]
  count?: number
  speed?: number
  size?: number
}) {
  const groups = useRef<(THREE.Group | null)[]>([])
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), [pts])
  useFrame(({ clock }) => ride(curve, groups, count, speed, clock.elapsedTime))
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <group key={i} ref={(g) => (groups.current[i] = g)}>
          <group scale={size}>
            <RayMark />
          </group>
        </group>
      ))}
    </>
  )
}

function SparkRide({ pts, count = 3, speed = 0.28 }: { pts: [number, number, number][]; count?: number; speed?: number }) {
  const groups = useRef<(THREE.Group | null)[]>([])
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), [pts])
  useFrame(({ clock }) => ride(curve, groups, count, speed, clock.elapsedTime))
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <group key={i} ref={(g) => (groups.current[i] = g)}>
          <ZapMark />
        </group>
      ))}
    </>
  )
}

const skipRaycast = () => null

/** One round eye, cut open. The same shape is used up close for each piece. */
function Eyeball({ onPart }: { onPart?: (s: Stage) => void }) {
  const planes = useMemo(
    () => [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.04)],
    [],
  )
  const white = useMemo(() => toon('#f7f2ea', { clippingPlanes: planes }), [planes])
  const lining = useMemo(() => toon('#f08a6a', { clippingPlanes: planes, side: THREE.BackSide }), [planes])
  const back = useMemo(() => toon(BACK, { clippingPlanes: planes, side: THREE.BackSide }), [planes])
  const glass = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: CLEAR,
        transparent: true,
        opacity: 0.62,
        roughness: 0.06,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    [],
  )
  const lensMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: LENS,
        transparent: true,
        opacity: 0.82,
        roughness: 0.12,
        side: THREE.DoubleSide,
      }),
    [],
  )
  const pupil = useRef<THREE.Mesh>(null!)
  useFrame(({ clock }) => {
    if (!pupil.current) return
    const s = 0.62 + 0.5 * (0.5 + 0.5 * Math.sin(clock.elapsedTime * 1.3))
    pupil.current.scale.set(s, s, 1)
  })
  const go = (s: Stage) => onPart?.(s)
  return (
    <group>
      <mesh material={white} raycast={skipRaycast}>
        <sphereGeometry args={[0.86, 32, 22]} />
      </mesh>
      <mesh scale={0.94} material={lining} raycast={skipRaycast}>
        <sphereGeometry args={[0.86, 32, 22]} />
      </mesh>
      <mesh scale={0.88} material={back} raycast={skipRaycast}>
        <sphereGeometry args={[0.86, 32, 22]} />
      </mesh>

      <Clickable onTap={() => go('cornea')}>
        <mesh position={[-0.5, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={glass}>
          <sphereGeometry args={[0.5, 28, 18, 0, Math.PI * 2, 0, 1.05]} />
        </mesh>
      </Clickable>

      <Clickable onTap={() => go('iris')}>
        <group position={[-0.22, 0, 0.02]}>
          <mesh material={toon(COLOR)}>
            <ringGeometry args={[0.1, 0.26, 28]} />
          </mesh>
          <mesh ref={pupil} position={[0, 0, 0.02]} material={toon('#1c1e24')}>
            <circleGeometry args={[0.09, 22]} />
          </mesh>
        </group>
      </Clickable>

      <Clickable onTap={() => go('lens')}>
        <mesh position={[-0.02, 0, -0.02]} scale={[0.2, 0.34, 0.34]} material={lensMat}>
          <sphereGeometry args={[1, 22, 16]} />
        </mesh>
      </Clickable>

      <Clickable onTap={() => go('retina')}>
        <mesh position={[0.35, 0.05, -0.08]} material={toon('#ffd7a8', { transparent: true, opacity: 0 })}>
          <sphereGeometry args={[0.28, 10, 8]} />
        </mesh>
      </Clickable>

      <Clickable onTap={() => go('optic')}>
        <Tube pts={[[0.74, 0.02, -0.02], [1.08, 0.1, 0], [1.42, 0.18, 0.02]]} r={0.075} color={NERVE} radial={6} seg={12} />
      </Clickable>
      <mesh position={[1.52, 0.24, 0]} material={toon('#f58c8c')}>
        <boxGeometry args={[0.2, 0.15, 0.12]} />
      </mesh>

      <LightRide pts={LIGHT} count={3} speed={0.18} />
      <SparkRide pts={SIGNAL} count={2} speed={0.26} />
    </group>
  )
}

/** The same kid, cropped so both eyes show. No light patch. */
export function EyeStage({ onPart }: { onPart: (s: Stage) => void }) {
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
    <group position={[0, -HEAD_Y, 0]}>
      <primitive object={fitted} />
      <Pin at={[0.122, 2.268, 0.255]} label="The color" side="left" tone="orange" len={58} onTap={() => onPart('iris')} />
      <Pin at={[0.17, 2.26, 0.24]} label="Look inside" side="right" tone="orange" len={16} onTap={() => onPart('sight')} />
    </group>
  )
}

/** The cutaway eyeball. Tap a piece to come closer to that part of this same eye. */
export function SightStage({ onPart }: { onPart: (s: Stage) => void }) {
  return (
    <group>
      <Eyeball onPart={onPart} />
      <Pin at={[-0.62, 0.22, 0.28]} label="Clear window" side="left" tone="orange" len={20} onTap={() => onPart('cornea')} />
      <Pin at={[-0.32, -0.02, 0.2]} label="The color" side="left" tone="orange" len={36} onTap={() => onPart('iris')} />
      <Pin at={[0.02, 0.22, 0.16]} label="Lens" side="right" tone="orange" len={22} onTap={() => onPart('lens')} />
      <Pin at={[0.28, 0.42, 0.16]} label="The back" side="right" tone="orange" len={22} onTap={() => onPart('retina')} />
      <Pin at={[1.15, 0.32, 0.1]} label="Seeing nerve" side="right" tone="orange" len={16} onTap={() => onPart('optic')} />
    </group>
  )
}

/** Closer on one piece of the same cutaway eyeball. */
export function EyeFocus({ part }: { part: Extract<Stage, 'cornea' | 'iris' | 'lens' | 'retina' | 'optic'> }) {
  void part
  return <Eyeball />
}
