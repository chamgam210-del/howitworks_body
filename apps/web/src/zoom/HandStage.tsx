import * as THREE from 'three'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useZoom } from './zoomStore'
import { Clickable, NerveZap, Pin, Tube, toon } from './kit'
import { narrationProgress } from '../narration'
import { LongBone } from './ArmStage'

type Part = 'hand' | 'thumb' | 'finger' | 'touch'
type Point = [number, number, number]
const skin = '#ffb784'
const lengths = [0.335, 0.225, 0.18]

function useCurl() {
  const curl = useRef(0)
  useFrame(({ clock }, dt) => {
    const {action:n, tour, path} = useZoom.getState()
    if (!n && tour?.id === 'message' && path.at(-1)==='touch') {
      const p=narrationProgress('touch') ?? (clock.elapsedTime < 0.5 ? 0 : 1)
      curl.current=THREE.MathUtils.smoothstep(p,0.06,0.33)
      return
    }
    const goal = n ? n % 2 : THREE.MathUtils.smoothstep(0.5 - 0.5 * Math.cos(clock.elapsedTime * 1.92), 0.08, 0.9)
    curl.current = THREE.MathUtils.damp(curl.current, goal, 7, dt)
  })
  return curl
}

function Pad({ length, radius }: { length: number; radius: number }) {
  return (
    <mesh position-y={length / 2} material={toon(skin, { flatShading: true, roughness: 0.76 })}>
      <capsuleGeometry args={[radius, length, 5, 14]} />
    </mesh>
  )
}

// Parent each segment to the end of the previous one so the tip and its
// label stay on the finger at every angle, including while orbiting.
function Digit({ curl, bone = false, index, label, segment = 0 }: {
  curl: { current: number }; bone?: boolean; index: number; label?: boolean; segment?: number
}) {
  const hinge = useRef<THREE.Group>(null!)
  const len = lengths[segment]
  const radius = 0.086 - 0.005 * segment
  useFrame(() => {
    hinge.current.rotation.x = curl.current * [0.65, 1.21, 0.92][segment] * (1 + index * 0.05)
  })
  return (
    <group ref={hinge}>
      {bone ? (
        <>
          <LongBone radius={0.039} length={len} />
          <mesh scale={[0.069, 0.053, 0.065]} material={toon('#63ced1')}>
            <sphereGeometry args={[1, 18, 10]} />
          </mesh>
          <Tube pts={[[0.052, 0, 0.022], [0.048, len / 2, 0.052], [0.052, len, segment === 2 ? 0 : 0.022]]} color="#f98448" r={0.018} />
        </>
      ) : <Pad length={len} radius={radius} />}
      {segment < 2 && (
        <group position-y={len}>
          <Digit curl={curl} bone={bone} index={index} label={label} segment={segment + 1} />
        </group>
      )}
      {label && segment === 1 && <Pin label="Fingers" at={[0, 0.1, 0.08]} side="right" railY={0.21}
        onTap={() => useZoom.getState().into('finger')} />}
    </group>
  )
}

function Palm({ focus }: { focus: 'hand' | 'thumb' }) {
  const curl = useCurl()
  const thumb = useRef<THREE.Group>(null!)
  const tip = useRef<THREE.Group>(null!)
  const holding = useZoom(s => s.tour?.id === 'message')
  const all = focus === 'hand'
  const { into, tryIt } = useZoom.getState()
  const tap = (part: Part) => () => all ? into(part) : tryIt()
  useFrame(() => {
    const k = curl.current
    thumb.current.rotation.set(0.25 + 0.28 * k, 0, 0.87 - 0.6 * k)
    tip.current.rotation.set(0.14 + k * 0.46, 0, -0.22)
  })
  return (
    <group position-y={-0.13}>
      {holding && <mesh position={[-0.025,0.177,0.29]} material={toon('#3ac4bb',{flatShading:true})}>
        <icosahedronGeometry args={[0.179,2]}/>
      </mesh>}
      <Clickable onTap={tap('touch')}>
        <mesh position={[0, -0.08, 0]} scale={[0.436, 0.519, 0.173]} material={toon(skin, { flatShading: true })}>
          <sphereGeometry args={[1, 24, 18]} />
        </mesh>
        <mesh position={[0, -0.568, -0.093]} material={toon(skin)}>
          <cylinderGeometry args={[0.231, 0.26, 0.446, 18]} />
        </mesh>
        <mesh position={[0, -0.77, -0.093]} material={toon('#29b6b0')}>
          <cylinderGeometry args={[0.268, 0.273, 0.146, 18]} />
        </mesh>
      </Clickable>
      <Clickable onTap={tap('finger')}>
        {[0.99, 1.12, 1, 0.76].map((scale, i) => (
          <group key={i} position={[(i - 1.5) * 0.19, i === 3 ? 0.19 : 0.262, 0.035]}
            rotation-z={(1.5 - i) * 0.075} scale-y={scale}>
            <Digit index={i} curl={i === 0 || all ? curl : still} label={all && i === 2} />
          </group>
        ))}
      </Clickable>
      <Clickable onTap={tap('thumb')}>
        <group ref={thumb} position={[-0.302, -0.244, 0.075]}>
          <Pad length={0.351} radius={0.129} />
          <group ref={tip} position-y={0.351}>
            <Pad length={0.315} radius={0.104} />
            {all && <Pin label="Thumb" at={[0, 0.21, 0.095]} railY={0.41} side="left" tone="orange" onTap={tap('thumb')} />}
          </group>
        </group>
      </Clickable>
      {all && <Pin label="Touch" at={[0.22, -0.18, 0.143]} side="right" railY={0.72} tone="red" onTap={tap('touch')} />}
    </group>
  )
}

const still = { current: 0.05 }
const nerve: Point[] = [[0, 0.078, 0.14], [-0.059, -0.1, 0.14], [0.2, -0.28, 0.14], [0.48, -0.22, 0.14], [0.94, -0.38, 0.14]]

function Touch() {
  const press = useCurl()
  const ball = useRef<THREE.Mesh>(null!)
  const layers = useRef<THREE.Group>(null!)
  const flash = useRef<THREE.Group>(null!)
  useFrame(() => {
    ball.current.position.y = 0.77 - press.current * 0.45
    layers.current.scale.y = 1 - 0.19 * press.current
    flash.current.visible = press.current > 0.68
  })
  return (
    <group>
      <mesh ref={ball} material={toon('#3ac4bb', { flatShading: true })}>
        <icosahedronGeometry args={[0.231, 1]} />
      </mesh>
      <group ref={layers} position-y={-0.5}>
        {['#ffcc69', '#ff7188', skin].map((color, i) => (
          <mesh key={i} position-y={i * 0.24 + 0.124} scale={[0.42, 1, 0.41]} rotation-z={Math.PI / 2}
            material={toon(color)}>
            <capsuleGeometry args={[0.306, 1.44, 6, 16]} />
          </mesh>
        ))}
      </group>
      <Tube pts={nerve} r={0.037} color="#ee9220" />
      <mesh position={[0, 0.07, 0.14]} material={toon('#ffab19')}>
        <sphereGeometry args={[0.102, 20, 14]} />
      </mesh>
      <group ref={flash}><NerveZap pts={nerve} speed={1.35} r={0.044} count={2} /></group>
      <Pin label="Sensor" at={[0, 0.073, 0.224]} side="left" railY={0.28} />
      <Pin label="Nerve" at={[0.52, -0.23, 0.182]} side="right" railY={0.8} tone="orange" />
    </group>
  )
}

function Finger() {
  const curl = useCurl()
  const wrist = useRef<THREE.Group>(null!)
  useFrame(() => {
    // Keep the centre of the moving finger in view as the reach shortens.
    wrist.current.position.y = -0.33 + 0.20 * curl.current
  })
  return (
    <group ref={wrist} position={[0, -0.33, -0.16]}>
      <Digit curl={curl} index={0} bone />
    </group>
  )
}

export function HandStage({ focus }: { focus: Part }) {
  const tryIt = useZoom(s => s.tryIt)
  if (focus === 'touch') return <Clickable onTap={tryIt}><Touch /></Clickable>
  if (focus === 'finger') return (
    <Clickable onTap={tryIt}>
      <Finger />
    </Clickable>
  )
  return <Palm focus={focus} />
}
