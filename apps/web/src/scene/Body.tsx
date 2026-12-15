import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { shellMat, skinRaycast, world } from '../materials'
import { life } from '../life'
import { Eye } from './Eye'
import { Arm } from './Arm'
import { useStore } from '../store'
import { hover, unhover, outsideTap, peekHeadTap, legExteriorShell, zoomTap, openNose } from './common'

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

function Leg({ side, skin, shorts, shoes, sock, sole }: { side: 1 | -1; skin: THREE.Material; shorts: THREE.Material; shoes: THREE.Material; sock: THREE.Material; sole: THREE.Material }) {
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
        <mesh position={[0, 0.0, 0]} raycast={skinRaycast}>
          <cylinderGeometry args={[0.15, 0.17, 0.24, 7]} />
          <primitive object={shorts} attach="material" />
        </mesh>
        <mesh position={[0, -0.32, 0.01]} raycast={skinRaycast}>
          <cylinderGeometry args={[0.16, 0.11, 0.46, 7]} />
          <primitive object={skin} attach="material" />
        </mesh>
        <mesh position={[0, -0.58, 0.03]} raycast={skinRaycast}>
          <icosahedronGeometry args={[0.125, 0]} />
          <primitive object={skin} attach="material" />
        </mesh>
        <mesh position={[0, -0.9, 0.02]} raycast={skinRaycast}>
          <cylinderGeometry args={[0.11, 0.07, 0.42, 7]} />
          <primitive object={skin} attach="material" />
        </mesh>
        <mesh position={[0, -1.12, 0.04]} raycast={skinRaycast}>
          <cylinderGeometry args={[0.068, 0.074, 0.1, 7]} />
          <primitive object={sock} attach="material" />
        </mesh>
        {/* Sneaker: white sole, colored upper, toe, stripe. Sole bottom ≈ -1.38 */}
        <mesh position={[0, -1.34, 0.12]} raycast={skinRaycast}>
          <boxGeometry args={[0.24, 0.05, 0.48]} />
          <primitive object={sole} attach="material" />
        </mesh>
        <mesh position={[0, -1.24, 0.08]} scale={[1.05, 0.62, 1.35]} raycast={skinRaycast}>
          <icosahedronGeometry args={[0.1, 0]} />
          <primitive object={shoes} attach="material" />
        </mesh>
        <mesh position={[0, -1.25, 0.26]} scale={[0.95, 0.55, 1.15]} raycast={skinRaycast}>
          <icosahedronGeometry args={[0.075, 0]} />
          <primitive object={shoes} attach="material" />
        </mesh>
        <mesh position={[0, -1.18, -0.08]} raycast={skinRaycast}>
          <boxGeometry args={[0.12, 0.08, 0.06]} />
          <primitive object={shoes} attach="material" />
        </mesh>
        <mesh position={[0, -1.22, 0.1]} raycast={skinRaycast}>
          <boxGeometry args={[0.2, 0.025, 0.16]} />
          <primitive object={sole} attach="material" />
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
  const cuteEyes = useRef<THREE.Group>(null!)
  const detailEyes = useRef<THREE.Group>(null!)
  const headGeo = useMemo(() => childHeadGeo(), [])

  const m = useMemo(
    () => ({
      skin: shellMat(SKIN, { sheen: 0.48, sheenColor: new THREE.Color('#ffe9dd'), roughness: 0.56, clearcoat: 0.22 }),
      shirt: shellMat(SHIRT, { sheen: 0.28, sheenColor: new THREE.Color('#7eb8ea'), roughness: 0.72, clearcoat: 0.1 }),
      shorts: shellMat(SHORTS, { sheen: 0.2, roughness: 0.8, clearcoat: 0.04 }),
      shoes: shellMat(SHOES, { sheen: 0.16, roughness: 0.45, clearcoat: 0.18 }),
      hair: shellMat(HAIR, { sheen: 0.38, sheenColor: new THREE.Color('#6a4228'), roughness: 0.6 }),
      cheek: shellMat('#f09098', { opacity: 0.9, roughness: 0.85, sheen: 0.16, transparent: true }),
      nose: shellMat('#e8b490', { roughness: 0.54, clearcoat: 0.1 }),
      mouth: shellMat('#c86a7a', { roughness: 0.45 }),
      brow: shellMat('#3a2419'),
      lips: shellMat('#da6c82', { roughness: 0.26, sheen: 0.26 }),
      sock: shellMat('#f6f6f6', { roughness: 0.92, sheen: 0.06 }),
      fold: shellMat('#3d7eb5', { roughness: 0.78, sheen: 0.12 }),
      sole: shellMat('#f4f1ee', { roughness: 0.7, sheen: 0.08 }),
      eyeWhite: shellMat('#f4f7fb', { roughness: 0.4 }),
      iris: shellMat('#3c78d4', { roughness: 0.35 }),
      pupil: shellMat('#1c1430', { roughness: 0.3 }),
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
    const faceShell = world.peel <= 0.55
    if (cuteEyes.current) cuteEyes.current.visible = faceShell
    if (detailEyes.current) detailEyes.current.visible = !faceShell
    const hot = st.hotTrail > 0 ? Math.min(1, st.hotTrail * 1.2) : 0
    const cold = st.coldTrail > 0 ? Math.min(1, st.coldTrail * 1.2) : 0
    const blush = 1 + 0.06 * b + life.excite * 0.08 + hot * 0.18
    for (const ch of [cheekL.current, cheekR.current]) {
      if (!ch) continue
      ch.scale.set(1.15 * blush, 0.8 * (1 + 0.04 * b), 0.42 * blush)
      if (ch.material && 'color' in ch.material) {
        ;(ch.material as THREE.MeshStandardMaterial).color.set(hot > 0.05 ? '#f08c7a' : cold > 0.05 ? '#c5d4e8' : '#f09098')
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
        <mesh position={[0, 0.18, 0.02]} scale={[1.22, 1, 0.74]} raycast={skinRaycast} onClick={(e) => zoomTap(e.point.y < 1.62 ? ['tummy'] : ['chest'])(e)} onPointerOver={hover} onPointerOut={unhover}>
          <cylinderGeometry args={[0.32, 0.24, 0.4, 8]} />
          <primitive object={m.shirt} attach="material" />
        </mesh>
        <mesh position={[0, -0.1, 0.02]} scale={[1.02, 1, 0.7]} raycast={skinRaycast} onClick={(e) => zoomTap(['tummy'])(e)}>
          <cylinderGeometry args={[0.18, 0.22, 0.22, 8]} />
          <primitive object={m.shirt} attach="material" />
        </mesh>
        <mesh position={[0, -0.28, 0.02]} scale={[1.18, 1, 0.82]} raycast={skinRaycast}>
          <cylinderGeometry args={[0.22, 0.2, 0.16, 8]} />
          <primitive object={m.shorts} attach="material" />
        </mesh>
        {[0.08, -0.02, -0.12].map((y, i) => (
          <mesh key={'fold' + i} position={[0.02, y, 0.2]} rotation={[0.15, 0, i === 1 ? 0.08 : -0.05]} raycast={skinRaycast}>
            <boxGeometry args={[0.22, 0.035, 0.04]} />
            <primitive object={m.fold} attach="material" />
          </mesh>
        ))}
        {([-1, 1] as const).map((s) => (
          <mesh key={'sh' + s} position={[s * 0.36, 0.32, 0.02]} raycast={skinRaycast}>
            <icosahedronGeometry args={[0.13, 0]} />
            <primitive object={m.shirt} attach="material" />
          </mesh>
        ))}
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

      <Leg side={1} skin={m.skin} shorts={m.shorts} shoes={m.shoes} sock={m.sock} sole={m.sole} />
      <Leg side={-1} skin={m.skin} shorts={m.shorts} shoes={m.shoes} sock={m.sock} sole={m.sole} />

      {/* Neck meets the nape of the hair and the shirt collar. */}
      <group position={[0, 2.14, 0.03]}>
        <mesh position={[0, -0.02, 0.01]} scale={[1.12, 0.42, 0.96]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.11, 0.05, 6, 8]} />
          <primitive object={m.shirt} attach="material" />
        </mesh>
        <mesh position={[0, 0.16, 0.02]} scale={[1.08, 1.15, 0.98]} raycast={skinRaycast}>
          <capsuleGeometry args={[0.1, 0.2, 8, 10]} />
          <primitive object={m.skin} attach="material" />
        </mesh>
      </group>

      <group ref={head} position={[0, 2.68, 0.01]} scale={1.22} onClick={peekHeadTap()}>
        <mesh geometry={headGeo} raycast={skinRaycast} onClick={peekHeadTap()} onPointerOver={hover} onPointerOut={unhover}>
          <primitive object={m.skin} attach="material" />
        </mesh>
        {/* Cap covers the scalp. The rim stops above the eyes. */}
        <mesh position={[0, 0.04, -0.02]} scale={[1.08, 1.02, 1.04]} raycast={skinRaycast}>
          <sphereGeometry args={[0.4, 8, 6, 0, Math.PI * 2, 0, 1.15]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        <mesh position={[0, 0.4, -0.01]} scale={[1.2, 0.65, 1.05]} raycast={skinRaycast}>
          <icosahedronGeometry args={[0.1, 0]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        <mesh position={[-0.1, 0.28, 0.05]} raycast={skinRaycast}>
          <icosahedronGeometry args={[0.07, 0]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        <mesh position={[0.12, 0.26, -0.02]} raycast={skinRaycast}>
          <icosahedronGeometry args={[0.08, 0]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        <mesh position={[0, 0.17, 0.18]} rotation={[0.4, 0, 0]} raycast={skinRaycast}>
          <boxGeometry args={[0.34, 0.04, 0.05]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        {[-0.11, 0.11].map((x) => (
          <mesh key={'bang' + x} position={[x, 0.155, 0.2]} rotation={[0.45, 0, x]} raycast={skinRaycast}>
            <boxGeometry args={[0.1, 0.035, 0.04]} />
            <primitive object={m.hair} attach="material" />
          </mesh>
        ))}
        {([-1, 1] as const).map((s) => (
          <group key={'lock' + s}>
            <mesh position={[s * 0.27, 0.06, 0.0]} scale={[0.8, 0.95, 0.62]} raycast={skinRaycast}>
              <sphereGeometry args={[0.13, 5, 4]} />
              <primitive object={m.hair} attach="material" />
            </mesh>
            <mesh position={[s * 0.22, 0.0, -0.1]} scale={[0.85, 1.25, 0.7]} raycast={skinRaycast}>
              <sphereGeometry args={[0.18, 6, 5]} />
              <primitive object={m.hair} attach="material" />
            </mesh>
            <mesh position={[s * 0.26, -0.16, -0.1]} raycast={skinRaycast}>
              <cylinderGeometry args={[0.06, 0.08, 0.22, 6]} />
              <primitive object={m.hair} attach="material" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, -0.12, -0.18]} scale={[1.3, 0.9, 0.6]} raycast={skinRaycast}>
          <sphereGeometry args={[0.17, 6, 5]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        <mesh position={[0, -0.28, -0.08]} scale={[1.15, 0.65, 0.55]} raycast={skinRaycast}>
          <sphereGeometry args={[0.13, 5, 4]} />
          <primitive object={m.hair} attach="material" />
        </mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[s * (s > 0 ? 0.4 : 0.32), -0.02, 0.05]} rotation={[0, s * 0.65, 0]} scale={[0.55, 0.78, 0.3]} raycast={skinRaycast} onClick={outsideTap('ears')}>
              <sphereGeometry args={[0.1, 6, 5]} />
              <primitive object={m.skin} attach="material" />
            </mesh>
            <mesh position={[s * (s > 0 ? 0.43 : 0.34), -0.02, 0.06]} scale={[0.22, 0.36, 0.12]} raycast={skinRaycast} onClick={outsideTap('ears')}>
              <sphereGeometry args={[0.06, 5, 4]} />
              <primitive object={m.lips} attach="material" />
            </mesh>
            <mesh
              ref={s < 0 ? cheekL : cheekR}
              position={[s * 0.16, -0.12, 0.28]}
              raycast={skinRaycast}
            >
              <sphereGeometry args={[0.07, 8, 6]} />
              <primitive object={m.cheek} attach="material" />
            </mesh>
            <mesh position={[s * 0.11, 0.1, 0.3]} rotation={[0.15, 0, Math.PI / 2]} raycast={skinRaycast}>
              <capsuleGeometry args={[0.016, 0.07, 3, 5]} />
              <primitive object={m.brow} attach="material" />
            </mesh>
          </group>
        ))}
        <mesh
          position={[0, -0.1, 0.32]}
          raycast={skinRaycast}
          onClick={(e) => {
            e.stopPropagation()
            openNose()
          }}
          onPointerOver={hover}
          onPointerOut={unhover}
        >
          <icosahedronGeometry args={[0.034, 0]} />
          <primitive object={m.nose} attach="material" />
        </mesh>
        <mesh position={[0.05, -0.26, 0.26]} rotation={[0.25, 0, 0]} raycast={skinRaycast} onClick={outsideTap('mouth')}>
          <boxGeometry args={[0.16, 0.04, 0.04]} />
          <primitive object={m.lips} attach="material" />
        </mesh>
        <group ref={cuteEyes}>
          {([-1, 1] as const).map((s) => (
            <group key={s} position={[s * 0.11, 0.04, 0.28]}>
              <mesh raycast={skinRaycast} onClick={outsideTap('eye')} onPointerOver={hover} onPointerOut={unhover}>
                <sphereGeometry args={[0.042, 8, 6]} />
                <primitive object={m.eyeWhite} attach="material" />
              </mesh>
              <mesh position={[0, 0, 0.028]} raycast={skinRaycast} onClick={outsideTap('eye')}>
                <sphereGeometry args={[0.02, 6, 5]} />
                <primitive object={m.iris} attach="material" />
              </mesh>
              <mesh position={[0, 0, 0.04]}>
                <sphereGeometry args={[0.01, 5, 4]} />
                <primitive object={m.pupil} attach="material" />
              </mesh>
            </group>
          ))}
        </group>
        <group ref={detailEyes} visible={false}>
          <Eye x={-0.092} />
          <Eye x={0.092} />
        </group>
      </group>
    </group>
  )
}