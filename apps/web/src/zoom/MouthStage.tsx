import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { Clickable, Pin, Trail, Tube, ballGeo, curve, mergeParts, toon } from './kit'
import { Crumb, FreshBite, SoftBite } from './Food'
import { playAppleBite } from '../audio'
import { useVoice } from '../narration'
import { useZoom, type Stage } from './zoomStore'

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
const CHEW_AT = new THREE.Vector3(-0.245, 0.104, 0.173)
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
  return OPEN * (1 - 0.65 * smooth(BEAT.chewEnd, BEAT.chewEnd + 0.06, p))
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
      if (t.kind === 'back') for (const s of [-1, 1]) tooth.push(ballGeo([s * 0.03, -0.052, 0], [0.037, 0.023, 0.048], [10, 6]))
      for (const g of tooth) {
        if (!flip) g.rotateZ(Math.PI)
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
    const chew = p > BEAT.in && p < BEAT.chewEnd ? Math.sin((p-0.19)*Math.PI*16) * 0.21 : 0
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

// The jaw closes on a single piece. The first closing stroke splits it.
// Later strokes leave smaller fragments which collect into one soft bite.
const fragments: [number,number,number,number][] = [
  [-0.117,0.014,0.038,-0.32],[-0.044,0.007,0.046,0.45],
  [0.03,0.018,0.041,-0.26],[0.1,0.012,0.034,0.83],
  [-0.083,-0.009,0.021,0.41],[0.056,-0.012,0.022,0.55],
  [0.002,-0.016,0.018,0.1],
]
function Bite({ phase }: { phase: { current: number } }) {
  const isBean = useZoom(s => s.food === 'bean')
  const lastBite = useRef(0)
  const fresh = useRef<THREE.Group>(null!)
  const crumbs = useRef<THREE.Group>(null!)
  const soft = useRef<THREE.Group>(null!)
  const ring = useRef<THREE.Mesh>(null!)
  const throat = useMemo(() => curve(THROAT_PTS), [])
  const front = useMemo(() => new THREE.Vector3(0,0,1), [])
  const tangent = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    const p = phase.current
    const enter = smooth(0.01, BEAT.in, p)
    const open = jawOpen(p) / OPEN
    const split = smooth(0.162,0.199,p)
    const { action, path, tour } = useZoom.getState()
    // Play just once at the point of contact, even if the animation loops.
    if (path.at(-1) === 'chew' && action !== lastBite.current && p >= 0.162 && p < 0.22) {
      lastBite.current = action
      const { muted, playing } = useVoice.getState()
      if (!tour && !isBean && !muted && !playing) playAppleBite()
    }
    const gather = smooth(0.465,0.588,p)
    const push = smooth(BEAT.wetEnd, BEAT.pushEnd, p)
    const down = smooth(BEAT.pushEnd, 0.98, p)
    const fade = 1 - smooth(0.954,1,p)
    const x = -0.88 + enter * 0.601
    const y = 0.134 - 0.084*open
    const size = (isBean ? 0.112 : 0.151) * (1-split)
    const bite = fresh.current
    bite.visible = size > 0.001
    bite.position.set(x,y,0.145)
    bite.rotation.z = 0.16-0.21*enter
    bite.scale.set(size,size*(0.35+0.65*open),size)
    const groups = crumbs.current
    groups.visible = split > 0 && gather < 1
    const sway = Math.sin((p-0.19)*Math.PI*16) * 0.042
    groups.children.forEach((m,i) => {
      const [dx,dy,r,twist] = fragments[i]
      const spread = (1-gather)*(0.74+open*0.39)
      m.position.set(-0.245 + spread*(dx + sway),y + dy*spread - 0.012,0.164 + i*0.004)
      m.rotation.z = twist + sway*4
      const scale = split*r*(1-gather)
      m.scale.set(scale,scale*(0.63+open*0.36),scale)
    })
    const b = soft.current
    b.visible = gather > 0.001 && fade > 0.001
    if (down <= 0) {
      b.position.lerpVectors(CHEW_AT, THROAT_START, push)
      b.position.y += 0.043*Math.sin(push*Math.PI)
    } else {
      throat.getPointAt(down,b.position)
      b.position.z += 0.056
    }
    const radius = gather*fade*0.078
    b.rotation.z = -Math.PI*0.5*smooth(0.715,0.81,p)
    b.scale.set(radius,radius*(0.82+0.19*push),radius)
    ring.current.visible = down > 0.025 && down < 0.99
    if (ring.current.visible) {
      const u = Math.max(0,down-0.108)
      throat.getPointAt(u,ring.current.position)
      ring.current.quaternion.setFromUnitVectors(front,throat.getTangentAt(u,tangent))
    }
  })
  return <group>
    <group ref={fresh}><FreshBite isBean={isBean}/></group>
    <group ref={crumbs}>{fragments.map((_,i) => <group key={i}>
      <Crumb isBean={isBean} skin={i === 4 || i === 5}/>
    </group>)}</group>
    <group ref={soft}><SoftBite isBean={isBean}/></group>
    <mesh ref={ring} material={toon('#d65673')}><torusGeometry args={[0.091,0.011,8,28]}/></mesh>
  </group>
}

function Lip({ lower }: { lower?: boolean }) {
  return (
    <mesh position={lower ? [-0.7, -0.02, 0.02] : [-0.7, 0.33, 0.02]} scale={[0.085, 0.075, 0.19]} rotation={[0, 0, lower ? -0.3 : 0.3]} material={toon(LIP)}>
      <sphereGeometry args={[1, 16, 10]} />
    </mesh>
  )
}

/** One mouth, cut open from the side: lips, teeth on pink gums, the tongue, spit, and the throat. */
function MouthCut({ onPart, part }: { onPart?: (s: Stage) => void; part?: Stage }) {
  const go = (s: Stage) => onPart ? onPart(s) : useZoom.getState().tryIt()
  const jaw = useRef<THREE.Group>(null!)
  const phase = useRef(0)
  const spitOn = useRef(0)
  const drops = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    // A close-up repeats its own action. Stay on the selected part until
    // the child or the story moves forward.
    const t = clock.elapsedTime
    const p = part === 'swallow' ? 0.59 + (t % 4.4)/4.4*0.41
      : part === 'spit' ? 0.405 + (t % 4.8)/4.8*0.19
      : part === 'tongue' ? 0.22 + (t % 4.8)/4.8*0.24
      : part === 'teeth' ? (t % 5.4)/5.4*0.46
      : (t / LOOP) % 1
    phase.current = p
    if (drops.current) {
      drops.current.children.forEach((drop, i) => {
        const u = (clock.elapsedTime * 0.78 + i / 3) % 1
        drop.position.set(-0.41 + u * 0.203, -0.05 + 0.20 * u + 0.062 * Math.sin(Math.PI * u), 0.25)
        drop.scale.setScalar(0.027 * Math.sin(u * Math.PI) ** 0.46)
      })
    }
    if (jaw.current) jaw.current.rotation.z = jawOpen(p)
    spitOn.current = smooth(BEAT.chewEnd - 0.12, BEAT.chewEnd, p) * (1 - smooth(BEAT.wetEnd, BEAT.wetEnd + 0.05, p))
  })
  return (
    <group>
      {part === 'teeth' && <>
        <Pin at={[-0.58,0.209,0.047]} side="left" label="Front teeth" railY={0.16}/>
        <Pin at={[-0.035,0.209,0.07]} side="right" label="Molars" railY={0.19}/>
      </>}
      {part === 'swallow' && <Pin at={[0.578,-0.362,0.076]} side="right" label="Food pipe" railY={0.74}/>}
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
          {!part && <>
            <Pin at={[0.08,0.013,0.226]} label="Tongue" side="right" railY={0.34} tone="orange" onTap={() => go('tongue')}/>
            <Pin at={[-0.4,-0.06,0.23]} label="Saliva" side="left" railY={0.63} tone="blue" onTap={() => go('spit')}/>
          </>}
          {part === 'tongue' && <Pin at={[-0.215,0.008,0.234]} side="right" label="Tongue" railY={0.81} tone="red"/>}
          {part === 'spit' && <Pin at={[-0.4,-0.06,0.23]} label="Saliva" side="left" railY={0.78} tone="blue"/>}
          <Tongue phase={phase} onTap={() => go('tongue')} />
          <Clickable onTap={() => go('spit')}>
            <mesh position={SPIT_PTS[0]} scale={[0.035, 0.025, 0.03]} material={toon('#8fd8ff', { roughness: 0.1 })}>
              <sphereGeometry args={[1, 14, 10]} />
            </mesh>
            {part === 'spit' && (
              <group ref={drops}>
                {[0, 1, 2].map(i => (
                  <mesh key={i} material={toon('#37beff', { roughness: 0.1 })}>
                    <sphereGeometry args={[1, 16, 10]} />
                  </mesh>
                ))}
              </group>
            )}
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

export function ChewStage({ onPart }: { onPart: (s: Stage) => void }) {
  return (
    <group>
      <MouthCut onPart={onPart} />
      <Pin at={[-0.34, 0.25, 0.06]} label="Teeth" side="left" tone="orange" railY={0.19} onTap={() => onPart('teeth')} />
      <Pin at={[0.55, -0.45, 0.1]} label="Swallow" side="right" tone="orange" railY={0.88} onTap={() => onPart('swallow')} />
    </group>
  )
}

export function MouthFocus({ part }: { part: Extract<Stage, 'teeth' | 'tongue' | 'spit' | 'swallow'> }) {
  return <MouthCut part={part} />
}
