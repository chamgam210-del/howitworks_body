import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clickable, NerveZap, Pin, Tube, brainGeo, glowTexture, toon } from './kit'
import type { Stage } from './zoomStore'

const SKIN = '#f3c2a6'
const CUT = '#f7b0a4'
const LINING = '#f4a0ae'
const PATCH = '#ffe08a'
const NERVE = '#ffe9a0'

const AIRWAY: [number, number, number][] = [
  [-0.58, -0.16, 0.17],
  [-0.32, -0.02, 0.17],
  [-0.06, 0.16, 0.17],
  [0.08, 0.32, 0.17],
  [0.14, 0.42, 0.17],
]
const SIGNAL: [number, number, number][] = [
  [0.16, 0.5, 0.14],
  [0.24, 0.78, 0.1],
  [0.32, 1.06, 0.06],
]

const airGlow = new THREE.SpriteMaterial({
  map: glowTexture(),
  color: '#5ad4ff',
  opacity: 0.98,
  depthTest: false,
  depthWrite: false,
  toneMapped: false,
})

/** Side-view cartoon nose: round tip on the left, bridge climbing to the right. */
function noseOutline() {
  const sh = new THREE.Shape()
  sh.moveTo(-0.78, -0.18)
  sh.bezierCurveTo(-0.98, -0.02, -0.92, 0.22, -0.62, 0.28)
  sh.bezierCurveTo(-0.28, 0.36, -0.02, 0.58, 0.08, 0.86)
  sh.bezierCurveTo(0.16, 1.04, 0.28, 0.92, 0.22, 0.7)
  sh.bezierCurveTo(0.16, 0.42, 0.22, 0.12, 0.08, -0.16)
  sh.bezierCurveTo(-0.08, -0.4, -0.42, -0.42, -0.62, -0.32)
  sh.bezierCurveTo(-0.78, -0.24, -0.82, -0.22, -0.78, -0.18)
  return sh
}

function useNoseBody() {
  return useMemo(() => {
    const g = new THREE.ExtrudeGeometry(noseOutline(), {
      depth: 0.38,
      bevelEnabled: true,
      bevelThickness: 0.07,
      bevelSize: 0.06,
      bevelSegments: 4,
      curveSegments: 20,
    })
    g.translate(0, 0, -0.28)
    g.computeVertexNormals()
    return g
  }, [])
}

function useCutFace() {
  return useMemo(() => {
    const g = new THREE.ShapeGeometry(noseOutline(), 20)
    g.scale(0.9, 0.9, 1)
    g.translate(-0.02, 0.02, 0.12)
    return g
  }, [])
}

function AirRide({ pts }: { pts: [number, number, number][] }) {
  const groups = useRef<(THREE.Group | null)[]>([])
  const curve = useMemo(() => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), [pts])
  useFrame(({ clock }) => {
    groups.current.forEach((g, i) => {
      if (!g) return
      const u = (clock.elapsedTime * 0.28 + i / 3) % 1
      curve.getPointAt(u, g.position)
      const fade = Math.min(1, u / 0.06, (1 - u) / 0.06)
      g.scale.setScalar(Math.max(0.001, fade))
    })
  })
  return (
    <>
      {Array.from({ length: 3 }, (_, i) => (
        <group key={i} ref={(g) => (groups.current[i] = g)}>
          <sprite material={airGlow} renderOrder={9} userData={{ noInk: true }} scale={0.24} />
        </group>
      ))}
    </>
  )
}

/** One nose, cut open. The same shape is used up close for each piece. */
function NoseCut({ onPart }: { onPart?: (s: Stage) => void }) {
  const go = (s: Stage) => onPart?.(s)
  const body = useNoseBody()
  const face = useCutFace()
  const brain = useMemo(brainGeo, [])
  return (
    <group position={[0.12, -0.28, 0]}>
      <mesh geometry={body} material={toon(SKIN, { roughness: 0.36 })} />
      <mesh geometry={face} material={toon(CUT, { roughness: 0.5 })} />

      <Clickable onTap={() => go('passage')}>
        <mesh position={[-0.16, 0.1, 0.14]} scale={[0.5, 0.14, 0.05]} rotation={[0, 0, 0.55]} material={toon(LINING, { roughness: 0.42 })}>
          <sphereGeometry args={[1, 20, 12]} />
        </mesh>
        <mesh position={[-0.16, 0.1, 0.16]} scale={[0.42, 0.075, 0.03]} rotation={[0, 0, 0.55]} material={toon('#ffd0d8', { roughness: 0.4 })}>
          <sphereGeometry args={[1, 16, 10]} />
        </mesh>
      </Clickable>

      <Clickable onTap={() => go('holes')}>
        <mesh position={[-0.7, -0.2, 0.16]} scale={[0.09, 0.055, 0.03]} material={toon('#3a2830')}>
          <sphereGeometry args={[1, 14, 10]} />
        </mesh>
        <mesh position={[-0.6, -0.28, 0.15]} scale={[0.07, 0.045, 0.028]} material={toon('#3a2830')}>
          <sphereGeometry args={[1, 12, 8]} />
        </mesh>
      </Clickable>

      <Clickable onTap={() => go('smell')}>
        <mesh position={[-0.02, 0.2, 0.175]} scale={[0.26, 0.032, 0.018]} rotation={[0, 0, 0.55]} material={toon(PATCH, { roughness: 0.32, emissiveIntensity: 0.28 })}>
          <sphereGeometry args={[1, 16, 10]} />
        </mesh>
      </Clickable>

      <Clickable onTap={() => go('scent')}>
        <Tube pts={SIGNAL} r={0.032} color={NERVE} radial={10} seg={14} />
        <mesh geometry={brain} position={[0.42, 1.22, 0.04]} scale={[0.15, 0.12, 0.12]} material={toon('#ff93b0')} />
      </Clickable>

      <AirRide pts={AIRWAY} />
      <NerveZap pts={SIGNAL} r={0.03} speed={0.4} count={2} />
    </group>
  )
}

export function SniffStage({ onPart }: { onPart: (s: Stage) => void }) {
  return (
    <group>
      <NoseCut onPart={onPart} />
      <Pin at={[-0.58, -0.26, 0.2]} label="Nostrils" side="left" tone="orange" len={26} onTap={() => onPart('holes')} />
      <Pin at={[-0.12, 0.04, 0.2]} label="Passage" side="left" tone="orange" len={30} onTap={() => onPart('passage')} />
      <Pin at={[0.1, -0.06, 0.22]} label="Smell patch" side="right" tone="orange" len={22} onTap={() => onPart('smell')} />
      <Pin at={[0.44, 0.56, 0.12]} label="Smell nerve" side="right" tone="orange" len={20} onTap={() => onPart('scent')} />
    </group>
  )
}

export function NoseFocus({ part }: { part: Extract<Stage, 'holes' | 'passage' | 'smell' | 'scent'> }) {
  void part
  return <NoseCut />
}
