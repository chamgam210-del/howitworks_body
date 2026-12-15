import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { shellMat, skinRaycast, world } from '../materials'
import { life } from '../life'
import { Eye } from './Eye'
import { Arm } from './Arm'
import { useStore } from '../store'
import { hover, unhover, outsideTap, peekHeadTap, legExteriorShell, zoomTap } from './common'

const SKIN = '#f9e6e0'
const SHIRT = '#5a9fd6'
const SHORTS = '#416fcd'
const SHOES = '#ea5c74'
const HAIR = '#3e2a1a'
const SHOULDER_Y = 2.02
const LEG_HIP_Y = 1.36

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
      v.x *= 1.08
      v.z += 0.08 * (1 + v.y * 1.2)
      v.y *= 0.98
    }
    if (v.y > 0.15) v.y += 0.02
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

function Leg({ side, skin, shorts, shoes, sock }: { side: 1 | -1; skin: THREE.Material; shorts: THREE.Material; shoes: THREE.Material; sock: THREE.Material }) {
  const root = useRef<THREE.Group>(null!)
  const shell = useRef<THREE.Group>(null!)
  const detail = useRef<THREE.Group>(null!)
  const footPad = useRef<THREE.Mesh>(null!)
  useFrame(() => {
    const w = Math.sin(life.t * 1.05 + side * 0.8) * 0.028 * life.breath
    root.current.rotation.x = w
    const shallow = legExteriorShell()
    if (shell.current) shell.current.visible = shallow
    if (detail.current) detail.current.visible = !shallow
    if (footPad.current) footPad.current.visible = shallow
  })
  // Hip at LEG_HIP_Y; shoe sole local Y ≈ -1.38 → world ≈ -0.02 (Floor group).
  return (
    <group ref={root} position={[side * 0.3, LEG_HIP_Y, side * 0.04]} rotation={[0.015, -side * 0.06, side * 0.09]}>
      <group ref={shell}>
        <mesh position={[0, 0.05, -0.008]} scale={[1.1, 0.4, 0.96]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.08, 0.14, 18, 36]} />
          <primitive object={shorts} attach="material" />
        </mesh>
        {/* Leg capsule bottoms into the shoe — no floating ankle ball */}
        <mesh position={[0, -0.56, 0.01]} scale={[1.08, 1.05, 0.98]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.078, 1.2, 22, 44]} />
          <primitive object={skin} attach="material" />
        </mesh>
        {/* Ankle sits inside the shoe top */}
        <mesh position={[0, -1.28, 0.04]} scale={[1.05, 0.42, 1.05]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.068, 0.05, 10, 18]} />
          <primitive object={sock} attach="material" />
        </mesh>
        {/* Flat shoe planted on floor — sole bottom ≈ -1.38 */}
        <mesh position={[0, -1.345, 0.08]} scale={[1.2, 0.55, 1.65]} raycast={skinRaycast}>
          <boxGeometry args={[0.17, 0.09, 0.24]} />
          <primitive object={shoes} attach="material" />
        </mesh>
        <mesh position={[0, -1.32, 0.2]} scale={[1.0, 0.62, 0.78]} raycast={skinRaycast}>
          <sphereGeometry args={[0.072, 14, 10]} />
          <primitive object={shoes} attach="material" />
        </mesh>
        <mesh ref={footPad} rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.385, 0.07]}>
          <circleGeometry args={[0.14, 22]} />
          <meshBasicMaterial color="#2a1848" transparent opacity={0.28} depthWrite={false} />
        </mesh>
      </group>
      <group ref={detail}>
        <mesh position={[0, 0.22, -0.01]} scale={[1.05, 0.62, 0.96]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.08, 0.32, 20, 38]} />
          <primitive object={shorts} attach="material" />
        </mesh>
        <mesh position={[0, -0.22, 0.01]} scale={[0.96, 1.08, 0.9]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.072, 0.78, 22, 44]} />
          <primitive object={skin} attach="material" />
        </mesh>
        <mesh position={[0, -0.7, 0.014]} scale={[0.9, 0.95, 0.86]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.062, 0.52, 20, 38]} />
          <primitive object={skin} attach="material" />
        </mesh>
        <mesh position={[0, -1.05, 0.03]} scale={[1.02, 0.35, 1.0]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.066, 0.04, 10, 18]} />
          <primitive object={sock} attach="material" />
        </mesh>
        <mesh position={[0, -1.2, 0.08]} scale={[1.18, 0.5, 1.55]} raycast={skinRaycast}>
          <boxGeometry args={[0.16, 0.08, 0.22]} />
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
  const armpits = useRef<THREE.Group>(null!)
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
    const st = useStore.getState()
    const b = life.breath
    const beat = life.beat
    // Keep plant glued to the floor unless Jump! lifts Milo.
    root.current.position.y = Math.sin(life.t * 1.1) * 0.002 + life.bounce * 0.08
    root.current.rotation.y = Math.sin(life.t * 0.45) * 0.026
    const jump = life.excite
    const chestBoost = 1 + jump * 0.12
    // Soft kid torso: a touch wider mid, less stick-capsule.
    torso.current.scale.set(
      (1.06 + 0.07 * b + 0.02 * beat) * chestBoost,
      (1 + 0.05 * b + 0.008 * beat) * (1 + jump * 0.1),
      (1.04 + 0.1 * b + 0.018 * beat) * chestBoost,
    )
    shoulders.current.position.y = SHOULDER_Y + 0.032 * b
    shoulders.current.rotation.x = -0.02 * b
    head.current.rotation.z = Math.sin(life.t * 0.7) * 0.016
    head.current.rotation.x = Math.sin(life.t * 0.9) * 0.01 - 0.02 * b
    // Lift chin off the collar so the neck column reads between shirt and face.
    head.current.position.y = 2.68 + 0.012 * b
    if (armpits.current) armpits.current.visible = world.peel > 0.55
    const hot = st.hotTrail > 0 ? Math.min(1, st.hotTrail * 1.2) : 0
    const cold = st.coldTrail > 0 ? Math.min(1, st.coldTrail * 1.2) : 0
    const blush = 1 + 0.06 * b + life.excite * 0.08 + hot * 0.18
    for (const ch of [cheekL.current, cheekR.current]) {
      if (!ch) continue
      ch.scale.set(0.85 * blush, 0.55 * (1 + 0.04 * b), 0.28 * blush)
      if (ch.material && 'color' in ch.material) {
        ;(ch.material as THREE.MeshStandardMaterial).color.set(hot > 0.05 ? '#f08c7a' : cold > 0.05 ? '#c5d4e8' : '#f2b4a8')
      }
    }
    if (m.skin && 'color' in m.skin) {
      const skin = m.skin as THREE.MeshStandardMaterial
      if (hot > 0.05) skin.color.setRGB(0.98, 0.78 - hot * 0.08, 0.72 - hot * 0.1)
      else if (cold > 0.05) skin.color.setRGB(0.88 - cold * 0.06, 0.9, 0.96)
      else skin.color.set(SKIN)
    }
  })

  return (
    <group ref={root}>
      <group ref={torso} position={[0, 1.68, 0]}>
        <mesh position={[0, 0.04, 0.028]} scale={[1.06, 1.0, 0.96]} raycast={skinRaycast} onClick={(e) => zoomTap(e.point.y < 1.62 ? ['tummy'] : ['chest'])(e)} onPointerOver={hover} onPointerOut={unhover}>
          <capsuleGeometry args={[0.31, 0.36, 26, 52]} />
          <primitive object={m.shirt} attach="material" />
        </mesh>
        {/* Soft shoulder/sleeve starts — less stick-limb join. */}
        {([-1, 1] as const).map((s) => (
          <mesh key={'sh' + s} position={[s * 0.28, 0.28, 0.02]} scale={[0.42, 0.28, 0.34]} raycast={skinRaycast}>
            <sphereGeometry args={[0.16, 18, 14]} />
            <primitive object={m.shirt} attach="material" />
          </mesh>
        ))}
        <mesh position={[0, -0.24, 0.014]} scale={[0.98, 0.48, 0.86]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.3, 0.14, 22, 44]} />
          <primitive object={m.shorts} attach="material" />
        </mesh>
        <group ref={armpits}>
          {[-1, 1].map((s) => (
            <mesh key={'pit' + s} position={[s * 0.24, 0.12, -0.01]} scale={[0.11, 0.08, 0.1]} raycast={skinRaycast}>
              <sphereGeometry args={[1, 14, 10]} />
              <primitive object={m.skin} attach="material" />
            </mesh>
          ))}
        </group>
      </group>

      <group ref={shoulders} position={[0, SHOULDER_Y, 0.04]}>
        <Arm side={1} skin={m.skin} shirt={m.shirt} />
        <Arm side={-1} skin={m.skin} shirt={m.shirt} />
      </group>

      <Leg side={1} skin={m.skin} shorts={m.shorts} shoes={m.shoes} sock={m.sock} />
      <Leg side={-1} skin={m.skin} shorts={m.shorts} shoes={m.shoes} sock={m.sock} />

      {/* Visible neck column: shirt collar → chin (head sits at ~2.62). */}
      <group position={[0, 2.08, 0.03]}>
        <mesh position={[0, 0.02, 0.01]} scale={[1.08, 0.55, 0.95]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.095, 0.08, 16, 32]} />
          <primitive object={m.shirt} attach="material" />
        </mesh>
        <mesh position={[0, 0.18, 0.014]} scale={[0.98, 1.35, 0.94]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.088, 0.2, 20, 40]} />
          <primitive object={m.skin} attach="material" />
        </mesh>
        <mesh position={[0, 0.34, 0.01]} scale={[1.06, 0.5, 0.92]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.09, 0.05, 14, 28]} />
          <primitive object={m.skin} attach="material" />
        </mesh>
      </group>

      <group ref={head} position={[0, 2.68, 0.01]} scale={0.96} onClick={peekHeadTap()}>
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
        <mesh position={[0, -0.19, 0.36]} scale={[0.82, 0.42, 0.58]} raycast={skinRaycast}>
          <sphereGeometry args={[0.038, 14, 10]} />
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