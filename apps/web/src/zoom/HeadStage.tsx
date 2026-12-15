import * as THREE from 'three'
import { useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { Pin, toon } from './kit'
import { useStore } from '../store'
import { openNose } from '../scene/common'
import { useZoom } from './zoomStore'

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

function openFace(part: 'mouth') {
  useZoom.getState().open([])
  const st = useStore.getState()
  st.focusPart(part)
  useStore.setState({ inside: true })
}

/**
 * Close-up of the resting Mint kid. Same mesh as the whole-body shell,
 * with a small back window so a bright inside can show.
 */
export function HeadStage({ onEye, onEar }: { onEye: () => void; onEar: () => void }) {
  const { scene } = useGLTF('/models/kid-shell.glb')
  const planes = useMemo(headWindow, [])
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
    return root
  }, [scene, planes])

  return (
    <group position={[0, -HEAD_Y, 0]}>
      <primitive object={fitted} />
      <mesh position={[0.14, 2.38, 0.02]} scale={[0.11, 0.08, 0.08]} material={toon('#f58c8c')}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <mesh position={[0.1, 2.32, -0.02]} scale={[0.07, 0.05, 0.05]} material={toon('#7ad7c8')}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>

      <Pin at={[0.0, 2.29, 0.22]} label="Eyes" hint="Tap to explore" side="left" tone="orange" len={36} onTap={onEye} />
      <Pin at={[0.2, 2.2, 0]} label="Ear" hint="Tap to explore" side="right" tone="orange" len={40} onTap={onEar} />
      <Pin at={[0.02, 2.22, 0.3]} label="Nose" hint="Tap to explore" side="left" tone="teal" len={52} onTap={openNose} />
      <Pin at={[0.04, 2.185, 0.27]} label="Mouth" hint="Tap to explore" side="left" tone="teal" len={58} onTap={() => openFace('mouth')} />
    </group>
  )
}
