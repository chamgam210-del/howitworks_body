import * as THREE from 'three'
import { useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { Pin } from './kit'

/** The same kid, cropped to the legs and feet. */
export function LegsStage() {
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
    <group>
      <primitive object={fitted} />
      <Pin at={[0.12, 0.72, 0.16]} label="Legs" side="left" tone="orange" len={36} />
      <Pin at={[0.1, 0.12, 0.22]} label="Feet" side="right" tone="orange" len={28} />
    </group>
  )
}
