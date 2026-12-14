import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clickable, Pin, Tube, toon, V3 } from './kit'
import { SKIN } from './ChestStage'

/** Removes only the box where x > 0.04, y > -0.02 and z < 0.7 (the top-right-back of the head). */
function headCut() {
  return [
    new THREE.Plane(V3(-1, 0, 0), 0.04),
    new THREE.Plane(V3(0, -1, 0), -0.02),
    new THREE.Plane(V3(0, 0, 1), -0.7),
  ]
}

function lumpy(detail: number, amp: number, seed: number) {
  const g = new THREE.IcosahedronGeometry(1, detail)
  const p = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const n = Math.sin(v.x * 7 + seed) * Math.cos(v.y * 6 - seed) * Math.sin(v.z * 8 + seed * 2)
    v.multiplyScalar(1 + amp * n)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

export function Eyeball({ at, r = 0.16, look = [0, 0, 1] }: { at: [number, number, number]; r?: number; look?: [number, number, number] }) {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), V3(...look).normalize()), [look])
  return (
    <group position={at} quaternion={q}>
      <mesh material={toon('#fbfbff')}>
        <icosahedronGeometry args={[r, 2]} />
      </mesh>
      <mesh position={[0, 0, r * 0.86]} material={toon('#3d8ee8')}>
        <cylinderGeometry args={[r * 0.5, r * 0.5, r * 0.12, 12]} />
      </mesh>
      <mesh position={[0, 0, r * 0.86]} rotation={[Math.PI / 2, 0, 0]} material={toon('#3d8ee8')}>
        <cylinderGeometry args={[r * 0.5, r * 0.5, r * 0.12, 12]} />
      </mesh>
      <mesh position={[0, 0, r * 0.93]} rotation={[Math.PI / 2, 0, 0]} material={toon('#1d2433')}>
        <cylinderGeometry args={[r * 0.24, r * 0.24, r * 0.06, 10]} />
      </mesh>
      <mesh position={[r * 0.18, r * 0.2, r * 0.97]} material={toon('#ffffff', { emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.6 })}>
        <icosahedronGeometry args={[r * 0.09, 0]} />
      </mesh>
    </group>
  )
}

function Brain() {
  const g = useMemo(() => ({ big: lumpy(2, 0.07, 1.3), small: lumpy(2, 0.06, 4.1) }), [])
  const glow = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    glow.current.scale.setScalar(1 + 0.012 * Math.sin(clock.elapsedTime * 3))
  })
  return (
    <group ref={glow}>
      <mesh geometry={g.big} position={[0.02, 0.3, 0.12]} scale={[0.62, 0.42, 0.42]} material={toon('#f58c8c')} />
      <mesh geometry={g.big} position={[0.04, 0.34, -0.3]} scale={[0.6, 0.42, 0.36]} material={toon('#5fcfc0')} />
      <mesh geometry={g.small} position={[0.2, 0.02, -0.02]} scale={[0.4, 0.2, 0.42]} material={toon('#ffd35c')} />
      <mesh geometry={g.small} position={[0.08, -0.14, -0.5]} scale={[0.38, 0.22, 0.26]} material={toon('#a58bf0')} />
      <Tube pts={[[0.05, 0.0, -0.22], [0.06, -0.3, -0.25], [0.05, -0.75, -0.24]]} r={0.08} color="#f2a65a" />
    </group>
  )
}

/** Stage: head shell kept as a frame, one quarter cut away to show brain, eye and nerves. */
export function HeadStage({ onEye, onEar }: { onEye: () => void; onEar: () => void }) {
  const planes = useMemo(headCut, [])
  const geo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 2)
    const p = g.attributes.position
    const v = new THREE.Vector3()
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      v.set(v.x * 0.86, v.y * 1.0, v.z * 0.92)
      if (v.y < -0.3) v.z += 0.1 * (-v.y - 0.3) * 2
      p.setXYZ(i, v.x, v.y, v.z)
    }
    g.computeVertexNormals()
    return g
  }, [])
  const mats = useMemo(
    () => ({
      skin: toon(SKIN, { clippingPlanes: planes, clipIntersection: true, side: THREE.FrontSide }),
      wall: toon('#e2766c', { clippingPlanes: planes, clipIntersection: true, side: THREE.BackSide }),
      hair: toon('#8a5534', { clippingPlanes: planes, clipIntersection: true, side: THREE.DoubleSide }),
    }),
    [planes]
  )
  const eyeR: [number, number, number] = [0.3, -0.02, 0.72]
  return (
    <group position={[0, 0.05, 0]}>
      <mesh geometry={geo} material={mats.skin} />
      <mesh geometry={geo} scale={0.965} material={mats.wall} />
      <mesh position={[0, 0.2, -0.04]} rotation={[-0.3, 0, 0]} scale={[0.92, 0.88, 0.98]} material={mats.hair}>
        <sphereGeometry args={[1, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45]} />
      </mesh>
      <mesh position={[0, -1.15, -0.05]} material={toon(SKIN)}>
        <cylinderGeometry args={[0.36, 0.42, 0.5, 9]} />
      </mesh>
      <Brain />
      <Eyeball at={[-0.3, -0.02, 0.72]} />
      <Clickable onTap={onEye}>
        <Eyeball at={eyeR} />
      </Clickable>
      <Tube pts={[[0.3, -0.02, 0.5], [0.24, -0.05, 0.3], [0.1, -0.05, 0.05], [0.05, -0.05, -0.15]]} r={0.035} color="#ffb84d" />
      <mesh position={[0, -0.24, 0.92]} material={toon('#efb08f')}>
        <coneGeometry args={[0.1, 0.22, 5]} />
      </mesh>
      <mesh position={[0, -0.44, 0.8]} rotation={[0, 0, Math.PI / 2]} material={toon('#c8455a')}>
        <capsuleGeometry args={[0.04, 0.2, 3, 8]} />
      </mesh>
      {([-1, 1] as const).map((s) => (
        <group key={s}>
          <mesh position={[s * 0.3, 0.25, 0.83]} rotation={[0, 0, -s * 0.15]} material={toon('#6a3f26')}>
            <boxGeometry args={[0.2, 0.04, 0.04]} />
          </mesh>
          <Clickable onTap={onEar}>
            <mesh position={[s * 0.87, -0.2, 0.02]} rotation={[0, s * 0.35, 0]} scale={[0.1, 0.24, 0.17]} material={toon('#efb894')}>
              <icosahedronGeometry args={[1, 1]} />
            </mesh>
          </Clickable>
        </group>
      ))}
      <Pin at={[0.12, 0.62, -0.25]} label="Brain" side="right" len={70} />
      <Pin at={[0.38, 0.06, 0.78]} label="Eye" hint="Tap to explore" side="left" tone="orange" onTap={onEye} len={60} />
      <Pin at={[0.1, -0.1, -0.1]} label="Nerves" side="right" tone="plain" len={90} />
      <Pin at={[0.9, -0.2, 0.05]} label="Ear" hint="Tap to explore" side="right" tone="orange" onTap={onEar} len={40} />
    </group>
  )
}
