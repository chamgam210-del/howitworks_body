import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useStore } from '../store'
import { life } from '../life'

const S = new THREE.Vector3(-0.75, 3.45, 1.0)
const T = new THREE.Vector3(0.12, 2.84, 0.5)

export function Flash() {
  const g = useRef<THREE.Group>(null!)
  const beamMat = useRef<THREE.MeshBasicMaterial>(null!)
  const light = useRef<THREE.PointLight>(null!)
  const { pos, quat, len } = useMemo(() => {
    const dir = S.clone().sub(T)
    const len = dir.length()
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
    return { pos: T.clone().add(S).multiplyScalar(0.5), quat: q, len }
  }, [])
  const v = useRef(0)
  useFrame((_, dt) => {
    const st = useStore.getState()
    const on = st.flash && st.part === 'eye' ? 1 : 0
    v.current += (on - v.current) * (1 - Math.exp(-dt * 6))
    g.current.visible = v.current > 0.02
    beamMat.current.opacity = v.current * (0.13 + 0.03 * Math.sin(life.t * 9))
    light.current.intensity = v.current * 1.2
  })
  return (
    <group ref={g}>
      <mesh position={pos} quaternion={quat}>
        <cylinderGeometry args={[0.03, 0.26, len, 20, 1, true]} />
        <meshBasicMaterial ref={beamMat} color="#fff2a8" transparent opacity={0.3} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <group position={S} quaternion={quat}>
        <mesh position={[0, 0.2, 0]}>
          <cylinderGeometry args={[0.06, 0.05, 0.4, 14]} />
          <meshStandardMaterial color="#ff6b6b" roughness={0.4} />
        </mesh>
        <mesh position={[0, -0.04, 0]}>
          <cylinderGeometry args={[0.04, 0.09, 0.12, 14]} />
          <meshStandardMaterial color="#ffd43b" roughness={0.3} emissive="#ffd43b" emissiveIntensity={0.8} />
        </mesh>
      </group>
      <pointLight ref={light} position={[0.5, 2.95, 1.0]} color="#fff0b0" distance={3} intensity={0} />
    </group>
  )
}
