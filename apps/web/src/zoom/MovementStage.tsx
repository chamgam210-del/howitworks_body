import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Clickable, Pin, Tube, toon } from './kit'
import { LongBone } from './ArmStage'
import { useZoom } from './zoomStore'

type Part = 'neck' | 'back' | 'thigh' | 'calf' | 'shoulder' | 'eyebrow'
const bone = '#ffebc5'
const muscle = '#ed556e'

function motion(t: number) {
  const action = useZoom.getState().action
  return action ? action % 2 : 0.5 - 0.5 * Math.cos(t * 2.1)
}

function Column({ neck }: { neck: boolean }) {
  const boneView = () => useZoom.getState().into('vertebra')
  const discView = () => useZoom.getState().into('disc')
  const chain = useRef<THREE.Group>(null!)
  const count = neck ? 7 : 17
  const length = neck ? 1.12 : 1.68
  const gap = length / count
  useFrame(({ clock }, dt) => {
    const k = motion(clock.elapsedTime)
    chain.current.children.forEach((joint, i) => {
      const u = i / count
      const angle = (neck ? 0.52 : 0.68) * k
      joint.position.set(0.5 * length * angle * u*u, u*length * (1 - angle*angle*u*u/6),0.05*Math.sin(u*Math.PI*2))
      joint.rotation.z = -u * angle
      joint.rotation.y = THREE.MathUtils.damp(joint.rotation.y, neck ? 0.5*u*k : 0, 7, dt)
    })
  })
  return (
    <group ref={chain} position={[-0.19, -0.79, 0]}>
      {Array.from({length:count}, (_, i) => (
        <group key={i}>
          <Clickable onTap={boneView}>
            <mesh scale={[0.21 - i/count*0.07, gap*0.37, 0.13]} material={toon(bone)}><icosahedronGeometry args={[1,2]}/></mesh>
          </Clickable>
          {i < count - (neck ? 2 : 1) && <Clickable onTap={discView}>
            <mesh position-y={gap*0.5} scale={[0.12,gap*0.24,0.096]} material={toon('#51cec7')}><sphereGeometry args={[1,16,10]}/></mesh>
          </Clickable>}
          <Clickable onTap={() => useZoom.getState().into('spine')}>
            <mesh position-z={0.115} material={toon('#ffad2d')}><capsuleGeometry args={[0.027,gap,4,8]}/></mesh>
            <mesh position-z={0.115} visible={false}><boxGeometry args={[0.1,gap,0.07]}/></mesh>
          </Clickable>
          {i === 2 && <Pin at={[-0.08,0,0.1]} label="Bone" side="left" railY={0.77} onTap={boneView}/>}
          {i === 4 && <Pin at={[0,0,0.14]} label="Spinal cord" side="right" railY={0.58} onTap={() => useZoom.getState().into('spine')}/>}
          {i === (neck ? 4 : 11) && <Pin at={[-0.08,gap*0.5,0.08]} label="Disc" side="left" railY={0.27} onTap={discView}/>}
        </group>
      ))}
      {neck && <group>
        <mesh position-y={0.3} scale={[0.365,0.36,0.32]} material={toon(bone)}><icosahedronGeometry args={[1,2]} /></mesh>
        <mesh position={[0.15,0.1,0.03]} scale={[0.212,0.15,0.22]} material={toon(bone)}><icosahedronGeometry args={[1,1]}/></mesh>
        <Pin at={[0,0.38,0.26]} side="left" label="Skull" railY={0.13} />
      </group>}
    </group>
  )
}

function Joint({ part }: { part: 'shoulder' | 'calf' | 'thigh' }) {
  const pivot = useRef<THREE.Group>(null!)
  const belly = useRef<THREE.Mesh>(null!)
  const tendon = useRef<THREE.Mesh>(null!)
  const calf = part === 'calf'
  const shoulder = part === 'shoulder'
  useFrame(({ clock }, dt) => {
    const k = motion(clock.elapsedTime)
    const angle = shoulder ? Math.PI+1.83*k : calf ? -0.48*k : Math.PI-1.19*(1-k)
    pivot.current.rotation.z = THREE.MathUtils.damp(pivot.current.rotation.z, angle, 8, dt)
    belly.current.scale.set(0.128+0.045*k,0.37-0.07*k,0.13)
    if (calf) {
      // Pivot around the toes. Keep the cord joined to both the moving
      // heel and the shortening calf, including between button presses.
      const a = pivot.current.rotation.z
      const sin = Math.sin(a), cos = Math.cos(a)
      const leg = pivot.current.parent!
      leg.position.x = -0.16 + 0.56 * (1 - cos) - 0.13 * sin
      leg.position.y = -0.59 - 0.56 * sin - 0.13 * (1 - cos)
      const x = -0.245 * cos + 0.07 * sin
      const y = -0.245 * sin - 0.07 * cos
      const dx = -0.179 - x, dy = 0.51 - 0.85 * belly.current.scale.y - y
      tendon.current.position.set(x + dx / 2, y + dy / 2, 0.084)
      tendon.current.rotation.z = -Math.atan2(dx, dy)
      tendon.current.scale.y = Math.hypot(dx, dy)
    }
  })
  return <group position={[shoulder ? -0.32 : calf ? -0.16 : 0.34,shoulder ? 0.28 : calf ? -0.59 : -0.02,0]}>
    {shoulder ? <mesh position={[-0.24,-0.08,0]} scale={[0.26,0.43,0.14]} rotation-z={-0.48} material={toon(bone)}>
      <icosahedronGeometry args={[1,1]}/>
    </mesh> : <LongBone length={0.86} radius={0.106}/>}
    <Clickable onTap={() => shoulder ? useZoom.getState().tryIt() : useZoom.getState().into(calf ? 'ankle' : 'knee')}>
      <mesh material={toon('#6bd8df')}><sphereGeometry args={[0.17,16,12]}/></mesh>
    </Clickable>
    <group ref={pivot} rotation-z={calf ? 0 : Math.PI}>
      {calf ? <>
        <mesh position={[0.15,-0.08,0]} scale={[0.47,0.125,0.18]} material={toon(bone)}><icosahedronGeometry args={[1,2]}/></mesh>
        <Pin at={[-0.25,-0.09,0.11]} label="Heel" side="left" railY={0.84} onTap={() => useZoom.getState().into('heel')}/>
      </> : <LongBone length={0.87} radius={0.107}/>}
      {shoulder && <Pin at={[0,0.63,0.12]} label="Arm" side="right" railY={0.68} onTap={() => useZoom.getState().into('arm')}/>}
    </group>
    <mesh ref={belly} position={shoulder ? [0,0.19,0.09] : [calf ? -0.179 : 0.15,0.51,0.075]} rotation-z={shoulder ? 1.41 : 0} material={toon(muscle)}>
      <sphereGeometry args={[1,20,16]}/>
    </mesh>
    {shoulder ? <Pin at={[-0.18,0,0.13]} label="Socket" side="left" railY={0.34}/> : <>
      {calf ? <mesh ref={tendon} material={toon('#ffe5a9')}>
        <cylinderGeometry args={[0.044,0.035,1,12]}/>
        <Pin at={[0,0,0.04]} side="left" label="Achilles tendon" railY={0.44} onTap={useZoom.getState().tryIt}/>
      </mesh> : <Tube pts={[[0.15,0.35,0.08],[0.16,0.09,0.11],[0.06,-0.09,0.07]]} color="#ffe5a9" r={0.039}/>}
      <Pin at={[0,0.64,0.11]} side={calf ? 'right' : 'left'} label={calf ? 'Shin bone' : 'Femur'} railY={0.21}/>
      <Pin at={[calf ? -0.179 : 0.15,0.49,0.19]} side={calf ? 'left' : 'right'} railY={calf ? 0.28 : 0.41} label={calf ? 'Calf' : 'Thigh muscle'}/>
      {calf && <Pin at={[0,0,0.17]} side="right" label="Ankle" railY={0.7} onTap={() => useZoom.getState().into('ankle')}/>}
      {!calf && <Pin at={[0,0,0.17]} side="right" label="Knee" railY={0.73} onTap={() => useZoom.getState().into('knee')}/>}
    </>}
  </group>
}

export function MovementStage({ part }: { part: Exclude<Part,'eyebrow'> }) {
  return <Clickable onTap={useZoom.getState().tryIt}>
    {part === 'neck' || part === 'back' ? <Column neck={part === 'neck'}/> : <Joint part={part}/>}
  </Clickable>
}
