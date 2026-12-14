import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { hover, unhover, insideTap } from './common'

export function Mouth() {
  const jaw = useRef<THREE.Group>(null!)
  const tongue = useRef<THREE.Mesh>(null!)
  const teethTop = useRef<THREE.Group>(null!)
  const teethBot = useRef<THREE.Group>(null!)
  const toothMat = useMemo(() => sysMat('mouth', '#fffef8', { opacity: 1, emissiveIntensity: 0.08 }), [])
  const gumMat = useMemo(() => sysMat('mouth', '#ff8fab', { opacity: 0.85 }), [])
  const tongueMat = useMemo(() => sysMat('mouth', '#ff6b8a', { emissiveIntensity: 0.18 }), [])

  const teethTap = insideTap('mouth', 'mouth', undefined, 'teeth')
  const tongueTap = insideTap('mouth', 'mouth', undefined, 'tongue')
  const chewTap = insideTap('mouth', 'mouth', undefined, 'chew')

  useFrame(() => {
    const st = useStore.getState()
    const chewOn = st.part === 'mouth' && (st.sub === 'chew' || st.sub === 'teeth')
    const c = chewOn ? life.chew : 0.15 * life.chew
    const open = 0.04 + c * 0.08
    jaw.current.position.y = -0.06 - open
    jaw.current.rotation.x = c * 0.22
    tongue.current.scale.set(1 + c * 0.15, 1 + c * 0.1, 1)
    teethBot.current.position.y = -open * 0.35
    teethTop.current.position.y = open * 0.12
  })

  const row = (n: number, y: number, s: number) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i - (n - 1) / 2) / (n - 1)
      return [t * 0.14 * s, y, 0.02 + Math.cos(t * Math.PI * 0.7) * 0.015] as [number, number, number]
    })

  return (
    <group position={[0, 2.68, 0.36]} rotation={[0.35, 0, 0]}>
      <mesh scale={[0.2, 0.12, 0.1]} material={gumMat} onClick={chewTap}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <group ref={teethTop}>
        {row(8, 0.03, 1).map((p, i) => (
          <mesh key={'t' + i} position={p} scale={[0.018, 0.022, 0.014]} material={toothMat} onClick={teethTap}>
            <boxGeometry args={[1, 1, 1]} />
          </mesh>
        ))}
      </group>
      <group ref={jaw}>
        <group ref={teethBot}>
          {row(8, -0.01, 0.95).map((p, i) => (
            <mesh key={'b' + i} position={p} scale={[0.017, 0.02, 0.013]} material={toothMat} onClick={teethTap}>
              <boxGeometry args={[1, 1, 1]} />
            </mesh>
          ))}
        </group>
        <mesh ref={tongue} position={[0, -0.035, 0.01]} scale={[0.07, 0.025, 0.05]} material={tongueMat} onClick={tongueTap}>
          <icosahedronGeometry args={[1, 1]} />
        </mesh>
      </group>
    </group>
  )
}