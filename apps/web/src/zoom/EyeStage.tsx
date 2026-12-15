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

/** A few open light streaks. The shine points along +X. Not a ring. */
function RayMark() {
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#ffd24a',
        emissive: new THREE.Color('#ffb000'),
        emissiveIntensity: 1,
        roughness: 0.28,
      }),
    [],
  )
  return (
    <group>
      {[-0.045, 0, 0.045].map((y) => (
        <mesh key={y} position={[0, y, 0]} material={mat}>
          <boxGeometry args={[0.26, 0.028, 0.02]} />
        </mesh>
      ))}
    </group>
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

function Window({ scale = 1 }: { scale?: number }) {
  return (
    <group scale={scale}>
      <mesh rotation={[0, 0, Math.PI]} material={toon(CLEAR, { side: THREE.DoubleSide })}>
        <torusGeometry args={[0.36, 0.045, 8, 18, Math.PI * 0.85]} />
      </mesh>
    </group>
  )
}

function ColorPart({ pulse = false }: { pulse?: boolean }) {
  const top = useRef<THREE.Mesh>(null!)
  const bot = useRef<THREE.Mesh>(null!)
  useFrame(({ clock }) => {
    if (!pulse) return
    const w = 0.08 * Math.sin(clock.elapsedTime * 1.6)
    if (top.current) top.current.position.y = 0.22 + w
    if (bot.current) bot.current.position.y = -0.22 - w
  })
  return (
    <group>
      <mesh ref={top} position={[0, 0.22, 0]} material={toon(COLOR)}>
        <boxGeometry args={[0.12, 0.28, 0.08]} />
      </mesh>
      <mesh ref={bot} position={[0, -0.22, 0]} material={toon('#2b7eb8')}>
        <boxGeometry args={[0.12, 0.28, 0.08]} />
      </mesh>
    </group>
  )
}

function LensShape() {
  return (
    <mesh material={toon(LENS)}>
      <boxGeometry args={[0.16, 0.42, 0.08]} />
    </mesh>
  )
}

function BackWall() {
  return (
    <mesh position={[0, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={toon(BACK, { side: THREE.DoubleSide })}>
      <torusGeometry args={[0.48, 0.06, 8, 16, Math.PI * 0.7]} />
    </mesh>
  )
}

/** The same kid, cropped to the eye. Light streaks fly in. */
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
      <LightRide pts={[[0.08, 2.32, 0.55], [0.02, 2.29, 0.42], [0.0, 2.28, 0.32]]} count={2} speed={0.22} size={0.22} />
      <Pin at={[0.0, 2.29, 0.28]} label="The color" side="left" tone="orange" len={48} onTap={() => onPart('iris')} />
      <Pin at={[0.1, 2.27, 0.18]} label="Look inside" side="right" tone="orange" len={18} onTap={() => onPart('sight')} />
    </group>
  )
}

/** How seeing works. Light comes in from the left and leaves as a zap. */
export function SightStage({ onPart }: { onPart: (s: Stage) => void }) {
  return (
    <group>
      <Clickable onTap={() => onPart('cornea')}>
        <group position={[-0.95, 0, 0.04]}>
          <Window />
        </group>
      </Clickable>
      <Clickable onTap={() => onPart('iris')}>
        <group position={[-0.48, 0, 0.05]}>
          <ColorPart pulse />
        </group>
      </Clickable>
      <Clickable onTap={() => onPart('lens')}>
        <group position={[-0.05, 0, 0.05]}>
          <LensShape />
        </group>
      </Clickable>
      <Clickable onTap={() => onPart('retina')}>
        <group position={[0.55, 0, 0.02]}>
          <BackWall />
        </group>
      </Clickable>
      <Clickable onTap={() => onPart('optic')}>
        <Tube pts={[[0.72, 0.02, 0.08], [1.05, 0.14, 0.08], [1.4, 0.26, 0.06]]} r={0.04} color={NERVE} radial={5} seg={10} />
      </Clickable>
      <mesh position={[1.5, 0.32, 0.04]} material={toon('#f58c8c')}>
        <boxGeometry args={[0.18, 0.14, 0.1]} />
      </mesh>

      <LightRide pts={LIGHT} />
      <SparkRide pts={SIGNAL} />

      <Pin at={[-0.95, 0.42, 0.12]} label="Clear window" side="left" tone="orange" len={28} onTap={() => onPart('cornea')} />
      <Pin at={[-0.48, 0.32, 0.14]} label="The color" side="left" tone="orange" len={24} onTap={() => onPart('iris')} />
      <Pin at={[-0.05, 0.38, 0.12]} label="Lens" side="right" tone="orange" len={24} onTap={() => onPart('lens')} />
      <Pin at={[0.55, -0.5, 0.1]} label="The back" side="left" tone="orange" len={32} onTap={() => onPart('retina')} />
      <Pin at={[1.15, 0.38, 0.1]} label="Seeing nerve" side="right" tone="orange" len={20} onTap={() => onPart('optic')} />
    </group>
  )
}

/** One piece of seeing, filling the frame. */
export function EyeFocus({ part }: { part: Extract<Stage, 'cornea' | 'iris' | 'lens' | 'retina' | 'optic'> }) {
  if (part === 'cornea') {
    return (
      <group>
        <Window scale={1.8} />
        <LightRide pts={[[-1.1, 0.2, 0.3], [-0.2, 0.05, 0.2], [0.5, 0, 0.12]]} count={3} />
      </group>
    )
  }
  if (part === 'iris') {
    return (
      <group>
        <ColorPart pulse />
        <LightRide pts={[[-0.8, 0.05, 0.25], [0, 0, 0.18], [0.7, 0, 0.12]]} count={3} />
      </group>
    )
  }
  if (part === 'lens') {
    return (
      <group>
        <group scale={1.6}>
          <LensShape />
        </group>
        <LightRide pts={[[-0.9, 0.25, 0.25], [-0.2, 0.08, 0.18], [0.55, 0, 0.12]]} count={3} />
      </group>
    )
  }
  if (part === 'retina') {
    return (
      <group>
        <group scale={1.5}>
          <BackWall />
        </group>
        <group position={[0.05, 0, 0.16]}>
          {[0, 1, 2, 3, 4].map((i) => (
            <mesh key={i} position={[(i - 2) * 0.12, 0, 0]} material={toon('#fff4b0')}>
              <boxGeometry args={[0.02, 0.22, 0.02]} />
            </mesh>
          ))}
        </group>
        <LightRide pts={[[-1.05, 0.2, 0.35], [-0.15, 0.05, 0.28], [0.45, 0.0, 0.2]]} count={3} speed={0.14} />
      </group>
    )
  }
  return (
    <group>
      {[-0.12, 0, 0.12].map((y) => (
        <Tube key={y} pts={[[-0.7, y * 0.4, 0], [0.15, y * 0.2, 0], [0.95, 0.18, 0]]} r={0.04} color={NERVE} radial={5} seg={12} />
      ))}
      <SparkRide pts={[[-0.55, 0, 0.1], [0.2, 0.08, 0.1], [0.9, 0.2, 0.1]]} />
      <mesh position={[1.15, 0.28, 0]} material={toon('#f58c8c')}>
        <boxGeometry args={[0.22, 0.16, 0.12]} />
      </mesh>
    </group>
  )
}
