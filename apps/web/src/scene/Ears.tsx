import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { Pulses, V, hover, unhover, insideTap } from './common'

function Canal({ pts, mat, onClick }: { pts: THREE.Vector3[]; mat: THREE.Material; onClick?: (e: any) => void }) {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.012, 5, false), [pts])
  return <mesh geometry={geo} material={mat} onClick={onClick} onPointerOver={hover} onPointerOut={unhover} />
}

export function Ears() {
  const drumL = useRef<THREE.Mesh>(null!)
  const drumR = useRef<THREE.Mesh>(null!)
  const canals = useRef<THREE.Group>(null!)
  const mat = useMemo(() => sysMat('ears', '#ffd8a8', { opacity: 0.9 }), [])
  const drumMat = useMemo(() => sysMat('ears', '#ffe8cc', { emissiveIntensity: 0.2 }), [])
  const nerveMat = useMemo(() => sysMat('nerves', '#ffe066', { emissiveIntensity: 0.45 }), [])
  const waveMat = useMemo(() => sysMat('ears', '#b8f2ff', { opacity: 0.7, emissiveIntensity: 0.5 }), [])

  const left = [-0.42, 2.82, -0.02] as const
  const right = [0.4, 2.82, -0.02] as const
  const nerveL = useMemo(() => [V(-0.38, 2.8, -0.05), V(-0.28, 2.85, -0.08), V(-0.12, 2.92, -0.1), V(0, 2.95, -0.08)], [])
  const nerveR = useMemo(() => nerveL.map((p) => V(-p.x, p.y, p.z)), [nerveL])
  const canalPts = useMemo(
    () => [
      [V(-0.35, 2.78, -0.06), V(-0.32, 2.86, -0.12), V(-0.28, 2.9, -0.08), V(-0.3, 2.84, -0.04)],
      [V(-0.34, 2.77, -0.04), V(-0.3, 2.83, -0.14), V(-0.26, 2.88, -0.06), V(-0.29, 2.82, -0.02)],
      [V(-0.36, 2.79, -0.03), V(-0.31, 2.85, -0.1), V(-0.27, 2.91, -0.04), V(-0.31, 2.83, 0.0)],
    ],
    [],
  )

  const cochleaTap = insideTap('ears', 'ears', undefined, 'cochlea')
  const outerTap = insideTap('ears', 'ears', undefined, 'outer')
  const drumTap = insideTap('ears', 'ears', undefined, 'drum')
  const balanceTap = insideTap('ears', 'ears', undefined, 'balance')
  const brainTap = insideTap('nerves', 'ears', undefined, 'brain')

  useFrame(() => {
    const st = useStore.getState()
    const wobble = st.part === 'ears' && st.sub === 'balance' ? 0.08 * Math.sin(life.t * 3.5) : 0.02 * Math.sin(life.t * 1.4)
    if (canals.current) canals.current.rotation.z = wobble
    const drum = 0.85 + 0.2 * life.soundRipple
    drumL.current?.scale.setScalar(drum)
    drumR.current?.scale.setScalar(drum * 0.98)
    waveMat.opacity = 0.35 + 0.4 * life.soundRipple
  })

  return (
    <group>
      {[-1, 1].map((s) => (
        <group key={s} position={[s < 0 ? left[0] : right[0], left[1], left[2]]}>
          <mesh scale={[0.11, 0.14, 0.06]} rotation={[0, s * 0.4, 0]} material={mat} onClick={outerTap}>
            <icosahedronGeometry args={[1, 1]} />
          </mesh>
          <mesh ref={s < 0 ? drumL : drumR} position={[s * 0.04, 0, -0.02]} scale={0.045} material={drumMat} onClick={drumTap}>
            <sphereGeometry args={[1, 10, 8]} />
          </mesh>
        </group>
      ))}
      <group ref={canals} position={[-0.3, 2.86, -0.08]}>
        {canalPts.map((pts, i) => (
          <Canal key={i} pts={pts} mat={mat} onClick={balanceTap} />
        ))}
      </group>
      <group scale={[-1, 1, 1]} position={[-0.6, 0, 0]}>
        <group position={[-0.3, 2.86, -0.08]}>
          {canalPts.map((pts, i) => (
            <Canal key={'r' + i} pts={pts} mat={mat} onClick={balanceTap} />
          ))}
        </group>
      </group>
      <Pulses poly={nerveL} count={3} speed={0.5} size={0.016} color="#fff36b" sys="nerves" phase={0.1} />
      <Pulses poly={nerveR} count={3} speed={0.5} size={0.016} color="#fff36b" sys="nerves" phase={0.35} />
      <Pulses poly={[V(-0.55, 2.8, 0.15), V(-0.42, 2.82, 0.1), V(-0.38, 2.8, -0.05)]} count={4} speed={0.9} size={0.012} color="#b8f2ff" sys="ears" />
      <mesh position={[-0.33, 2.84, -0.05]} scale={0.035} material={nerveMat} onClick={cochleaTap}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
      <mesh position={[0, 2.94, -0.06]} scale={0.04} material={nerveMat} onClick={brainTap}>
        <icosahedronGeometry args={[1, 0]} />
      </mesh>
    </group>
  )
}