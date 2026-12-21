import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clickable, Pin, Tube, curve, toon } from './kit'
import { useZoom, type Stage } from './zoomStore'

type Point = [number, number, number]
type Digest = Extract<Stage, 'tummy' | 'pipe' | 'stomach' | 'liver' | 'gut' | 'colon' | 'poop'>

// Front view, with the child's left on the right of the screen. Each organ
// hands off its last point to the next so a bite never jumps across the gut.
const pipe: Point[] = [[0, 1.11, 0], [0, 0.93, 0], [0.015, 0.78, 0], [0.099, 0.66, 0]]
const stomach: Point[] = [pipe.at(-1)!, [0.29, 0.73, 0], [0.4, 0.62, 0], [0.34, 0.45, 0], [0.17, 0.38, 0], [0.015, 0.41, 0]]
const gut: Point[] = [
  stomach.at(-1)!, [-0.155, 0.4, 0], [-0.21, 0.28, -0.11], [-0.08, 0.15, -0.12],
  [0.34, 0.005, 0], [0.35, -0.125, 0], [-0.31, -0.015, 0], [-0.38, -0.14, 0],
  [-0.18, -0.18, 0], [0.31, -0.29, 0], [0.345, -0.41, 0], [-0.35, -0.315, 0],
  [-0.36, -0.45, 0], [0.11, -0.528, 0], [0.14, -0.64, 0], [-0.245, -0.617, 0], [-0.56, -0.54, 0],
]
const colon: Point[] = [
  gut.at(-1)!, [-0.585, -0.31, 0.01], [-0.59, 0.07, 0.01], [-0.49, 0.18, 0.01],
  [-0.15, 0.157, 0.035], [0.14, 0.208, 0.015], [0.55, 0.2, 0], [0.59, 0.035, 0],
  [0.556, -0.34, 0], [0.5, -0.655, 0], [0.12, -0.8, 0], [0, -0.858, 0],
]
const exit: Point[] = [colon.at(-1)!, [-0.018, -0.956, 0], [-0.018, -1.07, 0]]
const bile: Point[] = [[-0.33, 0.53, 0.16], [-0.3, 0.397, 0.17], [-0.23, 0.352, 0.15], [-0.15, 0.38, 0.1]]
const organs = { pipe, stomach, gut, colon, poop: exit }
const paths = Object.values(organs).map(curve)
const timings = [0, 0.12, 0.32, 0.65, 0.93, 1]
const tracks = Object.keys(organs) as (keyof typeof organs)[]
const clamp = THREE.MathUtils.clamp

function TubeWall({ points, radius, color, bumps = 0 }: {
  points: Point[]; radius: number; color: string; bumps?: number
}) {
  const shape = useMemo(() => {
    const c = curve(points)
    const steps = Math.max(36, points.length * 14)
    const g = new THREE.TubeGeometry(c, steps, radius, 12, false)
    const p = g.attributes.position
    const v = new THREE.Vector3()
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const center = c.getPointAt(t)
      const swell = 1 + (bumps ? 0.095 * Math.cos(t * bumps * Math.PI * 2) : 0)
      for (let j = 0; j <= 12; j++) {
        const k = i * 13 + j
        v.fromBufferAttribute(p, k).sub(center).multiplyScalar(swell).add(center)
        p.setXYZ(k, v.x, v.y, v.z)
      }
    }
    g.computeVertexNormals()
    return g
  }, [points, radius, bumps])
  return <mesh geometry={shape} material={toon(color, { roughness: 0.57, side: THREE.DoubleSide })} />
}

function Stomach() {
  const bag = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const k = Math.sin(clock.elapsedTime * 4.2)
    bag.current.scale.set(1 + k * 0.054, 1 - k * 0.064, 1)
    bag.current.rotation.z = 0.07 * k
  })
  return (
    <group position={[0.28, 0.55, -0.015]}>
      <group ref={bag}>
        <mesh scale={[0.258, 0.311, 0.164]} rotation-z={-0.55} material={toon('#f47593', { roughness: 0.46 })}>
          <sphereGeometry args={[1, 32, 22]} />
        </mesh>
        <mesh position={[0.017, 0.003, 0.067]} scale={[0.212, 0.251, 0.124]} rotation-z={-0.55} material={toon('#cf4867')}>
          <sphereGeometry args={[1, 28, 22]} />
        </mesh>
        <Tube pts={[[0.14, 0.146, 0.141], [0.148, 0.013, 0.162], [0.062, -0.123, 0.173], [-0.112, -0.173, 0.149]]}
          r={0.036} color="#ffab5e" />
      </group>
      <Tube pts={[[-0.14, -0.132, 0], [-0.26, -0.14, 0], [-0.32, -0.14, 0]]} r={0.077} color="#f47593" />
    </group>
  )
}

function Liver({ detail }: { detail: boolean }) {
  const into = useZoom(s => s.into)
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 32, 20)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      p.setY(i, p.getY(i) * (1 - 0.38 * x) + x * 0.39)
    }
    g.computeVertexNormals()
    return g
  }, [])
  return (
    <group>
      <mesh position={[-0.36, 0.64, -0.012]} geometry={geo} scale={[0.345, 0.222, 0.166]} material={toon('#ba4355')} />
      <Tube pts={bile} r={0.022} color="#65b26b" />
      <Clickable onTap={() => into(detail ? 'gallbladder' : 'liver')}>
        <mesh position={[-0.34, 0.51, 0.13]} scale={[0.056, 0.083, 0.045]} material={toon('#80c947')}>
          <sphereGeometry args={[1, 16, 12]} />
        </mesh>
      </Clickable>
      {detail && <Pin at={[-0.34,0.51,0.17]} side="left" railY={0.64} label="Gallbladder" onTap={() => into('gallbladder')} />}
    </group>
  )
}

function Droplets({ kind }: { kind: 'bile' | 'water' | 'nutrients' }) {
  const dots = useRef<THREE.Mesh[]>([])
  const line = useMemo(() => curve(bile), [])
  useFrame(({ clock }) => {
    dots.current.forEach((dot, i) => {
      const t = (clock.elapsedTime * 0.58 + i * 0.245) % 1
      const side = i % 2 ? 1 : -1
      if (kind === 'bile') {
        line.getPointAt(t, dot.position)
        dot.position.z += 0.05
      } else {
        const x = kind === 'water' ? side * (0.57 + 0.28 * t) : Math.cos(i * 2.47) * (0.26 + 0.38 * t)
        dot.position.set(x, -0.52 + (i % 4) * 0.17 + t * 0.18, 0.08 + t * 0.35)
      }
      dot.scale.setScalar(Math.sin(t * Math.PI) * (kind === 'bile' ? 0.027 : 0.04))
    })
  })
  return (
    <group>
      {Array.from({ length: kind === 'bile' ? 4 : 9 }, (_, i) => (
        <mesh key={i} ref={el => { if (el) dots.current[i] = el }}
          material={toon(kind === 'bile' ? '#acf84d' : kind === 'water' ? '#3fb7ff' : '#ffce36')}>
          {kind === 'nutrients' ? <octahedronGeometry /> : <sphereGeometry args={[1, 12, 10]} />}
        </mesh>
      ))}
    </group>
  )
}

function Bite({ focus }: { focus: Digest }) {
  const bean = useZoom(s => s.food === 'bean')
  const bite = useRef<THREE.Group>(null!)
  const squeeze = useRef<THREE.Mesh>(null!)
  const pieces = useRef<THREE.Mesh[]>([])
  const front = useMemo(() => new THREE.Vector3(0, 0, 1), [])
  const tan = useMemo(() => new THREE.Vector3(), [])
  const fresh = toon(bean ? '#b45a31' : '#ffdb70')
  const skin = toon(bean ? '#873725' : '#ef3d35')
  const waste = toon('#a15c39', { roughness: 0.72 })
  const whole = focus === 'tummy'
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const progress = t / (whole ? 12 : focus === 'pipe' ? 2.6 : 4.2) % 1
    const index = whole ? timings.findIndex(n => n > progress) - 1 : tracks.findIndex(s => s === focus)
    const u = whole ? (progress - timings[index]) / (timings[index + 1] - timings[index]) : progress
    const path = paths[index]
    if (!path) return
    const stage = tracks[index]
    const b = bite.current
    const fall = stage === 'poop' && !whole ? Math.max(0, u - 0.56) / 0.44 : 0
    path.getPointAt(fall ? 1 : stage === 'poop' && !whole ? u / 0.56 : u, b.position)
    b.position.z += [0.086, 0.25, 0.082, 0.125, 0.118][index]
    b.position.y -= 0.66 * fall * fall
    const size = stage === 'gut' ? 0.78 : stage === 'colon' ? 0.98 : 1
    b.scale.setScalar(size * clamp(Math.min(progress * 16, (1 - progress) * 15), 0, 1))
    b.rotation.z = stage === 'poop' ? 0 : t * 2.6
    const mash = stage === 'stomach' ? Math.sin(u * Math.PI) : 0
    if (mash) {
      b.position.x += 0.036 * Math.sin(t * 6) * mash
      b.position.y += 0.026 * Math.cos(t * 6) * mash
    }
    pieces.current.forEach((m, i) => {
      m.material = index >= 3 ? waste : i === 2 ? skin : fresh
      const r = i === 0 ? 0 : 0.036 + 0.041 * mash
      const a = i * 2.39
      m.position.set(r * Math.cos(a), stage === 'poop' ? (i - 2) * 0.032 : r * Math.sin(a), i * 0.003)
      m.scale.setScalar(i === 0 ? 0.06 - mash * 0.02 : 0.032)
    })
    const ring = squeeze.current
    ring.visible = stage === 'pipe' || stage === 'colon'
    if (ring.visible) {
      path.getPointAt(Math.max(0, u - 0.05), ring.position)
      ring.quaternion.setFromUnitVectors(front, path.getTangentAt(u, tan))
      ring.scale.setScalar(stage === 'pipe' ? 0.087 : 0.104)
    }
  })
  return (
    <group>
      <group ref={bite}>
        {Array.from({ length: 5 }, (_, i) => (
          <mesh key={i} ref={m => { if (m) pieces.current[i] = m }} material={fresh}>
            <dodecahedronGeometry args={[1, 1]} />
          </mesh>
        ))}
      </group>
      <mesh ref={squeeze} material={toon('#fff29a')}>
        <torusGeometry args={[1, 0.12, 8, 22]} />
      </mesh>
    </group>
  )
}

function Bowl() {
  return (
    <group position={[0, -1.545, 0.08]}>
      <mesh position={[0, -0.26, 0]} material={toon('#dceafa')}>
        <cylinderGeometry args={[0.13, 0.18, 0.26, 20]} />
      </mesh>
      <mesh scale={[0.43, 0.28, 0.29]} material={toon('#f4feff')}>
        <sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} scale={[1, 0.68, 1]} material={toon('#f4feff')}>
        <torusGeometry args={[0.415, 0.038, 8, 32]} />
      </mesh>
      <mesh scale={[0.385, 0.015, 0.246]} material={toon('#64dafa')}>
        <sphereGeometry args={[1, 24, 12]} />
      </mesh>
    </group>
  )
}

export function TummyStage({ focus, compact = false }: { focus: Digest; compact?: boolean }) {
  const into = useZoom(s => s.into)
  const all = focus === 'tummy'
  const show = (part: Digest) => all || focus === part
  const go = (part: Digest) => () => { if (all) into(compact && (part === 'gut' || part === 'colon' || part === 'poop') ? 'tummy' : part); else useZoom.getState().tryIt() }
  return (
    <group>
      {(show('pipe') || focus === 'stomach') && (
        <Clickable onTap={go('pipe')}><TubeWall points={pipe} radius={0.078} color="#ff9d83" /></Clickable>
      )}
      {show('stomach') && <Clickable onTap={go('stomach')}><Stomach /></Clickable>}
      {show('liver') && (
        <Clickable onTap={go('liver')}><Liver detail={!all} /><Droplets kind="bile" /></Clickable>
      )}
      {focus === 'liver' && <TubeWall points={gut.slice(0, 4)} radius={0.067} color="#ffad83" />}
      {show('gut') && (
        <Clickable onTap={all ? go('gut') : () => into('villi')}><TubeWall points={gut} radius={0.067} color="#ffad83" /></Clickable>
      )}
      {show('colon') && (
        <Clickable onTap={go('colon')}><TubeWall points={colon} radius={0.095} color="#e56c8f" bumps={25} /></Clickable>
      )}
      {show('poop') && (
        <Clickable onTap={go('poop')}><TubeWall points={exit} radius={0.091} color="#db6b83" /></Clickable>
      )}
      {focus !== 'liver' && <Bite focus={focus} />}
      {focus === 'poop' && <Bowl />}
      {focus === 'gut' && <>
        <Droplets kind="nutrients" />
        <Clickable onTap={() => into('pancreas')}>
          <group position={[0.07,0.13,0.02]} rotation-z={0.13}>
            {[0,1,2,3,4,5,6].map(i => <mesh key={i} position={[i*0.066-0.19,0,0]} material={toon(i%2 ? '#ffb132' : '#ffd569')}>
              <icosahedronGeometry args={[0.078-i*0.005,1]} />
            </mesh>)}
          </group>
        </Clickable>
        <Pin at={[0.18,0.14,0.1]} side="right" railY={0.24} label="Pancreas" onTap={() => into('pancreas')} />
        <Pin at={[-0.27,-0.31,0.09]} side="left" railY={0.68} label="Villi" onTap={() => into('villi')} />
      </>}
      {focus === 'colon' && <Droplets kind="water" />}
      {all && !compact && <>
        <Pin at={[0, 0.94, 0.09]} label="Food pipe" side="left" onTap={go('pipe')} />
        <Pin at={[-0.47, 0.55, 0.13]} label="Liver" side="left" onTap={go('liver')} />
        <Pin at={[0.41, 0.58, 0.2]} label="Stomach" side="right" tone="orange" onTap={go('stomach')} />
        <Pin at={[0.24, -0.19, 0.16]} label="Small intestine" side="right" tone="orange" onTap={go('gut')} />
        <Pin at={[-0.59, -0.37, 0.12]} label="Large intestine" side="left" onTap={go('colon')} />
        <Pin at={[-0.018, -0.98, 0.1]} label="Poop" side="right" tone="orange" onTap={go('poop')} />
      </>}
    </group>
  )
}
