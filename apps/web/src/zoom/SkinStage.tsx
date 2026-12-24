import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import { Clickable, Pin, Tube, curve, toon } from './kit'
import { useZoom } from './zoomStore'

type Point = [number, number, number]
type SkinPart = 'skin' | 'barrier' | 'hair' | 'sweat' | 'goosebumps' | 'fat' | 'nail'

const gland: Point[] = Array.from({ length: 42 }, (_, i) => [
  0.42 + Math.cos(i * 0.505) * 0.137, -0.37 + i * 0.006, 0.13 * Math.sin(i * 0.505)
])
gland.push([0.42, -0.034, 0], [0.398, 0.17, 0], [0.47, 0.41, 0], [0.47, 0.56, 0])
const duct = curve(gland)

// Restart the demonstration on a tap, without resetting the rest of the scene.
function useExperimentTime() {
  const timer = useRef({ action: -1, start: 0 })
  return (now: number) => {
    const action = useZoom.getState().action
    if (timer.current.action !== action) timer.current = { action, start: now }
    return (now - timer.current.start) * (action ? 2 : 1)
  }
}

function Sweat() {
  const drop = useRef<THREE.Mesh>(null!)
  const mist = useRef<THREE.Group>(null!)
  const drops = useRef<THREE.Group>(null!)
  const elapsed = useExperimentTime()
  useFrame(({ clock }) => {
    const t = elapsed(clock.elapsedTime) % 3.6
    drops.current.children.forEach((bead, i) => {
      const u = (t / 2.15 + i / 4) % 1
      duct.getPointAt(u, bead.position)
      bead.position.z += 0.055
    })
    drop.current.scale.setScalar(0.103 * THREE.MathUtils.smoothstep(t, 0.05, 1.9) * (1 - THREE.MathUtils.smoothstep(t, 2.05, 3)))
    mist.current.children.forEach((bead, i) => {
      const k = Math.max(0, Math.min(1, (t - 2 - 0.092 * i) * 0.88))
      bead.position.set(0.47 + (i - 2) * k * 0.11, 0.622 + k * 0.39, 0.085)
      bead.scale.setScalar(0.028 * Math.sin(k * Math.PI))
    })
  })
  return (
    <group>
      <Tube pts={gland} r={0.043} seg={100} color="#228ccd" />
      <group ref={drops}>
        {[0, 1, 2, 3].map(i => <mesh key={i} material={toon('#9efaff')}><sphereGeometry args={[0.03, 12, 8]} /></mesh>)}
      </group>
      <mesh ref={drop} position={[0.47, 0.616, 0]} material={toon('#25bfea')}><icosahedronGeometry args={[1, 2]} /></mesh>
      <group ref={mist}>
        {[0, 1, 2, 3, 4].map(i => <mesh key={i} material={toon('#5bcfff')}><sphereGeometry args={[1, 10, 8]} /></mesh>)}
      </group>
    </group>
  )
}

function Follicle({ cold }: { cold: boolean }) {
  const shaft = useRef<THREE.Group>(null!)
  const bump = useRef<THREE.Mesh>(null!)
  const strand = useRef<THREE.Group>(null!)
  const muscle = useRef<THREE.Mesh>(null!)
  const elapsed = useExperimentTime()
  useFrame(({ clock }) => {
    const n = useZoom.getState().action
    const amount = cold ? n ? n % 2 : 0.5 - 0.5 * Math.cos(elapsed(clock.elapsedTime) * 2.1) : 0
    const g = shaft.current
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, 0.255 - 0.239 * amount, 0.16)
    const k = 1 - g.rotation.z / 0.255
    bump.current.position.x = -0.32 - 0.78 * Math.sin(g.rotation.z)
    bump.current.scale.y = 0.04 + 0.104 * k
    strand.current.scale.y = 0.83 + (cold ? 0.13 : 0.19 * (elapsed(clock.elapsedTime) % 4) / 4)
    muscle.current.rotation.z = -0.72 + k * 0.23
    muscle.current.scale.y = 1 - k * 0.22
  })
  return (
    <group>
      <mesh ref={muscle} position={[-0.18, 0.21, 0.046]} material={toon('#d83961')}>
        <capsuleGeometry args={[0.048, 0.525, 5, 10]} />
      </mesh>
      <mesh ref={bump} position-y={0.526} scale={[0.17, 0.04, 0.15]} material={toon('#ffb884')}>
        <sphereGeometry args={[1, 20, 12]} />
      </mesh>
      <group ref={shaft} position={[-0.32, -0.26, 0.028]}>
        <mesh position-y={0.32} material={toon('#fa8f83')}><capsuleGeometry args={[0.131, 0.66, 6, 12]} /></mesh>
        <mesh position-z={0.118} material={toon('#934431')}><sphereGeometry args={[0.075, 16, 12]} /></mesh>
        <group ref={strand}>
          <Tube pts={[[0, 0, 0.14], [0, 0.42, 0.14], [0, 0.86, 0.12], [0.023, 1.16, 0.073], [-0.02, 1.36, 0.075]]} r={0.034} color="#633625" />
        </group>
      </group>
    </group>
  )
}

function Cells({ fat }: { fat: boolean }) {
  const rows = useRef<THREE.Group>(null!)
  const elapsed = useExperimentTime()
  useFrame(({ clock }) => {
    const t = elapsed(clock.elapsedTime) % 3.2
    rows.current.children.forEach((cell, i) => {
      if (fat) {
        const k = Math.exp(-Math.pow((t - 1.16 - 0.09 * (i % 6)) / 0.36, 2))
        cell.scale.set(1 + 0.119 * k, 1 - 0.35 * k, 1)
      } else {
        const k = t / 3.2
        cell.position.y = 0.337 + 0.087 * (Math.floor(i / 6) + k)
        const flake = Math.max(0, k * 2 - 1)
        if (i >= 12) {
          cell.position.y += (0.08 + i % 3 * 0.05) * flake
          cell.rotation.z = Math.sin(i) * flake * 0.76
          cell.scale.setScalar(1 - flake)
        } else cell.scale.setScalar(i < 6 ? Math.min(1, 4 * k) : 1)
      }
    })
  })
  return (
    <group ref={rows}>
      {Array.from({ length: fat ? 12 : 18 }, (_, i) => {
        const x = (i % 6 - 2.5) * 0.28 + (Math.floor(i / 6) % 2 ? 0.044 : -0.044)
        return fat ? (
          <mesh key={i} position={[x, -0.745 + 0.189 * Math.floor(i / 6), 0.077]} material={toon(i % 3 ? '#ffc453' : '#ffdb60')}>
            <icosahedronGeometry args={[0.144, 1]} />
          </mesh>
        ) : (
          <RoundedBox key={i} args={[0.275, 0.089, 0.43]} position={[x, 0.44, -0.042]} radius={0.022} smoothness={2}
            material={toon(i % 2 ? '#ffa978' : '#ffbe8f')} />
        )
      })}
    </group>
  )
}

function Nail() {
  const plate = useRef<THREE.Group>(null!)
  const elapsed = useExperimentTime()
  useFrame(({ clock }) => {
    plate.current.scale.y = 0.74 + 0.4 * (elapsed(clock.elapsedTime) % 4) / 4
  })
  return (
    <group>
      <mesh material={toon('#ffa97e')}><capsuleGeometry args={[0.42, 0.88, 9, 24]} /></mesh>
      <group ref={plate} position={[0, 0.016, 0.383]}>
        <RoundedBox args={[0.584, 0.727, 0.145]} radius={0.069} smoothness={4} position-y={0.364} material={toon('#ffb3b2')} />
        <mesh position={[0, 0.107, 0.07]} scale={[0.234, 0.107, 0.034]} material={toon('#ffdfdc')}><sphereGeometry args={[1, 22, 14]} /></mesh>
        <RoundedBox args={[0.569, 0.112, 0.137]} radius={0.047} smoothness={3} position-y={0.713} material={toon('#fffbe9')} />
      </group>
      <Pin at={[0, 0.037, 0.44]} label="Base" side="left" />
    </group>
  )
}

export function SkinStage({ focus }: { focus: SkinPart }) {
  const { into, tryIt } = useZoom.getState()
  const all = focus === 'skin'
  const tap = (part: SkinPart) => () => all ? into(part) : tryIt()
  if (focus === 'nail') return <Clickable onTap={tryIt}><Nail /></Clickable>
  return (
    <group>
      {all && (
        <Clickable onTap={() => into('touch')}>
          <RoundedBox args={[1.82, 0.816, 0.512]} radius={0.088} position={[0, -0.061, -0.238]} material={toon('#f87989')} />
        </Clickable>
      )}
      {(all || focus === 'barrier') && <Clickable onTap={tap('barrier')}><Cells fat={false} /></Clickable>}
      {(all || focus === 'fat') && <Clickable onTap={tap('fat')}><Cells fat /></Clickable>}
      {(all || focus === 'sweat') && <Clickable onTap={tap('sweat')}><Sweat /></Clickable>}
      {(all || focus === 'goosebumps' || focus === 'hair') && (
        <Clickable onTap={tap('hair')}><Follicle cold={focus === 'goosebumps'} /></Clickable>
      )}
      {all && <>
        <Pin at={[0.74, 0.13, 0.03]} label="Touch" side="right" railY={0.43} onTap={() => into('touch')} />
        <Pin at={[-0.59, 0.766, 0.17]} label="Hair" side="left" railY={0.14} onTap={tap('hair')} />
        <Pin at={[0.032, 0.459, 0.165]} label="Outer skin" side="right" railY={0.23} tone="orange" onTap={tap('barrier')} />
        <Pin at={[-0.232, 0.111, 0.117]} label="Goosebumps" side="left" railY={0.44} onTap={tap('goosebumps')} />
        <Pin at={[0.45, -0.215, 0.158]} label="Sweat" side="right" railY={0.64} tone="blue" onTap={tap('sweat')} />
        <Pin at={[-0.436, -0.672, 0.185]} label="Fat" side="left" railY={0.85} tone="orange" onTap={tap('fat')} />
      </>}
    </group>
  )
}
