import * as THREE from 'three'
import { useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { Pin, toon } from './kit'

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

/** Soft cartoon folds: a smooth bumpy field, plus the deep side groove kids recognise. */
function useBrainGeo() {
  return useMemo(() => {
    const g = new THREE.SphereGeometry(1, 64, 44)
    const p = g.attributes.position
    const v = new THREE.Vector3()
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      const { x, y, z } = v
      const folds = Math.sin(7 * x + 2.1 * y) * Math.sin(6.5 * y - 3 * z) * Math.sin(7.5 * z + 1.7 * x)
      const groove = -0.09 * Math.exp(-(((y + 0.15 - 0.35 * z) / 0.09) ** 2)) * (z > -0.2 ? 1 : 0.3)
      const flat = y < -0.4 ? 1 - 0.35 * (-0.4 - y) : 1
      v.multiplyScalar((1 + 0.05 * folds + groove) * flat)
      p.setXYZ(i, v.x, v.y, v.z)
    }
    g.computeVertexNormals()
    return g
  }, [])
}

function useCerebellumGeo() {
  return useMemo(() => {
    const g = new THREE.SphereGeometry(1, 40, 28)
    const p = g.attributes.position
    const v = new THREE.Vector3()
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      v.multiplyScalar(1 + 0.045 * Math.sin(v.y * 22))
      p.setXYZ(i, v.x, v.y, v.z)
    }
    g.computeVertexNormals()
    return g
  }, [])
}

function Brain() {
  const brain = useBrainGeo()
  const little = useCerebellumGeo()
  return (
    <group position={[0.11, 2.37, -0.005]}>
      <mesh geometry={brain} scale={[0.105, 0.085, 0.118]} material={toon('#ff93b0', { roughness: 0.35 })} />
      <mesh geometry={little} position={[-0.005, -0.06, -0.07]} scale={[0.07, 0.035, 0.045]} material={toon('#d96ea6', { roughness: 0.4 })} />
      <mesh position={[0.0, -0.085, -0.03]} rotation={[0.35, 0, 0]} scale={[0.022, 0.05, 0.022]} material={toon('#f6a3bd')}>
        <capsuleGeometry args={[1, 1, 6, 12]} />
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
      <Brain />

      <Pin at={[0.0, 2.29, 0.22]} label="Eyes" hint="Tap to explore" side="left" tone="orange" len={36} onTap={onEye} />
      <Pin at={[0.2, 2.2, 0]} label="Ear" hint="Tap to explore" side="right" tone="orange" len={40} onTap={onEar} />
      <Pin at={[0.03, 2.236, 0.252]} label="Nose" hint="Tap to explore" side="left" tone="teal" len={48} onTap={onNose} />
      <Pin at={[0.036, 2.2, 0.24]} label="Mouth" hint="Tap to explore" side="left" tone="teal" len={56} onTap={onMouth} />
    </group>
  )
}
