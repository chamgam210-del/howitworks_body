import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { Pulses, V, hover, unhover, insideTap } from './common'

export function Nerves() {
  const cord = useRef<THREE.Mesh>(null!)
  const mat = useMemo(() => sysMat('nerves', '#ffe066', { emissiveIntensity: 0.35 }), [])
  const nodeMat = useMemo(() => sysMat('nerves', '#fff3bf', { emissiveIntensity: 0.55 }), [])

  const myelinMat = useMemo(() => sysMat('nerves', '#f1f3f5', { opacity: 0.92, emissiveIntensity: 0.12 }), [])
  const myelinTap = insideTap('nerves', 'nerves', undefined, 'myelin')
  const spineTap = insideTap('nerves', 'nerves', undefined, 'spinal')
  const signalTap = insideTap('nerves', 'nerves', undefined, 'signals')
  const reflexTap = insideTap('nerves', 'nerves', undefined, 'reflex')

  const cordPts = useMemo(() => Array.from({ length: 12 }, (_, i) => V(0, 2.5 - i * 0.09, -0.1 + Math.sin(i * 0.4) * 0.02)), [])
  const reflexPath = useMemo(
    () => [V(0.5, 1.6, 0.1), V(0.35, 1.75, 0.05), V(0.1, 1.95, -0.05), V(0, 2.1, -0.08), V(0.08, 1.85, 0.0), V(0.45, 1.65, 0.08)],
    [],
  )

  useFrame(() => {
    const st = useStore.getState()
    const flash = st.part === 'nerves' && st.sub === 'signals' ? 0.35 + 0.25 * Math.sin(life.t * 5) : 0.15
    mat.emissiveIntensity = flash
    const myelinOn = st.part === 'nerves' && (st.sub === 'myelin' || st.sub === 'spinal')
    myelinMat.userData.mult = myelinOn ? 1 : 0.12
    if (cord.current) cord.current.scale.x = 1 + 0.08 * Math.sin(life.t * 2.2)
  })

  return (
    <group>
      {cordPts.map((p, i) => (
        <group key={i} position={p}>
          <mesh scale={[0.02, 0.04, 0.02]} material={mat} onClick={spineTap} onPointerOver={hover} onPointerOut={unhover}>
            <boxGeometry args={[1, 1, 1]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.055, 0.055, 1]} material={myelinMat} onClick={myelinTap}>
            <torusGeometry args={[1, 0.22, 4, 8]} />
          </mesh>
        </group>
      ))}
      <mesh ref={cord} position={[0, 2.05, -0.08]} scale={[0.045, 0.35, 0.045]} material={nodeMat} onClick={spineTap}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <Pulses poly={[V(0, 2.92, -0.1), V(0, 2.4, -0.09), V(0, 1.8, -0.08), V(0, 1.2, -0.07)]} count={4} speed={0.55} size={0.018} color="#fff36b" sys="nerves" />
      <Pulses poly={[V(0.55, 2.1, 0.05), V(0.2, 2.15, 0), V(-0.55, 2.1, 0.05)]} count={3} speed={0.7} size={0.014} color="#ffd43b" sys="nerves" phase={0.2} />
      <Pulses poly={reflexPath} count={3} speed={1.1} size={0.016} color="#ffec99" sys="nerves" phase={0.4} />
      <mesh position={[0.48, 1.62, 0.12]} scale={0.03} material={nodeMat} onClick={reflexTap}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <mesh position={[0.1, 2.88, -0.05]} scale={0.035} material={nodeMat} onClick={signalTap}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
    </group>
  )
}