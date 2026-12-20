import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { Clickable, Pin, Trail, Tube, ballGeo, curve, mergeParts, toon } from './kit'
import { LivingFace } from './LivingFace'
import { dressFace, syncFaceLook } from './faceLook'
import type { Stage } from './zoomStore'

const HEAD_Y = 2.28
const GUM = '#ff8fab'
const LIP = '#f2687e'
const TONGUE = '#ff6f91'
const BUD = '#ffb3c6'
const TOOTH = '#fffdf7'
const THROAT = '#f78fa7'

/** Where the lower jaw swings from, near the throat. */
const HINGE: [number, number, number] = [0.42, 0.16, 0]
const OPEN = 0.26
/** One loop of the bite story, in seconds. */
const LOOP = 7

const THROAT_PTS: [number, number, number][] = [
  [0.38, 0.1, 0.0],
  [0.54, -0.04, 0.0],
  [0.58, -0.36, 0.0],
  [0.54, -0.74, 0.0],
]
const SPIT_PTS: [number, number, number][] = [
  [-0.4, -0.06, 0.2],
  [-0.36, 0.04, 0.2],
  [-0.29, 0.11, 0.15],
  [-0.24, 0.14, 0.1],
]
const CHEW_AT = new THREE.Vector3(-0.22, 0.15, 0.07)
const THROAT_START = new THREE.Vector3(...THROAT_PTS[0])

/** Story beats, 0..1 over the loop. */
const BEAT = { in: 0.12, chewEnd: 0.46, wetEnd: 0.6, pushEnd: 0.74 }
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
/** Open wide for the bite, three chomps that meet, then a small rest gap while the tongue works. */
function jawOpen(p: number) {
  if (p < BEAT.in) return OPEN * (0.35 + 0.65 * smooth(0, BEAT.in * 0.6, p))
  if (p < BEAT.chewEnd) {
    const c = (p - BEAT.in) / (BEAT.chewEnd - BEAT.in)
    return OPEN * (0.5 + 0.5 * Math.cos(c * Math.PI * 6))
  }
  return OPEN * (0.35 * smooth(BEAT.chewEnd, BEAT.chewEnd + 0.06, p))
}

const TOOTH_SIZE = { front: [0.085, 0.15, 0.07], side: [0.1, 0.14, 0.1], back: [0.13, 0.13, 0.12] } as const

const TEETH: { x: number; kind: keyof typeof TOOTH_SIZE }[] = [
  { x: -0.58, kind: 'front' },
  { x: -0.47, kind: 'front' },
  { x: -0.34, kind: 'side' },
  { x: -0.19, kind: 'back' },
  { x: -0.03, kind: 'back' },
  { x: 0.13, kind: 'back' },
]

/** A row of rounded teeth, molars with two soft bumps, merged into one mesh. Upper rows hang down. */
function ToothRow({ y, flip, onTap }: { y: number; flip: boolean; onTap: () => void }) {
  const geo = useMemo(() => {
    const parts: THREE.BufferGeometry[] = []
    for (const t of TEETH) {
      const [w, h, d] = TOOTH_SIZE[t.kind]
      const tooth = [new RoundedBoxGeometry(w, h, d, 3, Math.min(w, d) * 0.42) as THREE.BufferGeometry]
      if (t.kind === 'back') for (const s of [-1, 1]) tooth.push(ballGeo([s * 0.03, -0.062, 0], [0.034, 0.022, 0.045], [10, 6]))
      for (const g of tooth) {
        if (flip) g.rotateZ(Math.PI)
        g.translate(t.x, y, 0)
        parts.push(g)
      }
    }
    return mergeParts(parts)
  }, [y, flip])
  return (
    <Clickable onTap={onTap}>
      <mesh geometry={geo} material={toon(TOOTH, { roughness: 0.18 })} />
    </Clickable>
  )
}

/** Rounded gum ridge with soft end caps. */
function Gum({ pts, r }: { pts: [number, number, number][]; r: number }) {
  const ends = [pts[0], pts[pts.length - 1]]
  return (
    <group>
      <Tube pts={pts} r={r} color={GUM} radial={12} seg={20} />
      {ends.map((p, i) => (
        <mesh key={i} position={p} scale={r} material={toon(GUM)}>
          <sphereGeometry args={[1, 16, 12]} />
        </mesh>
      ))}
    </group>
  )
}

/** Plump tongue, thicker at the back, with a soft middle groove. It lifts to push the bite back. */
function Tongue({ phase, onTap }: { phase: { current: number }; onTap: () => void }) {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 32, 16)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      let y = p.getY(i)
      const z = p.getZ(i)
      const back = (x + 1) / 2
      y *= 0.7 + 0.55 * back
      if (y > 0) y -= 0.22 * Math.exp(-((z / 0.32) ** 2)) * y
      p.setXYZ(i, x, y, z)
    }
    g.computeVertexNormals()
    return g
  }, [])
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array as Float32Array), [geo])
  const buds = useMemo(() => {
    const out: THREE.BufferGeometry[] = []
    for (let i = 0; i < 16; i++) {
      const x = -0.62 + (i % 8) * 0.17 + (i > 7 ? 0.08 : 0)
      const z = i > 7 ? 0.42 : 0.68
      out.push(ballGeo([x, (i > 7 ? 0.62 : 0.4) * (0.7 + 0.55 * ((x + 1) / 2)), z], [0.028, 0.12, 0.05], [8, 6]))
    }
    return mergeParts(out)
  }, [])
  const mesh = useRef<THREE.Mesh>(null!)
  useFrame(() => {
    const p = phase.current
    const lift = smooth(BEAT.wetEnd - 0.06, BEAT.wetEnd + 0.04, p) * (1 - smooth(BEAT.pushEnd, BEAT.pushEnd + 0.08, p))
    const roll = smooth(BEAT.wetEnd, BEAT.pushEnd, p)
    const chew = p > BEAT.in && p < BEAT.chewEnd ? Math.sin(p * 90) * 0.06 : 0
    const pos = geo.attributes.position as THREE.BufferAttribute
    const arr = pos.array as Float32Array
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3]
      const y = base[i * 3 + 1]
      if (y <= 0) continue
      const wave = Math.exp(-(((x - (-0.7 + roll * 1.5)) / 0.45) ** 2))
      arr[i * 3 + 1] = y + y * (lift * 0.9 * wave + chew * Math.exp(-(((x + 0.2) / 0.5) ** 2)))
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
  })
  return (
    <Clickable onTap={onTap}>
      <group position={[-0.1, -0.03, 0.1]} scale={[0.46, 0.1, 0.19]}>
        <mesh ref={mesh} geometry={geo} material={toon(TONGUE, { roughness: 0.32 })} />
        <mesh geometry={buds} material={toon(BUD)} />
      </group>
    </Clickable>
  )
}

/** Cream apple flesh cut as a wedge, with a thick red peel on the round side. */
function appleWedgeGeo() {
  const s = new THREE.Shape()
  s.moveTo(-0.02, -0.07)
  s.bezierCurveTo(0.1, -0.09, 0.13, 0.0, 0.08, 0.08)
  s.quadraticCurveTo(0.0, 0.12, -0.08, 0.04)
  s.lineTo(-0.06, -0.03)
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 12,
  })
  g.translate(0, 0, -0.035)
  return g
}

function applePeelGeo() {
  const pts = [
    new THREE.Vector3(-0.02, -0.07, 0),
    new THREE.Vector3(0.06, -0.085, 0),
    new THREE.Vector3(0.125, -0.02, 0),
    new THREE.Vector3(0.1, 0.05, 0),
    new THREE.Vector3(0.07, 0.085, 0),
  ]
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, 0.016, 8, false)
}

function AppleChunk({ flesh, peel, seed }: { flesh: THREE.BufferGeometry; peel: THREE.BufferGeometry; seed?: boolean }) {
  return (
    <group>
      <mesh geometry={flesh} material={toon('#fff4d2', { roughness: 0.38 })} />
      <mesh geometry={peel} material={toon('#e3263a', { roughness: 0.2 })} />
      {seed && (
        <mesh position={[0.01, -0.01, 0.04]} scale={[0.012, 0.022, 0.008]} material={toon('#5b3a24')}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      )}
    </group>
  )
}

/** Apple bite → chunks → wet ball → pushed back → squeezed down the throat. */
function Bite({ phase }: { phase: { current: number } }) {
  const chunk = useRef<THREE.Group>(null!)
  const crumbs = useRef<(THREE.Group | null)[]>([])
  const ball = useRef<THREE.Group>(null!)
  const ring = useRef<THREE.Mesh>(null!)
  const throat = useMemo(() => curve(THROAT_PTS), [])
  const flesh = useMemo(() => appleWedgeGeo(), [])
  const peel = useMemo(() => applePeelGeo(), [])
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), [])
  const tan = useMemo(() => new THREE.Vector3(), [])
  const crumbHome: [number, number, number][] = [
    [-0.1, 0.04, 0.04],
    [0.08, 0.06, 0.05],
    [-0.04, -0.04, 0.02],
    [0.12, -0.02, 0.03],
    [0.02, 0.08, 0.01],
  ]
  useFrame(() => {
    const p = phase.current
    const enter = smooth(0, BEAT.in, p)
    const bites = smooth(BEAT.in, BEAT.chewEnd, p)
    const gather = smooth(BEAT.chewEnd - 0.04, BEAT.wetEnd, p)
    const push = smooth(BEAT.wetEnd, BEAT.pushEnd, p)
    const down = smooth(BEAT.pushEnd, 0.98, p)
    const fade = 1 - smooth(0.96, 1, p)

    const chewAt = CHEW_AT
    const start = new THREE.Vector3(-1.0, 0.15, 0.12)
    if (chunk.current) {
      chunk.current.position.lerpVectors(start, chewAt, enter)
      const s = Math.max(0, 1 - bites * 1.15)
      chunk.current.scale.setScalar(s)
      chunk.current.visible = s > 0.01
      chunk.current.rotation.z = -0.45 + enter * 0.25
      chunk.current.rotation.y = 0.35
    }
    crumbs.current.forEach((m, i) => {
      if (!m) return
      const born = smooth(BEAT.in + 0.04 + i * 0.035, BEAT.in + 0.1 + i * 0.035, p)
      const show = born * (1 - gather)
      m.visible = show > 0.35
      const h = crumbHome[i]
      const jig = Math.sin(p * 80 + i * 2) * 0.014 * (1 - gather)
      m.position.set(chewAt.x + h[0] * (1 + bites * 0.6), chewAt.y + h[1] + jig, chewAt.z + h[2] + 0.04)
      m.scale.setScalar(0.58)
      m.rotation.set(0.15 * i, 0.15, i * 0.9 + bites * 0.5)
    })
    if (ball.current) {
      const b = ball.current
      b.visible = gather > 0.01 && fade > 0.01
      b.scale.setScalar(gather * fade)
      if (down <= 0) {
        b.position.lerpVectors(chewAt, THROAT_START, push)
        b.position.y += Math.sin(push * Math.PI) * 0.05
        b.position.z = 0.1
      } else {
        throat.getPointAt(Math.min(0.999, down), b.position)
        b.position.z = 0.04
      }
    }
    if (ring.current) {
      ring.current.visible = down > 0.02 && down < 0.98
      const u = Math.max(0, down - 0.09)
      throat.getPointAt(Math.min(0.999, u), ring.current.position)
      throat.getTangentAt(Math.min(0.999, u), tan)
      ring.current.quaternion.setFromUnitVectors(up, tan)
    }
  })
  return (
    <group>
      <group ref={chunk}>
        <AppleChunk flesh={flesh} peel={peel} seed />
      </group>
      {crumbHome.map((_, i) => (
        <group key={i} ref={(g) => (crumbs.current[i] = g)}>
          <AppleChunk flesh={flesh} peel={peel} />
        </group>
      ))}
      <group ref={ball}>
        {[
          [0.0, 0.0, 0.0, 0.2, 0.32],
          [0.028, 0.012, 0.012, -0.7, 0.28],
          [-0.026, 0.01, 0.01, 0.9, 0.27],
          [0.01, -0.022, 0.014, 1.4, 0.26],
          [-0.012, 0.024, -0.008, -1.2, 0.25],
        ].map(([x, y, z, r, s], i) => (
          <group key={i} position={[x, y, z]} rotation={[0.3 * i, 0.2, r]} scale={s}>
            <AppleChunk flesh={flesh} peel={peel} />
          </group>
        ))}
        <mesh position={[0.006, -0.004, 0.01]} scale={[0.042, 0.03, 0.032]} rotation={[0.2, 0.4, 0.3]} material={toon('#f0c878', { roughness: 0.5 })}>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      </group>
      <mesh ref={ring} material={toon('#e0607f', { roughness: 0.3 })}>
        <torusGeometry args={[0.085, 0.022, 10, 28]} />
      </mesh>
    </group>
  )
}

function Lip({ lower }: { lower?: boolean }) {
  return (
    <mesh position={lower ? [-0.7, -0.02, 0.02] : [-0.7, 0.33, 0.02]} scale={[0.085, 0.075, 0.19]} rotation={[0, 0, lower ? -0.3 : 0.3]} material={toon(LIP)}>
      <sphereGeometry args={[1, 16, 10]} />
    </mesh>
  )
}

/** One mouth, cut open from the side: lips, teeth on pink gums, the tongue, spit, and the throat. */
function MouthCut({ onPart }: { onPart?: (s: Stage) => void }) {
  const go = (s: Stage) => onPart?.(s)
  const jaw = useRef<THREE.Group>(null!)
  const phase = useRef(0)
  const spitOn = useRef(0)
  useFrame(({ clock }) => {
    const p = (clock.elapsedTime / LOOP) % 1
    phase.current = p
    if (jaw.current) jaw.current.rotation.z = jawOpen(p)
    spitOn.current = smooth(BEAT.chewEnd - 0.12, BEAT.chewEnd, p) * (1 - smooth(BEAT.wetEnd, BEAT.wetEnd + 0.05, p))
  })
  return (
    <group>
      <mesh position={[-0.2, 0.12, -0.24]} scale={[0.66, 0.32, 1]} material={CAVITY}>
        <circleGeometry args={[1, 48]} />
      </mesh>
      <Gum pts={[[-0.62, 0.3, 0], [-0.25, 0.33, 0], [0.2, 0.3, 0]]} r={0.07} />
      <ToothRow y={0.225} flip onTap={() => go('teeth')} />
      <group position={HINGE} ref={jaw}>
        <group position={[-HINGE[0], -HINGE[1], -HINGE[2]]}>
          <mesh position={[-0.2, -0.04, -0.22]} scale={[0.62, 0.14, 1]} material={CAVITY}>
            <circleGeometry args={[1, 48]} />
          </mesh>
          <Gum pts={[[-0.62, 0.0, 0], [-0.25, -0.03, 0], [0.2, 0.0, 0]]} r={0.07} />
          <ToothRow y={0.075} flip={false} onTap={() => go('teeth')} />
          <Lip lower />
          <Tongue phase={phase} onTap={() => go('tongue')} />
          <Clickable onTap={() => go('spit')}>
            <mesh position={SPIT_PTS[0]} scale={[0.035, 0.025, 0.03]} material={toon('#8fd8ff', { roughness: 0.1 })}>
              <sphereGeometry args={[1, 14, 10]} />
            </mesh>
            <Trail pts={SPIT_PTS} r={0.014} seg={24} color="#5cc4ff" core="#e6f7ff" speed={0.9} count={3} tail={3} base={0.12} on={spitOn} />
          </Clickable>
        </group>
      </group>
      <Lip />
      <Clickable onTap={() => go('swallow')}>
        <Tube pts={THROAT_PTS} r={0.085} seg={24} radial={14} mat={THROAT_OUT} />
        <Tube pts={THROAT_PTS} r={0.083} seg={24} radial={14} mat={THROAT_IN} />
      </Clickable>
      <Bite phase={phase} />
    </group>
  )
}

const CAVITY = new THREE.MeshBasicMaterial({ color: '#a8355a' })

/** The throat is cut open down the front, so the bite shows sliding down inside it. */
const THROAT_CUT = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 0.0)]
const THROAT_OUT = toon(THROAT, { clippingPlanes: THROAT_CUT, side: THREE.FrontSide })
const THROAT_IN = toon('#c94f72', { clippingPlanes: THROAT_CUT, side: THREE.BackSide, roughness: 0.5 })

/** The same kid, cropped to the smile. */
export function MouthStage({ onPart }: { onPart: (s: Stage) => void }) {
  const { scene } = useGLTF('/models/kid-shell.glb')
  const fitted = useMemo(() => {
    const root = scene.clone(true)
    root.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.castShadow = true
      mesh.frustumCulled = false
    })
    const size = new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3())
    root.scale.setScalar(2.55 / Math.max(size.y, 0.001))
    const box = new THREE.Box3().setFromObject(root)
    root.position.set(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2)
    dressFace(root)
    return root
  }, [scene])
  const live = useRef<THREE.Group>(null!)
  useFrame(() => {
    if (live.current) syncFaceLook(live.current)
  })
  return (
    <group ref={live} position={[0, -HEAD_Y, 0]}>
      <primitive
        object={fitted}
        onClick={(e: { stopPropagation: () => void; nativeEvent: MouseEvent }) => {
          if (e.nativeEvent.button !== 0) return
          e.stopPropagation()
          onPart('chew')
        }}
      />
      <LivingFace close />
      <Pin at={[0.02, 2.175, 0.28]} label="The teeth" side="left" tone="orange" len={48} onTap={() => onPart('teeth')} />
      <Pin at={[0.06, 2.17, 0.26]} label="Look inside" side="right" tone="orange" len={18} onTap={() => onPart('chew')} />
    </group>
  )
}

export function ChewStage({ onPart }: { onPart: (s: Stage) => void }) {
  return (
    <group>
      <MouthCut onPart={onPart} />
      <Pin at={[-0.34, 0.25, 0.06]} label="The teeth" side="left" tone="orange" len={60} onTap={() => onPart('teeth')} />
      <Pin at={[0.08, 0.04, 0.2]} label="The tongue" side="right" tone="orange" len={30} onTap={() => onPart('tongue')} />
      <Pin at={[-0.4, -0.06, 0.2]} label="Spit" side="left" tone="orange" len={40} onTap={() => onPart('spit')} />
      <Pin at={[0.55, -0.45, 0.1]} label="Swallow" side="right" tone="orange" len={22} onTap={() => onPart('swallow')} />
    </group>
  )
}

export function MouthFocus({ part }: { part: Extract<Stage, 'teeth' | 'tongue' | 'spit' | 'swallow'> }) {
  void part
  return <MouthCut />
}
