import { Traveler } from './BloodTraveler'
import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Milo } from '../scene/Milo'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { Clickable, Pin, Trail, Tube, ballGeo, beat, mergeParts, toon, tubeGeo } from './kit'
import { ClosedHeart } from './HeartStage'
import { useZoom, type Stage } from './zoomStore'

export const SKIN = '#f3c9a8'
export const WALL = '#d4626a'
export const BONE = '#f4ead6'
const LUNG = '#ff6688'

function Rib({ y, r, rz, front, drop, side, color }: { y: number; r: number; rz: number; front: number; drop: number; side: 1 | -1; color: string }) {
  const pts = useMemo(() => {
    const out: [number, number, number][] = []
    const a0 = Math.PI * 0.9
    for (let i = 0; i <= 7; i++) {
      const a = a0 + (front - a0) * (i / 7)
      out.push([side * Math.sin(a) * r, y - drop * (i / 7) ** 1.5, Math.cos(a) * rz])
    }
    return out
  }, [y, r, rz, front, drop, side])
  return <Tube pts={pts} r={0.045} color={color} radial={5} seg={16} />
}

export function Ribs({ count = 6, top = 0.62, step = 0.2, color = BONE }: { count?: number; top?: number; step?: number; color?: string }) {
  return (
    <group>
      {Array.from({ length: count }, (_, i) => {
        const y = top - i * step
        const r = 0.8 + Math.min(i, 3) * 0.05
        const front = 0.34 + i * 0.07
        return ([-1, 1] as const).map((s) => <Rib key={i + '' + s} y={y} r={r} rz={r * 0.6} front={front} drop={0.12 + i * 0.03} side={s} color={color} />)
      })}
    </group>
  )
}

const BREATH = 1.3
/** 0 = breathed out, 1 = full breath in. */
const breathAt = (t: number) => 0.5 + 0.5 * Math.sin(t * BREATH)

/** Smooth bony arc from the spine around the side, stopping short of the front so the organs show. */
function ribArc(y: number, R: number, side: 1 | -1, cut: number, drop: number): [number, number, number][] {
  const out: [number, number, number][] = []
  const a0 = Math.PI - 0.16
  const n = 10
  for (let i = 0; i <= n; i++) {
    const u = i / n
    const a = a0 + (cut - a0) * u
    const bulge = 1 + 0.06 * Math.sin(u * Math.PI)
    out.push([side * Math.sin(a) * R * bulge, y - drop * u * u, Math.cos(a) * R * 0.62 - 0.02])
  }
  return out
}

const RIBS = [0.6, 0.42, 0.24, 0.06, -0.12, -0.3].map((y, i) => ({ y, R: 0.62 + Math.min(i, 3) * 0.045 - Math.max(0, i - 3) * 0.03, cut: 0.62 + i * 0.05, drop: 0.12 + i * 0.025 }))

function RibCage({ breath }: { breath: { current: number } }) {
  const cage = useRef<THREE.Group>(null!)
  useFrame(() => {
    const b = breath.current
    if (!cage.current) return
    cage.current.rotation.x = -0.07 * b
    cage.current.scale.set(1 + 0.089 * b, 1, 1 + 0.095 * b)
  })
  const geo = useMemo(() => {
    const parts: THREE.BufferGeometry[] = []
    for (const r of RIBS) {
      for (const side of [-1, 1] as const) {
        const pts = ribArc(r.y, r.R, side, r.cut, r.drop)
        parts.push(tubeGeo(pts, 0.04, 22, 8), ballGeo(pts[pts.length - 1], 0.04, [8, 6]))
      }
    }
    return mergeParts(parts)
  }, [])
  return (
    <group position={[0, 0, -0.32]}>
      <group ref={cage}>
        <mesh geometry={geo} position={[0, 0, 0.32]} material={toon(BONE, { roughness: 0.28 })} />
      </group>
    </group>
  )
}

function Spine() {
  const [bones, discs] = useMemo(() => {
    const b: THREE.BufferGeometry[] = []
    const d: THREE.BufferGeometry[] = []
    for (let i = 0; i < 10; i++) {
      const y = 0.84 - i * 0.165
      const g = new RoundedBoxGeometry(0.15, 0.1, 0.13, 2, 0.04)
      g.translate(0, y, 0)
      b.push(g)
      d.push(ballGeo([0, y - 0.082, 0], [0.065, 0.018, 0.06], [10, 5]))
    }
    return [mergeParts(b), mergeParts(d)]
  }, [])
  return (
    <group position={[0, 0, -0.36]}>
      <mesh geometry={bones} material={toon(BONE, { roughness: 0.3 })} />
      <mesh geometry={discs} material={toon('#9fd6ff', { roughness: 0.3 })} />
    </group>
  )
}

/** Plump lung: rounded top, wide bottom, flatter on the side that faces the heart. */
function useLungGeo(notch: number) {
  return useMemo(() => {
    const g = new THREE.SphereGeometry(1, 28, 18)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i)
      const y = p.getY(i)
      let z = p.getZ(i)
      const w = 0.72 + 0.32 * (1 - (y + 1) / 2) ** 0.6 * (y < 0.6 ? 1 : 0.6) + 0.04
      x *= w
      z *= w
      if (x > 0) x *= 1 - 0.35 * Math.exp(-((y + 0.15) ** 2) / 0.25) * notch
      p.setXYZ(i, x, y, z)
    }
    g.computeVertexNormals()
    return g
  }, [notch])
}

const TRACHEA: [number, number, number][] = [
  [0, 1.05, 0.02],
  [0, 0.78, 0.04],
  [0, 0.5, 0.06],
]
const BRONCHI: [number, number, number][][] = [
  [[0, 0.5, 0.06], [-0.14, 0.38, 0.08], [-0.3, 0.26, 0.12], [-0.38, 0.06, 0.14]],
  [[0, 0.5, 0.06], [0.14, 0.38, 0.08], [0.28, 0.24, 0.12], [0.34, 0.06, 0.14]],
]
const TWIGS: [number, number, number][][] = [
  [[-0.3, 0.26, 0.13], [-0.48, 0.2, 0.2], [-0.56, 0.04, 0.2]],
  [[-0.38, 0.06, 0.15], [-0.48, -0.12, 0.2], [-0.44, -0.26, 0.2]],
  [[-0.38, 0.06, 0.15], [-0.28, -0.14, 0.24], [-0.3, -0.3, 0.2]],
  [[0.28, 0.24, 0.13], [0.44, 0.16, 0.2], [0.5, 0.0, 0.2]],
  [[0.34, 0.06, 0.15], [0.42, -0.14, 0.2], [0.38, -0.26, 0.18]],
]

// Travel down both branches on inhale and retrace on exhale. Derive progress
// from lung inflation so a held breath actually stops air movement.
function AirDrops({ breath }: { breath: { current: number } }) {
  const group = useRef<THREE.Group>(null!)
  const paths = useMemo(() => BRONCHI.map((branch, i) => {
    const twig = TWIGS[i ? 4 : 1]
    return new THREE.CatmullRomCurve3([...TRACHEA, ...branch.slice(1), ...twig.slice(1)]
      .map(([x, y, z]) => new THREE.Vector3(x, y, z + 0.086)))
  }), [])
  useFrame(() => {
    group.current.children.forEach((dot, i) => {
      const lane = i % 2
      const progress = (breath.current + Math.floor(i / 2) / 3) % 1
      paths[lane].getPointAt(progress, dot.position)
      if (lane && progress < 0.365) dot.visible = false
      else dot.visible = true
      dot.scale.setScalar(0.044 * Math.min(1, progress * 10, (1 - progress) * 10))
    })
  })
  return (
    <group ref={group}>
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} material={toon('#1ba6f3')}>
          <sphereGeometry args={[1, 12, 8]} />
        </mesh>
      ))}
    </group>
  )
}

function Airway() {
  const [pipes, twigs, rings] = useMemo(() => {
    const ringParts = [0.98, 0.9, 0.82, 0.74, 0.66, 0.58].map((y) => {
      const g = new THREE.TorusGeometry(0.072, 0.014, 6, 18)
      g.rotateX(Math.PI / 2)
      g.translate(0, y, 0.03 + (1 - y) * 0.06)
      return g
    })
    return [
      mergeParts([tubeGeo(TRACHEA, 0.07, 12, 12), ...BRONCHI.map((p) => tubeGeo(p, 0.045, 14, 10))]),
      mergeParts(TWIGS.map((p) => tubeGeo(p, 0.022, 8, 6))),
      mergeParts(ringParts),
    ]
  }, [])
  return (
    <group>
      <mesh geometry={pipes} material={toon('#ffc4d2')} />
      <mesh geometry={twigs} material={toon('#ffd3de')} />
      <mesh geometry={rings} material={toon('#ffe2ea', { roughness: 0.3 })} />
    </group>
  )
}

/** The dome under the lungs. It pulls down to breathe in, and that is what fills the lungs. */
function Diaphragm({ breath }: { breath: { current: number } }) {
  const g = useRef<THREE.Group>(null!)
  useFrame(() => {
    if (!g.current) return
    const b = breath.current
    g.current.position.y = -0.56 - 0.145 * b
    g.current.scale.y = 1 - 0.57 * b
  })
  return (
    <group ref={g} position={[0, -0.5, 0]}>
      <mesh scale={[0.64, 0.3, 0.42]} material={toon('#ff5f73', { roughness: 0.3 })}>
        <sphereGeometry args={[1, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
    </group>
  )
}

/** One chest, cut open: spine and ribs around plump lungs, the airway branching in, the heart in front. */
export function ChestCut({ onPart, focus }: { onPart?: (s: Stage) => void; focus?: 'lungs' | 'ribs' | 'airway' | 'diaphragm' }) {
  const go = (s: Stage) => onPart ? onPart(s) : useZoom.getState().tryIt()
  const lungs = useRef<(THREE.Group | null)[]>([])
  const breath = useRef(0)
  const airDir = useRef(1)
  const moving = useRef(1)
  const heart = useRef<THREE.Group>(null!)
  const leftGeo = useLungGeo(1)
  const rightGeo = useLungGeo(0.3)
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    const action = useZoom.getState().action
    const b = action ? THREE.MathUtils.damp(breath.current, action % 2, 2.7, dt) : breathAt(t)
    airDir.current = b >= breath.current ? 1 : -1
    moving.current = Math.min(1, Math.abs(b - breath.current) / Math.max(0.00001, dt) * 3)
    breath.current = b
    lungs.current.forEach((l) => l?.scale.set(1 + 0.14 * b, 1 + 0.17 * b, 1 + 0.12 * b))
    if (heart.current) heart.current.scale.setScalar(0.27 * (1 + 0.07 * beat(t)))
  })
  const lungMat = toon(LUNG, { roughness: 0.55, emissiveIntensity: 0.16,
    ...(focus === 'lungs' ? { opacity: 0.64, transparent: true, depthWrite: false, side: THREE.DoubleSide } : {}),
  })
  const ribs = !focus || focus === 'ribs'
  return (
    <group>
      {ribs && <Spine />}
      {focus !== 'airway' && <Clickable onTap={() => go(focus === 'lungs' ? 'airSacs' : 'lungs')}>
        <group ref={(g) => (lungs.current[0] = g)} position={[0.38, 0.02, 0.06]}>
          <mesh geometry={leftGeo} scale={[-0.3, 0.46, 0.27]} position={[0, -0.04, 0]} material={lungMat} />
        </group>
        <group ref={(g) => (lungs.current[1] = g)} position={[-0.4, 0.04, 0.06]}>
          <mesh geometry={rightGeo} scale={[0.33, 0.47, 0.28]} position={[0, -0.04, 0]} material={lungMat} />
        </group>
      </Clickable>}
      <Clickable onTap={() => go(focus === 'lungs' ? 'airway' : 'lungs')}>
        <Airway />
        {(focus === 'airway' || focus === 'lungs') && <AirDrops breath={breath} />}
        {focus !== 'airway' && focus !== 'lungs' && BRONCHI.map((b, i) => (
          <Trail key={i} pts={[...TRACHEA, ...b.slice(1)]} on={moving} r={0.032} seg={32} color="#0ba2e4" core="#ffffff" speed={0.45} count={3} tail={5} base={0.0} dir={airDir} xray />
        ))}
      </Clickable>
      {focus !== 'airway' && <Clickable onTap={() => go('diaphragm')}><Diaphragm breath={breath} /></Clickable>}
      {ribs && <Clickable onTap={() => go('ribs')}>
        <RibCage breath={breath} />
      </Clickable>}
      {!focus && <Clickable onTap={() => go('heart')}>
        <group ref={heart} position={[0.12, -0.1, 0.3]} rotation={[0, 0, -0.25]} scale={0.27}>
          <ClosedHeart />
        </group>
      </Clickable>}
    </group>
  )
}

/** The same kid, cropped to the chest. */
export function ChestStage() {
  const { into, open } = useZoom.getState()
  // A neighbouring region replaces Chest. Organ details go one layer deeper.
  const switchRegion = (part: Stage) => {
    const parent = useZoom.getState().path.slice(0, -1)
    open([...parent, part])
  }
  const pick = (part: Stage) => {
    if (part === 'chest') into('breathe')
    else switchRegion(part)
  }
  return (
    <group>
      <Milo onTap={pick} />
      <Pin at={[-0.26, 2.35, 0.15]} label="Head" icon="head" side="left" railY={0.21} onTap={() => pick('head')} />
      <Pin at={[0.313, 1.836, 0.06]} label="Arms" icon="arm" side="right" railY={0.4} tone="orange" onTap={() => pick('arm')} />
      <Pin at={[-0.12, 1.81, 0.2]} label="Lungs" icon="chest" side="left" railY={0.47} onTap={() => into('lungs')} />
      <Pin at={[0.076, 1.72, 0.23]} label="Heart" icon="heart" side="right" railY={0.61} tone="red" onTap={() => into('heart')} />
      <Pin at={[-0.18, 1.61, 0.16]} label="Ribs" side="left" railY={0.66} tone="blue" onTap={() => into('ribs')} />
      <Pin at={[0.06, 1.33, 0.19]} label="Tummy" icon="tummy" side="right" railY={0.85} tone="orange" onTap={() => pick('tummy')} />
    </group>
  )
}

export function BreatheStage({ onPart }: { onPart: (s: Stage) => void }) {
  return (
    <group>
      <ChestCut onPart={onPart} />
      <Pin at={[0, -0.5, 0.26]} label="Diaphragm" side="right" railY={0.84} onTap={() => onPart('diaphragm')} />
      <Pin at={[-0.64, 0.36, 0.1]} label="The ribs" side="left" tone="orange" len={28} onTap={() => onPart('ribs')} />
      <Pin at={[-0.5, -0.12, 0.2]} label="The lungs" side="left" tone="orange" len={34} onTap={() => onPart('lungs')} />
      <Pin at={[0.24, -0.12, 0.42]} label="The heart" side="right" tone="orange" len={40} onTap={() => onPart('heart')} />
    </group>
  )
}

export function ChestFocus({ part }: { part: Extract<Stage, 'ribs' | 'lungs' | 'airway' | 'diaphragm'> }) {
  const into = useZoom(s => s.into)
  if (part === 'lungs') return (
    <group>
      <ChestCut focus="lungs" onPart={into} />
      <Traveler points={[[-0.04,0.06,0.31],[-0.24,0.2,0.32],[-0.45,0.283,0.36],
        [-0.601,0.104,0.35],[-0.52,-0.139,0.36],[-0.3,-0.259,0.36],[0.02,-0.136,0.411]]}
        radius={0.084} duration={5.1}/>
      <Pin at={[0, 0.68, 0.08]} label="Windpipe" side="left" railY={0.2} onTap={() => into('airway')} />
      <Pin at={[0.45, -0.19, 0.28]} label="Air sacs" side="right" railY={0.72} tone="orange" onTap={() => into('airSacs')} />
      <Pin at={[0, -0.52, 0.21]} label="Diaphragm" side="left" railY={0.84} onTap={() => into('diaphragm')} />
    </group>
  )
  return <ChestCut focus={part} />
}
