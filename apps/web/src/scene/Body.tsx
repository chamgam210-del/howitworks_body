import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { shellMat, skinRaycast } from '../materials'
import { life } from '../life'
import { Eye } from './Eye'
import { Arm } from './Arm'
import { hover, unhover, outsideTap } from './common'

const SKIN = '#e8a88a'
const SKIN_SHADOW = '#d49278'
const SHIRT = '#4a9eff'
const SHORTS = '#2e5fd4'
const SHOES = '#f04f67'
const HAIR = '#4a2e1a'
const SOCK = '#ffffff'

function Leg({ side, skin, shorts, shoes }: { side: 1 | -1; skin: THREE.Material; shorts: THREE.Material; shoes: THREE.Material }) {
  const thigh = useRef<THREE.Group>(null!)
  const calf = useRef<THREE.Group>(null!)
  useFrame(() => {
    const w = Math.sin(life.t * 1.1 + side) * 0.08 * life.breath
    thigh.current.rotation.x = w
    calf.current.rotation.x = -w * 0.55
  })
  return (
    <group position={[side * 0.2, 0, 0]}>
      <group ref={thigh} position={[0, 0.78, 0]}>
        <mesh raycast={skinRaycast}>
          <capsuleGeometry args={[0.115, 0.5, 10, 24]} />
          <primitive object={skin} attach="material" />
        </mesh>
        <mesh position={[0, 0.06, 0]} scale={[1.08, 0.45, 0.92]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.12, 0.12, 8, 20]} />
          <primitive object={shorts} attach="material" />
        </mesh>
      </group>
      <group ref={calf} position={[0, 0.35, 0.02]}>
        <mesh raycast={skinRaycast}>
          <capsuleGeometry args={[0.095, 0.42, 10, 22]} />
          <primitive object={skin} attach="material" />
        </mesh>
        <mesh position={[0, -0.38, 0.06]} scale={[1.05, 0.55, 1.35]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.09, 0.08, 8, 18]} />
          <primitive object={shoes} attach="material" />
        </mesh>
        <mesh position={[0, -0.28, 0.03]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.088, 0.035, 6, 14]} />
          <primitive object={shellMat(SOCK, { roughness: 0.9, sheen: 0 })} attach="material" />
        </mesh>
      </group>
    </group>
  )
}

export function Body() {
  const root = useRef<THREE.Group>(null!)
  const torso = useRef<THREE.Group>(null!)
  const head = useRef<THREE.Group>(null!)
  const shoulders = useRef<THREE.Group>(null!)

  const m = useMemo(
    () => ({
      skin: shellMat(SKIN, { sheen: 0.55, sheenColor: new THREE.Color('#ffd4c2'), roughness: 0.62, clearcoat: 0.18 }),
      skinTone: shellMat(SKIN_SHADOW, { sheen: 0.4, roughness: 0.7 }),
      shirt: shellMat(SHIRT, { sheen: 0.35, roughness: 0.72, clearcoat: 0.08 }),
      shorts: shellMat(SHORTS, { sheen: 0.25, roughness: 0.78 }),
      shoes: shellMat(SHOES, { sheen: 0.15, roughness: 0.45 }),
      hair: shellMat(HAIR, { sheen: 0.65, sheenColor: new THREE.Color('#6b4428'), roughness: 0.48 }),
      cheek: shellMat('#f59a9a', { opacity: 1, roughness: 0.92 }),
      nose: shellMat('#dea07c', { roughness: 0.55 }),
      mouth: shellMat('#c95a6d', { roughness: 0.38 }),
      brow: shellMat('#3d2414'),
      white: shellMat('#ffffff', { roughness: 0.3 }),
      lips: shellMat('#e07080', { roughness: 0.32 }),
    }),
    []
  )

  useFrame(() => {
    const b = life.breath
    const beat = life.beat
    root.current.position.y = Math.sin(life.t * 1.1) * 0.005 + life.bounce * 0.1
    root.current.rotation.y = Math.sin(life.t * 0.45) * 0.03
    torso.current.scale.set(1 + 0.12 * b + 0.024 * beat, 1 + 0.07 * b + 0.01 * beat, 1 + 0.22 * b + 0.03 * beat)
    shoulders.current.position.y = 0.04 * b
    head.current.rotation.z = Math.sin(life.t * 0.7) * 0.02
    head.current.rotation.x = Math.sin(life.t * 0.9) * 0.012 - 0.025 * b
    head.current.position.y = 2.82 + 0.018 * b
  })

  return (
    <group ref={root}>
      <group ref={torso} position={[0, 1.76, 0]}>
        <mesh scale={[1.05, 1, 0.72]} raycast={skinRaycast} onClick={outsideTap('heart')} onPointerOver={hover} onPointerOut={unhover}>
          <capsuleGeometry args={[0.38, 0.42, 12, 32]} />
          <primitive object={m.shirt} attach="material" />
        </mesh>
        <mesh position={[0, -0.48, -0.01]} scale={[1.08, 0.55, 0.68]} raycast={skinRaycast} onClick={outsideTap('tummy')}>
          <capsuleGeometry args={[0.34, 0.2, 10, 28]} />
          <primitive object={m.shorts} attach="material" />
        </mesh>
        <mesh position={[0, -0.38, 0.02]} scale={[0.92, 0.35, 0.55]} raycast={skinRaycast}>
          <sphereGeometry args={[0.32, 24, 16]} />
          <primitive object={m.skin} attach="material" />
        </mesh>
      </group>

      <group ref={shoulders}>
        <Arm side={1} skin={m.skin} shirt={m.shirt} />
        <Arm side={-1} skin={m.skin} shirt={m.shirt} />
      </group>

      <Leg side={1} skin={m.skin} shorts={m.shorts} shoes={m.shoes} />
      <Leg side={-1} skin={m.skin} shorts={m.shorts} shoes={m.shoes} />

      <mesh position={[0, 2.38, 0]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.1, 0.14, 8, 20]} />
        <primitive object={m.skin} attach="material" />
      </mesh>

      <group ref={head} position={[0, 2.82, 0]}>
        <mesh scale={[0.92, 1.02, 0.95]} raycast={skinRaycast} onClick={outsideTap('brain')} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[0.44, 48, 32]} />
          <primitive object={m.skin} attach="material" />
        </mesh>
        <mesh rotation={[-0.22, 0, 0]} scale={[1, 1.05, 1.02]} raycast={skinRaycast}>
          <sphereGeometry args={[0.455, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        <mesh position={[0, 0.38, -0.06]} scale={[1.1, 0.75, 1]} raycast={skinRaycast}>
          <sphereGeometry args={[0.2, 20, 14]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.44, -0.01, -0.02]} scale={[0.45, 0.95, 0.75]} raycast={skinRaycast}>
              <sphereGeometry args={[0.09, 18, 12]} />
              <primitive object={m.skin} attach="material" />
            </mesh>
            <mesh position={[s * 0.26, -0.1, 0.34]} scale={[1, 0.65, 0.35]} raycast={skinRaycast}>
              <sphereGeometry args={[0.09, 16, 10]} />
              <primitive object={m.cheek} attach="material" />
            </mesh>
            <mesh position={[s * 0.16, 0.14, 0.4]} rotation={[0, 0, -s * 0.12]} raycast={skinRaycast}>
              <capsuleGeometry args={[0.018, 0.11, 4, 8]} />
              <primitive object={m.brow} attach="material" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.06, 0.44]} scale={[0.85, 0.75, 0.72]} raycast={skinRaycast}>
          <sphereGeometry args={[0.06, 16, 12]} />
          <primitive object={m.nose} attach="material" />
        </mesh>
        <mesh position={[0, -0.14, 0.415]} rotation={[0.08, 0, 0]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.022, 0.07, 6, 12]} />
          <primitive object={m.mouth} attach="material" />
        </mesh>
        <mesh position={[0, -0.17, 0.408]} scale={[1.4, 0.35, 0.45]} raycast={skinRaycast}>
          <sphereGeometry args={[0.035, 14, 10]} />
          <primitive object={m.lips} attach="material" />
        </mesh>
        <group position={[0, 0, 0]}>
          <Eye x={-0.16} />
          <Eye x={0.16} />
        </group>
      </group>
    </group>
  )
}