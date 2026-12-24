import * as THREE from 'three'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Milo } from '../scene/Milo'
import { Clickable, Pin, Tube, toon } from './kit'
import { LongBone } from './ArmStage'
import { useZoom } from './zoomStore'

const SHOE = '#3980e7'
const SOLE = '#fff4df'

function Shoe() {
  return (
    <group>
      <mesh position={[0.165, 0.06, 0]} scale={[0.48, 0.074, 0.225]} material={toon(SOLE)}>
        <sphereGeometry args={[1, 20, 10]} />
      </mesh>
      <mesh position={[0.138, 0.137, 0]} scale={[0.47, 0.133, 0.22]} rotation-z={-0.06} material={toon(SHOE)}>
        <sphereGeometry args={[1, 18, 12]} />
      </mesh>
      <mesh position={[-0.043, 0.216, 0]} scale={[0.269, 0.17, 0.21]} rotation-z={-0.21} material={toon(SHOE)}>
        <sphereGeometry args={[1, 20, 12]} />
      </mesh>
      <mesh position={[-0.075, 0.32, 0]} rotation-x={Math.PI / 2} material={toon('#ffce57')}>
        <torusGeometry args={[0.161, 0.043, 8, 18]} />
      </mesh>
      {[0, 1, 2].map(i => {
        const x = 0.12 + i * 0.078
        const y = 0.342 - i * 0.032
        return <Tube key={i} pts={[[x, y - 0.103, -0.161], [x, y, 0], [x, y - 0.103, 0.161]]} r={0.022} color={SOLE} />
      })}
      <mesh position={[0.475, 0.125, -0.004]} scale={[0.16, 0.102, 0.177]} material={toon('#fc7967')}>
        <sphereGeometry args={[1, 16, 10]} />
      </mesh>
    </group>
  )
}

function Ground({ y }: { y: number }) {
  return (
    <mesh position={[0, y, 0]} scale={[1.13, 0.065, 0.51]} material={toon('#73c9c3', { roughness: 0.85 })}>
      <sphereGeometry args={[1, 32, 12]} />
    </mesh>
  )
}

function Step() {
  const into = useZoom(s => s.into)
  const foot = useRef<THREE.Group>(null!)
  const leg = useRef<THREE.Group>(null!)
  useFrame(({ clock }) => {
    const phase = (clock.elapsedTime / 3.8) % 1
    const t = Math.min(phase / 0.63, 1)
    const a = 0.32 * (1 - THREE.MathUtils.smoothstep(t, 0, 0.42)) - 0.75 * THREE.MathUtils.smoothstep(t, 0.55, 1)
    const u = Math.max(0, (phase - 0.63) / 0.37)
    const angle = a + 1.07 * THREE.MathUtils.smoothstep(u, 0, 1)
    const pivot = a > 0 ? -0.26 : 0.58
    const g = foot.current
    g.rotation.z = angle
    // Ease back to the heel contact point during the swing.
    const swing = THREE.MathUtils.smoothstep(u, 0, 1)
    g.position.x = -0.15 + THREE.MathUtils.lerp(pivot * (1 - Math.cos(a)), -0.26 * (1 - Math.cos(0.32)), swing)
    g.position.y = -0.46 - pivot * Math.sin(a) + 0.22 * Math.sin(u * Math.PI) - (0.58 * Math.sin(0.75) - 0.26 * Math.sin(0.32)) * swing
    leg.current.rotation.z = -angle + (0.33 - 0.76 * t) + 0.76 * u
  })
  return (
    <group>
      <Ground y={-0.525} />
      <group ref={foot}>
        <group onClick={e => {
          if (e.nativeEvent.button !== 0 || e.delta > 7) return
          e.stopPropagation()
          const hit = foot.current.worldToLocal(e.point.clone())
          into(hit.x > 0.34 ? 'toes' : hit.y > 0.24 && hit.x < 0.08 ? 'ankle' : hit.x < -0.06 ? 'heel' : 'arch')
        }}>
          <Shoe />
        </group>
        <Pin at={[-0.18, 0.09, 0.15]} label="Heel" side="left" railY={0.76} onTap={() => into('heel')} />
        <Pin at={[0.48, 0.11, 0.16]} label="Toes" side="right" railY={0.5} onTap={() => into('toes')} />
        <Pin at={[0.12, 0.06, 0.19]} label="Arch" side="right" railY={0.82} onTap={() => into('arch')} />
        <Pin at={[-0.075, 0.33, 0.16]} label="Ankle" side="left" railY={0.35} onTap={() => into('ankle')} />
        <group ref={leg} position={[-0.075, 0.33, 0]}>
          <mesh position={[0, 0.225, 0]} material={toon('#ffb68d')}>
            <capsuleGeometry args={[0.132, 0.54, 8, 16]} />
          </mesh>
          <mesh position={[0, 0.095, 0]} material={toon('#fffdf2')}>
            <cylinderGeometry args={[0.151, 0.123, 0.32, 16]} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

function Knee({ detail = false }: { detail?: boolean }) {
  const into = useZoom(s => s.into)
  const cap = useRef<THREE.Group>(null!)
  const shin = useRef<THREE.Group>(null!)
  const thigh = useRef<THREE.Group>(null!)
  useFrame(({ clock }, dt) => {
    const action = useZoom.getState().action
    const bend = action
      ? THREE.MathUtils.damp(-shin.current.rotation.z, 0.12 + 0.69 * (action % 2), 6, dt)
      : 0.12 + 0.69 * Math.pow(0.5 - 0.5 * Math.cos(clock.elapsedTime * 2.5), 1.24)
    // Keep the knee centered in the kneecap close-up.
    if (detail) shin.current.position.set(0.26 - 0.84 * Math.sin(bend), 0.76 - 0.84 * Math.cos(bend), 0)
    shin.current.rotation.z = -bend
    thigh.current.rotation.z = bend * 2
    cap.current.rotation.z = bend
    cap.current.position.y = 0.076 - bend * 0.077
  })
  return (
    <group position={[-0.26, -0.76, 0]}>
      {!detail && <Ground y={-0.215} /> }
      {!detail && <group position={[0.085, -0.15, 0]} scale={0.55}><Shoe /></group>}
      <group ref={shin}>
        <LongBone length={0.84} radius={0.116} />
        <group position={[0, 0.84, 0]}>
          <mesh material={toon('#75dddf')} scale={[0.194, 0.119, 0.18]}>
            <sphereGeometry args={[1, 20, 16]} />
          </mesh>
          <group ref={cap}>
            <Clickable onTap={() => detail ? useZoom.getState().tryIt() : into('kneecap')}>
              <mesh position={[0.193, 0, 0.06]} scale={[0.083, 0.139, 0.14]} material={toon('#ff9235')}>
                <sphereGeometry args={[1, 18, 14]} />
              </mesh>
            </Clickable>
            <Pin at={[0.19, 0, 0.16]} label="Kneecap" side="right" railY={0.47} tone="orange" onTap={detail ? undefined : () => into('kneecap')} />
          </group>
          <group ref={thigh} position={[0, 0.146, 0]}>
            <LongBone length={0.745} radius={0.136} />
            <mesh position={[0.13, 0.431, 0.067]} scale={[0.12, 0.371, 0.097]} material={toon('#ff748d')}>
              <sphereGeometry args={[1, 20, 16]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  )
}

type FootPart = 'ankle' | 'arch' | 'heel' | 'toes'

function FootDetail({ part }: { part: FootPart }) {
  const foot = useRef<THREE.Group>(null!)
  const pad = useRef<THREE.Mesh>(null!)
  const toes = useRef<THREE.Group>(null!)
  const load = useRef(0)
  useFrame(({ clock }, dt) => {
    const n = useZoom.getState().action
    const wave = 0.5 - 0.5 * Math.cos(clock.elapsedTime * 2.55)
    const k = load.current = THREE.MathUtils.damp(load.current, n ? n % 2 : wave, 8, dt)
    if (part === 'toes') {
      toes.current.children.forEach((toe, i) => {
        toe.rotation.z = 0.42 * Math.sin(clock.elapsedTime * (n ? 8 : 4) + 0.71 * i)
      })
    } else if (part === 'ankle') {
      foot.current.rotation.z = 0.28 - 0.82 * k
    } else if (part === 'heel') {
      foot.current.position.y = -0.08 - 0.36 * k
      pad.current.scale.y = 0.19 - 0.093 * k
      pad.current.scale.x = 0.29 + 0.065 * k
      pad.current.position.y = -0.19 - 0.24 * k
    } else {
      foot.current.scale.y = 1 - 0.32 * k
    }
  })
  return <Clickable onTap={useZoom.getState().tryIt}>
    {part === 'toes' ? <>
      <mesh position-x={-0.23} scale={[0.56,0.19,0.54]} material={toon('#f6a57a')}><sphereGeometry args={[1,24,16]} /></mesh>
      <group ref={toes}>
        {[0,1,2,3,4].map(i => <group key={i} position={[0.26 - 0.014*i*i,0,0.39 - 0.194*i]}>
          <mesh position-x={0.16} material={toon('#ffb485')} rotation-z={Math.PI/2}>
            <capsuleGeometry args={[i ? 0.105 - i*0.005 : 0.132,0.35 - 0.033*i,6,14]} />
          </mesh>
          <mesh position={[0.35-0.016*i, i ? 0.08 : 0.116,0]} scale={[0.076,0.026,i ? 0.061 : 0.09]} material={toon('#ffe0ce')}>
            <sphereGeometry args={[1,14,8]} />
          </mesh>
          {!i && <Pin at={[0.35,0.15,0]} label="Big toe" side="right" />}
        </group>)}
      </group>
    </> : <>
      {part !== 'ankle' && <Ground y={-0.59} />}
      {part === 'ankle' && <group position={[-0.44,0.1,0]}><LongBone length={0.82} radius={0.135} /></group>}
      <group ref={foot} position={part === 'ankle' ? [-0.44,0.1,0] : [-0.46,-0.52,0]}>
        <group position-y={part === 'ankle' ? -0.51 : 0}>
          <mesh position={[0,0.19,0]} scale={[0.283,0.185,0.24]} material={toon('#ffdfac')}>
            <icosahedronGeometry args={[1,2]} />
          </mesh>
          <mesh position={[0.035,0.44,0]} material={toon('#72d5dc')}><icosahedronGeometry args={[0.155,2]} /></mesh>
          {[0,1,2,3,4].map(i => <group key={i} position={[0.09,0.34,0]} rotation-y={(i-2)*0.17}>
            <Tube pts={[[0,0,0],[0.24,0.075,0],[0.73,-0.212,0],[0.82,-0.235,0]]} r={0.085} color="#fff0cf" />
            <Tube pts={[[0.85,-0.235,0],[1,-0.27,0],[1.18-i*0.042,-0.27,0]]} r={0.063} color="#ffdc9a" />
          </group>)}
          {part === 'arch' && <Pin at={[0.4,0.3,0.14]} label="Arch" side="right" />}
          {part === 'ankle' && <Pin at={[0.04,0.46,0.16]} label="Ankle" side="left" />}
        </group>
      </group>
      {part === 'heel' && <mesh ref={pad} position-x={-0.46} scale={[0.29,0.19,0.26]} material={toon('#f96c88')}>
        <sphereGeometry args={[1,24,16]} />
        <Pin at={[0,0,1]} label="Heel pad" side="left" />
      </mesh>}
    </>}
  </Clickable>
}

export function LegsStage({ focus }: { focus: 'legs' | 'knee' | 'foot' | 'kneecap' | FootPart }) {
  const into = useZoom(s => s.into)
  if (focus === 'knee' || focus === 'kneecap') return <Knee detail={focus === 'kneecap'} />
  if (focus === 'foot') return <Step />
  if (focus !== 'legs') return <FootDetail key={focus} part={focus} />
  return (
    <group>
      <Milo walk onTap={into} />
      <Pin at={[-0.17, 0.56, 0.04]} label="Knee" side="left" onTap={() => into('knee')} />
      <Pin at={[0.19, 0.09, 0.2]} label="Foot" side="right" tone="orange" onTap={() => into('foot')} />
    </group>
  )
}
