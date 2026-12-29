import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clickable, Pin, Tube, curve, toon } from './kit'
import { useZoom } from './zoomStore'

type Point = [number, number, number]
const vessel: Point[] = [
  [-0.98, -0.48, 0.09], [-0.73, -0.29, 0.18], [-0.54, -0.37, 0.26],
  [-0.36, -0.53, 0.27], [0.01, -0.58, 0.28], [0.31, -0.53, 0.26],
  [0.55, -0.36, 0.21], [0.75, -0.24, 0.14], [1, -0.47, 0.06],
]
const path = curve(vessel)
const sacs: Point[] = [[-0.43, 0.16, -0.14], [0.42, 0.16, -0.14], [0, -0.13, 0.014],
  [-0.27, -0.18, 0.064], [0.27, -0.18, 0.064], [-0.168, 0.117, 0.057], [0.168, 0.117, 0.057]]
const fresh = new THREE.Color('#ff373d')
const spent = new THREE.Color('#881735')

// Use dark and bright reds to show the change in oxygen carried by a cell.
function BloodCells() {
  const group = useRef<THREE.Group>(null!)
  const disk = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 18, 14)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const r = Math.hypot(p.getX(i), p.getY(i))
      p.setZ(i, p.getZ(i) * (0.16 + 0.38 * Math.sin(r * Math.PI * 0.8)))
    }
    g.computeVertexNormals()
    return g
  }, [])
  useFrame(({ clock }) => {
    const speed = 0.224
    group.current.children.forEach((child, i) => {
      const u = (clock.elapsedTime * speed + i / 8) % 1
      path.getPointAt(u, child.position)
      child.rotation.set(0.41 * Math.sin(16 * u), 0.66 * Math.cos(14 * u), 3 * u)
      child.scale.setScalar(0.083 * Math.min(1, u * 22, (1 - u) * 22))
      const mat = (child as THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhongMaterial>).material
      mat.color.copy(spent).lerp(fresh, THREE.MathUtils.smoothstep(u, 0.4, 0.62))
    })
  })
  return (
    <group ref={group}>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} geometry={disk}><meshPhongMaterial shininess={34} /></mesh>
      ))}
    </group>
  )
}

function Gas({ out }: { out: boolean }) {
  const drops = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    drops.current.children.forEach((dot, i) => {
      const u = (clock.elapsedTime * 0.59 + i / 3) % 1
      const t = out ? 1 - u : u
      dot.position.set((out ? -1 : 1) * (0.146 + Math.sin(u * 5 + i) * 0.037), -0.043 - t * 0.51, 0.36)
      dot.scale.setScalar(0.036 * Math.sin(Math.PI * u) ** 0.45)
    })
  })
  return (
    <group ref={drops}>
      {[0, 1, 2].map(i => (
        <mesh key={i} material={toon(out ? '#9745bf' : '#00bbdb')}>
          <icosahedronGeometry args={[1, 1]} />
        </mesh>
      ))}
    </group>
  )
}

export function AirSacs({ detail }: { detail: boolean }) {
  const { into, tryIt } = useZoom.getState()
  const cluster = useRef<THREE.Group>(null!)
  useFrame(({ clock }, dt) => {
    const action = useZoom.getState().action
    const fill = !detail && action ? action % 2 : 0.5 - 0.5 * Math.cos(clock.elapsedTime * 1.48)
    const target = 0.97 + 0.16 * fill
    cluster.current.scale.setScalar(THREE.MathUtils.damp(cluster.current.scale.x, target, 4, dt))
  })
  return (
    <group>
      <Clickable onTap={tryIt}>
        <Tube pts={[[0, 0.97, 0], [0, 0.59, 0], [0, 0.18, 0]]} r={0.105} color="#fd9d92" />
        {[-1, 1].map(s => (
          <Tube key={s} pts={[[0, 0.62, 0], [0.13 * s, 0.48, 0], [0.42 * s, 0.28, -0.1]]}
            r={0.072} color="#fd9d92" />
        ))}
        <group ref={cluster} position-y={-0.05}>
          {sacs.map((at, i) => (
            <mesh key={i} position={at} material={toon(i % 2 ? '#ff939a' : '#ffb097', { roughness: 0.48 })}>
              <icosahedronGeometry args={[0.251, 2]} />
            </mesh>
          ))}
        </group>
      </Clickable>
      <Clickable onTap={detail ? tryIt : () => into('capillary')}>
        <Tube pts={vessel} r={0.121} seg={60} radial={16}
          mat={toon('#fa6277', { transparent: true, opacity: 0.46, side: THREE.DoubleSide, depthWrite: false })} />
        <BloodCells />
      </Clickable>
      <Gas out={false} />
      {detail && <Gas out />}
      {detail ? (
        <>
          <Pin label="Oxygen" at={[0.156, -0.24, 0.36]} side="right" railY={0.26} tone="blue" />
          <Pin label="Carbon dioxide" at={[-0.156, -0.23, 0.36]} side="left" railY={0.16} tone="plain" />
        </>
      ) : (
        <Pin label="Capillary" at={[-0.4, -0.48, 0.34]} side="left" railY={0.82} tone="red" onTap={() => into('capillary')} />
      )}
    </group>
  )
}
