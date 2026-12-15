import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Clickable, Pin, Tube, toon } from './kit'
import type { Stage } from './zoomStore'

const HEAD_Y = 2.28
const SKIN = '#f0b89a'
const LINING = '#f29aa8'
const PATCH = '#ffe08a'
const NERVE = '#ffe9a0'

const SIGNAL: [number, number, number][] = [
  [0.12, 0.42, 0.1],
  [0.22, 0.62, 0.1],
  [0.34, 0.82, 0.08],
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

function AirMark() {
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
  return (
    <mesh material={mat}>
      <boxGeometry args={[0.22, 0.012, 0.012]} />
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
      <mesh position={[-0.02, 0.016, 0]} rotation={[0, 0, 0.7]} material={mat}>
        <boxGeometry args={[0.1, 0.014, 0.014]} />
      </mesh>
      <mesh position={[0.03, 0.01, 0]} rotation={[0, 0, -0.7]} material={mat}>
        <boxGeometry args={[0.09, 0.014, 0.014]} />
      </mesh>
    </group>
  )
}

function AirRide({ pts }: { pts: [number, number, number][] }) {
  const groups = useRef<(THREE.Group | null)[]>([])
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), [pts])
  useFrame(({ clock }) => ride(curve, groups, 3, 0.2, clock.elapsedTime))
  return (
    <>
      {Array.from({ length: 3 }, (_, i) => (
        <group key={i} ref={(g) => (groups.current[i] = g)}>
          <AirMark />
        </group>
      ))}
    </>
  )
}

function SparkRide({ pts }: { pts: [number, number, number][] }) {
  const groups = useRef<(THREE.Group | null)[]>([])
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), [pts])
  useFrame(({ clock }) => ride(curve, groups, 2, 0.28, clock.elapsedTime))
  return (
    <>
      {Array.from({ length: 2 }, (_, i) => (
        <group key={i} ref={(g) => (groups.current[i] = g)}>
          <ZapMark />
        </group>
      ))}
    </>
  )
}

const AIRWAY: [number, number, number][] = [
  [-0.62, -0.38, 0.08],
  [-0.28, -0.08, 0.08],
  [0.02, 0.2, 0.08],
  [0.14, 0.4, 0.08],
]

/** One nose, cut open. The same shape is used up close for each piece. */
function NoseCut({ onPart }: { onPart?: (s: Stage) => void }) {
  const go = (s: Stage) => onPart?.(s)
  return (
    <group>
      <Tube pts={[[0.12, 0.62, 0], [-0.08, 0.28, 0], [-0.32, 0.0, 0], [-0.46, -0.28, 0]]} r={0.16} color={SKIN} radial={7} seg={18} />
      <mesh position={[-0.5, -0.36, 0]} scale={[0.26, 0.2, 0.18]} material={toon(SKIN)}>
        <sphereGeometry args={[1, 14, 10]} />
      </mesh>
      <Clickable onTap={() => go('passage')}>
        <Tube pts={AIRWAY} r={0.1} color={LINING} radial={6} seg={16} />
      </Clickable>
      <Clickable onTap={() => go('holes')}>
        <mesh position={[-0.64, -0.4, 0.12]} material={toon('#2a2428')}>
          <circleGeometry args={[0.1, 16]} />
        </mesh>
      </Clickable>
      <Clickable onTap={() => go('smell')}>
        <mesh position={[0.12, 0.42, 0.12]} material={toon(PATCH)}>
          <boxGeometry args={[0.28, 0.08, 0.08]} />
        </mesh>
      </Clickable>
      <Clickable onTap={() => go('scent')}>
        <Tube pts={[[0.16, 0.5, 0.08], [0.24, 0.7, 0.06], [0.34, 0.9, 0.04]]} r={0.04} color={NERVE} radial={5} seg={10} />
      </Clickable>
      <mesh position={[0.4, 0.98, 0]} material={toon('#f58c8c')}>
        <boxGeometry args={[0.16, 0.12, 0.1]} />
      </mesh>
      <AirRide pts={AIRWAY} />
      <SparkRide pts={SIGNAL} />
    </group>
  )
}

/** The same kid, cropped to the nose. */
export function NoseStage({ onPart }: { onPart: (s: Stage) => void }) {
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
      <Pin at={[0.02, 2.22, 0.335]} label="The holes" side="left" tone="orange" len={48} onTap={() => onPart('holes')} />
      <Pin at={[0.1, 2.18, 0.28]} label="Look inside" side="right" tone="orange" len={22} onTap={() => onPart('sniff')} />
    </group>
  )
}

export function SniffStage({ onPart }: { onPart: (s: Stage) => void }) {
  return (
    <group>
      <NoseCut onPart={onPart} />
      <Pin at={[-0.64, -0.4, 0.16]} label="The holes" side="left" tone="orange" len={24} onTap={() => onPart('holes')} />
      <Pin at={[-0.12, 0.02, 0.16]} label="The passage" side="left" tone="orange" len={28} onTap={() => onPart('passage')} />
      <Pin at={[0.12, 0.52, 0.14]} label="Smell patch" side="right" tone="orange" len={18} onTap={() => onPart('smell')} />
      <Pin at={[0.3, 0.78, 0.1]} label="Smell nerve" side="right" tone="orange" len={16} onTap={() => onPart('scent')} />
    </group>
  )
}

export function NoseFocus({ part }: { part: Extract<Stage, 'holes' | 'passage' | 'smell' | 'scent'> }) {
  void part
  return <NoseCut />
}
