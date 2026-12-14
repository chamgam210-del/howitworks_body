import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { shellMat, skinRaycast } from '../materials'
import { life } from '../life'
import { Eye } from './Eye'
import { Arm } from './Arm'
import { hover, unhover, outsideTap } from './common'

const SKIN = '#f0c4a8'
const SHIRT = '#4d95f7'
const SHORTS = '#3159b8'
const SHOES = '#ea5f75'
const HAIR = '#3a2616'

function childHeadGeo() {
  const g = new THREE.SphereGeometry(0.4, 52, 40)
  const p = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    v.y *= 1.08
    v.x *= 0.9
    v.z *= 0.94
    if (v.y < -0.08) v.z += 0.05 * (1 + v.y * 1.6)
    if (v.y > 0.15) v.y += 0.02
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

function Leg({ side, skin, shorts, shoes, sock }: { side: 1 | -1; skin: THREE.Material; shorts: THREE.Material; shoes: THREE.Material; sock: THREE.Material }) {
  const root = useRef<THREE.Group>(null!)
  useFrame(() => {
    const w = Math.sin(life.t * 1.05 + side * 0.8) * 0.035 * life.breath
    root.current.rotation.x = w
  })
  return (
    <group ref={root} position={[side * 0.19, 0, side * 0.018]} rotation={[0, -side * 0.04, side * 0.015]}>
      <mesh position={[0, 0.66, 0]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.095, 0.44, 16, 36]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, 0.5, 0.01]} scale={[1.06, 0.75, 0.92]} raycast={skinRaycast}>
        <sphereGeometry args={[0.1, 20, 16]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, 0.64, 0]} scale={[1.15, 0.36, 1.02]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.1, 0.12, 10, 24]} />
        <primitive object={shorts} attach="material" />
      </mesh>
      <mesh position={[0, 0.24, 0.012]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.078, 0.36, 16, 32]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, -0.34, 0.045]} scale={[1.02, 0.48, 1.2]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.082, 0.05, 12, 22]} />
        <primitive object={shoes} attach="material" />
      </mesh>
      <mesh position={[0, -0.25, 0.02]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.076, 0.025, 8, 16]} />
        <primitive object={sock} attach="material" />
      </mesh>
    </group>
  )
}

export function Body() {
  const root = useRef<THREE.Group>(null!)
  const torso = useRef<THREE.Group>(null!)
  const head = useRef<THREE.Group>(null!)
  const shoulders = useRef<THREE.Group>(null!)
  const headGeo = useMemo(() => childHeadGeo(), [])

  const m = useMemo(
    () => ({
      skin: shellMat(SKIN, { sheen: 0.32, sheenColor: new THREE.Color('#ffe5d6'), roughness: 0.72, clearcoat: 0.08 }),
      shirt: shellMat(SHIRT, { sheen: 0.22, roughness: 0.78, clearcoat: 0.05 }),
      shorts: shellMat(SHORTS, { sheen: 0.18, roughness: 0.82 }),
      shoes: shellMat(SHOES, { sheen: 0.1, roughness: 0.5 }),
      hair: shellMat(HAIR, { sheen: 0.48, sheenColor: new THREE.Color('#5c3a22'), roughness: 0.55 }),
      cheek: shellMat('#f2a4a4', { opacity: 1, roughness: 0.95 }),
      nose: shellMat('#e4ad88', { roughness: 0.6 }),
      mouth: shellMat('#c86a7a', { roughness: 0.45 }),
      brow: shellMat('#342018'),
      lips: shellMat('#da7a8a', { roughness: 0.34 }),
      sock: shellMat('#fafafa', { roughness: 0.94, sheen: 0 }),
    }),
    []
  )

  useFrame(() => {
    const b = life.breath
    const beat = life.beat
    root.current.position.y = Math.sin(life.t * 1.1) * 0.004 + life.bounce * 0.1
    root.current.rotation.y = Math.sin(life.t * 0.45) * 0.026
    torso.current.scale.set(1 + 0.09 * b + 0.02 * beat, 1 + 0.055 * b + 0.008 * beat, 1 + 0.16 * b + 0.022 * beat)
    shoulders.current.position.y = 0.032 * b
    head.current.rotation.z = Math.sin(life.t * 0.7) * 0.016
    head.current.rotation.x = Math.sin(life.t * 0.9) * 0.01 - 0.02 * b
    head.current.position.y = 2.76 + 0.014 * b
  })

  return (
    <group ref={root}>
      <group ref={torso} position={[0, 1.72, 0]}>
        <mesh position={[0, 0.22, 0]} scale={[0.38, 0.42, 0.26]} raycast={skinRaycast} onClick={outsideTap('heart')} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[1, 32, 28]} />
          <primitive object={m.shirt} attach="material" />
        </mesh>
        <mesh position={[0, 0.3, 0]} scale={[1.14, 0.26, 0.78]} raycast={skinRaycast}>
          <sphereGeometry args={[0.36, 24, 18]} />
          <primitive object={m.shirt} attach="material" />
        </mesh>
        <mesh position={[0, 0.48, 0.02]} rotation={[0.22, 0, 0]} scale={[0.34, 0.14, 0.3]} raycast={skinRaycast}>
          <torusGeometry args={[0.22, 0.045, 12, 28]} />
          <primitive object={m.shirt} attach="material" />
        </mesh>
        <mesh position={[0, -0.02, 0]} scale={[0.36, 0.38, 0.24]} raycast={skinRaycast}>
          <sphereGeometry args={[1, 28, 22]} />
          <primitive object={m.shirt} attach="material" />
        </mesh>
        <mesh position={[0, -0.38, -0.01]} scale={[0.36, 0.2, 0.26]} raycast={skinRaycast} onClick={outsideTap('tummy')}>
          <sphereGeometry args={[1, 24, 20]} />
          <primitive object={m.shorts} attach="material" />
        </mesh>
        <mesh position={[0, -0.34, 0.02]} scale={[0.32, 0.16, 0.22]} raycast={skinRaycast}>
          <sphereGeometry args={[1, 20, 16]} />
          <primitive object={m.skin} attach="material" />
        </mesh>
      </group>

      <group ref={shoulders}>
        <Arm side={1} skin={m.skin} shirt={m.shirt} />
        <Arm side={-1} skin={m.skin} shirt={m.shirt} />
      </group>

      <Leg side={1} skin={m.skin} shorts={m.shorts} shoes={m.shoes} sock={m.sock} />
      <Leg side={-1} skin={m.skin} shorts={m.shorts} shoes={m.shoes} sock={m.sock} />

      <mesh position={[0, 2.28, 0.015]} scale={[1.05, 1, 0.92]} raycast={skinRaycast}>
        <sphereGeometry args={[0.1, 20, 16]} />
        <primitive object={m.skin} attach="material" />
      </mesh>
      <mesh position={[0, 2.34, 0.01]} scale={[0.95, 0.55, 0.88]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.072, 0.06, 12, 24]} />
        <primitive object={m.skin} attach="material" />
      </mesh>

      <group ref={head} position={[0, 2.76, 0]}>
        <mesh geometry={headGeo} raycast={skinRaycast} onClick={outsideTap('brain')} onPointerOver={hover} onPointerOut={unhover}>
          <primitive object={m.skin} attach="material" />
        </mesh>
        <mesh rotation={[-0.16, 0, 0]} scale={[1.03, 1.05, 1.02]} raycast={skinRaycast}>
          <sphereGeometry args={[0.42, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.54]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        <mesh position={[0, 0.28, 0.06]} scale={[1.05, 0.5, 0.8]} raycast={skinRaycast}>
          <sphereGeometry args={[0.2, 18, 14]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={'bang' + s} position={[s * 0.1, 0.24, 0.34]} rotation={[0.15, s * 0.12, s * 0.06]} scale={[0.4, 0.5, 0.22]} raycast={skinRaycast}>
            <capsuleGeometry args={[0.035, 0.1, 6, 12]} />
            <primitive object={m.hair} attach="material" />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.39, -0.03, -0.05]} rotation={[0, s * 0.5, 0]} scale={[0.32, 0.5, 0.18]} raycast={skinRaycast} onClick={outsideTap('ears')}>
              <sphereGeometry args={[0.09, 14, 10]} />
              <primitive object={m.skin} attach="material" />
            </mesh>
            <mesh position={[s * 0.24, -0.09, 0.32]} scale={[0.85, 0.55, 0.28]} raycast={skinRaycast}>
              <sphereGeometry args={[0.075, 14, 10]} />
              <primitive object={m.cheek} attach="material" />
            </mesh>
            <mesh position={[s * 0.13, 0.11, 0.36]} rotation={[0, 0, -s * 0.09]} raycast={skinRaycast}>
              <capsuleGeometry args={[0.014, 0.09, 4, 8]} />
              <primitive object={m.brow} attach="material" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.04, 0.38]} scale={[0.7, 0.6, 0.5]} raycast={skinRaycast}>
          <sphereGeometry args={[0.05, 14, 10]} />
          <primitive object={m.nose} attach="material" />
        </mesh>
        <mesh position={[0, -0.12, 0.37]} rotation={[0.08, 0, 0]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.018, 0.055, 6, 10]} />
          <primitive object={m.mouth} attach="material" />
        </mesh>
        <mesh position={[0, -0.14, 0.365]} scale={[1.15, 0.28, 0.38]} raycast={skinRaycast} onClick={outsideTap('mouth')}>
          <sphereGeometry args={[0.028, 12, 8]} />
          <primitive object={m.lips} attach="material" />
        </mesh>
        <group position={[0, 0.01, 0]}>
          <Eye x={-0.13} />
          <Eye x={0.13} />
        </group>
      </group>
    </group>
  )
}