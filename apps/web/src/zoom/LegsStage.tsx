import * as THREE from 'three'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Milo } from '../scene/Milo'
import { Pin, Tube, toon } from './kit'
import { LongBone } from './ArmStage'
import { useZoom } from './zoomStore'

const SHOE = '#3980e7'
const SOLE = '#fff4df'

function Shoe() {
  return (
    <group>
      <mesh position={[0.165, 0.06, 0]} scale={[0.48, 0.074, 0.225]} material={toon(SOLE)}>
        <sphereGeometry args={[1, 20, 10]} />
      </mesh>
      <mesh position={[0.138, 0.137, 0]} scale={[0.47, 0.133, 0.22]} rotation-z={-0.06} material={toon(SHOE)}>
        <sphereGeometry args={[1, 18, 12]} />
      </mesh>
      <mesh position={[-0.043, 0.216, 0]} scale={[0.269, 0.17, 0.21]} rotation-z={-0.21} material={toon(SHOE)}>
        <sphereGeometry args={[1, 20, 12]} />
      </mesh>
      <mesh position={[-0.075, 0.32, 0]} rotation-x={Math.PI / 2} material={toon('#ffce57')}>
        <torusGeometry args={[0.161, 0.043, 8, 18]} />
      </mesh>
      {[0, 1, 2].map(i => {
        const x = 0.12 + i * 0.078
        const y = 0.342 - i * 0.032
        return <Tube key={i} pts={[[x, y - 0.103, -0.161], [x, y, 0], [x, y - 0.103, 0.161]]} r={0.022} color={SOLE} />
      })}
      <mesh position={[0.475, 0.125, -0.004]} scale={[0.16, 0.102, 0.177]} material={toon('#fc7967')}>
        <sphereGeometry args={[1, 16, 10]} />
      </mesh>
    </group>
  )
}

function Ground({ y }: { y: number }) {
  return (
    <mesh position={[0, y, 0]} scale={[1.13, 0.065, 0.51]} material={toon('#73c9c3', { roughness: 0.85 })}>
      <sphereGeometry args={[1, 32, 12]} />
    </mesh>
  )
}

function Step() {
  const foot = useRef<THREE.Group>(null!)
  const leg = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const phase = (clock.elapsedTime / 3.8) % 1
    const t = Math.min(phase / 0.63, 1)
    const a = 0.32 * (1 - THREE.MathUtils.smoothstep(t, 0, 0.42)) - 0.75 * THREE.MathUtils.smoothstep(t, 0.55, 1)
    const u = Math.max(0, (phase - 0.63) / 0.37)
    const angle = a + 1.07 * THREE.MathUtils.smoothstep(u, 0, 1)
    const pivot = a > 0 ? -0.26 : 0.58
    const g = foot.current
    g.rotation.z = angle
    g.position.x = -0.15 + pivot * (1 - Math.cos(a))
    g.position.y = -0.46 - pivot * Math.sin(a) + 0.22 * Math.sin(u * Math.PI) - 0.315 * u
    leg.current.rotation.z = -angle + (0.33 - 0.76 * t) + 0.76 * u
  })
  return (
    <group>
      <Ground y={-0.525} />
      <group ref={foot}>
        <Shoe />
        <group ref={leg} position={[-0.075, 0.33, 0]}>
          <mesh position={[0, 0.225, 0]} material={toon('#ffb68d')}>
            <capsuleGeometry args={[0.132, 0.54, 8, 16]} />
          </mesh>
          <mesh position={[0, 0.095, 0]} material={toon('#fffdf2')}>
            <cylinderGeometry args={[0.151, 0.123, 0.32, 16]} />
          </mesh>
        </group>
      </group>
      <Pin at={[-0.4, -0.47, 0.18]} label="Heel" side="left" />
      <Pin at={[0.48, -0.44, 0.18]} label="Toes" side="right" />
    </group>
  )
}

function Knee() {
  const shin = useRef<THREE.Group>(null!)
  const thigh = useRef<THREE.Group>(null!)
  useFrame(({ clock }, dt) => {
    const action = useZoom.getState().action
    const bend = action
      ? THREE.MathUtils.damp(-shin.current.rotation.z, 0.12 + 0.69 * (action % 2), 6, dt)
      : 0.12 + 0.69 * Math.pow(0.5 - 0.5 * Math.cos(clock.elapsedTime * 2.5), 1.24)
    shin.current.rotation.z = -bend
    thigh.current.rotation.z = bend * 2
  })
  return (
    <group position={[-0.26, -0.76, 0]}>
      <Ground y={-0.215} />
      <group position={[0.085, -0.15, 0]} scale={0.55}><Shoe /></group>
      <group ref={shin}>
        <LongBone length={0.84} radius={0.116} />
        <group position={[0, 0.84, 0]}>
          <mesh material={toon('#75dddf')} scale={[0.194, 0.119, 0.18]}>
            <sphereGeometry args={[1, 20, 16]} />
          </mesh>
          <mesh position={[0.189, 0.058, 0.06]} scale={[0.06, 0.135, 0.124]} material={toon('#f8c99b')}>
            <sphereGeometry args={[1, 18, 14]} />
          </mesh>
          <group ref={thigh} position={[0, 0.146, 0]}>
            <LongBone length={0.745} radius={0.136} />
            <mesh position={[0.13, 0.431, 0.067]} scale={[0.12, 0.371, 0.097]} material={toon('#ff748d')}>
              <sphereGeometry args={[1, 20, 16]} />
            </mesh>
          </group>
          <Pin at={[0.19, 0.061, 0.16]} label="Kneecap" side="right" tone="orange" />
        </group>
      </group>
    </group>
  )
}

export function LegsStage({ focus }: { focus: 'legs' | 'knee' | 'foot' }) {
  const into = useZoom(s => s.into)
  if (focus === 'knee') return <Knee />
  if (focus === 'foot') return <Step />
  return (
    <group>
      <Milo walk onTap={into} />
      <Pin at={[-0.17, 0.56, 0.04]} label="Knee" side="left" onTap={() => into('knee')} />
      <Pin at={[0.19, 0.09, 0.2]} label="Foot" side="right" tone="orange" onTap={() => into('foot')} />
    </group>
  )
}
