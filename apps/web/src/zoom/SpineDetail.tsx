import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '../store'
import { Clickable, Pin, toon } from './kit'
import { useZoom } from './zoomStore'

const bone = '#ffebc7'
const cord = '#ffa62e'
const shell = '#27baaf'
const core = '#ff8385'
const press = () => useZoom.getState().tryIt()

// When a child inspects the two pieces in turn, avoid building a loop
// of alternating Disc and Vertebra entries in the breadcrumb trail.
function inspect(stage: 'disc'|'vertebra'|'spine') {
  const { path, back, into } = useZoom.getState()
  if (path.at(-2) === stage) back()
  else into(stage)
}
const showBone = () => inspect('vertebra')
const showDisc = () => inspect('disc')
const showCord = () => inspect('spine')

function approach(current:number, goal:number, dt:number) {
  return useStore.getState().reducedMotion ? goal : THREE.MathUtils.damp(current,goal,5.4,dt)
}

// Top-down teaching model, with an opening through each bone.
function vertebraShape() {
  const shape = new THREE.Shape()
  shape.moveTo(0,0.56)
  for (const sign of [1,-1]) {
    const curves = [
      [0.34,0.56,0.48,0.43,0.44,0.22],
      [0.42,0.09,0.28,0.08,0.33,-0.02],
      [0.39,-0.1,0.72,0.02,0.73,-0.11],
      [0.75,-0.27,0.42,-0.21,0.34,-0.26],
      [0.18,-0.34,0.12,-0.38,0.09,-0.59],
      [0.08,-0.69,0.05,-0.72,0,-0.72],
    ]
    if (sign === 1) {
      for (const [x1,y1,x2,y2,x,y] of curves) shape.bezierCurveTo(x1,y1,x2,y2,x,y)
    } else {
      for (let i=curves.length-1;i>=0;i--) {
        const [x1,y1,x2,y2] = curves[i]
        const x = i ? curves[i-1][4] : 0, y = i ? curves[i-1][5] : 0.56
        shape.bezierCurveTo(-x2,y2,-x1,y1,-x,y)
      }
    }
  }
  const gap = new THREE.Path()
  gap.absellipse(0,-0.102,0.234,0.18,0,Math.PI*2,false,0)
  shape.holes.push(gap)
  return shape
}

function Vertebra() {
  const stacked = useZoom(s=>s.action%2===1)
  const view = useRef<THREE.Group>(null!)
  const extra = useRef<THREE.Group>(null!)
  const nerve = useRef<THREE.Group>(null!)
  const first = useRef<THREE.Group>(null!)
  const geo = useMemo(()=>new THREE.ExtrudeGeometry(vertebraShape(),{
    depth:0.19, bevelSegments:3, bevelSize:0.026, bevelThickness:0.036,curveSegments:8,
  }).translate(0,0,-0.095),[])
  const progress=useRef(0)
  useFrame((_,dt)=>{
    const stack = useZoom.getState().action % 2
    const k = progress.current = approach(progress.current,stack,dt)
    view.current.rotation.x = 0.28 + k*0.89
    view.current.rotation.z = -0.08 + 0.12*k
    first.current.position.z=0.42*k
    extra.current.visible=k>0.02
    extra.current.scale.z=Math.max(k,0.001)
    nerve.current.scale.z=0.11+k*0.65
    nerve.current.visible=k>0.02
  })
  return <group ref={view}>
    <Clickable onTap={press}>
      <group ref={first}>
        <mesh geometry={geo} material={toon(bone)}/>
        <Pin label="Bone" at={[-0.37,0.275,0.122]} side="left" railY={0.23} onTap={press}/>
        {!stacked && <Pin label="Opening" at={[0.17,-0.11,0.145]} side="right" railY={0.72} onTap={press}/>}
      </group>
      <group ref={extra}>
        {[0,-0.42].map(z=><group key={z} position-z={z}>
          <mesh geometry={geo} material={toon(bone)}/>
          <Clickable onTap={showDisc}>
            <mesh position={[0,0.31,0.21]} scale={[0.36,0.17,0.094]} material={toon(shell)}>
              <sphereGeometry args={[1,28,14]}/>
            </mesh>
            {stacked && !z && <Pin label="Disc" at={[0.33,0.3,0.21]} side="right" railY={0.34} onTap={showDisc}/>}
          </Clickable>
        </group>)}
      </group>
    </Clickable>
    <group ref={nerve} position-y={-0.102}>
      <Clickable onTap={showCord}>
        <mesh rotation-x={Math.PI/2} material={toon(cord)}>
          <capsuleGeometry args={[0.095,1.9,6,18]}/>
        </mesh>
        {stacked && <Pin label="Spinal cord" at={[0,0,0.91]} side="right" railY={0.77} onTap={showCord}/>}
      </Clickable>
    </group>
  </group>
}

function Disc() {
  const top=useRef<THREE.Group>(null!), bottom=useRef<THREE.Group>(null!)
  const pad=useRef<THREE.Group>(null!)
  const profile=useMemo(()=>[[0, -0.19],[0.44,-0.19],[0.53,-0.177],[0.57,-0.14],
    [0.55,-0.03],[0.56,0.11],[0.58,0.156],[0.52,0.19],[0,0.19]].map(([x,y])=>new THREE.Vector2(x,y)),[])
  // Leave the front sector open to expose the soft center and concentric layers.
  const section=useMemo(()=>{
    const shape = new THREE.Shape()
    const a=-1.04,b=Math.PI+1.04
    shape.absarc(0,0,0.54,a,b,false)
    shape.absarc(0,0,0.317,b,a,true)
    shape.closePath()
    return new THREE.ExtrudeGeometry(shape,{
      depth:0.33,bevelSize:0.022,bevelThickness:0.015,bevelSegments:3,curveSegments:24,
    }).translate(0,0,-0.165)
  },[])
  const compress=useRef(0)
  useFrame(({clock},dt)=>{
    const action=useZoom.getState().action
    const target=action||useStore.getState().reducedMotion ? action%2 : (1-Math.cos(clock.elapsedTime*2))*0.36
    const k=compress.current=approach(compress.current,target,dt)
    const height=1-0.26*k
    top.current.position.y=0.19+0.18*height
    bottom.current.position.y=-top.current.position.y
    pad.current.scale.set(1+0.085*k,height,1+0.085*k)
  })
  return <group>
    {[top,bottom].map((ref,i)=><group key={i} ref={ref}>
      <Clickable onTap={showBone}>
        <mesh material={toon(bone)}><latheGeometry args={[profile,44]}/></mesh>
        {!i&&<Pin at={[-0.39,0.04,0.38]} side="left" label="Bone" railY={0.22} onTap={showBone}/>}
      </Clickable>
    </group>)}
    <group ref={pad}>
      <Clickable onTap={press}>
        <mesh rotation-x={-Math.PI/2} geometry={section} material={toon(shell)}/>
        <mesh scale={[0.335,0.189,0.335]} material={toon(core,{roughness:0.25})}>
          <sphereGeometry args={[1,30,18]}/>
        </mesh>
        <Pin label="Tough ring" at={[0.35,0.025,0.42]} side="right" railY={0.42} onTap={press}/>
        <Pin label="Soft center" at={[-0.04,0,0.33]} side="left" railY={0.69} onTap={press}/>
      </Clickable>
    </group>
  </group>
}

export function SpineDetail({stage}:{stage:'vertebra'|'disc'}){
  return stage==='disc'?<Disc/>:<Vertebra/>
}
