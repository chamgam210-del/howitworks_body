import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { shellMat, skinRaycast } from '../materials'
import { life } from '../life'
import { Eye } from './Eye'
import { Arm } from './Arm'
import { hover, unhover, outsideTap } from './common'

const SKIN = '#edc0a8'
const SKIN_SHADE = '#ddb095'
const SHIRT = '#3d8cff'
const SHORTS = '#2b55c9'
const SHOES = '#e85a70'
const HAIR = '#3d2814'

function childHeadGeo() {
  const g = new THREE.SphereGeometry(0.42, 48, 36)
  const p = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    v.y *= 1.06
    v.x *= 0.94
    v.z *= 0.96
    if (v.y < -0.05) v.z += 0.04 * (1 + v.y * 2)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

function Leg({ side, skin, shorts, shoes, sock }: { side: 1 | -1; skin: THREE.Material; shorts: THREE.Material; shoes: THREE.Material; sock: THREE.Material }) {
  const thigh = useRef<THREE.Group>(null!)
  const calf = useRef<THREE.Group>(null!)
  useFrame(() => {
    const w = Math.sin(life.t * 1.1 + side) * 0.06 * life.breath
    thigh.current.rotation.x = w
    calf.current.rotation.x = -w * 0.5
  })
  return (
    <group position={[side * 0.22, 0, side * 0.02]} rotation={[0, -side * 0.06, 0]}>
      <group ref={thigh} position={[0, 0.82, 0]}>
        <mesh raycast={skinRaycast}>
          <capsuleGeometry args={[0.1, 0.48, 12, 28]} />
          <primitive object={skin} attach="material" />
        </mesh>
        <mesh position={[0, 0.02, 0]} scale={[1.12, 0.38, 0.95]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.105, 0.14, 10, 24]} />
          <primitive object={shorts} attach="material" />
        </mesh>
      </group>
      <group ref={calf} position={[0, 0.38, 0.015]}>
        <mesh raycast={skinRaycast}>
          <capsuleGeometry args={[0.082, 0.4, 12, 26]} />
          <primitive object={skin} attach="material" />
        </mesh>
        <mesh position={[0, -0.36, 0.05]} scale={[1, 0.5, 1.25]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.085, 0.06, 10, 20]} />
          <primitive object={shoes} attach="material" />
        </mesh>
        <mesh position={[0, -0.27, 0.02]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.08, 0.03, 6, 14]} />
          <primitive object={sock} attach="material" />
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
  const headGeo = useMemo(() => childHeadGeo(), [])

  const m = useMemo(
    () => ({
      skin: shellMat(SKIN, { sheen: 0.38, sheenColor: new THREE.Color('#ffe0d0'), roughness: 0.68, clearcoat: 0.1 }),
      skinShade: shellMat(SKIN_SHADE, { sheen: 0.3, roughness: 0.72 }),
      shirt: shellMat(SHIRT, { sheen: 0.28, roughness: 0.74, clearcoat: 0.06 }),
      shorts: shellMat(SHORTS, { sheen: 0.22, roughness: 0.8 }),
      shoes: shellMat(SHOES, { sheen: 0.12, roughness: 0.48 }),
      hair: shellMat(HAIR, { sheen: 0.55, sheenColor: new THREE.Color('#5a3820'), roughness: 0.52 }),
      cheek: shellMat('#f5a0a0', { opacity: 1, roughness: 0.94 }),
      nose: shellMat('#e0a884', { roughness: 0.58 }),
      mouth: shellMat('#c96575', { roughness: 0.42 }),
      brow: shellMat('#352018'),
      lips: shellMat('#d87888', { roughness: 0.35 }),
      sock: shellMat('#ffffff', { roughness: 0.92, sheen: 0 }),
    }),
    []
  )

  useFrame(() => {
    const b = life.breath
    const beat = life.beat
    root.current.position.y = Math.sin(life.t * 1.1) * 0.004 + life.bounce * 0.1
    root.current.rotation.y = Math.sin(life.t * 0.45) * 0.028
    torso.current.scale.set(1 + 0.1 * b + 0.02 * beat, 1 + 0.06 * b + 0.008 * beat, 1 + 0.18 * b + 0.025 * beat)
    shoulders.current.position.y = 0.035 * b
    head.current.rotation.z = Math.sin(life.t * 0.7) * 0.018
    head.current.rotation.x = Math.sin(life.t * 0.9) * 0.01 - 0.022 * b
    head.current.position.y = 2.78 + 0.016 * b
  })

  return (
    <group ref={root}>
      <group ref={torso} position={[0, 1.74, 0]}>
        <mesh position={[0, 0.12, 0]} scale={[1.02, 1.05, 0.78]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.1, 0.08, 8, 20]} />
          <primitive object={m.skin} attach="material" />
        </mesh>
        <mesh scale={[0.98, 1.02, 0.74]} raycast={skinRaycast} onClick={outsideTap('heart')} onPointerOver={hover} onPointerOut={unhover}>
          <capsuleGeometry args={[0.36, 0.38, 14, 36]} />
          <primitive object={m.shirt} attach="material" />
        </mesh>
        <mesh position={[0, -0.46, 0]} scale={[1.05, 0.52, 0.72]} raycast={skinRaycast} onClick={outsideTap('tummy')}>
          <capsuleGeometry args={[0.33, 0.18, 12, 28]} />
          <primitive object={m.shorts} attach="material" />
        </mesh>
      </group>

      <group ref={shoulders}>
        {([-1, 1] as const).map((s) => (
          <mesh key={s} position={[s * 0.48, 2.18, 0.02]} scale={[0.22, 0.16, 0.18]} raycast={skinRaycast}>
            <sphereGeometry args={[1, 16, 14]} />
            <primitive object={m.shirt} attach="material" />
          </mesh>
        ))}
        <Arm side={1} skin={m.skin} shirt={m.shirt} />
        <Arm side={-1} skin={m.skin} shirt={m.shirt} />
      </group>

      <Leg side={1} skin={m.skin} shorts={m.shorts} shoes={m.shoes} sock={m.sock} />
      <Leg side={-1} skin={m.skin} shorts={m.shorts} shoes={m.shoes} sock={m.sock} />

      <mesh position={[0, 2.34, 0.01]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.085, 0.12, 10, 22]} />
        <primitive object={m.skin} attach="material" />
      </mesh>

      <group ref={head} position={[0, 2.78, 0]}>
        <mesh geometry={headGeo} raycast={skinRaycast} onClick={outsideTap('brain')} onPointerOver={hover} onPointerOut={unhover}>
          <primitive object={m.skin} attach="material" />
        </mesh>
        <mesh rotation={[-0.18, 0, 0]} scale={[1.02, 1.04, 1.01]} raycast={skinRaycast}>
          <sphereGeometry args={[0.435, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        <mesh position={[0, 0.32, 0.08]} scale={[1.15, 0.55, 0.85]} raycast={skinRaycast}>
          <sphereGeometry args={[0.22, 20, 14]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={'bang' + s} position={[s * 0.12, 0.28, 0.36]} rotation={[0.1, s * 0.15, s * 0.08]} scale={[0.35, 0.55, 0.25]} raycast={skinRaycast}>
            <capsuleGeometry args={[0.04, 0.12, 6, 10]} />
            <primitive object={m.hair} attach="material" />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.41, -0.02, -0.04]} rotation={[0, s * 0.55, 0]} scale={[0.35, 0.55, 0.2]} raycast={skinRaycast} onClick={outsideTap('ears')}>
              <sphereGeometry args={[0.1, 14, 10]} />
              <primitive object={m.skin} attach="material" />
            </mesh>
            <mesh position={[s * 0.25, -0.08, 0.33]} scale={[0.9, 0.6, 0.3]} raycast={skinRaycast}>
              <sphereGeometry args={[0.08, 14, 10]} />
              <primitive object={m.cheek} attach="material" />
            </mesh>
            <mesh position={[s * 0.14, 0.12, 0.38]} rotation={[0, 0, -s * 0.1]} raycast={skinRaycast}>
              <capsuleGeometry args={[0.016, 0.1, 4, 8]} />
              <primitive object={m.brow} attach="material" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.05, 0.4]} scale={[0.75, 0.65, 0.55]} raycast={skinRaycast}>
          <sphereGeometry args={[0.055, 14, 10]} />
          <primitive object={m.nose} attach="material" />
        </mesh>
        <mesh position={[0, -0.13, 0.385]} rotation={[0.1, 0, 0]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.02, 0.06, 6, 10]} />
          <primitive object={m.mouth} attach="material" />
        </mesh>
        <mesh position={[0, -0.15, 0.378]} scale={[1.25, 0.32, 0.4]} raycast={skinRaycast} onClick={outsideTap('mouth')}>
          <sphereGeometry args={[0.032, 12, 8]} />
          <primitive object={m.lips} attach="material" />
        </mesh>
        <group position={[0, 0.02, 0]}>
          <Eye x={-0.14} />
          <Eye x={0.14} />
        </group>
      </group>
    </group>
  )
}