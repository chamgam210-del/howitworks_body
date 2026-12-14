import * as THREE from 'three'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { create } from 'zustand'

const matCache = new Map<string, THREE.MeshStandardMaterial>()

/** Flat-shaded cartoon material, shared per colour/options combo. */
export function toon(color: string, o: THREE.MeshStandardMaterialParameters = {}) {
  if (o.clippingPlanes) return new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.62, metalness: 0, ...o })
  const key = color + JSON.stringify(o)
  let m = matCache.get(key)
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.62, metalness: 0, ...o })
    matCache.set(key, m)
  }
  return m
}

export const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

export function curve(pts: [number, number, number][]) {
  return new THREE.CatmullRomCurve3(pts.map((p) => V3(...p)))
}

export function Tube({
  pts, r, color, seg = 18, radial = 7, mat,
}: {
  pts: [number, number, number][]
  r: number
  color?: string
  seg?: number
  radial?: number
  mat?: THREE.Material
}) {
  const geo = useMemo(() => new THREE.TubeGeometry(curve(pts), seg, r, radial, false), [pts, r, seg, radial])
  return <mesh geometry={geo} material={mat ?? toon(color ?? '#fff')} />
}

/** Cylinder between two points. */
export function Rod({ a, b, r, color, radial = 7 }: { a: [number, number, number]; b: [number, number, number]; r: number; color: string; radial?: number }) {
  const { pos, quat, len } = useMemo(() => {
    const va = V3(...a)
    const vb = V3(...b)
    const d = vb.clone().sub(va)
    return {
      pos: va.clone().add(vb).multiplyScalar(0.5),
      quat: new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()),
      len: d.length(),
    }
  }, [a, b])
  return (
    <mesh position={pos} quaternion={quat} material={toon(color)}>
      <cylinderGeometry args={[r, r, len, radial, 1]} />
    </mesh>
  )
}

export interface PinDef {
  label: string
  side?: 'left' | 'right'
  tone?: 'teal' | 'orange' | 'blue' | 'red' | 'plain'
  hint?: string
  onTap?: () => void
  len?: number
}

/** 3D anchors registered by <Pin>; the DOM labels live outside the canvas. */
export const pinAnchors = new Map<string, { obj: THREE.Object3D; def: PinDef }>()
export const pinEls = new Map<string, HTMLElement>()
export const usePinList = create<{ keys: string[]; sync: () => void }>((set) => ({
  keys: [],
  sync: () => set({ keys: [...pinAnchors.keys()] }),
}))

/** Quiet label: small dot on the part, thin leader, white pill. */
export function Pin({ at, ...def }: PinDef & { at: [number, number, number] }) {
  const obj = useRef<THREE.Group>(null!)
  const key = def.label
  useEffect(() => {
    pinAnchors.set(key, { obj: obj.current, def })
    usePinList.getState().sync()
    return () => {
      pinAnchors.delete(key)
      usePinList.getState().sync()
    }
  }, [key])
  return <group ref={obj} position={at} />
}

export function PinProjector() {
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera, size }) => {
    for (const [key, { obj }] of pinAnchors) {
      const el = pinEls.get(key)
      if (!el) continue
      obj.getWorldPosition(v).project(camera)
      const x = (v.x * 0.5 + 0.5) * size.width
      const y = (-v.y * 0.5 + 0.5) * size.height
      el.style.transform = `translate(${x}px, ${y}px)`
      el.style.opacity = v.z < 1 ? '1' : '0'
    }
  })
  return null
}

export function PinLabels() {
  const keys = usePinList((s) => s.keys)
  return (
    <div className="zpins">
      {keys.map((key) => {
        const a = pinAnchors.get(key)
        if (!a) return null
        const { label, side = 'right', tone = 'teal', hint, onTap, len = 46 } = a.def
        return (
          <div
            key={key}
            ref={(el) => {
              if (el) pinEls.set(key, el)
              else pinEls.delete(key)
            }}
            className={`zpin zpin-${side} zpin-${tone}` + (onTap ? ' zpin-tap' : '')}
            style={{ ['--len' as any]: `${len}px` }}
          >
            <i className="zpin-dot" />
            <i className="zpin-line" />
            <button type="button" className="zpin-tag" tabIndex={onTap ? 0 : -1} onClick={onTap} style={{ pointerEvents: onTap ? 'auto' : 'none' }}>
              <b>{label}</b>
              {hint ? <small>{hint}</small> : null}
            </button>
          </div>
        )
      })}
    </div>
  )
}

/** Soft dashed call-out ring that breathes gently; faces +z of its parent. */
export function CalloutRing({ at, r, color = '#ffc94d' }: { at: [number, number, number]; r: number; color?: string }) {
  const g = useRef<THREE.Group>(null!)
  const dashes = 22
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    g.current.rotation.z = t * 0.25
    g.current.scale.setScalar(1 + 0.035 * Math.sin(t * 2.4))
  })
  return (
    <group position={at}>
      <group ref={g}>
        {Array.from({ length: dashes }, (_, i) => {
          const a = (i / dashes) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0]} rotation={[0, 0, a + Math.PI / 2]}>
              <boxGeometry args={[r * 0.15, r * 0.035, r * 0.02]} />
              <meshBasicMaterial color={color} toneMapped={false} />
            </mesh>
          )
        })}
      </group>
      <mesh position={[0, 0, -0.02]}>
        <circleGeometry args={[r * 0.98, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.13} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Little arrows gliding along a path to show which way things flow. */
export function FlowArrows({
  pts, color, count = 2, speed = 0.35, size = 0.07, phase = 0,
}: {
  pts: [number, number, number][]
  color: string
  count?: number
  speed?: number
  size?: number
  phase?: number
}) {
  const c = useMemo(() => curve(pts), [pts])
  const refs = useRef<(THREE.Group | null)[]>([])
  const up = useMemo(() => V3(0, 1, 0), [])
  const tan = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    refs.current.forEach((g, i) => {
      if (!g) return
      const u = (t * speed + phase + i / count) % 1
      c.getPointAt(u, g.position)
      c.getTangentAt(u, tan)
      g.quaternion.setFromUnitVectors(up, tan)
      g.scale.setScalar(Math.sin(u * Math.PI) * 1.1)
    })
  })
  const m = toon(color, { emissive: new THREE.Color(color), emissiveIntensity: 0.35 })
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <group key={i} ref={(g) => (refs.current[i] = g)}>
          <mesh position={[0, -size * 0.6, 0]} material={m}>
            <cylinderGeometry args={[size * 0.28, size * 0.28, size * 1.2, 6]} />
          </mesh>
          <mesh position={[0, size * 0.45, 0]} material={m}>
            <coneGeometry args={[size * 0.62, size * 0.9, 6]} />
          </mesh>
        </group>
      ))}
    </>
  )
}

/** Heartbeat 0..1 pulse shared by stages (lub + softer dub, ~80 bpm). */
export function beat(t: number) {
  const p = (t * 1.3) % 1
  const g = (c: number, w: number) => Math.exp(-((p - c) ** 2) / (w * w))
  return g(0.08, 0.06) + 0.55 * g(0.32, 0.06)
}

export function Clickable({ onTap, children }: { onTap: () => void; children: ReactNode }) {
  return (
    <group
      onClick={(e) => {
        e.stopPropagation()
        onTap()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      {children}
    </group>
  )
}
