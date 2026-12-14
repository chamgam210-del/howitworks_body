import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { shellMat, skinRaycast } from '../materials'
import { life } from '../life'
import { Eye } from './Eye'
import { Arm } from './Arm'
import { hover, unhover, outsideTap } from './common'

const SKIN = '#f0b48e'
const SHIRT = '#ffc93c'
const SHORTS = '#4d7cff'
const SHOES = '#ff5d73'
const HAIR = '#5a3420'

export function Body() {
  const root = useRef<THREE.Group>(null!)
  const torso = useRef<THREE.Group>(null!)
  const head = useRef<THREE.Group>(null!)
  const shoulders = useRef<THREE.Group>(null!)
  const belly = useRef<THREE.Mesh>(null!)

  const m = useMemo(
    () => ({
      skin: shellMat(SKIN),
      shirt: shellMat(SHIRT, { sheen: 0.2, roughness: 0.8 }),
      shorts: shellMat(SHORTS, { sheen: 0.2, roughness: 0.8 }),
      shoes: shellMat(SHOES, { sheen: 0, roughness: 0.5 }),
      hair: shellMat(HAIR, { sheen: 0.5, sheenColor: new THREE.Color('#a56b45'), roughness: 0.55 }),
      cheek: shellMat('#ff8f8f', { opacity: 1, roughness: 0.9 }),
      nose: shellMat('#eea07c'),
      mouth: shellMat('#c4475b', { roughness: 0.4 }),
      brow: shellMat('#4a2a18'),
      white: shellMat('#ffffff'),
      lips: shellMat('#e8808f', { roughness: 0.35 }),
    }),
    []
  )

  useFrame(() => {
    const b = life.breath
    const beat = life.beat
    root.current.position.y = Math.sin(life.t * 1.1) * 0.006 + life.bounce * 0.12
    root.current.rotation.y = Math.sin(life.t * 0.45) * 0.035
    torso.current.scale.set(1 + 0.075 * b + 0.01 * beat, 1 + 0.04 * b, 1 + 0.16 * b + 0.02 * beat)
    shoulders.current.position.y = 0.045 * b
    belly.current.scale.set(1 + 0.02 * b, 1, 1 + 0.04 * b)
    head.current.rotation.z = Math.sin(life.t * 0.7) * 0.025
    head.current.rotation.x = Math.sin(life.t * 0.9) * 0.015 - 0.03 * b
    head.current.position.y = 2.84 + 0.02 * b
  })

  return (
    <group ref={root}>
      <group ref={torso} position={[0, 1.78, 0]} scale={1}>
        <mesh scale={[1.18, 1, 0.78]} raycast={skinRaycast} onClick={outsideTap('heart')} onPointerOver={hover} onPointerOut={unhover}>
          <capsuleGeometry args={[0.4, 0.36, 10, 28]} />
          <primitive object={m.shirt} attach="material" />
        </mesh>
        <mesh ref={belly} position={[0, -0.45, 0]} scale={[1.17, 1, 0.8]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.38, 0.16, 8, 24]} />
          <primitive object={m.shorts} attach="material" />
        </mesh>
      </group>

      <group ref={shoulders}>
        <Arm side={1} skin={m.skin} shirt={m.shirt} />
        <Arm side={-1} skin={m.skin} shirt={m.shirt} />
      </group>

      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.2, 0, 0]}>
          <mesh position={[0, 0.82, 0]} raycast={skinRaycast}>
            <capsuleGeometry args={[0.135, 0.62, 8, 20]} />
            <primitive object={m.skin} attach="material" />
          </mesh>
          <mesh position={[0, 1.12, 0]} raycast={skinRaycast}>
            <capsuleGeometry args={[0.17, 0.12, 8, 20]} />
            <primitive object={m.shorts} attach="material" />
          </mesh>
          <mesh position={[0, 0.1, 0.07]} scale={[1, 0.62, 1.55]} raycast={skinRaycast}>
            <sphereGeometry args={[0.15, 20, 14]} />
            <primitive object={m.shoes} attach="material" />
          </mesh>
          <mesh position={[0, 0.2, -0.01]} raycast={skinRaycast}>
            <cylinderGeometry args={[0.14, 0.14, 0.09, 16]} />
            <primitive object={m.white} attach="material" />
          </mesh>
          <mesh position={[0, 0.7, 0.01]} raycast={skinRaycast}>
            <sphereGeometry args={[0.14, 20, 14]} />
            <primitive object={m.skin} attach="material" />
          </mesh>
          <mesh position={[0, 0.25, 0.0]} raycast={skinRaycast}>
            <sphereGeometry args={[0.125, 18, 12]} />
            <primitive object={m.skin} attach="material" />
          </mesh>
          <mesh position={[0, 1.2, 0]} raycast={skinRaycast}>
            <sphereGeometry args={[0.18, 20, 14]} />
            <primitive object={m.shorts} attach="material" />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 2.4, 0]} raycast={skinRaycast}>
        <cylinderGeometry args={[0.13, 0.15, 0.22, 16]} />
        <primitive object={m.skin} attach="material" />
      </mesh>
      <mesh position={[0, 2.31, 0]} rotation={[Math.PI / 2, 0, 0]} raycast={skinRaycast}>
        <torusGeometry args={[0.17, 0.045, 10, 24]} />
        <primitive object={m.shirt} attach="material" />
      </mesh>

      <group ref={head} position={[0, 2.84, 0]}>
        <mesh scale={[1, 1.06, 1]} raycast={skinRaycast} onClick={outsideTap('brain')} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[0.46, 40, 28]} />
          <primitive object={m.skin} attach="material" />
        </mesh>
        <mesh rotation={[-0.28, 0, 0]} scale={[1.02, 1.08, 1.04]} raycast={skinRaycast}>
          <sphereGeometry args={[0.475, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        {[
          [-0.3, 0.2, -0.1, 0.17],
          [0.3, 0.2, -0.1, 0.17],
          [0.0, 0.46, -0.1, 0.2],
          [-0.2, 0.42, 0.12, 0.1],
          [0.22, 0.4, 0.14, 0.1],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} raycast={skinRaycast}>
            <sphereGeometry args={[r, 14, 10]} />
            <primitive object={m.hair} attach="material" />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.465, -0.02, 0]} scale={[0.5, 1, 0.8]} raycast={skinRaycast}>
              <sphereGeometry args={[0.1, 16, 12]} />
              <primitive object={m.skin} attach="material" />
            </mesh>
            <mesh position={[s * 0.27, -0.12, 0.35]} scale={[1, 0.7, 0.35]} raycast={skinRaycast}>
              <sphereGeometry args={[0.1, 16, 10]} />
              <primitive object={m.cheek} attach="material" />
            </mesh>
            <mesh position={[s * 0.17, 0.17, 0.42]} rotation={[0, 0, -s * 0.14]} raycast={skinRaycast}>
              <capsuleGeometry args={[0.02, 0.13, 4, 8]} />
              <primitive object={m.brow} attach="material" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.07, 0.455]} scale={[1, 0.85, 0.8]} raycast={skinRaycast}>
          <sphereGeometry args={[0.065, 16, 12]} />
          <primitive object={m.nose} attach="material" />
        </mesh>
        <mesh position={[0, -0.1, 0.43]} rotation={[0, 0, Math.PI * 1.05]} raycast={skinRaycast}>
          <torusGeometry args={[0.1, 0.014, 8, 20, Math.PI * 0.9]} />
          <primitive object={m.mouth} attach="material" />
        </mesh>
        <mesh position={[0, -0.18, 0.425]} scale={[1.5, 0.4, 0.5]} raycast={skinRaycast}>
          <sphereGeometry args={[0.04, 14, 10]} />
          <primitive object={m.lips} attach="material" />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={'f' + s} position={[s * 0.19, 0.29, 0.38]} rotation={[-0.35, s * 0.4, -s * 0.25]} scale={[1.5, 0.45, 0.5]} raycast={skinRaycast}>
            <sphereGeometry args={[0.14, 16, 10]} />
            <primitive object={m.hair} attach="material" />
          </mesh>
        ))}
        <group position={[0, 0, 0]}>
          <Eye x={-0.175} />
          <Eye x={0.175} />
        </group>
      </group>
    </group>
  )
}
