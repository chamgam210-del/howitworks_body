import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { brainGeo, Clickable, NerveZap, Pin, Tube, toon } from './kit'
import { useZoom } from './zoomStore'

type Focus = 'brain' | 'cerebrum' | 'balance' | 'spine' | 'neuron'
type Point = [number, number, number]
const cord: Point[] = [[0, 0.93, 0], [0, 0.27, 0], [0, -0.28, 0], [0, -0.87, 0]]

function SpinalCord() {
  const branch: Point[] = [[0, -0.12, 0], [0.18, -0.19, 0], [0.54, -0.26, 0], [0.81, -0.38, 0]]
  return (
    <group>
      <Tube pts={cord} r={0.112} color="#ffd07f" />
      {[-1, 1].map(s => (
        <group key={s} scale-x={s}>
          {[-0.5, 0, 0.5].map(y => (
            <group key={y} position-y={y}>
              <Tube pts={branch} color="#ffac38" r={0.052} />
              <NerveZap pts={[[0, 0.93 - y, 0.12], ...branch]} r={0.027} speed={0.49} count={1} />
            </group>
          ))}
        </group>
      ))}
      {[-0.58, -0.08, 0.42, 0.92].map(y => (
        <group key={y} position={[0, y, -0.019]}>
          <mesh rotation-x={Math.PI / 2} material={toon('#ffefcb')}>
            <torusGeometry args={[0.242, 0.113, 10, 22, Math.PI * 1.92]} />
          </mesh>
          <mesh position={[0, 0, -0.26]} scale={[0.36, 0.161, 0.18]} material={toon('#fff1cc')}>
            <sphereGeometry args={[1, 18, 12]} />
          </mesh>
        </group>
      ))}
      <Pin label="Bone" at={[-0.24, 0.42, 0.04]} side="left" tone="orange" />
      <Pin label="Nerve" at={[0.56, -0.27, 0.07]} side="right" />
    </group>
  )
}

const axon: Point[] = [[-0.56, 0, 0.06], [-0.25, 0.08, 0.05], [0.24, -0.07, 0.07], [0.59, 0.018, 0.06], [0.81, 0.18, 0.06]]

function Neuron() {
  const core = useRef<THREE.Mesh>(null!)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime % 2
    core.current.scale.setScalar(0.109 + Math.exp(-8 * t) * 0.065)
  })
  return (
    <group>
      {Array.from({ length: 7 }, (_, i) => (
        <group key={i} position-x={-0.55} rotation-z={0.84 + 0.765 * i}>
          <Tube pts={[[0, 0, 0], [0.25, 0.032, 0], [0.45, -0.04, 0]]} color="#9c6ddd" r={0.033} />
          <Tube pts={[[0.25, 0.032, 0], [0.35, 0.09, 0], [0.43, 0.17, 0]]} color="#9c6ddd" r={0.024} />
        </group>
      ))}
      <mesh position-x={-0.55} material={toon('#aa76df', { flatShading: true })}>
        <icosahedronGeometry args={[0.216, 2]} />
      </mesh>
      <mesh ref={core} position={[-0.55, 0, 0.157]} material={toon('#ffb23a')}><sphereGeometry args={[1, 20, 16]} /></mesh>
      <Tube pts={axon} r={0.052} color="#875acc" />
      {[-0.214, 0.017, 0.248, 0.48].map((x, i) => (
        <mesh key={i} position={[x, [0.07, 0, -0.07, -0.03][i], 0.06]} rotation-z={Math.PI / 2 + [-0.18, -0.4, -0.05, 0.32][i]} material={toon('#66cfdf')}>
          <capsuleGeometry args={[0.077, 0.048, 5, 10]} />
        </mesh>
      ))}
      {[-0.24, -0.039, 0.18].map(y => (
        <group key={y}>
          <Tube pts={[[0.59, 0.018, 0.06], [0.7, y * 0.6, 0.065], [0.81, y, 0.06]]} r={0.036} color="#875acc" />
          <mesh position={[0.81, y, 0.06]} material={toon('#fb906d')}><icosahedronGeometry args={[0.065, 2]} /></mesh>
        </group>
      ))}
      <Pin at={[-0.55,0.1,0.182]} label="Cell body" side="left" railY={0.18} onTap={()=>useZoom.getState().tryIt()}/>
      <Pin at={[-0.096,0.046,0.108]} label="Axon" side="left" railY={0.79} onTap={()=>useZoom.getState().tryIt()}/>
      <Pin at={[0.81,0.18,0.109]} label="Nerve ending" railY={0.21} onTap={()=>useZoom.getState().into('synapse')}/>
      <NerveZap pts={axon} r={0.057} speed={0.5} count={1} />
    </group>
  )
}

function Balance() {
  const board = useRef<THREE.Group>(null!)
  const shape = useMemo(brainGeo, [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime % 4
    board.current.rotation.z = 0.42 * Math.cos(6 * t) * Math.exp(-1.18 * t)
  })
  return (
    <group>
      <mesh position={[0, -0.74, 0]} material={toon('#7959cb')}><coneGeometry args={[0.27, 0.4, 10]} /></mesh>
      <group ref={board} position-y={-0.482}>
        <mesh material={toon('#247cbb')}><boxGeometry args={[1.74, 0.086, 0.48]} /></mesh>
        {[-1, 1].map(s => (
          <mesh key={s} position={[s * 0.67, 0.175, 0]} material={toon('#ffc03d')}>
            <icosahedronGeometry args={[0.14, 1]} />
          </mesh>
        ))}
      </group>
      {[-1, 1].map(s => (
        <mesh key={s} geometry={shape} position={[s * 0.244, 0.42, 0]} scale={[0.354, 0.29, 0.41]} material={toon('#d26599')} />
      ))}
      <NerveZap pts={[[0.25, 0.5, 0.4], [0, 0.22, 0.22], [0, -0.44, 0]]} speed={0.7} r={0.032} count={1} />
    </group>
  )
}

function Cerebrum() {
  const shape = useMemo(brainGeo, [])
  return (
    <>
      {[-1, 1].map(s => (
        <group key={s} scale={[s, 1, 1]}>
          <mesh geometry={shape} position={[0.33, 0.09, 0]} scale={[0.4, 0.62, 0.75]} material={toon('#f1819a')} />
          {[0, 1, 2].map(i => {
            const y = 0.39 - 0.205 * i
            const pts: Point[] = [
              [0.07, y, 0.48], [0.18, y + 0.12, 0.58], [0.36, y + 0.065, 0.675],
              [0.47, y + 0.125, 0.58], [0.6, y - 0.01, 0.47], [0.69, y - 0.035, 0.18],
            ]
            return (
              <group key={i}>
                <Tube pts={pts} r={0.099} color="#ff95a9" />
                <NerveZap pts={pts.map(([x, a, z]) => [x, a, z + 0.103])} r={0.026} speed={0.44 + 0.07 * i} count={1} />
              </group>
            )
          })}
        </group>
      ))}
    </>
  )
}

export function BrainStage({ focus }: { focus: Focus }) {
  const shape = useMemo(brainGeo, [])
  const { into, tryIt } = useZoom.getState()
  if (focus === 'neuron') return <Clickable onTap={tryIt}><Neuron /></Clickable>
  if (focus === 'spine') return <Clickable onTap={tryIt}><SpinalCord /></Clickable>
  if (focus === 'balance') return <Clickable onTap={tryIt}><Balance /></Clickable>
  if (focus === 'cerebrum') return (
    <Clickable onTap={() => into('neuron')}>
      <Cerebrum />
      <Pin label="Nerve cell" at={[-0.38, 0.22, 0.75]} side="left" railY={0.18} onTap={() => into('neuron')} />
    </Clickable>
  )
  return (
    <group>
      <Clickable onTap={() => into('spine')}>
        <Tube pts={[[0, -1.05, 0], [0, -0.58, -0.1], [0, -0.15, 0]]} color="#ef9a92" r={0.148} />
      </Clickable>
      <Clickable onTap={() => into('cerebrum')}><Cerebrum /></Clickable>
      <Clickable onTap={() => into('balance')}>
        {[-1, 1].map(s => (
          <mesh key={s} geometry={shape} position={[s * 0.21, -0.46, -0.16]} scale={[0.33, 0.266, 0.42]} material={toon('#c16f97')} />
        ))}
      </Clickable>
      <Pin label="Cerebrum" at={[-0.43, 0.31, 0.65]} side="left" railY={0.19} onTap={() => into('cerebrum')} />
      <Pin label="Cerebellum" at={[0.31, -0.565, 0.19]} side="right" railY={0.74} tone="red" onTap={() => into('balance')} />
      <Pin label="Spinal cord" at={[0, -0.868, 0.13]} side="left" railY={0.88} tone="orange" onTap={() => into('spine')} />
    </group>
  )
}
