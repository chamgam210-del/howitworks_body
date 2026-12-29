import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clickable, Pin, Trail, Tube, curve, toon } from './kit'
import { useZoom } from './zoomStore'

type Part = 'water' | 'kidneys' | 'ureters' | 'bladder'
type Point = [number, number, number]
const duct: Point[] = [[0.46, 0.56, 0], [0.32, 0.39, 0], [0.31, 0.07, 0], [0.26, -0.24, 0], [0.12, -0.57, 0]]
const artery: Point[] = [[0, 1.02, 0], [0, 0.71, 0], [0.19, 0.67, 0.05], [0.49, 0.65, 0.08]]
const vein: Point[] = [[0.48, 0.56, 0], [0.22, 0.54, 0], [0.08, 0.62, 0], [0.08, 1.01, 0]]

function Kidney() {
  const shape = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 28, 22)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i)
      const notch = Math.max(0, -x) * Math.exp(-12 * y * y)
      p.setXYZ(i, 0.29 * x + 0.14 * notch - y * 0.06, y * 0.41, 0.18 * p.getZ(i))
    }
    g.computeVertexNormals()
    return g
  }, [])
  return (
    <group>
      <mesh geometry={shape} position={[0.57, 0.59, 0]} material={toon('#d74760', { flatShading: true })} />
      <Tube pts={artery} color="#cd2037" r={0.048} />
      <Tube pts={vein} color="#5375dc" r={0.038} />
      <Trail pts={artery} color="#ff6666" speed={0.67} r={0.035} xray />
      <Trail pts={vein} color="#78caff" speed={0.67} r={0.03} xray />
    </group>
  )
}

function Ureter() {
  const drop = useRef<THREE.Mesh>(null!)
  const path = useMemo(() => curve(duct), [])
  useFrame(({ clock }) => {
    const u = (clock.elapsedTime * 0.62) % 1
    path.getPointAt(u, drop.current.position)
    drop.current.position.z += 0.046
    drop.current.scale.setScalar(Math.min(1, Math.sin(u * Math.PI) * 5))
  })
  return (
    <group>
      <Tube pts={duct} r={0.047} color="#ff957f" />
      <mesh ref={drop} material={toon('#ffbf20')}><capsuleGeometry args={[0.039, 0.082, 6, 12]} /></mesh>
    </group>
  )
}

function Bladder() {
  const bag = useRef<THREE.Group>(null!)
  const stream = useRef<THREE.Mesh>(null!)
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime % 5
    const action = useZoom.getState().action
    const fill = action ? (action % 2 ? 1 : 0) : Math.min(t / 3.5, (5 - t) / 1.5)
    const k = THREE.MathUtils.damp(bag.current.scale.x, 0.55 + fill * 0.45, 4, dt)
    bag.current.scale.set(k, k, k)
    stream.current.visible = (action ? action % 2 === 0 : t > 3.5) && k > 0.57
    stream.current.position.y = -1.015 - (t * 1.35) % 0.26
  })
  return (
    <group>
      <Tube pts={[[0, -0.75, 0], [0, -0.96, 0], [0, -1.12, 0]]} color="#ef798c" r={0.066} />
      <mesh ref={stream} position-z={0.07} material={toon('#ffa512')}><capsuleGeometry args={[0.03, 0.098, 5, 10]} /></mesh>
      <group ref={bag} position-y={-0.93}>
        <mesh position-y={0.28} scale={[0.418, 0.31, 0.254]} material={toon('#ed7696')}>
          <sphereGeometry args={[1, 32, 20]} />
        </mesh>
        <mesh position={[0, 0.28, 0.099]} scale={[0.341, 0.25, 0.21]} material={toon('#ffbe29')}>
          <sphereGeometry args={[1, 28, 18]} />
        </mesh>
      </group>
    </group>
  )
}

export function WaterStage({ focus }: { focus: Part }) {
  const all = focus === 'water'
  const { into, tryIt } = useZoom.getState()
  const go = (part: Part) => () => all ? into(part) : tryIt()
  return (
    <group>
      {[1, -1].map(side => (
        <group scale-x={side} key={side}>
          {(all || focus === 'kidneys') && <Clickable onTap={go('kidneys')}><Kidney /></Clickable>}
          {(all || focus === 'ureters') && <Clickable onTap={go('ureters')}><Ureter /></Clickable>}
        </group>
      ))}
      {(all || focus === 'bladder') && <Clickable onTap={go('bladder')}><Bladder /></Clickable>}
      {all && <>
        <Pin label="Kidneys" at={[-0.58, 0.63, 0.19]} side="left" tone="red" onTap={go('kidneys')} />
        <Pin label="Ureters" at={[0.31, 0, 0.05]} side="right" tone="orange" onTap={go('ureters')} />
        <Pin label="Bladder" at={[-0.13, -0.72, 0.2]} side="left" tone="blue" onTap={go('bladder')} />
      </>}
    </group>
  )
}
