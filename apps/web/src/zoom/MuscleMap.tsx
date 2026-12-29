import * as THREE from 'three'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clickable, Pin, Tube, ballGeo, mergeParts, toon, tubeGeo } from './kit'
import { narrationProgress } from '../narration'
import clues from './clues.json'
import { LivingFace } from './LivingFace'
import { BodyOutline } from './SkeletonStage'
import { useZoom, type Stage } from './zoomStore'

type P = [number,number,number]
const go = (id: Stage) => () => useZoom.getState().into(id)
const move = () => useZoom.getState().tryIt()
const ivory = '#fff1c8', red = '#e34655', rose = '#ff7867', teal = '#15abb2'
const sphere = ballGeo([0,0,0],1,[32,22])
const sides = [-1,1]
function Oval({at,size,color=ivory,turn=0}:{at:P;size:P;color?:string;turn?:number}) {
  return <mesh geometry={sphere} material={toon(color)} position={at} scale={size} rotation-z={turn}/>
}

// Strands run from end to end, following the curvature of the belly.
const stripes = mergeParts([-0.62,-0.28,0.06,0.4,0.7].map(x =>
  tubeGeo(Array.from({length:13},(_,i):P=>{
    const y = (i-6)*0.15, w = Math.sqrt(1-y*y)
    return [x*w,y,Math.sqrt(1-x*x)*w]
  }),0.022,20,5)))
function Belly({color=red}:{color?:string}) {
  return <>
    <mesh geometry={sphere} material={toon(color)}/>
    <mesh geometry={stripes} material={toon(color===teal?'#7fe6d8':'#ffad93')}/>
  </>
}

export function MuscleMap() {
  const arms = useRef<THREE.Group>(null!)
  const contraction = useRef(0)
  const chest = useRef<THREE.Group>(null!)
  useFrame(({clock},dt)=>{
    const t=clock.elapsedTime
    const {action,tour,round}=useZoom.getState()
    const goal = round ? Number(round.solved && clues[round.system][round.index].target === 'pair') : action%2
    contraction.current=THREE.MathUtils.damp(contraction.current,goal,6,dt)
    const flex=tour ? 0.5-0.5*Math.cos(t*3.1) : contraction.current
    for(const g of arms.current.children) g.scale.set(1+0.22*flex,1-0.17*flex,1+0.22*flex)
    chest.current.scale.y=1+0.035*Math.sin(2*t)
  })
  return <>
    <BodyOutline/>
    <group position={[0,2.351,0.024]} scale={0.949}>
      <LivingFace onPick={go('skull')}/>
    </group>
    {sides.map(s=><Oval key={s} at={[0.078*s,2.02,0]} size={[0.037,0.154,0.034]} turn={-0.36*s} color={red}/>)}
    <group ref={chest} position-y={1.7}>
      {sides.map(s=><Clickable key={s} onTap={go('core')}>
        <Oval at={[0.138*s,0.108,0.02]} size={[0.15,0.122,0.07]} turn={0.19*s} color={red}/>
      </Clickable>)}
    </group>
    {sides.map(s=><group key={s} scale-x={s}>
      <Clickable onTap={go('shoulder')}>
        <Oval at={[0.296,1.81,0.018]} size={[0.092,0.121,0.09]} turn={0.49} color={rose}/>
      </Clickable>
      <Clickable onTap={go('core')}>
        {[0,1,2,3].map(i=><Oval key={i} at={[0.071,1.618-i*0.112,0.045]} size={[0.066,0.053,0.043]} color={i%2?red:rose}/>)}
        <Oval at={[0.202,1.472,0]} size={[0.056,0.209,0.048]} turn={-0.13} color={red}/>
      </Clickable>
      <Clickable onTap={go('finger')}>
        <Tube pts={[[0.391,1.535,0],[0.463,1.348,0],[0.5,1.126,0]]} color={ivory} r={0.024}/>
        <group position={[0.44,1.404,0.02]} rotation-z={0.32} scale={[0.059,0.165,0.05]}><Belly color={rose}/></group>
        <Oval at={[0.496,1.171,0]} size={[0.042,0.06,0.031]} color={red}/>
      </Clickable>
      <Clickable onTap={go('thigh')}>
        <Tube pts={[[0.164,1.224,0],[0.167,0.9,0],[0.165,0.628,0]]} r={0.048} color={ivory}/>
        {[-1,0,1].map(i=><group key={i} position={[0.157+i*0.065,0.96,0.035-Math.abs(i)*0.035]} rotation-z={i*0.04} scale={[0.055,0.264+0.029*i,0.074]}>
          <Belly color={i?red:rose}/>
        </group>)}
      </Clickable>
      <Clickable onTap={go('calf')}>
        <Tube pts={[[0.168,0.607,0],[0.171,0.387,0],[0.158,0.1,0],[0.22,0.069,0]]} r={0.026} color={ivory}/>
        <group position={[0.163,0.445,0]} scale={[0.074,0.192,0.065]}><Belly/></group>
      </Clickable>
    </group>)}
    <Clickable onTap={go('pair')}>
      {sides.map(s=><Tube key={s} pts={[[s*0.3,1.84,0],[s*0.37,1.66,0],[s*0.41,1.485,0]]} r={0.031} color={ivory}/>)}
      <group ref={arms}>{sides.map(s=><group key={s} position={[s*0.366,1.657,0.045]} rotation-z={s*0.32}>
        <group scale={[0.064,0.15,0.062]}><Belly/></group>
      </group>)}</group>
    </Clickable>
    <Pin at={[-0.208,2.214,0.186]} label="Jaw" side="left" railY={0.14} onTap={go('skull')}/>
    <Pin at={[0.302,1.833,0.06]} label="Shoulder" railY={0.24} onTap={go('shoulder')}/>
    <Pin at={[-0.365,1.667,0.09]} label="Biceps" side="left" railY={0.36} onTap={go('pair')}/>
    <Pin at={[0.067,1.5,0.08]} label="Belly" railY={0.45} onTap={go('core')}/>
    <Pin at={[-0.477,1.26,0.02]} label="Tendons" side="left" railY={0.565} onTap={go('finger')}/>
    <Pin at={[0.158,0.949,0.087]} label="Thigh" railY={0.67} onTap={go('thigh')}/>
    <Pin at={[-0.166,0.456,0.07]} label="Calf" side="left" railY={0.82} onTap={go('calf')}/>
  </>
}

// Shorten the active muscle without changing its approximate volume.
// A button holds the chosen pose until the child chooses the other one.
function usePose(stage: 'pair' | 'core' | 'fibers', speed:number, animate:(amount:number)=>void) {
  const current=useRef(0)
  useFrame(({clock},dt)=>{
    const { action, tour }=useZoom.getState()
    if (tour?.id === 'pull') {
      const p = narrationProgress(stage) ?? (clock.elapsedTime < 0.5 ? 0 : 1)
      const start = stage === 'fibers' ? 0.51 : 0.23
      const end = stage === 'pair' ? 0.63 : 0.76
      current.current = THREE.MathUtils.smoothstep(p,start,end)
      if (stage === 'pair') current.current *= 1-THREE.MathUtils.smoothstep(p,0.74,0.98)
    } else if (tour) current.current = 0.5-0.5*Math.cos(clock.elapsedTime*speed)
    else current.current = THREE.MathUtils.damp(current.current,action%2,6,dt)
    animate(current.current)
  })
}

export function ElbowPair() {
  const forearm=useRef<THREE.Group>(null!)
  const flexor=useRef<THREE.Group>(null!)
  const extensor=useRef<THREE.Group>(null!)
  usePose('pair',1.3,v=>{
    const angle=0.25+1.57*v
    forearm.current.rotation.z=angle
    const x=0.24*Math.sin(angle)+0.048*Math.cos(angle), y=0.24*Math.cos(angle)-0.048*Math.sin(angle)
    const length=Math.hypot(x-0.096,y+0.81)
    flexor.current.position.set((x+0.096)/2,(0.81-y)/2,0.056)
    flexor.current.rotation.z=Math.atan2(x-0.096,y+0.81)
    flexor.current.scale.set(1/Math.sqrt(length),length,1/Math.sqrt(length))
    extensor.current.scale.set(1-0.3*v,0.85+0.15*v,1-0.25*v)
  })
  return <group position={[-0.215,-0.045,0]}>
    <Clickable onTap={go('bone')}>
      <Tube pts={[[0,0,0],[0,0.4,0],[0,0.78,0]]} r={0.065} color={ivory}/>
      <Oval at={[0,0.78,0]} size={[0.122,0.104,0.1]}/>
      <Oval at={[0,0,0]} size={[0.117,0.107,0.11]}/>
    </Clickable>
    <group ref={forearm}>
      <Clickable onTap={move}>
        {sides.map(i=><Tube key={i} pts={[[0,0,0],[0.046*i,-0.34,0],[0.05*i,-0.692,0]]} r={0.041} color={ivory}/>)}
        <Oval at={[0,-0.706,0]} size={[0.102,0.062,0.063]}/>
      </Clickable>
      <Pin at={[0.045,-0.59,0.04]} label="Forearm" onTap={move}/>
    </group>
    <Clickable onTap={go('fibers')}>
      <group ref={flexor}>
        <Tube pts={[[0,0.5,0],[0,0,0],[0,-0.5,-0.056]]} r={0.028} color={ivory}/>
        <group scale={[0.113,0.36,0.1]}><Belly/></group>
        <Pin at={[0.06,0,0.069]} label="Biceps" railY={0.16} onTap={go('fibers')}/>
        <Pin at={[0,-0.42,0.03]} label="Tendon" railY={0.5} onTap={move}/>
      </group>
    </Clickable>
    <Clickable onTap={move}>
      <Tube pts={[[0,0.76,0],[-0.15,0.67,0],[-0.155,0.16,0],[-0.096,-0.016,0]]} r={0.031} color={ivory}/>
      <group ref={extensor} position={[-0.152,0.414,0]}>
        <group scale={[0.12,0.316,0.096]}><Belly color={teal}/></group>
        <Pin at={[-0.05,0,0.099]} label="Triceps" side="left" railY={0.31} onTap={move}/>
      </group>
    </Clickable>
    <Pin at={[0,0,0.11]} label="Elbow" side="left" railY={0.65} onTap={go('bone')}/>
  </group>
}

export function FiberBundle() {
  const bundle=useRef<THREE.Group>(null!)
  usePose('fibers',1.9,v=>{
    const length=1-0.36*v
    bundle.current.scale.set(length,1/Math.sqrt(length),1/Math.sqrt(length))
  })
  return <group ref={bundle}>
    <Clickable onTap={move}>
      {[-2,-1,0,1,2].map(i=><group key={i} position={[0,i*0.132,0.08-0.02*i*i]}>
        <mesh rotation-z={Math.PI/2} material={toon(i===0?'#ff9b49':red)}>
          <capsuleGeometry args={[0.063,1.29,6,20]}/>
        </mesh>
        {Array.from({length:15},(_,j)=><mesh key={j} position-x={(j-7)*0.085} rotation-y={Math.PI/2} material={toon(i===0?'#ffe79a':rose)}>
          <torusGeometry args={[0.061,0.007,5,16]}/>
        </mesh>)}
      </group>)}
      {sides.map(s=><Oval key={s} at={[0.79*s,0,0]} size={[0.22,0.328,0.082]}/>)}
    </Clickable>
    <Pin at={[-0.32,0,0.15]} side="left" railY={0.21} label="One fiber" onTap={move}/>
    <Pin at={[0.79,0.02,0.09]} railY={0.78} label="Tendon" onTap={go('pair')}/>
  </group>
}

export function CurlUp() {
  const chest=useRef<THREE.Group>(null!), belly=useRef<THREE.Group>(null!)
  usePose('core',1.4,v=>{
    const a=0.69*v
    chest.current.rotation.z=a
    const x=0.26*Math.cos(a)-0.19*Math.sin(a), y=0.26*Math.sin(a)+0.19*Math.cos(a)
    const length=Math.hypot(x+0.39,y-0.135)
    belly.current.rotation.z=Math.atan2(y-0.135,x+0.39)
    belly.current.scale.set(length,1/Math.sqrt(length),1)
  })
  return <group position={[0,-0.265,0]}>
    <Clickable onTap={go('pelvis')}>
      <Oval at={[-0.5,0.02,0]} size={[0.225,0.176,0.123]}/>
      <Tube pts={[[-0.5,0,0],[-0.25,-0.06,0],[0,0,0]]} color={ivory} r={0.046}/>
    </Clickable>
    <group ref={chest}>
      <Clickable onTap={go('ribs')}>
        <Tube pts={[[0,0,0],[0.35,-0.018,0],[0.65,0,0]]} r={0.045} color={ivory}/>
        {[0,1,2,3,4].map(i=><mesh key={i} position={[0.23+0.084*i,0.108,0]} rotation-y={Math.PI/2} material={toon(ivory)}>
          <torusGeometry args={[0.15-i*0.007,0.032,10,24]}/>
        </mesh>)}
      </Clickable>
      <Clickable onTap={go('skull')}><Oval at={[0.788,0.088,0]} size={[0.179,0.183,0.148]}/></Clickable>
      <Pin at={[0.406,0.186,0.127]} railY={0.24} label="Ribs" onTap={go('ribs')}/>
    </group>
    <Clickable onTap={move}>
      <group ref={belly} position={[-0.39,0.135,0.146]}>
        <group position-x={0.5} rotation-z={Math.PI/2} scale={[0.088,0.54,0.08]}><Belly/></group>
        <Pin at={[0.42,0.017,0.083]} side="left" railY={0.26} label="Muscle" onTap={move}/>
      </group>
    </Clickable>
    <Pin at={[-0.52,0.048,0.12]} label="Hips" side="left" railY={0.79} onTap={go('pelvis')}/>
  </group>
}
