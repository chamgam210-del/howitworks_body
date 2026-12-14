import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { shellMat, skinRaycast } from '../materials'
import { life } from '../life'
import { Eye } from './Eye'
import { Arm } from './Arm'
import { hover, unhover, outsideTap } from './common'

const SKIN = '#f2c9ae'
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
    <group ref={root} position={[side * 0.2, 0, side * 0.02]} rotation={[0, -side * 0.03, side * 0.01]}>
      <mesh position={[0, 0.7, -0.01]} scale={[1.08, 0.95, 0.94]} raycast={skinRaycast}>
        <sphereGeometry args={[0.1, 22, 18]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, 0.58, 0]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.092, 0.38, 18, 40]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, 0.42, 0.015]} scale={[1.12, 0.82, 0.96]} raycast={skinRaycast}>
        <sphereGeometry args={[0.098, 22, 18]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, 0.64, 0]} scale={[1.18, 0.34, 1.04]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.1, 0.14, 12, 26]} />
        <primitive object={shorts} attach="material" />
      </mesh>
      <mesh position={[0, 0.26, 0.01]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.075, 0.34, 18, 36]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, 0.02, 0.012]} scale={[0.92, 0.88, 0.9]} raycast={skinRaycast}>
        <sphereGeometry args={[0.08, 18, 14]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, -0.28, 0.02]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.07, 0.28, 16, 32]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, -0.44, 0.03]} scale={[0.88, 0.75, 0.82]} raycast={skinRaycast}>
        <sphereGeometry args={[0.072, 16, 12]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, -0.5, 0.025]} scale={[1.05, 0.35, 0.95]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.074, 0.04, 10, 18]} />
        <primitive object={sock} attach="material" />
      </mesh>
      <mesh position={[0, -0.34, 0.048]} scale={[1.05, 0.5, 1.22]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.085, 0.06, 14, 24]} />
        <primitive object={shoes} attach="material" />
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
        <mesh position={[0, 0.24, 0.01]} scale={[0.4, 0.52, 0.28]} raycast={skinRaycast} onClick={outsideTap('heart')} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[1, 32, 28]} />
          <primitive object={m.shirt} attach="material" />
        </mesh>
        <mesh position={[0, 0.08, 0]} scale={[0.38, 0.36, 0.26]} raycast={skinRaycast}>
          <sphereGeometry args={[1, 28, 22]} />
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
        <mesh position={[0, -0.34, 0.02]} scale={[0.34, 0.17, 0.24]} raycast={skinRaycast}>
          <sphereGeometry args={[1, 22, 18]} />
          <primitive object={m.skin} attach="material" />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={'sleeve' + s} position={[s * 0.3, 0.4, 0.02]} scale={[0.2, 0.16, 0.18]} raycast={skinRaycast}>
            <sphereGeometry args={[1, 22, 18]} />
            <primitive object={m.shirt} attach="material" />
          </mesh>
        ))}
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
        <mesh position={[0, 0.34, -0.04]} rotation={[-0.42, 0, 0]} scale={[0.98, 0.52, 0.94]} raycast={skinRaycast}>
          <sphereGeometry args={[0.24, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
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