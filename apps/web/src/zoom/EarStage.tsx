import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clickable, NerveZap, Pin, Rod, Tube, WaveRibbon, brainGeo, toon } from './kit'
import { SKIN } from './ChestStage'
import type { Stage } from './zoomStore'

const CANAL = '#e8a294'
const DRUM = '#f7c8cc'
const GOLD = '#ffd15a'
const COCH = '#e25d86'
const NERVE = '#ffc94d'
const SKULL = '#f4ead6'

const COCHLEA: [number, number, number][] = Array.from({ length: 40 }, (_, i) => {
  const t = i / 39
  const a = t * Math.PI * 2 * 2.25
  const rad = 0.05 + t * 0.28
  return [0.72 + Math.cos(a) * rad, -0.02 + Math.sin(a) * rad * 0.9, 0.1] as [number, number, number]
})
/** From the stirrup, around the snail from the outside in. */
const SNAIL_WAVE: [number, number, number][] = [[0.38, 0.06, 0.16], [0.52, 0.12, 0.16], ...COCHLEA.slice().reverse().filter((_, i) => i % 2 === 0).map(([x, y, z]) => [x, y, z + 0.06] as [number, number, number])]
const AIR_WAVE: [number, number, number][] = [[-1.55, 0.22, 0.26], [-1.1, 0.1, 0.18], [-0.75, 0.02, 0.12], [-0.45, 0.0, 0.1], [-0.2, 0.0, 0.1]]
const NERVE_PTS: [number, number, number][] = [[0.74, -0.02, 0.12], [0.95, 0.16, 0.12], [1.15, 0.3, 0.11], [1.36, 0.42, 0.1]]

/** Rounded outer ear: a soft bean with a hollow bowl and a rolled rim. */
function OuterEarShape() {
  const geo = useMemo(() => {
    const sh = new THREE.Shape()
    sh.absellipse(0, 0, 0.3, 0.5, 0, Math.PI * 2, false, 0)
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 5, curveSegments: 40 })
    g.computeVertexNormals()
    return g
  }, [])
  const rim = useMemo(() => {
    const pts: [number, number, number][] = []
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI * 0.55 + (i / 24) * Math.PI * 1.25
      pts.push([Math.cos(a) * 0.22, Math.sin(a) * 0.38 + 0.04, 0.1])
    }
    return pts
  }, [])
  return (
    <group>
      <mesh geometry={geo} material={toon(SKIN, { roughness: 0.45 })} />
      <Tube pts={rim} r={0.035} color="#f8cdb2" radial={10} seg={30} />
      <mesh position={[0.08, -0.06, 0.08]} scale={[0.13, 0.17, 0.04]} material={toon('#dc8d7c', { roughness: 0.6 })}>
        <sphereGeometry args={[1, 20, 14]} />
      </mesh>
      <mesh position={[0.04, -0.47, 0.04]} scale={[0.12, 0.1, 0.07]} material={toon(SKIN)}>
        <sphereGeometry args={[1, 16, 12]} />
      </mesh>
    </group>
  )
}

/** Hammer, anvil, stirrup as small shaped bones, not blobs. */
function TinyBones() {
  return (
    <group>
      <mesh position={[-0.06, 0.02, 0.12]} rotation={[0, 0, -0.95]} material={toon(GOLD, { roughness: 0.28 })}>
        <capsuleGeometry args={[0.022, 0.15, 6, 12]} />
      </mesh>
      <mesh position={[0.06, 0.14, 0.12]} scale={[0.058, 0.062, 0.05]} material={toon(GOLD, { roughness: 0.28 })}>
        <sphereGeometry args={[1, 18, 14]} />
      </mesh>
      <mesh position={[0.16, 0.13, 0.12]} rotation={[0, 0, 0.2]} scale={[0.074, 0.05, 0.044]} material={toon('#f0c14a', { roughness: 0.28 })}>
        <sphereGeometry args={[1, 18, 14]} />
      </mesh>
      <mesh position={[0.22, 0.05, 0.12]} rotation={[0, 0, 0.45]} material={toon('#f0c14a')}>
        <capsuleGeometry args={[0.016, 0.07, 6, 10]} />
      </mesh>
      <mesh position={[0.14, 0.2, 0.12]} rotation={[0, 0, 0.7]} material={toon('#e6b43e')}>
        <capsuleGeometry args={[0.014, 0.06, 6, 10]} />
      </mesh>
      <mesh position={[0.3, 0.04, 0.12]} material={toon('#fff6d4')}>
        <sphereGeometry args={[0.024, 14, 10]} />
      </mesh>
      <mesh position={[0.38, 0.04, 0.12]} rotation={[0, 0, -Math.PI / 2]} material={toon('#fff1c2', { roughness: 0.28 })}>
        <torusGeometry args={[0.058, 0.014, 10, 22, Math.PI]} />
      </mesh>
      <mesh position={[0.38, 0.04, 0.12]} scale={[0.018, 0.062, 0.04]} material={toon('#fff6d4')}>
        <sphereGeometry args={[1, 14, 10]} />
      </mesh>
    </group>
  )
}

/** Balance loops on top of the snail. */
function BalanceLoops() {
  const m = toon('#b9a2ff', { roughness: 0.3 })
  return (
    <group position={[0.5, 0.3, 0.02]} rotation={[0.5, -0.6, 0.2]}>
      <mesh position={[0, 0.1, 0]} material={m}>
        <torusGeometry args={[0.09, 0.02, 10, 28]} />
      </mesh>
      <mesh position={[0.1, 0.06, 0]} rotation={[0, Math.PI / 2, 0]} material={m}>
        <torusGeometry args={[0.085, 0.02, 10, 28]} />
      </mesh>
      <mesh position={[0.02, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]} material={m}>
        <torusGeometry args={[0.08, 0.02, 10, 28]} />
      </mesh>
    </group>
  )
}

/** Stage: ear cross-section. A sound wave rolls into the canal, wobbles the drum and the tiny bones, rolls round the snail, then zaps up the nerve. */
export function EarStage({ onPart }: { onPart: (s: Stage) => void }) {
  const drum = useRef<THREE.Group>(null!)
  const bones = useRef<THREE.Group>(null!)
  const brain = useMemo(brainGeo, [])
  useFrame(({ clock }) => {
    const w = Math.sin(clock.elapsedTime * 9)
    if (drum.current) drum.current.scale.x = 1 + w * 0.6
    if (bones.current) bones.current.rotation.z = w * 0.06
  })
  return (
    <group position={[0.05, 0.02, 0]}>
      <group position={[-0.98, 0.0, 0.0]} rotation={[0, 0.35, -0.12]}>
        <OuterEarShape />
      </group>
      <Clickable onTap={() => onPart('canal')}>
        <Tube pts={[[-0.86, 0.0, 0.08], [-0.55, 0.0, 0.08], [-0.2, 0.0, 0.08]]} r={0.085} color={CANAL} radial={16} seg={16} />
      </Clickable>
      <Clickable onTap={() => onPart('eardrum')}>
        <group ref={drum} position={[-0.17, 0.0, 0.08]}>
          <mesh scale={[0.02, 0.15, 0.15]} material={toon(DRUM, { roughness: 0.25 })}>
            <sphereGeometry args={[1, 20, 16]} />
          </mesh>
        </group>
      </Clickable>
      <mesh position={[0.17, 0.04, -0.06]} scale={[0.3, 0.22, 1]} material={CAVE_MAT}>
        <circleGeometry args={[1, 40]} />
      </mesh>
      <Clickable onTap={() => onPart('ossicles')}>
        <group ref={bones}>
          <TinyBones />
        </group>
      </Clickable>
      <mesh position={[0.72, -0.02, -0.06]} scale={[0.44, 0.4, 0.05]} material={toon(SKULL, { roughness: 0.5 })}>
        <sphereGeometry args={[1, 28, 16]} />
      </mesh>
      <BalanceLoops />
      <Clickable onTap={() => onPart('cochlea')}>
        <Tube pts={COCHLEA} r={0.055} color={COCH} radial={14} seg={120} />
      </Clickable>
      <Clickable onTap={() => onPart('nerve')}>
        <Tube pts={NERVE_PTS} r={0.036} color={NERVE} radial={12} seg={24} />
        <mesh geometry={brain} position={[1.46, 0.48, 0.06]} scale={[0.12, 0.1, 0.1]} material={toon('#ff93b0')} />
      </Clickable>

      <WaveRibbon pts={AIR_WAVE} amp={0.06} waves={4.5} speed={1.1} />
      <WaveRibbon pts={SNAIL_WAVE} amp={0.022} waves={8} speed={1.1} color="#22c3ff" core="#ffffff" width={0.01} />
      <NerveZap pts={NERVE_PTS.concat([[1.44, 0.46, 0.1]])} r={0.04} />

      <Pin at={[-0.58, 0, 0.165]} label="Ear canal" side="left" railY={0.42} tone="orange" len={60} onTap={() => onPart('canal')} />
      <Pin at={[-0.17, -0.044, 0.14]} label="Eardrum" side="left" railY={0.65} tone="orange" len={50} onTap={() => onPart('eardrum')} />
      <Pin at={[0.15, 0.12, 0.14]} label="Three bones" side="right" tone="orange" len={36} onTap={() => onPart('ossicles')} />
      <Pin at={COCHLEA[30]} label="Cochlea" side="right" tone="orange" len={40} onTap={() => onPart('cochlea')} />
      <Pin at={[1.1, 0.27, 0.12]} label="Hearing nerve" side="right" tone="orange" len={24} onTap={() => onPart('nerve')} />
    </group>
  )
}

const CAVE_MAT = new THREE.MeshBasicMaterial({ color: '#ffd9dd' })
const COCH_NERVE: [number, number, number][] = [[0.0, 0.0, 0.14], [0.45, 0.1, 0.3], [1.0, 0.35, 0.3], [1.5, 0.5, 0.25]]
const CANAL_CUT = [new THREE.Plane(new THREE.Vector3(0, 0, -1), -0.02)]
const CANAL_OUT = toon(CANAL, { clippingPlanes: CANAL_CUT, side: THREE.FrontSide })
const CANAL_IN = toon('#f2b3a8', { clippingPlanes: CANAL_CUT, side: THREE.BackSide, roughness: 0.55 })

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
      <Rod a={[0.0, -0.02, 0.02]} b={[0.38, 0.2, 0]} r={0.045} color={GOLD} />
      <mesh position={[0.46, 0.3, 0]} scale={[0.13, 0.15, 0.12]} material={toon(GOLD, { roughness: 0.3 })}>
        <sphereGeometry args={[1, 24, 16]} />
      </mesh>
      {named ? <Pin at={[0.46, 0.3, 0.08]} label="Hammer" side="left" tone="orange" len={32} /> : null}

      <group ref={anvil} position={[0.58, 0.24, 0]}>
        <mesh position={[0.14, 0.04, 0]} rotation={[0, 0, 0.15]} scale={[0.2, 0.13, 0.12]} material={toon('#f0c14a', { roughness: 0.3 })}>
          <sphereGeometry args={[1, 24, 16]} />
        </mesh>
        <mesh position={[0.3, -0.12, 0]} rotation={[0, 0, 0.35]} scale={[0.035, 0.09, 0.035]} material={toon('#f0c14a')}>
          <capsuleGeometry args={[1, 1.2, 6, 12]} />
        </mesh>
        <mesh position={[0.02, 0.2, 0]} rotation={[0, 0, 0.65]} scale={[0.035, 0.08, 0.035]} material={toon('#e6b43e')}>
          <capsuleGeometry args={[1, 1.2, 6, 12]} />
        </mesh>
        {named ? <Pin at={[0.16, 0.06, 0.1]} label="Anvil" side="right" tone="orange" len={28} /> : null}

        <group ref={stirrup} position={[0.36, -0.2, 0]}>
          <mesh position={[0.02, 0, 0]} material={toon('#fff6d4')}>
            <sphereGeometry args={[0.05, 16, 12]} />
          </mesh>
          <mesh position={[0.2, 0, 0]} rotation={[0, 0, -Math.PI / 2]} material={toon('#fff1c2', { roughness: 0.3 })}>
            <torusGeometry args={[0.14, 0.03, 12, 28, Math.PI]} />
          </mesh>
          <mesh position={[0.2, 0, 0]} scale={[0.04, 0.17, 0.1]} material={toon('#fff6d4')}>
            <sphereGeometry args={[1, 20, 14]} />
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
  const skin = useMemo(membraneGeo, [])
  const brain = useMemo(brainGeo, [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const w = Math.sin(t * 5)
    if (drum.current) {
      drum.current.position.z = w * 0.06
      drum.current.rotation.x = w * 0.12
      drum.current.rotation.y = w * 0.08
    }
  })
  if (part === 'canal') {
    return (
      <group>
        <group position={[-1.32, 0.05, -0.12]} rotation={[0, 0.6, -0.1]} scale={0.95}>
          <OuterEarShape />
        </group>
        <Tube pts={[[-1.0, 0, -0.02], [-0.2, 0, -0.02], [0.82, 0, -0.02]]} r={0.3} mat={CANAL_OUT} radial={28} seg={24} />
        <Tube pts={[[-1.0, 0, -0.02], [-0.2, 0, -0.02], [0.82, 0, -0.02]]} r={0.3} mat={CANAL_IN} radial={28} seg={24} />
        <Tube pts={[[-1.0, 0.3, -0.02], [0.82, 0.3, -0.02]]} r={0.022} color="#f6c0b2" radial={10} seg={4} />
        <Tube pts={[[-1.0, -0.3, -0.02], [0.82, -0.3, -0.02]]} r={0.022} color="#f6c0b2" radial={10} seg={4} />
        {[-0.7, -0.35, 0.0, 0.35].map((x, i) => (
          <mesh key={x} position={[x, 0.24 - (i % 2) * 0.5, -0.17]} rotation={[0, 0, (i % 2 ? Math.PI : 0) + 0.25]} scale={[0.008, 0.04, 0.008]} material={toon('#a85d55')}>
            <capsuleGeometry args={[1, 2, 4, 8]} />
          </mesh>
        ))}
        <group position={[0.82, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <group ref={drum}>
            <mesh scale={[0.3, 0.3, 0.05]} material={toon(DRUM, { roughness: 0.25 })}>
              <sphereGeometry args={[1, 28, 16]} />
            </mesh>
          </group>
        </group>
        <WaveRibbon pts={[[-1.6, 0.05, 0.4], [-0.9, 0.0, 0.36], [0.0, 0.0, 0.34], [0.8, 0.0, 0.32]]} amp={0.12} waves={5} speed={1.1} width={0.018} />
      </group>
    )
  }
  if (part === 'eardrum') {
    return (
      <group>
        <group ref={drum}>
          <mesh geometry={skin} material={toon(DRUM, { side: THREE.DoubleSide, roughness: 0.25 })} />
          <mesh material={toon('#e07d88')}>
            <torusGeometry args={[0.4, 0.05, 12, 40]} />
          </mesh>
        </group>
        <group position={[0.02, -0.04, -0.05]}>
          <BoneChain />
        </group>
        <WaveRibbon pts={[[-1.9, 0.35, 0.4], [-1.0, 0.16, 0.3], [-0.02, 0.0, 0.12]]} amp={0.08} waves={4.5} speed={1.1} width={0.016} />
      </group>
    )
  }
  if (part === 'ossicles') {
    return (
      <group>
        <mesh position={[-0.22, 0.0, 0.0]} scale={[0.32, 0.32, 0.04]} material={toon(DRUM, { roughness: 0.25 })}>
          <sphereGeometry args={[1, 28, 16]} />
        </mesh>
        <BoneChain named />
        <WaveRibbon pts={[[-1.1, 0.1, 0.3], [-0.3, 0.02, 0.2], [0.1, 0.05, 0.2], [0.5, 0.3, 0.2], [0.95, 0.15, 0.2], [1.3, 0.0, 0.2]]} amp={0.05} waves={6} speed={1.1} width={0.014} />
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
      <group scale={0.78} position={[-0.15, 0, 0]}>
        <mesh position={[0, 0, -0.2]} scale={[1.0, 0.85, 0.08]} material={toon(SKULL, { roughness: 0.5 })}>
          <sphereGeometry args={[1, 32, 18]} />
        </mesh>
        <Tube pts={spiral} r={0.12} color={COCH} radial={18} seg={140} />
        <Tube pts={COCH_NERVE} r={0.07} color={NERVE} radial={14} seg={24} />
        <NerveZap pts={COCH_NERVE} r={0.07} speed={0.45} />
        <WaveRibbon pts={spiral.slice().reverse().filter((_, i) => i % 2 === 0).map((p) => [p[0], p[1], p[2] + 0.16])} amp={0.04} waves={10} speed={0.9} color="#22c3ff" core="#ffffff" width={0.016} />
      </group>
    )
  }
  const nerve: [number, number, number][] = [[-0.6, -0.08, 0], [0.0, 0.0, 0], [0.55, 0.16, 0], [0.92, 0.3, 0]]
  return (
    <group>
      <Tube
        pts={Array.from({ length: 24 }, (_, i) => {
          const u = i / 23
          const a = u * Math.PI * 2 * 1.6
          const rad = 0.08 + u * 0.24
          return [-0.86 + Math.cos(a) * rad, -0.1 + Math.sin(a) * rad, 0] as [number, number, number]
        })}
        r={0.07}
        color={COCH}
        radial={14}
        seg={80}
      />
      <Tube pts={nerve} r={0.07} color={NERVE} radial={14} seg={24} />
      <NerveZap pts={nerve.concat([[1.08, 0.38, 0.02]])} r={0.075} speed={0.5} />
      <mesh geometry={brain} position={[1.3, 0.5, -0.05]} scale={[0.36, 0.3, 0.28]} material={toon('#ff93b0')} />
    </group>
  )
}
