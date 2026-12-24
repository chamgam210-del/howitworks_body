import * as THREE from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { life } from '../life'
import { useStore } from '../store'
import { tap, world } from '../materials'
import { useZoom, type Stage } from '../zoom/zoomStore'
import { bodyPath } from '../zoom/bodyPick'
import { faceted, HEAD_Y, LivingFace, type Feature } from '../zoom/LivingFace'
import { extendArmHits, paintSurface, pickSurface } from './surface'
import { rigMilo } from './miloRig'
import { hover, unhover } from './common'

// Fit the original textured clothing to body coordinates. Cut through the neck
// so the original painted head cannot show or intercept a click behind Milo.
function fitShell(source: THREE.BufferGeometry) {
  const g = source.clone()
  g.center()
  g.computeBoundingBox()
  const k = 2.55 / (g.boundingBox!.max.y - g.boundingBox!.min.y)
  g.scale(k, k, k)
  g.translate(0, 1.275, 0)
  const p = g.attributes.position
  const ix = g.index!
  const triangles: number[] = []
  for (let i = 0; i < ix.count; i += 3) {
    const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2)
    if (Math.max(p.getY(a), p.getY(b), p.getY(c)) < 2.093) triangles.push(a, b, c)
  }
  g.setIndex(triangles)
  // Morph targets give the shirt a rising chest, the shoulders a lift and
  // the arms an asymmetric swing. Both feet stay planted during idle motion.
  const inhale = new THREE.BufferAttribute(new Float32Array(p.count * 3), 3)
  const swing = inhale.clone()
  const weight = inhale.clone()
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const top = THREE.MathUtils.smoothstep(y, 1.05, 1.92)
    const arm = THREE.MathUtils.smoothstep(Math.abs(x), 0.285, 0.38) * THREE.MathUtils.smoothstep(y, 0.85, 1.05)
    const hand = arm * (1 - THREE.MathUtils.smoothstep(y, 0.88, 1.84))
    inhale.setXYZ(i, x * 0.083 * top, 0.052 * top + hand * 0.035, (z + 0.12) * 0.225 * top)
    swing.setXYZ(i, x * hand * 0.07, 0.01 * hand, 0.095 * hand * Math.sign(x))
    weight.setXYZ(i, 0.032 * THREE.MathUtils.smoothstep(y, 0.4, 1.8), x * top * 0.046, 0)
  }
  g.morphAttributes.position = [inhale, swing, weight]
  g.morphTargetsRelative = true
  return g
}

export function Milo({ exterior = false, onTap, onFace, home = false, walk = false, children, iris, teeth, highlight, onHighlight }: { highlight?: Stage; onHighlight?: (part?: Stage) => void; iris?: () => void; teeth?: () => void; children?: React.ReactNode; home?: boolean; walk?: boolean; exterior?: boolean; onTap?: (stage: Stage) => void; onFace?: (s: Feature | null) => void }) {
  const { scene } = useGLTF('/models/kid-shell.glb')
  const source = scene.children[0] as THREE.Mesh
  const geometry = useMemo(() => fitShell(source.geometry), [source])
  const clothes = useMemo(() => {
    const m = (source.material as THREE.MeshStandardMaterial).clone()
    m.flatShading = faceted
    m.roughness = 0.86
    return m
  }, [source])
  const paint = useMemo(() => home ? paintSurface(geometry, clothes) : undefined, [home, geometry, clothes])
  useEffect(() => { paint?.(highlight) }, [paint, highlight])
  const wrap = useRef<THREE.Group>(null!)
  const rig = useMemo(() => {
    const rig = rigMilo(geometry, clothes)
    if (home) extendArmHits(rig)
    return rig
  }, [geometry, clothes, home])
  // A primitive owns its skeleton, but the renderer shares the GLB texture.
  useEffect(() => () => {
    rig.mesh.skeleton.dispose()
    geometry.dispose()
    clothes.dispose()
  }, [geometry, clothes, rig])
  const neck = useRef<THREE.Group>(null!)
  const pick = (stage: Stage) => {
    if (onTap) onTap(stage)
    else if (exterior && !tap.moved && world.peel <= 0.55) useZoom.getState().open([stage])
  }
  useFrame(() => {
    const g = wrap.current
    g.visible = !exterior || world.peel <= 0.55
    if (!g.visible) return
    const calm = useStore.getState().reducedMotion
    const shift = calm ? 0 : Math.sin(life.t * 0.98) * 0.78
    const inhale = life.breath * (calm ? 0.35 : 1)
    const greeting = home && !calm ? life.t - life.greetAt : 10
    g.position.y = rig.pose(greeting, home && !calm ? life.excite : 0, walk)
    const m = rig.mesh.morphTargetInfluences!
    m[0] = inhale
    m[1] = calm ? 0 : 0.66 * Math.sin(life.t * 1.6) + 0.34 * Math.sin(life.t * 2.2)
    m[2] = shift
    neck.current.position.set(shift * 0.032, HEAD_Y + inhale * 0.052, 0)
    if (exterior) g.rotation.y = 0.045 * shift
  })
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.nativeEvent.button !== 0 || e.delta > 7 || !wrap.current.visible) return
    e.stopPropagation()
    const p = wrap.current.worldToLocal(e.point.clone())
    if (home) {
      pick(e.object === rig.mesh ? pickSurface(e) : 'neck')
      return
    }
    pick(walk ? p.y < 0.26 ? 'foot' : 'knee' : bodyPath(p.x, p.y, p.z)[0])
  }
  return (
    <group ref={wrap}>
      <primitive object={rig.mesh}
        onClick={onClick} onPointerOver={hover}
        onPointerMove={home ? e => {
          e.stopPropagation()
          onHighlight?.(pickSurface(e))
        } : undefined}
        onPointerOut={() => {
          unhover()
          onHighlight?.()
          delete document.body.dataset.pointing
        }} />
      <group ref={neck} position={[0, HEAD_Y, 0]}>
        <mesh position={[0, -0.249, -0.04]} onClick={onClick}
          onPointerMove={home ? e => { e.stopPropagation(); onHighlight?.('neck') } : undefined}
          onPointerOut={() => onHighlight?.()}>
          <capsuleGeometry args={[0.084, 0.082, 8, 24]} />
          <meshStandardMaterial color="#f9a77e" emissive={highlight === 'neck' ? '#be8500' : '#000'} />
        </mesh>
        <LivingFace home={home} iris={iris} teeth={teeth} highlight={highlight} onHighlight={onHighlight}
          onPick={onFace ?? (feature => pick(home && feature === 'hair' ? 'hair' : 'head'))}>{children}</LivingFace>
      </group>
    </group>
  )
}
useGLTF.preload('/models/kid-shell.glb')
