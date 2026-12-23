import * as THREE from 'three'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { narrationProgress } from '../narration'
import { Clickable, NerveZap, Pin, Trail, Tube, toon, curve } from './kit'
import { useZoom, type Stage } from './zoomStore'

type ArmPart = Extract<Stage, 'arm' | 'muscle' | 'bone' | 'armNerve' | 'armBlood'>
type Point = [number, number, number]
const nerve: Point[] = [[-0.49, 0.93, 0.14], [-0.61, 0.66, 0.14], [-0.58, 0.12, 0.12], [-0.44, -0.3, 0.12]]
const vessels: Point[] = [[-0.26, 0.93, 0.19], [-0.1, 0.78, 0.21], [-0.048, 0.43, 0.266], [-0.12, 0.05, 0.26], [-0.23, -0.28, 0.2]]
const BONE = '#fff4d6'
const CARTILAGE = '#91dadc'

/** Ends are wider than the shaft, with a blue layer of cartilage at the joint. */
export function LongBone({ length, radius }: { length: number; radius: number }) {
  return (
    <group>
      <mesh position={[0, length / 2, 0]} material={toon(BONE)}>
        <capsuleGeometry args={[radius, length - radius, 5, 12]} />
      </mesh>
      {[0, length].map(y => (
        <mesh key={y} position={[0, y, 0]} scale={[1.52, 1.14, 1.23]} material={toon(BONE)}>
          <sphereGeometry args={[radius, 16, 10]} />
        </mesh>
      ))}
    </group>
  )
}

function Hand() {
  return (
    <group position={[0, 0.89, 0]}>
      <mesh position={[0, 0.17, 0]} scale={[0.144, 0.189, 0.115]} material={toon('#ffbc8e')}>
        <sphereGeometry args={[1, 18, 14]} />
      </mesh>
      {[-1, 0, 1, 2].map(i => (
        <mesh key={i} position={[(i - 0.5) * 0.075, 0.255 - 0.015 * i, 0.063]} rotation-x={0.22} material={toon('#ffbf92')}>
          <capsuleGeometry args={[0.042, 0.122, 4, 10]} />
        </mesh>
      ))}
      <mesh position={[-0.089, 0.176, 0.129]} rotation-z={-0.55} material={toon('#ffb58a')}>
        <capsuleGeometry args={[0.057, 0.126, 4, 10]} />
      </mesh>
    </group>
  )
}

// Carry one impulse into the biceps before it shortens.
const motorBranch: Point[] = [[-0.49,0.93,0.14],[-0.61,0.67,0.14],[-0.591,0.45,0.155],[-0.47,0.383,0.195],[-0.295,0.387,0.21]]
const motorPath = curve(motorBranch)
function impulse(t: number) {
  const state = useZoom.getState()
  if (state.tour?.id === 'pull') {
    const p = narrationProgress('armNerve') ?? (t < 0.5 ? 0 : 1)
    return THREE.MathUtils.smoothstep(p,0.28,0.86)*0.67 + THREE.MathUtils.smoothstep(p,0.86,1)*0.33
  }
  return (t%4.2)/4.2
}
function MotorEnding() {
  const light = useRef<THREE.Group>(null!)
  useFrame(({clock})=>{
    const phase=impulse(clock.elapsedTime)
    motorPath.getPointAt(Math.min(1,phase/0.64),light.current.position)
    light.current.position.z+=0.051
    light.current.scale.setScalar(phase<0.64?1:Math.max(0,1.7-(phase-0.64)*8))
  })
  return <>
    <Tube pts={motorBranch} r={0.032} color="#ff9f21"/>
    <group ref={light}>
      <mesh><sphereGeometry args={[0.05,18,12]}/><meshBasicMaterial color="#fffdea"/></mesh>
      <mesh><sphereGeometry args={[0.087,18,12]}/><meshBasicMaterial color="#ffc41b" transparent opacity={0.55}/></mesh>
    </group>
    <Pin at={[-0.601,0.591,0.176]} label="Nerve" side="left" railY={0.24} onTap={()=>useZoom.getState().tryIt()}/>
    <Pin at={[-0.294,0.39,0.237]} label="Muscle" side="right" railY={0.49} onTap={()=>useZoom.getState().into('fibers')}/>
  </>
}

function Elbow({ explore, motor }: { explore: boolean; motor: boolean }) {
  const lower = useRef<THREE.Group>(null!)
  const biceps = useRef<THREE.Group>(null!)
  const flesh = useRef<THREE.Mesh>(null!)
  const amount = useRef(0)
  useFrame(({ clock }, dt) => {
    // Solve both ends from the same joint angle. The lower tendon attaches
    // to the forearm, so the muscle really shortens as the wrist rises.
    const phase = (clock.elapsedTime % 3.6) / 3.6
    const action = useZoom.getState().action
    const signal = motor ? impulse(clock.elapsedTime) : 0
    const flex = motor ? THREE.MathUtils.smoothstep(signal,0.64,0.82)*(useZoom.getState().tour?.id==='pull'?1:1-THREE.MathUtils.smoothstep(signal,0.86,1))
      : action ? THREE.MathUtils.damp(amount.current, action % 2, 6, dt) : 0.5 - 0.5 * Math.cos(2 * Math.PI * phase)
    amount.current = flex
    const angle = -0.85 + flex * 1.77
    lower.current.rotation.z = angle - Math.PI / 2
    const x = 0.3 * Math.cos(angle) - 0.06
    const y = 0.3 * Math.sin(angle) - 1.24
    const len = Math.hypot(x, y)
    biceps.current.rotation.z = Math.atan2(x, -y)
    biceps.current.scale.y = len
    flesh.current.scale.set(0.157 + 0.075 * flex, 0.437, 0.147 + 0.05 * flex)
  })
  return (
    <group position={[-0.4, -0.4, 0]}>
      <LongBone length={1.28} radius={0.107} />
      <mesh material={toon(CARTILAGE)}><sphereGeometry args={[0.159, 22, 14]} /></mesh>
      <group ref={lower}>
        {[-1, 1].map(side => (
          <group key={side} position={[side * 0.073, 0.065, 0]}>
            <LongBone length={0.85} radius={0.054} />
          </group>
        ))}
        {explore ? (
          <Clickable onTap={() => useZoom.getState().into('hand')}>
            <Hand />
            <Pin at={[0, 1.08, 0.15]} label="Hand" side="right" railY={0.79} tone="orange"
              onTap={() => useZoom.getState().into('hand')} />
          </Clickable>
        ) : <Hand />}
      </group>
      <group ref={biceps} position={[0.06, 1.24, 0.075]}>
        <mesh position={[0, -0.5, 0]} material={toon('#f3ca8d')}>
          <cylinderGeometry args={[0.043, 0.033, 1, 10]} />
        </mesh>
        <mesh position={[0, -0.45, 0]} ref={flesh} material={toon('#ef4b6c', { roughness: 0.48 })}>
          <sphereGeometry args={[1, 24, 24]} />
        </mesh>
      </group>
    </group>
  )
}

export function ArmStage({ focus }: { focus: ArmPart }) {
  const into = useZoom(s => s.into)
  const all = focus === 'arm'
  const go = (s: ArmPart) => () => { if (all) into(s); else useZoom.getState().tryIt() }
  return (
    <group>
      <Clickable onTap={go('bone')}>
        <Elbow explore={all} motor={focus==='armNerve'} />
      </Clickable>
      {all && (
        <Clickable onTap={go('muscle')}>
          <mesh position={[-0.261, 0.3, 0.215]} scale={[0.205, 0.473, 0.105]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </Clickable>
      )}
      {focus === 'armNerve' && <Clickable onTap={go('armNerve')}><MotorEnding/></Clickable>}
      {all && (
        <Clickable onTap={go('armNerve')}>
          <Tube pts={nerve} r={0.038} color="#ffad14" />
          <NerveZap pts={nerve} r={0.042} speed={0.47} count={2} />
        </Clickable>
      )}
      {(all || focus === 'armBlood') && (
        <Clickable onTap={go('armBlood')}>
          <Tube pts={vessels} r={0.045} color="#bf183c" />
          <Trail pts={vessels} r={0.047} color="#ed193d" core="#ffb3ae" speed={0.46} seg={42} count={3} tail={2.4} />
        </Clickable>
      )}
      {all && <>
        <Pin at={[-0.583, 0.54, 0.14]} label="Nerve" side="left" tone="orange" onTap={go('armNerve')} />
        <Pin at={[-0.116, 0.774, 0.203]} label="Blood" side="right" tone="red" onTap={go('armBlood')} />
        <Pin at={[-0.276, 0.278, 0.256]} label="Muscle" side="right" onTap={go('muscle')} />
        <Pin at={[-0.415, -0.41, 0.13]} label="Elbow" side="left" tone="blue" onTap={go('bone')} />
      </>}
    </group>
  )
}
