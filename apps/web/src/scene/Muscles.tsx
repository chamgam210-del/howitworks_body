import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { hover, unhover, insideTap } from './common'

export function Muscles() {
  const chest = useRef<THREE.Mesh>(null!)
  const abs = useRef<THREE.Mesh>(null!)
  const stripes = useRef<THREE.InstancedMesh>(null!)
  const mat = useMemo(() => sysMat('muscles', '#ff6b6b'), [])
  const gutMat = useMemo(() => sysMat('muscles', '#ff8787', { opacity: 0.75 }), [])
  const heartMat = useMemo(() => sysMat('muscles', '#ff4d6d', { emissiveIntensity: 0.35 }), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])

  const skTap = insideTap('muscles', 'muscles', undefined, 'skeletal')
  const carTap = insideTap('muscles', 'muscles', undefined, 'cardiac')
  const smTap = insideTap('muscles', 'muscles', undefined, 'smooth')
  const fiberTap = insideTap('muscles', 'muscles', undefined, 'fiber')

  useFrame(() => {
    const st = useStore.getState()
    const flex = 0.85 + 0.2 * life.flex + (st.excite ? 0.15 * life.bounce : 0)
    const breath = 1 + 0.12 * life.breath
    const pancPrev = st.part === 'tummy' && st.sub === 'pancreas'
    const gutPrev = st.part === 'tummy' && (st.sub === 'gut' || st.sub === 'stomach')
    chest.current.scale.set(0.5 * flex, 0.35 * breath, 0.22)
    const mealWave = pancPrev || gutPrev
    const waveSpd = mealWave ? 3.8 : 3.2
    const gutSqueeze = 0.5 + 0.5 * Math.sin(life.t * waveSpd)
    abs.current.scale.set(0.42, 0.28 * (1.1 - 0.35 * gutSqueeze), 0.2)
    const stressCardiac =
      life.excite > 0.25 &&
      ((st.part === 'hormones' && (st.sub === 'stress' || st.sub === 'adrenal')) ||
        (st.part === 'muscles' && st.sub === 'cardiac'))
    const cardiacTeach =
      (st.part === 'muscles' && st.sub === 'cardiac') || (st.part === 'heart' && st.sub === 'ventricles')
    heartMat.emissiveIntensity = stressCardiac
      ? 0.42 + 0.45 * life.vent + 0.2 * life.excite
      : cardiacTeach ? 0.35 + 0.4 * life.vent : 0.2
    heartMat.userData.mult = cardiacTeach ? 1 : 0.88
    const jointsPrev = st.part === 'bones' && st.sub === 'joints'
    const diaphLink =
      (st.part === 'muscles' && st.sub === 'smooth') ||
      (st.part === 'lungs' && st.sub === 'diaphragm') ||
      jointsPrev ||
      pancPrev ||
      gutPrev
    const diaphJump = st.excite && diaphLink
    gutMat.emissiveIntensity = diaphLink
      ? 0.3 + 0.25 * life.breath + (diaphJump ? 0.2 * life.excite : 0)
      : 0.12
    if (diaphJump) {
      const sq = 0.5 + 0.5 * Math.sin(life.t * 5.5)
      abs.current.scale.set(0.42, 0.28 * (1.05 - 0.45 * sq), 0.2)
    }
    const skTeach =
      (st.part === 'muscles' && st.sub === 'skeletal') || (st.part === 'arm' && st.sub === 'bones')
    mat.emissiveIntensity = skTeach ? 0.12 + 0.15 * Math.sin(life.t * 2.5) : 0
    const show = (st.part === 'muscles' && st.sub === 'fiber') || (st.part === 'arm' && st.sub === 'bones')
    for (let i = 0; i < 8; i++) {
      dummy.position.set(-0.12 + (i % 4) * 0.08, 1.72 - Math.floor(i / 4) * 0.06, 0.28)
      dummy.scale.set(show ? (st.part === 'arm' ? 0.028 : 0.04) : 0.001, 0.012, 0.02)
      dummy.rotation.z = show ? 0.4 * Math.sin(life.t * 4 + i) : 0
      dummy.updateMatrix()
      stripes.current.setMatrixAt(i, dummy.matrix)
    }
    stripes.current.instanceMatrix.needsUpdate = true
  })

  return (
    <group>
      <mesh ref={chest} position={[0, 1.88, 0.22]} material={mat} onClick={skTap} onPointerOver={hover} onPointerOut={unhover}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh position={[0.1, 1.98, 0.18]} scale={[0.12, 0.08, 0.06]} material={heartMat} onClick={carTap}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh ref={abs} position={[0, 1.58, 0.2]} material={gutMat} onClick={smTap}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.22, 0.92, 0.05]} scale={[0.08, 0.32, 0.09]} material={mat} onClick={skTap}>
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      ))}
      <instancedMesh ref={stripes} args={[undefined, undefined, 8]} material={mat} frustumCulled={false} onClick={fiberTap}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
    </group>
  )
}