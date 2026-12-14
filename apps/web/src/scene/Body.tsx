import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { shellMat, skinRaycast, world } from '../materials'
import { life } from '../life'
import { Eye } from './Eye'
import { Arm } from './Arm'
import { useStore } from '../store'
import { hover, unhover, outsideTap, peekHeadTap } from './common'

const SKIN = '#f9e6e0'
const SHIRT = '#5a9fd6'
const SHORTS = '#416fcd'
const SHOES = '#ea5c74'
const HAIR = '#3e2a1a'

function childHeadGeo() {
  const g = new THREE.SphereGeometry(0.33, 52, 40)
  const p = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    v.y *= 1.08
    v.x *= 0.9
    v.z *= 0.94
    if (v.y < -0.12) {
      v.x *= 1.06
      v.z += 0.06 * (1 + v.y * 1.4)
    }
    if (v.y > 0.15) v.y += 0.02
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

function Leg({ side, skin, shorts, shoes, sock }: { side: 1 | -1; skin: THREE.Material; shorts: THREE.Material; shoes: THREE.Material; sock: THREE.Material }) {
  const root = useRef<THREE.Group>(null!)
  const sleeve = useRef<THREE.Mesh>(null!)
  const detail = useRef<THREE.Group>(null!)
  useFrame(() => {
    const w = Math.sin(life.t * 1.05 + side * 0.8) * 0.035 * life.breath
    root.current.rotation.x = w
    const outside = world.peel <= 0.22
    if (sleeve.current) sleeve.current.visible = outside
    if (detail.current) detail.current.visible = !outside
  })
  return (
    <group ref={root} position={[side * 0.2, 0.7, side * 0.02]} rotation={[0, -side * 0.03, side * 0.035]}>
      <mesh ref={sleeve} position={[0, -0.12, 0.012]} scale={[1.02, 1.12, 0.96]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.082, 0.88, 18, 36]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <group ref={detail}>
      <mesh position={[0, 0.34, -0.01]} scale={[1.1, 0.58, 1]} raycast={skinRaycast}>
        <sphereGeometry args={[0.088, 22, 18]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, 0.16, 0]} scale={[1.03, 1.08, 0.95]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.083, 0.52, 24, 48]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, -0.1, 0.01]} scale={[0.98, 0.52, 0.92]} raycast={skinRaycast}>
        <sphereGeometry args={[0.076, 20, 16]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, -0.3, 0.012]} scale={[0.92, 1.04, 0.88]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.063, 0.36, 20, 38]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, -0.44, 0.016]} scale={[0.88, 0.72, 0.84]} raycast={skinRaycast}>
        <sphereGeometry args={[0.066, 16, 12]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh position={[0, -0.5, 0.02]} scale={[1, 0.24, 0.9]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.07, 0.025, 10, 18]} />
        <primitive object={sock} attach="material" />
      </mesh>
      <mesh position={[0, -0.56, 0.045]} scale={[1.12, 0.4, 1.26]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.086, 0.08, 16, 28]} />
        <primitive object={shoes} attach="material" />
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
  const cheekL = useRef<THREE.Mesh>(null!)
  const cheekR = useRef<THREE.Mesh>(null!)
  const headGeo = useMemo(() => childHeadGeo(), [])

  const m = useMemo(
    () => ({
      skin: shellMat(SKIN, { sheen: 0.48, sheenColor: new THREE.Color('#ffe9dd'), roughness: 0.56, clearcoat: 0.22 }),
      shirt: shellMat(SHIRT, { sheen: 0.28, sheenColor: new THREE.Color('#7eb8ea'), roughness: 0.72, clearcoat: 0.1 }),
      shorts: shellMat(SHORTS, { sheen: 0.2, roughness: 0.8, clearcoat: 0.04 }),
      shoes: shellMat(SHOES, { sheen: 0.16, roughness: 0.45, clearcoat: 0.18 }),
      hair: shellMat(HAIR, { sheen: 0.38, sheenColor: new THREE.Color('#6a4228'), roughness: 0.6 }),
      cheek: shellMat('#f2b4a8', { opacity: 0.52, roughness: 0.9, sheen: 0.12, transparent: true }),
      nose: shellMat('#e8b490', { roughness: 0.54, clearcoat: 0.1 }),
      mouth: shellMat('#c86a7a', { roughness: 0.45 }),
      brow: shellMat('#3a2419'),
      lips: shellMat('#da6c82', { roughness: 0.26, sheen: 0.26 }),
      sock: shellMat('#f6f6f6', { roughness: 0.92, sheen: 0.06 }),
    }),
    []
  )

  useFrame(() => {
    const b = life.breath
    const beat = life.beat
    root.current.position.y = Math.sin(life.t * 1.1) * 0.004 + life.bounce * 0.1
    root.current.rotation.y = Math.sin(life.t * 0.45) * 0.026
    const jump = life.excite
    const chestBoost = 1 + jump * 0.12
    torso.current.scale.set(
      (1 + 0.07 * b + 0.02 * beat) * chestBoost,
      (1 + 0.05 * b + 0.008 * beat) * (1 + jump * 0.1),
      (1 + 0.1 * b + 0.018 * beat) * chestBoost,
    )
    shoulders.current.position.y = 0.032 * b
    shoulders.current.rotation.x = -0.02 * b
    head.current.rotation.z = Math.sin(life.t * 0.7) * 0.016
    head.current.rotation.x = Math.sin(life.t * 0.9) * 0.01 - 0.02 * b
    head.current.position.y = 2.66 + 0.012 * b
    const blush = 1 + 0.06 * b + life.excite * 0.08
    for (const ch of [cheekL.current, cheekR.current]) {
      if (!ch) continue
      ch.scale.set(0.85 * blush, 0.55 * (1 + 0.04 * b), 0.28 * blush)
    }
  })

  return (
    <group ref={root}>
      <group ref={torso} position={[0, 1.7, 0]}>
        <mesh position={[0, 0.16, 0.03]} scale={[1.04, 0.88, 0.92]} raycast={skinRaycast} onClick={outsideTap('heart')} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[0.29, 28, 24]} />
          <primitive object={m.shirt} attach="material" />
        </mesh>
        <mesh position={[0, 0.02, 0.02]} scale={[0.92, 0.72, 0.84]} raycast={skinRaycast}>
          <sphereGeometry args={[0.26, 24, 20]} />
          <primitive object={m.shirt} attach="material" />
        </mesh>
        <mesh position={[0, 0.3, 0.03]} scale={[0.76, 0.32, 0.68]} raycast={skinRaycast}>
          <sphereGeometry args={[0.24, 22, 18]} />
          <primitive object={m.shirt} attach="material" />
        </mesh>
        <mesh position={[0, 0.08, -0.05]} scale={[0.34, 0.36, 0.24]} raycast={skinRaycast}>
          <sphereGeometry args={[1, 18, 14]} />
          <primitive object={m.shirt} attach="material" />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={'hip' + s} position={[s * 0.22, -0.12, 0.01]} scale={[0.22, 0.18, 0.2]} raycast={skinRaycast}>
            <sphereGeometry args={[1, 16, 12]} />
            <primitive object={m.shorts} attach="material" />
          </mesh>
        ))}
        <mesh position={[0, -0.28, 0.012]} scale={[0.5, 0.22, 0.42]} raycast={skinRaycast} onClick={outsideTap('tummy')}>
          <capsuleGeometry args={[0.28, 0.12, 16, 32]} />
          <primitive object={m.shorts} attach="material" />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={'pit' + s} position={[s * 0.24, 0.18, -0.01]} scale={[0.13, 0.09, 0.11]} raycast={skinRaycast}>
            <sphereGeometry args={[1, 16, 12]} />
            <primitive object={m.skin} attach="material" />
          </mesh>
        ))}
      </group>

      <group ref={shoulders} position={[0, 2.02, 0.02]}>
        <Arm side={1} skin={m.skin} shirt={m.shirt} />
        <Arm side={-1} skin={m.skin} shirt={m.shirt} />
      </group>

      <Leg side={1} skin={m.skin} shorts={m.shorts} shoes={m.shoes} sock={m.sock} />
      <Leg side={-1} skin={m.skin} shorts={m.shorts} shoes={m.shoes} sock={m.sock} />

        <mesh position={[0, 2.18, 0.01]} scale={[0.82, 0.72, 0.8]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.062, 0.08, 12, 24]} />
          <primitive object={m.skin} attach="material" />
        </mesh>

      <group ref={head} position={[0, 2.66, 0]} scale={0.96}>
        <mesh geometry={headGeo} raycast={skinRaycast} onClick={peekHeadTap()} onPointerOver={hover} onPointerOut={unhover}>
          <primitive object={m.skin} attach="material" />
        </mesh>
        <mesh rotation={[-0.14, 0, 0]} scale={[1.02, 1.04, 1.0]} raycast={skinRaycast}>
          <sphereGeometry args={[0.34, 40, 28, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        <mesh position={[0, 0.37, -0.05]} rotation={[-0.48, 0, 0]} scale={[0.98, 0.55, 0.94]} raycast={skinRaycast}>
          <sphereGeometry args={[0.23, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        <mesh position={[0, 0.42, 0.02]} scale={[0.48, 0.32, 0.44]} raycast={skinRaycast}>
          <sphereGeometry args={[0.14, 14, 10]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        <mesh position={[0, 0.28, 0.06]} scale={[1.05, 0.5, 0.8]} raycast={skinRaycast}>
          <sphereGeometry args={[0.2, 18, 14]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={'bang' + s} position={[s * 0.11, 0.1, 0.34]} rotation={[0.42, s * 0.08, s * 0.05]} scale={[0.34, 0.28, 0.16]} raycast={skinRaycast}>
            <capsuleGeometry args={[0.028, 0.07, 6, 12]} />
            <primitive object={m.hair} attach="material" />
          </mesh>
        ))}
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * 0.38, -0.03, -0.04]} rotation={[0, s * 0.48, 0]} scale={[0.31, 0.5, 0.18]} raycast={skinRaycast} onClick={outsideTap('ears')}>
              <sphereGeometry args={[0.09, 16, 12]} />
              <primitive object={m.skin} attach="material" />
            </mesh>
            <mesh
              ref={s < 0 ? cheekL : cheekR}
              position={[s * 0.22, -0.08, 0.3]}
              scale={[0.72, 0.48, 0.24]}
              raycast={skinRaycast}
            >
              <sphereGeometry args={[0.075, 14, 10]} />
              <primitive object={m.cheek} attach="material" />
            </mesh>
            <mesh position={[s * 0.41, -0.14, -0.02]} scale={[0.22, 0.34, 0.14]} raycast={skinRaycast}>
              <sphereGeometry args={[0.05, 10, 8]} />
              <primitive object={m.skin} attach="material" />
            </mesh>
            <mesh position={[s * 0.13, 0.05, 0.37]} rotation={[0, 0, -s * 0.09]} raycast={skinRaycast}>
              <capsuleGeometry args={[0.014, 0.08, 4, 8]} />
              <primitive object={m.brow} attach="material" />
            </mesh>
            <mesh position={[s * 0.11, 0.14, 0.34]} scale={[0.55, 0.35, 0.28]} raycast={skinRaycast}>
              <sphereGeometry args={[0.022, 8, 6]} />
              <primitive object={m.skin} attach="material" />
            </mesh>
          </group>
        ))}
        <mesh
          position={[0, -0.022, 0.408]}
          scale={[0.86, 0.74, 0.7]}
          raycast={skinRaycast}
          onClick={(e) => {
            outsideTap('lungs')(e)
            useStore.getState().setSub('smell')
          }}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <sphereGeometry args={[0.052, 14, 10]} />
          <primitive object={m.nose} attach="material" />
        </mesh>
        <mesh position={[0, -0.008, 0.418]} scale={[0.35, 0.28, 0.22]}>
          <sphereGeometry args={[0.02, 8, 6]} />
          <meshStandardMaterial color="#ffe8dc" roughness={0.35} transparent opacity={0.55} />
        </mesh>
        <mesh position={[0, -0.048, 0.392]} scale={[0.42, 0.55, 0.38]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.008, 0.024, 4, 8]} />
          <primitive object={m.skin} attach="material" />
        </mesh>
        <mesh position={[0, -0.11, 0.382]} rotation={[0.1, 0, 0]} scale={[1.1, 0.9, 0.85]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.02, 0.06, 6, 10]} />
          <primitive object={m.mouth} attach="material" />
        </mesh>
        <mesh position={[0, -0.13, 0.378]} scale={[1.35, 0.38, 0.48]} raycast={skinRaycast} onClick={outsideTap('mouth')}>
          <sphereGeometry args={[0.032, 12, 8]} />
          <primitive object={m.lips} attach="material" />
        </mesh>
        <mesh position={[0, -0.155, 0.372]} scale={[1.08, 0.22, 0.36]} raycast={skinRaycast}>
          <sphereGeometry args={[0.028, 10, 6]} />
          <primitive object={m.lips} attach="material" />
        </mesh>
        <mesh position={[0, -0.2, 0.355]} scale={[0.72, 0.38, 0.52]} raycast={skinRaycast}>
          <sphereGeometry args={[0.04, 12, 8]} />
          <primitive object={m.skin} attach="material" />
        </mesh>
        <group position={[0, -0.04, 0.02]}>
          <Eye x={-0.092} />
          <Eye x={0.092} />
        </group>
      </group>
    </group>
  )
}