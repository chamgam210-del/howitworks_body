import * as THREE from 'three'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clickable, Pin, Tube, ballGeo, brainGeo, curve, toon } from './kit'
import { useZoom, type Stage } from './zoomStore'
import { narrationProgress } from '../narration'
import { BodyOutline } from './SkeletonStage'

type P=[number,number,number]
const go=(id:Stage)=>()=>useZoom.getState().into(id)
const send=()=>useZoom.getState().tryIt()
const ball=ballGeo([0,0,0],1,[24,16])
const brain=brainGeo()
const blue='#175bd6', orange='#ef5b14', gold='#ffbd48'
const path:P[]=[[0.497,1.14,0.055],[0.4,1.51,0.055],[0.299,1.832,0.055],[0,1.965,0.055],[0,2.19,0.095],[0.07,2.46,0.198]]
const sense=path.map(([x,y,z]):P=>[x-0.018,y,z])
const motor=path.map(([x,y,z]):P=>[x+0.018,y,z])
const inward=curve(sense),outward=curve(motor)
function Flash({color}:{color:string}) {
  return <>
    <mesh geometry={ball} scale={0.049}><meshBasicMaterial color={color}/></mesh>
    <mesh geometry={ball} position-z={0.039} scale={0.022}><meshBasicMaterial color="white"/></mesh>
    <mesh geometry={ball} scale={0.082}><meshBasicMaterial color={color} transparent opacity={0.25} depthWrite={false}/></mesh>
  </>
}

export function NerveMap({detail}:{detail:boolean}) {
  const up=useRef<THREE.Group>(null!), down=useRef<THREE.Group>(null!)
  const hand=useRef<THREE.Group>(null!), fingers=useRef<THREE.Group>(null!), forearm=useRef<THREE.Mesh>(null!)
  const action=useZoom(s=>s.action)
  useFrame(({clock})=>{
    const guided = useZoom.getState().tour?.id === 'message'
    const progress = narrationProgress(detail ? 'relay' : 'nervous') ?? (clock.elapsedTime < 0.5 ? 0 : 1)
    const t = guided ? (detail ? 5.94*progress : 2.83*progress)
      : action ? Math.min(6.3,clock.elapsedTime) : clock.elapsedTime%6.4
    up.current.visible=t<2.96
    down.current.visible=t>=2.96 && t<5.67
    inward.getPointAt(Math.min(1,t/2.56),up.current.position)
    outward.getPointAt(1-0.815*THREE.MathUtils.smoothstep(t,3,5.54),down.current.position)
    hand.current.position.y=1.12+0.065*THREE.MathUtils.smoothstep(t,0,0.36)-0.065*THREE.MathUtils.smoothstep(t,0.4,0.88)
    const grip=THREE.MathUtils.smoothstep(t,5.17,5.73)*(action||guided?1:1-THREE.MathUtils.smoothstep(t,6,6.4))
    fingers.current.rotation.y=-2.95*grip
    forearm.current.scale.set(0.052+0.026*grip,0.153-0.04*grip,0.057)
    hand.current.scale.setScalar(1-0.09*grip)
  })
  return <>
    {!detail && <BodyOutline/>}
    <Clickable onTap={go('brain')}>
      {[-1,1].map(s=><mesh key={s} geometry={brain} material={toon('#fa7199')} position={[s*0.134,2.469,0]} scale={[0.143,0.185,0.134]}/>)}
    </Clickable>
    <Clickable onTap={go('spine')}>
      <Tube pts={[[0,2.36,0],[0,1.97,0],[0,detail?1.28:1.355,0]]} r={0.036} color={gold}/>
      {[-1,1].map(s=><group key={s} scale-x={s}>
        {[0,1,2,3,4,5,6].map(i=><group key={i} position-y={1.88-i*0.075}>
          <Tube pts={[[0,0,0],[0.09,-0.012,0],[0.228,-0.062,0]]} color={gold} r={0.009}/>
          <Tube pts={[[0.12,-0.019,0],[0.17,-0.063,0],[0.196,-0.081,0]]} color="#ffda72" r={0.005}/>
        </group>)}
      </group>)}
    </Clickable>
    {!detail && <>
      <Clickable onTap={go('armNerve')}>
        <group scale-x={-1}><Tube pts={path.slice(0,4)} color={gold} r={0.021}/></group>
      </Clickable>
      {[-1,1].map(s=><Clickable key={s} onTap={go('neuron')}>
        <group scale-x={s}>
          <Tube pts={[[0,1.4,0],[0.13,1.09,0],[0.16,0.69,0],[0.161,0.18,0],[0.208,0.06,0]]} color={gold} r={0.021}/>
          {[-1,1].map(k=><group key={k}>
            {[1.04,0.58,0.35].map(y=><Tube key={y} pts={[[0.155,y,0],[0.16+0.04*k,y-0.08,0],[0.164+0.057*k,y-0.21,0]]} color="#ffcf59" r={0.01}/>)}
          </group>)}
        </group>
      </Clickable>)}
      <Pin at={[-0.385,1.54,0.07]} label="Arm nerve" side="left" railY={0.45} onTap={go('armNerve')}/>
      <Pin at={[0.156,0.7,0.03]} label="Nerve cell" railY={0.75} onTap={go('neuron')}/>
    </>}
    <Clickable onTap={go('synapse')}>
      <mesh position={[0,1.959,0.094]} geometry={ball} scale={0.045} material={toon('#fff6bc')}/>
      <mesh position={[0,1.959,0.114]} material={toon('#673ab7')}><torusGeometry args={[0.049,0.008,8,32]}/></mesh>
    </Clickable>
    <Clickable onTap={detail?send:go('relay')}>
      <mesh ref={forearm} geometry={ball} position={[0.453,1.376,-0.007]} rotation-z={0.32} material={toon('#f7796b')}/>
      <mesh geometry={ball} position={[0.514,1.175,0.024]} scale={[0.068,0.107,0.03]} rotation-z={0.3} material={toon('#ffbc83')}/>
      <Tube pts={[[0.486,1.213,0.039],[0.42,1.174,0.057],[0.412,1.124,0.079]]} r={0.021} color="#ffbc83"/>
      <group position={[0.545,1.114,0.182]}>
        <group ref={fingers}>
          {[0,1,2].map(i=><Tube key={i} pts={[[0,i*0.035,0],[0.056,i*0.035,0],[0.106,i*0.035+0.009,0]]} r={0.016} color="#ffc18b"/>)}
        </group>
      </group>
      <Tube pts={sense} color={blue} r={0.015} seg={70}/>
      <Tube pts={motor} color={orange} r={0.015} seg={70}/>
      <group ref={up}><Flash color={blue}/></group>
      <group ref={down}><Flash color={orange}/></group>
      <group ref={hand} position-x={0.478} position-z={0.09}>
        <mesh geometry={ball} material={toon('#3ac4bb')} scale={0.075}/>
      </group>
    </Clickable>
    <Pin at={[-0.162,2.493,0.122]} label="Brain" side="left" railY={0.11} onTap={go('brain')}/>
    <Pin at={[0,1.415,0.045]} label="Spinal cord" side="left" railY={detail?0.74:0.56} onTap={go('spine')}/>
    <Pin at={[0.537,1.208,0.074]} label={detail?'Touch':'Hand'} railY={detail?0.87:0.6} onTap={go(detail?'touch':'relay')}/>
    <Pin at={[0,1.959,0.129]} label="Synapse" railY={detail?0.35:0.25} onTap={go('synapse')}/>
    {detail && <Pin at={[0.454,1.402,0.07]} label="To muscle" railY={0.63} onTap={go('finger')}/>}
  </>
}

export function Synapse(){
  const incoming=useRef<THREE.Group>(null!), outgoing=useRef<THREE.Group>(null!), dots=useRef<THREE.Group>(null!)
  const action=useZoom(s=>s.action)
  useFrame(({clock})=>{
    const p=narrationProgress('synapse') ?? (clock.elapsedTime < 0.5 ? 0 : 1)
    const t=useZoom.getState().tour?.id === 'message' ? p*5.23
      : action?Math.min(5.35,clock.elapsedTime):clock.elapsedTime%5.4
    incoming.current.visible=t<1.52
    incoming.current.position.set(-0.98+0.69*Math.min(1,t/1.42),0,0.27)
    outgoing.current.visible=t>3.39 && t<5.2
    outgoing.current.position.set(0.28+0.7*THREE.MathUtils.smoothstep(t,3.4,5.2),0,0.27)
    dots.current.children.forEach((dot,i)=>{
      const p=THREE.MathUtils.smoothstep(t,1.31+i*0.094,3.27+i*0.077)
      dot.position.set(-0.222+0.419*p,(i-2)*0.145+0.049*Math.sin(p*6.28+i)*Math.sin(p*Math.PI),0.152)
      dot.scale.setScalar(0.037)
    })
  })
  return <>
    {[-1,1].map(s=><Clickable key={s} onTap={go('neuron')}>
      <group scale-x={s}>
        <Tube pts={[[0.46,0,0],[0.74,0,0],[1.07,0,0]]} r={0.091} color={s===1?'#569ae8':'#ed7492'}/>
        <mesh geometry={ball} material={toon(s===1?'#69aef3':'#ff89a3')} position-x={0.465} scale={[0.292,0.448,0.231]}/>
      </group>
    </Clickable>)}
    <Clickable onTap={send}>
      {[-2,-1,0,1,2].map(i=><Tube key={i} pts={[[0.164,i*0.145+0.047,0.15],[0.232,i*0.145,0.15],[0.164,i*0.145-0.047,0.15]]} color="#214897" r={0.014}/>)}
      <group ref={dots}>{[-2,-1,0,1,2].map(i=><group key={i}><mesh geometry={ball} material={toon('#ffbd16')}/>{i===-2 && <Pin at={[0,0,0]} label="Messengers" side="left" railY={0.84} onTap={send}/>}</group>)}</group>
      <group ref={incoming}><Flash color={blue}/></group>
      <group ref={outgoing}><Flash color={blue}/></group>
    </Clickable>
    <Pin at={[-0.476,0.23,0.196]} label="First cell" side="left" railY={0.17} onTap={go('neuron')}/>
    <Pin at={[0,0.357,0.1]} label="Gap" railY={0.12} onTap={send}/>
    <Pin at={[0.46,-0.232,0.192]} label="Next cell" railY={0.81} onTap={go('neuron')}/>
  </>
}
