import * as THREE from 'three'
import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { cur, tap, world, type Sys } from '../materials'
import { life } from '../life'
import { useStore, type Part } from '../store'
import { tourPeelDepth, HEAD_SUB_LADDER } from '../data'
import { builtPrefix, openZoomFor, useZoom, type Stage } from '../zoom/zoomStore'

const HEAD_FOCUS = Object.keys(HEAD_SUB_LADDER) as Part[]

/** Outside + mid-peel: one limb shell each (ideation R4 / vision v58 silhouette). */
export const EXTERIOR_SHELL_PEEL = 0.55

export function legExteriorShell() {
  return world.peel <= EXTERIOR_SHELL_PEEL
}

export function armExteriorShell(side: 1 | -1) {
  const st = useStore.getState()
  if (st.part === 'arm' && st.side === side) return false
  return world.peel <= EXTERIOR_SHELL_PEEL
}

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

export function hover(e: any) {
  e.stopPropagation()
  document.body.style.cursor = 'pointer'
}
export function unhover() {
  document.body.style.cursor = ''
}

export function insideTap(sys: Sys, part: Part, extra?: () => void, sub?: string) {
  return (e: any) => {
    if (tap.moved) return
    const st0 = useStore.getState()
    const peelNeed = HEAD_FOCUS.includes(st0.part) ? 0.22 : 0.3
    if ((cur[sys] ?? 0) * world.peel < peelNeed) return
    e.stopPropagation()
    const st = useStore.getState()
    if (sub) {
      if (st.part !== part) st.focusPart(part)
      st.setSub(sub)
    } else st.focusPart(part)
    extra?.()
  }
}

export function outsideTap(part: Part, side?: 1 | -1) {
  return (e: any) => {
    if (tap.moved) return
    e.stopPropagation()
    if (part === 'arm' && side) useStore.setState({ side })
    if (openZoomFor(part)) return
    const st = useStore.getState()
    if (world.peel > 0.62 && st.part === 'body') return
    st.focusPart(part, side)
    useStore.setState({ inside: true, peelTarget: tourPeelDepth(part, null) })
  }
}

/** Nose on the outside body: the smell layer, not the chest cutaway. */
export function openNose() {
  useZoom.getState().open([])
  const st = useStore.getState()
  st.focusPart('lungs')
  st.setSub('smell')
}

export function peekHeadTap() {
  return (e: any) => {
    if (tap.moved) return
    e.stopPropagation()
    openZoomFor('brain')
  }
}

export function zoomTap(path: Stage[]) {
  return (e: any) => {
    if (tap.moved) return
    e.stopPropagation()
    const prefix = builtPrefix(path)
    if (prefix.length) useZoom.getState().open(prefix)
  }
}

/** Peel-open head hops (eyes/ears/nose) — scene lane; exterior shell owned by PR #7. */
export function headPortalTap(part: Part, sub?: string, side?: 1 | -1) {
  return (e: any) => {
    if (tap.moved) return
    if (world.peel < 0.45) return
    e.stopPropagation()
    if (part === 'brain' || part === 'ears' || part === 'tummy') {
      openZoomFor(part)
      return
    }
    const st = useStore.getState()
    st.focusPart(part, side)
    if (sub) st.setSub(sub)
    useStore.setState({ inside: true })
  }
}

export function polyAt(pts: THREE.Vector3[], u: number, out = new THREE.Vector3()) {
  const n = pts.length - 1
  const f = Math.min(Math.max(u, 0), 0.9999) * n
  const i = Math.floor(f)
  return out.lerpVectors(pts[i], pts[i + 1], f - i)
}

export function Pulses({
  curve, count = 3, speed = 0.4, size = 0.02, color = '#fff36b', poly, sys, phase = 0,
}: {
  curve?: THREE.Curve<THREE.Vector3>
  poly?: THREE.Vector3[]
  count?: number
  speed?: number
  size?: number
  color?: string
  sys?: Sys
  phase?: number
}) {
  const refs = useMemo(() => Array.from({ length: count }, () => ({ current: null as THREE.Mesh | null })), [count])
  const tmp = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const m = refs[i].current
      if (!m) continue
      const u = (t * speed + phase + i / count) % 1
      if (poly) polyAt(poly, u, tmp)
      else curve!.getPointAt(u, tmp)
      m.position.copy(tmp)
      const a = sys ? cur[sys] ?? 1 : 1
      m.visible = a * world.peel > 0.15
      const vital = sys === 'heart' ? 1 + 0.4 * life.vent : sys === 'air' ? 1 + 0.25 * life.breath : 1
      m.scale.setScalar((0.7 + 0.5 * Math.sin(u * Math.PI)) * vital)
    }
  })
  return (
    <>
      {refs.map((r, i) => (
        <mesh key={i} ref={(m) => (r.current = m)}>
          <icosahedronGeometry args={[size, 1]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      ))}
    </>
  )
}
