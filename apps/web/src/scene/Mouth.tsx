import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { Pulses, V, hover, unhover, insideTap } from './common'

function BolusToStomach() {
  const chew = useStore((s) => s.part === 'mouth' && (s.sub === 'chew' || s.sub === 'teeth'))
  const stomach = useStore((s) => s.part === 'tummy' && s.sub === 'stomach')
  const gut = useStore((s) => s.part === 'tummy' && s.sub === 'gut')
  const on = chew || stomach || gut
  const path = useMemo(
    () => [V(0.06, 2.64, 0.4), V(0.1, 2.25, 0.32), V(0.12, 1.9, 0.22), V(0.12, 1.64, 0.12)],
    [],
  )
  if (!on) return null
  return (
    <Pulses
      poly={path}
      count={gut ? 7 : stomach ? 6 : 3}
      speed={gut ? 0.16 + life.chew * 0.14 : stomach ? 0.2 + life.chew * 0.12 : 0.1 + life.chew * 0.08}
      size={gut ? 0.022 : stomach ? 0.024 : 0.018}
      color="#ffa94d"
      sys="gut"
    />
  )
}

export function Mouth() {
  const jaw = useRef<THREE.Group>(null!)
  const tongue = useRef<THREE.Mesh>(null!)
  const teethTop = useRef<THREE.Group>(null!)
  const teethBot = useRef<THREE.Group>(null!)
  const toothMat = useMemo(() => sysMat('mouth', '#fffef8', { opacity: 1, emissiveIntensity: 0.08 }), [])
  const gumMat = useMemo(() => sysMat('mouth', '#ff8fab', { opacity: 0.85 }), [])
  const tongueMat = useMemo(() => sysMat('mouth', '#ff6b8a', { emissiveIntensity: 0.18 }), [])
  const spitMat = useMemo(() => sysMat('mouth', '#b8f0ff', { emissiveIntensity: 0.5, opacity: 0.85 }), [])
  const spitIM = useRef<THREE.InstancedMesh>(null!)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const M = 10

  const teethTap = insideTap('mouth', 'mouth', undefined, 'teeth')
  const tongueTap = insideTap('mouth', 'mouth', undefined, 'tongue')
  const chewTap = insideTap('mouth', 'mouth', undefined, 'chew')
  const salivaTap = insideTap('mouth', 'mouth', undefined, 'saliva')
  const enamelTap = insideTap('mouth', 'mouth', undefined, 'enamel')
  const enamelMat = useMemo(() => sysMat('mouth', '#d8f8ff', { opacity: 0.55, emissiveIntensity: 0.35 }), [])

  useFrame(() => {
    const st = useStore.getState()
    const thyPrev = st.part === 'hormones' && st.sub === 'thyroid'
    const chewOn = st.part === 'mouth' && (st.sub === 'chew' || st.sub === 'teeth')
    const c = chewOn ? life.chew : 0.15 * life.chew
    const open = 0.04 + c * 0.08
    jaw.current.position.y = -0.06 - open
    jaw.current.rotation.x = c * 0.22
    tongue.current.scale.set(1 + c * 0.15, 1 + c * 0.1, 1)
    teethBot.current.position.y = -open * 0.35
    teethTop.current.position.y = open * 0.12
    const stomachPrev = st.part === 'tummy' && st.sub === 'stomach'
    const spitOn = st.part === 'mouth' && (st.sub === 'saliva' || st.sub === 'chew') || stomachPrev
    for (let i = 0; i < M; i++) {
      const ph = (life.t * 0.9 + i * 0.11) % 1
      dummy.position.set((i - M / 2) * 0.015, -0.02 + ph * 0.06, 0.03 + Math.sin(i + life.t * 4) * 0.01)
      dummy.scale.setScalar(spitOn ? 0.008 + c * 0.01 : 0)
      dummy.updateMatrix()
      spitIM.current.setMatrixAt(i, dummy.matrix)
    }
    spitIM.current.instanceMatrix.needsUpdate = true
    const thyLink = st.part === 'hormones' && st.sub === 'thyroid'
    const teethOn = st.part === 'mouth' && st.sub === 'teeth'
    toothMat.emissiveIntensity = thyLink || (teethOn && thyPrev) ? 0.14 + 0.12 * Math.sin(life.t * 2.5) : teethOn ? 0.12 : 0.08
    enamelMat.userData.mult = thyLink || thyPrev ? 1 : teethOn ? 0.85 : 0.55
    const enamelOn = st.part === 'mouth' && st.sub === 'enamel'
    enamelMat.userData.mult = enamelOn ? 1 : 0
    enamelMat.emissiveIntensity = enamelOn ? 0.25 + 0.2 * Math.sin(life.t * 2) : 0
  })

  const row = (n: number, y: number, s: number) =>
    Array.from({ length: n }, (_, i) => {
      const t = (i - (n - 1) / 2) / (n - 1)
      return [t * 0.14 * s, y, 0.02 + Math.cos(t * Math.PI * 0.7) * 0.015] as [number, number, number]
    })

  return (
    <>
    <BolusToStomach />
    <group position={[0, 2.68, 0.36]} rotation={[0.35, 0, 0]}>
      <mesh scale={[0.2, 0.12, 0.1]} material={gumMat} onClick={chewTap}>
        <icosahedronGeometry args={[1, 1]} />
      </mesh>
      <group ref={teethTop}>
        {row(8, 0.03, 1).map((p, i) => (
          <group key={'t' + i} position={p}>
            <mesh scale={[0.018, 0.022, 0.014]} material={toothMat} onClick={teethTap}>
              <boxGeometry args={[1, 1, 1]} />
            </mesh>
            <mesh scale={[0.021, 0.025, 0.017]} material={enamelMat} onClick={enamelTap} onPointerOver={hover} onPointerOut={unhover}>
              <boxGeometry args={[1, 1, 1]} />
            </mesh>
          </group>
        ))}
      </group>
      <group ref={jaw}>
        <group ref={teethBot}>
          {row(8, -0.01, 0.95).map((p, i) => (
            <group key={'b' + i} position={p}>
              <mesh scale={[0.017, 0.02, 0.013]} material={toothMat} onClick={teethTap}>
                <boxGeometry args={[1, 1, 1]} />
              </mesh>
              <mesh scale={[0.02, 0.023, 0.016]} material={enamelMat} onClick={enamelTap}>
                <boxGeometry args={[1, 1, 1]} />
              </mesh>
            </group>
          ))}
        </group>
        <mesh ref={tongue} position={[0, -0.035, 0.01]} scale={[0.07, 0.025, 0.05]} material={tongueMat} onClick={tongueTap}>
          <icosahedronGeometry args={[1, 1]} />
        </mesh>
      </group>
      <instancedMesh ref={spitIM} args={[undefined, undefined, M]} material={spitMat} frustumCulled={false} onClick={salivaTap}>
        <icosahedronGeometry args={[1, 0]} />
      </instancedMesh>
    </group>
    </>
  )
}