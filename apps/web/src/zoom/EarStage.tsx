import * as THREE from 'three'
import type { Mesh } from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clickable, Pin, Rod, Tube, toon } from './kit'
import { SKIN } from './ChestStage'
import type { Stage } from './zoomStore'

const CANAL = '#e8a294'
const DRUM = '#f7c8cc'
const GOLD = '#ffd15a'
const COCH = '#e25d86'
const NERVE = '#ffc94d'
const CAVE = '#f4b7b4'
const SKULL = '#f4ead6'

const HELIX: [number, number, number][] = [
  [-0.72, -0.48, 0.1],
  [-1.02, -0.28, 0.12],
  [-1.18, 0.05, 0.12],
  [-1.02, 0.36, 0.1],
  [-0.7, 0.42, 0.08],
  [-0.52, 0.16, 0.1],
]
const CANAL_PTS: [number, number, number][] = [
  [-0.62, 0.06, 0.12],
  [-0.4, 0.02, 0.1],
  [-0.2, 0.0, 0.08],
]
const COCHLEA: [number, number, number][] = Array.from({ length: 28 }, (_, i) => {
  const t = i / 27
  const a = t * Math.PI * 2 * 2.25
  const rad = 0.05 + t * 0.28
  return [0.72 + Math.cos(a) * rad, -0.02 + Math.sin(a) * rad * 0.9, 0.1] as [number, number, number]
})
/** Outer coil first, then inward, so sound winds through the snail and leaves on the nerve. */
const SNAIL: [number, number, number][] = COCHLEA.filter((_, i) => i % 2 === 0)
  .reverse()
  .map(([x, y, z]) => [x, y, z + 0.1])
/** Canal, eardrum, three bones, through the cochlea, then along the hearing nerve. */
const SOUND: [number, number, number][] = [
  [-1.45, 0.2, 0.42],
  [-0.9, 0.1, 0.28],
  [-0.45, 0.03, 0.22],
  [-0.14, 0.02, 0.24],
  [0.1, 0.1, 0.22],
  [0.34, 0.06, 0.22],
  [0.52, 0.18, 0.22],
  ...SNAIL,
  [0.92, 0.14, 0.24],
  [1.14, 0.3, 0.24],
  [1.36, 0.42, 0.22],
]

/** Stage: ear cross-section. Sound comes in from the left, through the drum and tiny bones, into the snail. */
export function EarStage({ onPart }: { onPart: (s: Stage) => void }) {
  const drum = useRef<Mesh>(null!)
  const bones = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const w = Math.sin(clock.elapsedTime * 4.5)
    if (drum.current) {
      drum.current.position.z = 0.07 + w * 0.04
      drum.current.rotation.y = 0.4 + w * 0.18
    }
    if (bones.current) bones.current.rotation.z = w * 0.22
  })
  return (
    <group position={[0.05, 0.02, 0]}>
      <Tube pts={HELIX} r={0.08} color={SKIN} radial={5} seg={18} />
      <mesh position={[-0.74, -0.52, 0.08]} material={toon('#f0b89a')}>
        <icosahedronGeometry args={[0.12, 1]} />
      </mesh>
      <Clickable onTap={() => onPart('canal')}>
        <Tube pts={CANAL_PTS} r={0.09} color={CANAL} radial={6} seg={10} />
      </Clickable>

      <Clickable onTap={() => onPart('eardrum')}>
        <mesh ref={drum} position={[-0.12, 0.0, 0.1]} material={toon(DRUM)}>
          <circleGeometry args={[0.15, 14]} />
        </mesh>
        <mesh position={[-0.12, 0.0, 0.09]} material={toon('#e89aa0')}>
          <ringGeometry args={[0.12, 0.16, 14]} />
        </mesh>
      </Clickable>

      <mesh position={[0.16, 0.16, 0.02]} material={toon(CAVE)}>
        <boxGeometry args={[0.42, 0.05, 0.18]} />
      </mesh>
      <mesh position={[0.16, -0.16, 0.02]} material={toon(CAVE)}>
        <boxGeometry args={[0.42, 0.05, 0.18]} />
      </mesh>

      <Clickable onTap={() => onPart('ossicles')}>
        <group ref={bones}>
          <Rod a={[-0.06, 0.02, 0.1]} b={[0.08, 0.1, 0.1]} r={0.026} color={GOLD} radial={5} />
          <mesh position={[0.09, 0.12, 0.1]} material={toon(GOLD)}>
            <icosahedronGeometry args={[0.042, 0]} />
          </mesh>
          <Rod a={[0.08, 0.1, 0.1]} b={[0.22, 0.02, 0.09]} r={0.022} color={GOLD} radial={5} />
          <Rod a={[0.2, 0.0, 0.12]} b={[0.34, 0.06, 0.1]} r={0.014} color="#ffe08a" radial={4} />
          <Rod a={[0.2, 0.0, 0.06]} b={[0.34, 0.06, 0.1]} r={0.014} color="#ffe08a" radial={4} />
          <mesh position={[0.35, 0.06, 0.1]} material={toon('#ffe08a')}>
            <boxGeometry args={[0.02, 0.06, 0.06]} />
          </mesh>
        </group>
      </Clickable>

      <mesh position={[0.72, -0.02, -0.08]} scale={[0.46, 0.4, 0.08]} material={toon(SKULL)}>
        <circleGeometry args={[1, 14]} />
      </mesh>
      <Clickable onTap={() => onPart('cochlea')}>
        <Tube pts={COCHLEA} r={0.05} color={COCH} radial={5} seg={56} />
      </Clickable>
      <Clickable onTap={() => onPart('nerve')}>
        <Tube pts={[[0.78, 0.02, 0.12], [1.0, 0.22, 0.12], [1.28, 0.36, 0.1]]} r={0.038} color={NERVE} radial={5} seg={12} />
      </Clickable>

      <SoundRide pts={SOUND} />

      <Pin at={[-0.55, 0.28, 0.14]} label="Ear canal" side="left" tone="orange" len={36} onTap={() => onPart('canal')} />
      <Pin at={[-0.12, 0.0, 0.16]} label="Eardrum" side="left" tone="orange" len={40} onTap={() => onPart('eardrum')} />
      <Pin at={[0.12, 0.08, 0.14]} label="Three bones" side="right" tone="orange" len={36} onTap={() => onPart('ossicles')} />
      <Pin at={[0.55, -0.38, 0.12]} label="Cochlea" side="left" tone="orange" len={28} onTap={() => onPart('cochlea')} />
      <Pin at={[1.12, 0.38, 0.12]} label="Hearing nerve" side="left" tone="orange" len={20} onTap={() => onPart('nerve')} />
    </group>
  )
}

/** A ripple that travels the hearing path. Cyan is sound. Gold is the wobble. Yellow is the signal. */
function SoundRide({ pts }: { pts: [number, number, number][] }) {
  const count = 5
  const c = useMemo(() => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), [pts])
  const rings = useRef<(THREE.Mesh | null)[]>([])
  const mats = useMemo(
    () =>
      Array.from({ length: count }, () =>
        new THREE.MeshStandardMaterial({
          color: '#7af0ff',
          emissive: new THREE.Color('#7af0ff'),
          emissiveIntensity: 0.9,
          roughness: 0.4,
          metalness: 0,
          side: THREE.DoubleSide,
        }),
      ),
    [],
  )
  const axis = useMemo(() => new THREE.Vector3(0, 0, 1), [])
  const tan = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    rings.current.forEach((m, i) => {
      if (!m) return
      const u = (t * 0.13 + i / count) % 1
      c.getPointAt(u, m.position)
      c.getTangentAt(Math.min(u, 0.999), tan)
      if (tan.lengthSq() > 1e-8) m.quaternion.setFromUnitVectors(axis, tan.normalize())
      m.scale.setScalar(0.85 + 0.45 * (0.5 + 0.5 * Math.sin(t * 5 - u * 8)))
      const hex = u < 0.4 ? '#7af0ff' : u < 0.72 ? '#ffd36a' : '#ffe56a'
      const mat = m.material as THREE.MeshStandardMaterial
      mat.color.set(hex)
      mat.emissive.set(hex)
    })
  })
  return (
    <>
      {mats.map((mat, i) => (
        <mesh key={i} ref={(m) => (rings.current[i] = m)} material={mat}>
          <torusGeometry args={[0.11, 0.02, 6, 20]} />
        </mesh>
      ))}
    </>
  )
}

/** Ripples sitting on a path. They swell in a wave, so the snail does not fill with drops. */
function Wave({ pts, n = 8 }: { pts: [number, number, number][]; color?: string; n?: number }) {
  const c = useMemo(() => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), [pts])
  const rings = useRef<(THREE.Mesh | null)[]>([])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    rings.current.forEach((m, i) => {
      if (!m) return
      const u = i / (n - 1)
      c.getPointAt(u, m.position)
      m.position.z += 0.08
      m.scale.setScalar(0.35 + 1.05 * (0.5 + 0.5 * Math.sin(t * 3.2 - u * 9)))
    })
  })
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#fff1a8',
        emissive: new THREE.Color('#ffd36a'),
        emissiveIntensity: 0.55,
        roughness: 0.45,
        side: THREE.DoubleSide,
      }),
    [],
  )
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} ref={(m) => (rings.current[i] = m)} material={mat}>
          <torusGeometry args={[0.07, 0.012, 5, 14]} />
        </mesh>
      ))}
    </>
  )
}

function membraneGeo() {
  const g = new THREE.CircleGeometry(0.4, 28)
  const p = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const r = Math.hypot(v.x, v.y) / 0.4
    v.z = (1 - r) * 0.08
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

/**
 * Hammer, anvil, and stirrup. The pivot is where the hammer handle meets the eardrum.
 * Each bone rocks a little more than the one before it, so the chain is obvious.
 */
function BoneChain({ named = false }: { named?: boolean }) {
  const hammer = useRef<THREE.Group>(null!)
  const anvil = useRef<THREE.Group>(null!)
  const stirrup = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const w = Math.sin(clock.elapsedTime * 2.2)
    if (hammer.current) hammer.current.rotation.z = w * 0.42
    if (anvil.current) anvil.current.rotation.z = w * 0.08
    if (stirrup.current) stirrup.current.rotation.z = w * 0.14
  })
  return (
    <group ref={hammer}>
      <Rod a={[0.0, -0.02, 0.02]} b={[0.4, 0.16, 0]} r={0.04} color={GOLD} />
      <mesh position={[0.46, 0.3, 0]} rotation={[0, 0, 0.5]} material={toon(GOLD)}>
        <cylinderGeometry args={[0.11, 0.11, 0.36, 8]} />
      </mesh>
      {named ? <Pin at={[0.46, 0.3, 0.08]} label="Hammer" side="left" tone="orange" len={32} /> : null}

      <group ref={anvil} position={[0.58, 0.24, 0]}>
        <mesh position={[0.18, 0.1, 0]} material={toon('#f0c14a')}>
          <boxGeometry args={[0.5, 0.1, 0.18]} />
        </mesh>
        <mesh position={[0.16, -0.06, 0]} material={toon('#e6b43e')}>
          <boxGeometry args={[0.22, 0.16, 0.14]} />
        </mesh>
        <mesh position={[0.32, -0.12, 0]} material={toon('#f0c14a')}>
          <boxGeometry args={[0.14, 0.18, 0.12]} />
        </mesh>
        <mesh position={[-0.04, 0.24, 0]} rotation={[0, 0, 0.65]} material={toon('#e6b43e')}>
          <coneGeometry args={[0.075, 0.32, 6]} />
        </mesh>
        {named ? <Pin at={[0.18, 0.1, 0.1]} label="Anvil" side="right" tone="orange" len={28} /> : null}

        <group ref={stirrup} position={[0.34, -0.08, 0]}>
          <mesh position={[0.02, 0, 0]} material={toon('#fff6d4')}>
            <sphereGeometry args={[0.05, 8, 6]} />
          </mesh>
          <mesh position={[0.18, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={toon('#fff1c2')}>
            <torusGeometry args={[0.14, 0.03, 6, 18, Math.PI]} />
          </mesh>
          <mesh position={[0.2, 0, 0]} material={toon('#fff6d4')}>
            <boxGeometry args={[0.05, 0.32, 0.16]} />
          </mesh>
          {named ? <Pin at={[0.16, 0.02, 0.08]} label="Stirrup" side="right" tone="orange" len={32} /> : null}
        </group>
      </group>
    </group>
  )
}

/** One ear part, filling the frame, with the pieces and motion that teach it. */
export function EarFocus({ part }: { part: Extract<Stage, 'canal' | 'eardrum' | 'ossicles' | 'cochlea' | 'nerve'> }) {
  const drum = useRef<THREE.Group>(null!)
  const hairs = useRef<THREE.Group>(null!)
  const sparks = useRef<(THREE.Mesh | null)[]>([])
  const skin = useMemo(membraneGeo, [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const w = Math.sin(t * 5)
    if (drum.current) {
      drum.current.position.z = w * 0.06
      drum.current.rotation.x = w * 0.12
      drum.current.rotation.y = w * 0.08
    }
    if (hairs.current) {
      hairs.current.children.forEach((h, i) => {
        h.rotation.z = Math.sin(t * 6 - i * 0.4) * 0.45
      })
    }
    sparks.current.forEach((m, i) => {
      if (!m) return
      const u = (t * 0.35 + i / 3) % 1
      m.position.set(-0.5 + u * 1.45, -0.02 + u * 0.32 + (i - 1) * 0.12, 0.06)
      m.scale.setScalar(1)
    })
  })
  if (part === 'canal') {
    const rings = [-0.55, -0.28, -0.02, 0.24, 0.5]
    return (
      <group>
        <Tube pts={[[-1.15, -0.55, 0.05], [-1.45, -0.1, 0.08], [-1.2, 0.38, 0.06], [-0.85, 0.22, 0.04]]} r={0.09} color={SKIN} radial={6} seg={16} />
        <mesh position={[-0.95, -0.62, 0.04]} material={toon('#f0b89a')}>
          <sphereGeometry args={[0.12, 8, 6]} />
        </mesh>
        {rings.map((x) => (
          <group key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <mesh material={toon(CANAL)}>
              <torusGeometry args={[0.34, 0.055, 6, 18]} />
            </mesh>
            <mesh material={toon('#c97b78')}>
              <torusGeometry args={[0.22, 0.03, 5, 16]} />
            </mesh>
          </group>
        ))}
        <group position={[0.82, 0, 0]}>
          <group ref={drum}>
            <mesh material={toon(DRUM)}>
              <circleGeometry args={[0.2, 16]} />
            </mesh>
            <mesh material={toon('#e89aa0')}>
              <ringGeometry args={[0.16, 0.23, 16]} />
            </mesh>
          </group>
        </group>
        <SoundRide pts={[[-0.85, 0.04, 0.16], [-0.15, 0.02, 0.1], [0.45, 0.0, 0.08], [0.72, 0.0, 0.05]]} />
      </group>
    )
  }
  if (part === 'eardrum') {
    return (
      <group>
        <group ref={drum}>
          <mesh geometry={skin} material={toon(DRUM, { side: THREE.DoubleSide })} />
          <mesh material={toon('#e07d88')}>
            <ringGeometry args={[0.34, 0.44, 24]} />
          </mesh>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} position={[0, 0, 0.04]} rotation={[0, 0, (i * Math.PI) / 4]} material={toon('#f7d5d8')}>
              <boxGeometry args={[0.7, 0.03, 0.018]} />
            </mesh>
          ))}
        </group>
        <group position={[0.02, -0.04, -0.05]}>
          <BoneChain />
        </group>
        <SoundRide pts={[[-1.05, 0.22, 0.4], [-0.35, 0.06, 0.16], [0.02, 0, 0.06]]} />
      </group>
    )
  }
  if (part === 'ossicles') {
    return (
      <group>
        <mesh position={[-0.22, 0.0, 0.04]} material={toon(DRUM)}>
          <circleGeometry args={[0.32, 16]} />
        </mesh>
        <mesh position={[-0.22, 0.0, 0.03]} material={toon('#e89aa0')}>
          <ringGeometry args={[0.26, 0.34, 16]} />
        </mesh>
        <BoneChain named />
      </group>
    )
  }
  if (part === 'cochlea') {
    const spiral: [number, number, number][] = Array.from({ length: 40 }, (_, i) => {
      const u = i / 39
      const a = u * Math.PI * 2 * 2.6
      const rad = 0.16 + u * 0.7
      return [Math.cos(a) * rad, Math.sin(a) * rad * 0.82, Math.sin(u * 6) * 0.04] as [number, number, number]
    })
    return (
      <group>
        <mesh position={[0, 0, -0.06]} material={toon(SKULL)}>
          <circleGeometry args={[0.38, 16]} />
        </mesh>
        <Tube pts={spiral} r={0.11} color={COCH} radial={7} seg={80} />
        <Tube pts={spiral} r={0.045} color="#ffd0e0" radial={5} seg={80} />
        <group ref={hairs} position={[0.15, 0.05, 0.1]}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <mesh key={i} position={[i * 0.07 - 0.18, 0, 0]} material={toon('#fff4b0')}>
              <boxGeometry args={[0.02, 0.2, 0.02]} />
            </mesh>
          ))}
        </group>
        <Wave pts={spiral.filter((_, i) => i % 4 === 0)} color="#fff1a8" n={7} />
      </group>
    )
  }
  const glow = toon('#ffe27a', { emissive: new THREE.Color('#ffc94d'), emissiveIntensity: 0.6 })
  return (
    <group>
      <mesh position={[-0.85, -0.1, 0]} scale={[0.35, 0.3, 0.12]} material={toon(COCH)}>
        <torusGeometry args={[1, 0.35, 6, 12, Math.PI * 1.2]} />
      </mesh>
      {[-0.14, 0, 0.14].map((y) => (
        <Tube key={y} pts={[[-0.55, -0.06 + y, 0], [0.2, 0.06 + y * 0.45, 0], [0.9, 0.26, 0]]} r={0.038} color={NERVE} radial={5} seg={12} />
      ))}
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(m) => (sparks.current[i] = m)} material={glow}>
          <torusGeometry args={[0.045, 0.012, 5, 12]} />
        </mesh>
      ))}
      <mesh position={[1.05, 0.4, 0]} material={toon('#f58c8c')}>
        <icosahedronGeometry args={[0.16, 1]} />
      </mesh>
    </group>
  )
}
