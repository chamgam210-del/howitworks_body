import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clickable, NerveZap, Pin, Tube, Trail, brainGeo, toon } from './kit'
import { useZoom, type Stage } from './zoomStore'

type Point = [number, number, number]
type Focus = Extract<Stage, 'cornea' | 'iris' | 'lens' | 'retina' | 'optic'>
const signal: Point[] = [[0.75, 0, 0.03], [1.05, 0.03, 0.04], [1.4, 0.21, 0.08]]
const rays: Point[][] = [-1, 0, 1].map(s => [
  [-1.65, s * 0.28, 0.08], [-1.09, s * 0.28, 0.08], [-0.93, s * 0.25, 0.08],
  [-0.58, s * 0.14, 0.08], [-0.32, s * 0.10, 0.08], [0.72, 0, 0.08],
])
const cornea: Point[] = [[-0.64, -0.53, 0], [-0.89, -0.34, 0], [-0.99, 0, 0], [-0.89, 0.34, 0], [-0.64, 0.53, 0]]
const retina: Point[] = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 17 - 0.5) * 2.8
  return [0.728 * Math.cos(a), 0.728 * Math.sin(a), 0.01]
})

// Front view. The opening in the iris changes diameter without changing
// the size of the eyeball. A tap takes over from the initial demonstration.
function PupilExperiment() {
  const pupil = useRef<THREE.Group>(null!)
  const sun = useRef<THREE.Group>(null!)
  const lamp = useRef<THREE.PointLight>(null!)
  const ticks = useMemo(() => {
    const g = new THREE.RingGeometry(0.19, 0.52, 72, 1)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      if (i % 73 % 2) {
        p.setX(i, p.getX(i) * 0.87)
        p.setY(i, p.getY(i) * 0.87)
      }
    }
    return g
  }, [])
  useFrame(({ clock }, dt) => {
    const action = useZoom.getState().action
    const bright = action ? action % 2 === 0 : clock.elapsedTime > 1.35
    const k = THREE.MathUtils.damp(pupil.current.scale.x, bright ? 0.15 : 0.38, 5, dt)
    pupil.current.scale.setScalar(k)
    const light = THREE.MathUtils.damp(lamp.current.intensity, bright ? 4 : 0, 8, dt)
    lamp.current.intensity = light
    sun.current.scale.setScalar(0.38 + light * 0.17)
    sun.current.rotation.z = clock.elapsedTime * 0.25
  })
  return (
    <Clickable onTap={useZoom.getState().tryIt}>
      <mesh material={toon('#fff7e9')} scale={[0.83, 0.71, 0.22]}>
        <sphereGeometry args={[1, 46, 28]} />
      </mesh>
      <group position={[0, 0, 0.23]}>
        <mesh material={toon('#482436')}><circleGeometry args={[0.54, 64]} /></mesh>
        <mesh position-z={0.008} material={toon('#974321')}><circleGeometry args={[0.51, 64]} /></mesh>
        <mesh position-z={0.014} geometry={ticks} material={toon('#c16327', { flatShading: true })} />
        <group ref={pupil} scale={0.38} position-z={0.024}>
          <mesh><circleGeometry args={[1, 56]} /><meshBasicMaterial color="#24152c" /></mesh>
          <mesh position={[-0.37, 0.46, 0.04]}><circleGeometry args={[0.2, 24]} /><meshBasicMaterial color="#ffffff" /></mesh>
        </group>
      </group>
      <pointLight ref={lamp} color="#ffe6a3" position={[-0.65, 0.59, 0.93]} intensity={0} />
      <group ref={sun} position={[-0.55, 0.50, 0.27]}>
        <mesh material={toon('#ffad15')}><icosahedronGeometry args={[0.12, 2]} /></mesh>
        {Array.from({ length: 10 }, (_, i) => (
          <group key={i} rotation-z={i * Math.PI / 5}>
            <mesh position-y={0.164} material={toon('#ffb40a')}><capsuleGeometry args={[0.014, 0.043, 3, 6]} /></mesh>
          </group>
        ))}
      </group>
    </Clickable>
  )
}

function EyeSection({ focus, onPart }: { focus?: Focus; onPart?: (s: Stage) => void }) {
  const lens = useRef<THREE.Mesh>(null!)
  const spot = useRef<THREE.Mesh>(null!)
  const brain = useMemo(brainGeo, [])
  useFrame(({ clock }, dt) => {
    const action = useZoom.getState().action
    const near = action ? action % 2 === 1 : Math.sin(clock.elapsedTime * 1.8) < 0
    lens.current.scale.x = THREE.MathUtils.damp(lens.current.scale.x, near ? 0.182 : 0.11, 5, dt)
    spot.current.scale.setScalar(0.066 + 0.03 * Math.sin(clock.elapsedTime * 6))
  })
  const tap = (part: Focus) => () => onPart ? onPart(part) : useZoom.getState().tryIt()
  return (
    <group>
      <mesh material={toon('#fdf9ee', { side: THREE.DoubleSide })}>
        <sphereGeometry args={[0.85, 42, 30, Math.PI, Math.PI]} />
      </mesh>
      <mesh rotation-z={-2.465} material={toon('#f3a07a')}>
        <torusGeometry args={[0.792, 0.045, 10, 64, 4.93]} />
      </mesh>
      <Clickable onTap={tap('cornea')}>
        <Tube pts={cornea} r={0.052} mat={toon('#53bcf7', { transparent: true, opacity: 0.8 })} seg={32} />
      </Clickable>
      <Clickable onTap={tap('iris')}>
        {[-1, 1].map(s => (
          <mesh key={s} position={[-0.55, s * 0.397, 0]} scale={[0.054, 0.23, 0.088]} material={toon('#a14e2b')}>
            <sphereGeometry args={[1, 20, 12]} />
          </mesh>
        ))}
      </Clickable>
      <Clickable onTap={tap('lens')}>
        <mesh ref={lens} position={[-0.31, 0, 0]} scale={[0.125, 0.423, 0.18]}
          material={toon('#69cfef', { transparent: true, opacity: 0.78, roughness: 0.08 })}>
          <sphereGeometry args={[1, 32, 24]} />
        </mesh>
      </Clickable>
      <Clickable onTap={tap('retina')}>
        <Tube pts={retina} r={0.044} color="#f55e84" seg={44} />
        <mesh ref={spot} position={[0.701, 0, 0.1]} material={toon('#ffbb28')}><icosahedronGeometry args={[1, 1]} /></mesh>
        {focus === 'retina' && retina.map(([x, y], i) => (
          <mesh key={i} position={[x * 0.92, y * 0.92, 0.085]} rotation-z={Math.atan2(y, x)}
            material={toon(i % 2 ? '#fc8072' : '#bd59b0')}>
            <capsuleGeometry args={[0.026, 0.06, 4, 8]} />
          </mesh>
        ))}
      </Clickable>
      <Clickable onTap={tap('optic')}>
        <Tube pts={signal} r={0.079} color="#ffcd65" radial={12} />
        <mesh geometry={brain} position={[1.5, 0.25, 0]} scale={[0.205, 0.18, 0.16]} material={toon('#ff93b0')} />
      </Clickable>
      {rays.map((pts, i) => (
        <Trail key={i} pts={pts} r={0.022} color="#ff9c15" core="#fff5a3" speed={0.41} count={2} tail={2} base={0.52} xray />
      ))}
      <NerveZap pts={signal} r={0.034} speed={0.58} count={2} />
    </group>
  )
}

export function SightStage({ onPart }: { onPart: (s: Stage) => void }) {
  return (
    <group>
      <EyeSection onPart={onPart} />
      <Pin at={[-0.9, 0.32, 0.06]} label="Cornea" side="left" tone="blue" railY={0.27} onTap={() => onPart('cornea')} />
      <Pin at={[-0.55, -0.38, 0.08]} label="Iris" side="left" tone="orange" railY={0.73} onTap={() => onPart('iris')} />
      <Pin at={[-0.31, 0.26, 0.16]} label="Lens" side="left" tone="blue" railY={0.46} onTap={() => onPart('lens')} />
      <Pin at={[0.56, 0.46, 0.07]} label="Retina" side="right" tone="red" railY={0.22} onTap={() => onPart('retina')} />
      <Pin at={[1.03, 0.03, 0.12]} label="Optic nerve" side="right" tone="orange" railY={0.74} onTap={() => onPart('optic')} />
    </group>
  )
}

export function EyeFocus({ part }: { part: Focus }) {
  return part === 'iris' ? <PupilExperiment /> : <EyeSection focus={part} />
}
