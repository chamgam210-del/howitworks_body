import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat, world } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { polyAt, V } from './common'

const path = [
  V(0.06, 2.64, 0.42),
  V(0.04, 2.48, 0.38),
  V(0.02, 2.28, 0.34),
  V(0.08, 1.98, 0.36),
  V(0.12, 1.72, 0.34),
  V(0.1, 1.58, 0.32),
]

export function FeedTrail() {
  const trail = useStore((s) => s.swallowTrail)
  const bolus = useRef<THREE.Mesh>(null!)
  const tummyGlow = useRef<THREE.Mesh>(null!)
  const mat = useMemo(() => sysMat('gut', '#ff922b', { emissiveIntensity: 0.85, transparent: true, opacity: 0.92 }), [])
  const glowMat = useMemo(
    () => sysMat('gut', '#ffa94d', { emissiveIntensity: 0.5, transparent: true, opacity: 0.35, depthWrite: false }),
    [],
  )
  const pos = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, dt) => {
    const st = useStore.getState()
    if (st.swallowTrail <= 0) return
    life.chewT += dt * 2.2
    const next = Math.min(1, st.swallowTrail + dt * 0.38)
    if (next >= 1) {
      useStore.setState({ swallowTrail: 0 })
      st.focusPart('mouth')
      st.setSub('chew')
      useStore.setState({ inside: true, peelTarget: 0.68 })
      window.setTimeout(() => {
        const s = useStore.getState()
        s.focusPart('tummy')
        s.setSub('stomach')
        useStore.setState({ inside: true, peelTarget: 1, excite: false, handoff: null })
      }, 900)
      return
    }
    useStore.setState({ swallowTrail: next })
    polyAt(path, next, pos)
    bolus.current.position.copy(pos)
    bolus.current.visible = true
    const bite = next < 0.18
    bolus.current.scale.setScalar(bite ? 0.055 + life.chew * 0.02 : 0.07)
    tummyGlow.current.position.set(0.1, 1.58, 0.34)
    tummyGlow.current.visible = next > 0.55
    const g = 0.25 + 0.55 * Math.max(0, (next - 0.55) / 0.45) + life.chew * 0.08
    tummyGlow.current.scale.setScalar(0.35 + g * 0.5)
    glowMat.opacity = 0.22 + g * 0.35
    glowMat.emissiveIntensity = 0.35 + g * 0.5
    void world
  })

  if (trail <= 0) return null
  return (
    <group>
      <mesh ref={bolus} material={mat}>
        <sphereGeometry args={[1, 14, 12]} />
      </mesh>
      <mesh ref={tummyGlow} material={glowMat}>
        <sphereGeometry args={[1, 16, 14]} />
      </mesh>
    </group>
  )
}