import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { Pin, Tube, brainGeo, toon } from './kit'
import { headFacePath } from './bodyPick'
import { FaceHits } from './FaceHits'
import { LivingFace } from './LivingFace'
import { dressFace, syncFaceLook } from './faceLook'

/** Body-space height where the head is centered in this zoom. */
const HEAD_Y = 2.28

/**
 * Window on the camera-side of the skull, above the ear and off the face.
 * Planes are world-space. The head group is shifted down by HEAD_Y.
 */
function headWindow() {
  return [
    new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0.06),
    new THREE.Plane(new THREE.Vector3(0, -1, 0), 0.0),
    new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.14),
  ]
}

/** Outer rim of the skull window, measured from the clipped kid mesh and pushed out to cover the stair edge. Body space. */
const SKULL_RIM: [number, number, number][] = [
  [0.048, 2.528, 0.112],
  [0.058, 2.498, 0.152],
  [0.122, 2.478, 0.154],
  [0.142, 2.418, 0.154],
  [0.152, 2.362, 0.154],
  [0.118, 2.322, 0.152],
  [0.122, 2.268, 0.142],
  [0.164, 2.266, 0.082],
  [0.184, 2.266, 0.016],
  [0.186, 2.266, -0.05],
  [0.176, 2.266, -0.118],
  [0.148, 2.266, -0.168],
  [0.11, 2.266, -0.206],
  [0.052, 2.266, -0.236],
  [0.048, 2.328, -0.244],
  [0.048, 2.396, -0.236],
  [0.048, 2.462, -0.206],
  [0.048, 2.518, -0.142],
  [0.048, 2.552, -0.062],
  [0.048, 2.55, 0.034],
  [0.048, 2.536, 0.09],
  [0.048, 2.528, 0.112],
]

function Brain() {
  const brain = useMemo(brainGeo, [])
  return (
    <group position={[0.11, 2.37, -0.005]}>
      <mesh geometry={brain} scale={[0.105, 0.085, 0.118]} material={toon('#ff93b0', { roughness: 0.35 })} />
      <mesh position={[-0.01, -0.055, -0.072]} scale={[0.062, 0.04, 0.048]} material={toon('#e089b0', { roughness: 0.38 })}>
        <sphereGeometry args={[1, 24, 16]} />
      </mesh>
      <mesh position={[0.0, -0.1, -0.028]} rotation={[0.28, 0, 0]} scale={[0.026, 0.055, 0.024]} material={toon('#f6a3bd', { roughness: 0.34 })}>
        <capsuleGeometry args={[1, 1.15, 8, 14]} />
      </mesh>
    </group>
  )
}

/**
 * Close-up of the resting Mint kid. Same mesh as the whole-body shell,
 * with a small back window so a bright inside can show.
 */
export function HeadStage({ onEye, onEar, onNose, onMouth }: { onEye: () => void; onEar: () => void; onNose: () => void; onMouth: () => void }) {
  const { scene } = useGLTF('/models/kid-shell.glb')
  const live = useRef<THREE.Group>(null!)
  const planes = useMemo(headWindow, [])
  useFrame(() => {
    const g = live.current
    if (!g) return
    // Hold the close-up still. Idle sway slid the painted lip into the nose hit.
    g.scale.setScalar(1)
    g.rotation.y = 0
    g.updateWorldMatrix(true, true)
    syncFaceLook(g)
  })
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

    const shell = root.children.find((o) => (o as THREE.Mesh).isMesh) as THREE.Mesh | undefined
    const mesh = shell ?? (root as unknown as THREE.Mesh)
    if (mesh.isMesh) {
      const src = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.MeshStandardMaterial
      const face = src.clone()
      face.clippingPlanes = planes
      face.clipIntersection = true
      mesh.material = face
      const wall = new THREE.Mesh(
        mesh.geometry,
        new THREE.MeshStandardMaterial({
          color: '#ffb7ae',
          roughness: 0.55,
          metalness: 0,
          side: THREE.BackSide,
          clippingPlanes: planes,
          clipIntersection: true,
        }),
      )
      wall.frustumCulled = false
      mesh.add(wall)
    }
    dressFace(root)
    return root
  }, [scene, planes])

  return (
    <group ref={live} position={[0, -HEAD_Y, 0]}>
      <directionalLight position={[0.35, 0.45, 1.1]} intensity={0.85} color="#ffe4cc" />
      <primitive
        object={fitted}
        onClick={(e: { point: THREE.Vector3; stopPropagation: () => void; nativeEvent: MouseEvent }) => {
          if (e.nativeEvent.button !== 0) return
          e.stopPropagation()
          // Local y is already body height: this group is shifted down by HEAD_Y.
          const p = live.current.worldToLocal(e.point.clone())
          const path = headFacePath(p.x, p.y, p.z)
          const next = path[path.length - 1]
          if (next === 'eye') onEye()
          else if (next === 'ear') onEar()
          else if (next === 'nose') onNose()
          else if (next === 'mouth') onMouth()
        }}
      />
      <Tube pts={SKULL_RIM} r={0.022} color="#e8b898" radial={14} seg={64} />
      <FaceHits
        onPart={(path) => {
          const next = path[path.length - 1]
          if (next === 'eye') onEye()
          else if (next === 'ear') onEar()
          else if (next === 'nose') onNose()
          else if (next === 'mouth') onMouth()
        }}
      />
      <LivingFace head />
      <Brain />

      <Pin at={[0.0, 2.29, 0.22]} label="Eyes" hint="Tap to explore" side="left" tone="orange" len={36} onTap={onEye} />
      <Pin at={[0.2, 2.2, 0]} label="Ear" hint="Tap to explore" side="right" tone="orange" len={40} onTap={onEar} />
      <Pin at={[0.03, 2.236, 0.252]} label="Nose" hint="Tap to explore" side="left" tone="teal" len={48} onTap={onNose} />
      <Pin at={[0.036, 2.2, 0.24]} label="Mouth" hint="Tap to explore" side="left" tone="teal" len={56} onTap={onMouth} />
    </group>
  )
}
