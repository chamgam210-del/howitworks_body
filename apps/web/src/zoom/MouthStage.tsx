import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Clickable, Pin, Tube, toon } from './kit'
import type { Stage } from './zoomStore'

const HEAD_Y = 2.28
const SKIN = '#f0b89a'
const PINK = '#f48aa0'
const TOOTH = '#fff8ee'
const SPIT = '#d7f4ff'
const BITE = '#ff7a3c'

const BITE_PATH: [number, number, number][] = [
  [-0.36, 0.1, 0.1],
  [-0.12, 0.08, 0.12],
  [0.16, 0.09, 0.12],
  [0.38, 0.02, 0.08],
  [0.48, -0.28, 0.05],
  [0.46, -0.52, 0.04],
]

const UPPER = [
  [-0.52, 0.24, 0.02],
  [-0.34, 0.26, 0.02],
  [-0.16, 0.26, 0.02],
  [0.02, 0.24, 0.02],
] as [number, number, number][]
const LOWER = [
  [-0.52, -0.16, 0.02],
  [-0.34, -0.18, 0.02],
  [-0.16, -0.18, 0.02],
  [0.02, -0.16, 0.02],
] as [number, number, number][]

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

function BiteRide() {
  const groups = useRef<(THREE.Group | null)[]>([])
  const curve = useMemo(() => new THREE.CatmullRomCurve3(BITE_PATH.map((p) => new THREE.Vector3(...p))), [])
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: BITE,
        emissive: new THREE.Color('#ff9a4a'),
        emissiveIntensity: 0.35,
        roughness: 0.45,
      }),
    [],
  )
  useFrame(({ clock }) => ride(curve, groups, 2, 0.16, clock.elapsedTime))
  return (
    <>
      {Array.from({ length: 2 }, (_, i) => (
        <group key={i} ref={(g) => (groups.current[i] = g)}>
          <mesh material={mat} scale={[0.07, 0.05, 0.055]}>
            <sphereGeometry args={[1, 10, 8]} />
          </mesh>
          <mesh position={[0.03, 0.02, 0.02]} material={mat} scale={[0.035, 0.03, 0.03]}>
            <sphereGeometry args={[1, 8, 6]} />
          </mesh>
        </group>
      ))}
    </>
  )
}

/** One mouth, cut open. Teeth sit on the jaws. The tongue lies in the mouth. The throat continues down. */
function MouthCut({ onPart }: { onPart?: (s: Stage) => void }) {
  const go = (s: Stage) => onPart?.(s)
  const jaw = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    if (jaw.current) jaw.current.rotation.z = Math.sin(clock.elapsedTime * 1.6) * 0.06
  })
  return (
    <group>
      <Tube pts={[[-0.75, 0.32, 0], [-0.25, 0.36, 0], [0.4, 0.22, 0]]} r={0.1} color={SKIN} radial={6} seg={16} />
      <group ref={jaw}>
        <Tube pts={[[-0.75, -0.22, 0], [-0.2, -0.28, 0], [0.42, -0.1, 0]]} r={0.11} color={SKIN} radial={6} seg={16} />
        <Clickable onTap={() => go('teeth')}>
          {LOWER.map((p, i) => (
            <mesh key={i} position={p} material={toon(TOOTH)}>
              <boxGeometry args={[0.1, 0.22, 0.08]} />
            </mesh>
          ))}
        </Clickable>
      </group>
      <Clickable onTap={() => go('teeth')}>
        {UPPER.map((p, i) => (
          <mesh key={i} position={p} material={toon(TOOTH)}>
            <boxGeometry args={[0.1, 0.22, 0.08]} />
          </mesh>
        ))}
      </Clickable>
      <Clickable onTap={() => go('tongue')}>
        <Tube pts={[[-0.5, -0.04, 0.05], [0.0, 0.0, 0.06], [0.42, 0.04, 0.05]]} r={0.09} color={PINK} radial={6} seg={14} />
      </Clickable>
      <Clickable onTap={() => go('spit')}>
        <Tube pts={[[-0.4, 0.06, 0.08], [0.0, 0.1, 0.1], [0.3, 0.12, 0.08]]} r={0.028} color={SPIT} radial={5} seg={12} />
      </Clickable>
      <Clickable onTap={() => go('swallow')}>
        <Tube pts={[[0.36, 0.02, 0], [0.5, -0.22, 0], [0.46, -0.62, 0]]} r={0.09} color="#e89aaa" radial={6} seg={14} />
      </Clickable>
      <BiteRide />
    </group>
  )
}

/** The same kid, cropped to the smile. */
export function MouthStage({ onPart }: { onPart: (s: Stage) => void }) {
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
      <Pin at={[0.02, 2.175, 0.28]} label="The teeth" side="left" tone="orange" len={48} onTap={() => onPart('teeth')} />
      <Pin at={[0.06, 2.17, 0.26]} label="Look inside" side="right" tone="orange" len={18} onTap={() => onPart('chew')} />
    </group>
  )
}

export function ChewStage({ onPart }: { onPart: (s: Stage) => void }) {
  return (
    <group>
      <MouthCut onPart={onPart} />
      <Pin at={[-0.3, 0.18, 0.16]} label="The teeth" side="left" tone="orange" len={22} onTap={() => onPart('teeth')} />
      <Pin at={[0.0, 0.0, 0.18]} label="The tongue" side="left" tone="orange" len={24} onTap={() => onPart('tongue')} />
      <Pin at={[0.12, 0.12, 0.18]} label="Spit" side="right" tone="orange" len={16} onTap={() => onPart('spit')} />
      <Pin at={[0.55, -0.35, 0.12]} label="Swallow" side="right" tone="orange" len={18} onTap={() => onPart('swallow')} />
    </group>
  )
}

export function MouthFocus({ part }: { part: Extract<Stage, 'teeth' | 'tongue' | 'spit' | 'swallow'> }) {
  void part
  return <MouthCut />
}
