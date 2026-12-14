import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Pin, Rod, toon, V3 } from './kit'
import { useZoom } from './zoomStore'

/** Cuts away the wedge facing the camera (y > 0 and z > 0) so the eye reads as a cross-section. */
function eyeCut() {
  return [new THREE.Plane(V3(0, -1, 0), 0), new THREE.Plane(V3(0, 0, -1), 0)]
}

const glass = (color: string, opacity: number) =>
  new THREE.MeshStandardMaterial({ color, transparent: true, opacity, roughness: 0.15, flatShading: true, depthWrite: false })

function Veins({ planes }: { planes: THREE.Plane[] }) {
  const mat = useMemo(() => toon('#c2303f', { clippingPlanes: planes, clipIntersection: true }), [planes])
  const lines = useMemo(() => {
    const out: THREE.TubeGeometry[] = []
    for (let k = 0; k < 7; k++) {
      const a = (k / 7) * Math.PI * 2
      const pts: THREE.Vector3[] = []
      for (let i = 0; i <= 6; i++) {
        const th = 0.12 + i * 0.16
        const wob = a + Math.sin(i * 1.7 + k) * 0.15
        pts.push(V3(Math.cos(th), Math.sin(th) * Math.cos(wob), Math.sin(th) * Math.sin(wob)).multiplyScalar(0.885))
      }
      out.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.012, 4, false))
    }
    return out
  }, [])
  return (
    <>
      {lines.map((g, i) => (
        <mesh key={i} geometry={g} material={mat} />
      ))}
    </>
  )
}

/** Stage: eye cross-section, with an exploded view (cornea, iris, lens, retina). */
export function EyeStage() {
  const planes = useMemo(eyeCut, [])
  const exploded = useZoom((s) => s.exploded)
  const parts = {
    cornea: useRef<THREE.Group>(null!),
    iris: useRef<THREE.Group>(null!),
    lens: useRef<THREE.Group>(null!),
    shell: useRef<THREE.Group>(null!),
  }
  const k = useRef(0)
  const iris = useRef<THREE.Mesh>(null!)
  useFrame(({ clock }, dt) => {
    k.current += ((exploded ? 1 : 0) - k.current) * (1 - Math.exp(-Math.min(dt, 0.05) * 4))
    const e = k.current
    parts.cornea.current.position.x = -1.25 * e
    parts.iris.current.position.x = -0.85 * e
    parts.lens.current.position.x = -0.45 * e
    parts.shell.current.position.x = 0.5 * e
    iris.current.scale.setScalar(1 + 0.08 * Math.sin(clock.elapsedTime * 0.9))
  })
  const m = useMemo(
    () => ({
      sclera: toon('#f4e3c8', { clippingPlanes: planes, clipIntersection: true, side: THREE.FrontSide }),
      choroid: toon('#d9534f', { clippingPlanes: planes, clipIntersection: true, side: THREE.BackSide }),
      retina: toon('#f08a3c', { clippingPlanes: planes, clipIntersection: true, side: THREE.BackSide }),
      cornea: glass('#bfe6ff', 0.45),
      lens: glass('#e8f6ff', 0.75),
    }),
    [planes]
  )
  const shellGeo = useMemo(() => new THREE.SphereGeometry(1, 20, 14, 0, Math.PI * 2, 0.55, Math.PI - 0.55).rotateZ(Math.PI / 2), [])
  const irisGeo = useMemo(() => {
    const g = new THREE.RingGeometry(0.16, 0.5, 16, 2)
    const col: number[] = []
    const p = g.attributes.position
    const c = new THREE.Color()
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getY(i), p.getX(i))
      const r = Math.hypot(p.getX(i), p.getY(i))
      c.setHSL(0.55 + 0.08 * Math.sin(a * 5) - (r < 0.3 ? 0.18 : 0), 0.75, 0.5)
      col.push(c.r, c.g, c.b)
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    return g.rotateY(-Math.PI / 2)
  }, [])
  return (
    <group rotation={[0, 0.15, 0]}>
      <group ref={parts.shell}>
        <mesh geometry={shellGeo} material={m.sclera} />
        <mesh geometry={shellGeo} scale={0.95} material={m.choroid} />
        <mesh geometry={shellGeo} scale={0.9} material={m.retina} />
        <Veins planes={planes} />
        <Rod a={[0.92, 0, 0]} b={[1.55, 0.05, 0]} r={0.2} color="#f4e3c8" />
        <Rod a={[0.9, 0, 0]} b={[1.57, 0.05, 0]} r={0.11} color="#ffc94d" />
      </group>
      <group ref={parts.lens}>
        <mesh position={[-0.6, 0, 0]} scale={[0.17, 0.36, 0.36]} material={m.lens}>
          <icosahedronGeometry args={[1, 2]} />
        </mesh>
      </group>
      <group ref={parts.iris}>
        <mesh ref={iris} geometry={irisGeo} position={[-0.78, 0, 0]}>
          <meshStandardMaterial vertexColors flatShading side={THREE.DoubleSide} roughness={0.5} />
        </mesh>
      </group>
      <group ref={parts.cornea}>
        <mesh position={[-0.62, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={m.cornea}>
          <sphereGeometry args={[0.55, 14, 8, 0, Math.PI * 2, 0, 0.95]} />
        </mesh>
      </group>
      <Pin at={exploded ? [-2.15, 0.45, 0] : [-1.15, 0.25, 0.1]} label="Cornea" side={exploded ? 'right' : 'left'} len={exploded ? 24 : 50} />
      <Pin at={exploded ? [-1.63, -0.4, 0] : [-0.8, -0.38, 0.1]} label="Iris" side="left" len={60} />
      <Pin at={exploded ? [-1.05, 0.33, 0] : [-0.6, 0.12, 0.2]} label="Lens" side="right" len={exploded ? 40 : 120} />
      <Pin at={[0.25 + (exploded ? 0.5 : 0), 0.55, 0.0]} label="Retina" side="right" len={70} />
      <Pin at={[1.35 + (exploded ? 0.5 : 0), -0.12, 0.1]} label="Optic nerve" side="left" len={30} />
    </group>
  )
}
