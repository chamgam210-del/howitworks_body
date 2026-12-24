import * as THREE from 'three'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clickable, FlowArrows, Pin, Tube, beat, toon } from './kit'
import { BodyOutline } from './SkeletonStage'
import { ClosedHeart } from './HeartStage'
import { CellRing, Traveler } from './BloodTraveler'
import { Red } from './BloodStage'
import { useZoom, type Stage } from './zoomStore'

type P = [number,number,number]
const red = '#ed2046'
const blue = '#2664ec'
const purple = '#a041b5'
const sides = [-1,1]
const go = (s: Stage) => () => useZoom.getState().into(s)
const again = () => useZoom.getState().tryIt()

// These are teaching paths, not individual named vessels. Red and blue
// mean higher and lower oxygen. The lung paths have the opposite colors
// from the arteries and veins that serve the rest of the body.
const headOut: P[] = [[0.066,1.7,0],[0.054,1.91,0],[0.058,2.14,0],[0.158,2.29,0],[0.178,2.454,0]]
const headIn: P[] = [[-0.178,2.454,0],[-0.158,2.29,0],[-0.056,2.14,0],[-0.054,1.91,0],[-0.036,1.7,0]]
const torsoOut: P[] = [[0.051,1.689,0],[0.037,1.43,0],[0.037,1.197,0]]
const torsoIn: P[] = [[-0.037,1.197,0],[-0.037,1.43,0],[-0.034,1.703,0]]
const routes = sides.map(s => ({
  armOut: [headOut[1],[s*0.258,1.852,0],[s*0.343,1.699,0],[s*0.397,1.464,0],[s*0.467,1.212,0]] as P[],
  armIn: [[s*0.509,1.212,-0.032],[s*0.45,1.464,-0.032],[s*0.39,1.705,-0.032],[s*0.272,1.905,-0.032],[-0.054,1.953,-0.032]] as P[],
  legOut: [torsoOut[2],[s*0.103,1.084,0],[s*0.132,0.658,0],[s*0.124,0.168,0]] as P[],
  legIn: [[s*0.19,0.168,-0.023],[s*0.199,0.662,-0.023],[s*0.179,1.089,-0.023],[-0.037,1.263,-0.023]] as P[],
  lungOut: [[-0.034,1.703,0.046],[s*0.112,1.793,0.054],[s*0.19,1.717,0.055]] as P[],
  lungIn: [[s*0.181,1.584,0.054],[s*0.105,1.626,0.058],[0.047,1.697,0.058]] as P[],
}))

function Vessel({ pts, oxygen, lung = false, trunk = false }: {
  pts: P[]; oxygen: boolean; lung?: boolean; trunk?: boolean
}) {
  const r = lung ? 0.013 : trunk ? 0.025 : 0.018
  return <Clickable onTap={go(lung ? 'lungs' : oxygen ? 'artery' : 'vein')}>
    <Tube pts={pts} r={r} color={oxygen ? red : blue}/>
    <group position-z={r+0.002}>
      <FlowArrows pts={pts} count={lung ? 1 : trunk ? 2 : 3} size={lung ? 0.024 : 0.042}
        speed={lung ? 0.72 : trunk ? 0.39 : 0.26} color="#fff8bd"/>
    </group>
  </Clickable>
}

function Net({ a,b,reach }: { a:P; b:P; reach: P }) {
  return <Clickable onTap={go('bodyCaps')}>
    {[0.54,0.83,1.12].map((k,i) => {
      const middle = (u: number): P => [a[0]*(1-u)+b[0]*u+reach[0]*k,a[1]*(1-u)+b[1]*u+reach[1]*k,reach[2]]
      return <Tube key={i} pts={[a,middle(0.12),middle(0.5),middle(0.88),b]} r={0.0068} color={purple}/>
    })}
  </Clickable>
}

export function CirculationStage() {
  const heart = useRef<THREE.Group>(null!)
  const lungs = useRef<THREE.Group>(null!)
  useFrame(({clock}) => {
    const t = clock.elapsedTime
    heart.current.scale.setScalar(0.105+0.018*beat(t))
    lungs.current.scale.x = 1+0.045*Math.sin(t*2.1)
  })
  return <group>
    <BodyOutline/>
    <Traveler points={[[-0.19,0.168,0.081],[-0.199,0.662,0.081],[-0.179,1.089,0.081],
      [-0.037,1.263,0.081],[-0.035,1.45,0.081],[-0.025,1.698,0.25]]} radius={0.054} duration={4.9} hold/>
    <group ref={lungs}>
      {sides.map(s => <Clickable key={s} onTap={go('lungs')}>
        <mesh position={[s*0.143,1.681,-0.038]} rotation-z={s*0.29} scale={[0.103,0.176,0.068]} material={toon('#ffa5bb')}>
          <sphereGeometry args={[1,20,14]}/>
        </mesh>
      </Clickable>)}
    </group>
    <Vessel pts={headOut} oxygen/>
    <Vessel pts={headIn} oxygen={false}/>
    <Net a={headOut[4]} b={headIn[0]} reach={[0,0.127,0.012]}/>
    <Vessel pts={torsoOut} oxygen trunk/>
    <Vessel pts={torsoIn} oxygen={false} trunk/>
    {routes.map(({armOut,armIn,legOut,legIn,lungOut,lungIn},i) =>
      <group key={i}>
        <Vessel pts={armOut} oxygen/>
        <Vessel pts={armIn} oxygen={false}/>
        <Vessel pts={legOut} oxygen/>
        <Vessel pts={legIn} oxygen={false}/>
        <Vessel pts={lungOut} oxygen={false} lung/>
        <Vessel pts={lungIn} oxygen lung/>
        <Net a={armOut[4]} b={armIn[0]} reach={[0,-0.093,0.012]}/>
        <Net a={legOut[3]} b={legIn[0]} reach={[0.009,-0.091,0.012]}/>
        <Net a={lungOut[2]} b={lungIn[0]} reach={[sides[i]*0.037,0,0.047]}/>
      </group>
    )}
    <Clickable onTap={go('heart')}>
      <group ref={heart} position={[0.02,1.682,0.13]}><ClosedHeart/></group>
    </Clickable>
    <Pin at={[-0.11,2.55,0.02]} label="Brain" side="left" railY={0.11} onTap={go('brain')}/>
    <Pin at={[-0.174,1.699,0.04]} label="Lungs" side="left" railY={0.29} tone="red" onTap={go('lungs')}/>
    <Pin at={[0.045,1.668,0.191]} label="Heart" side="right" railY={0.31} tone="red" onTap={go('heart')}/>
    <Pin at={[-0.498,1.125,0.01]} label="Capillaries" side="left" railY={0.61} onTap={go('bodyCaps')}/>
    <Pin at={[0.122,0.88,0.028]} label="Artery" side="right" railY={0.69} tone="red" onTap={go('artery')}/>
    <Pin at={[-0.196,0.601,0.01]} label="Vein" side="left" railY={0.79} tone="blue" onTap={go('vein')}/>
    <Pin at={[0.481,1.252,0.014]} label="Blood cells" side="right" railY={0.51} tone="orange" onTap={go('bloodstream')}/>
  </group>
}

// Longitudinal section. The paired valve leaflets point downstream, so
// forward flow opens them and a small reversal brings their tips together.
function VesselWall({ vein, thin = false }: { vein: boolean; thin?: boolean }) {
  const r = thin ? 0.148 : 0.234
  const lip = thin ? 0.016 : vein ? 0.028 : 0.059
  return <group>
    <mesh rotation-z={-Math.PI/2} material={toon(vein ? '#568fd7' : thin ? '#ec95ac' : '#f86a74',{side:THREE.DoubleSide,roughness:0.72})}>
      <cylinderGeometry args={[r,r,2.2,32,1,true,Math.PI/2,Math.PI]}/>
    </mesh>
    {sides.map(s => <group key={s} position-y={s*r}>
      <Tube pts={[[-1.1,0,0],[1.1,0,0]]} r={lip} color={vein ? '#2d6ce1' : '#df1743'} radial={14}/>
      {!thin && <Tube pts={[[-1.1,s*lip*0.96,0],[1.1,s*lip*0.96,0]]} r={lip*0.59} color={vein ? '#96ccff' : '#ffb28c'} radial={12}/>}
    </group>)}
  </group>
}

export function VesselStage({ vein }: { vein: boolean }) {
  const group = useRef<THREE.Group>(null!)
  const valves = useRef<THREE.Group>(null!)
  const tracking = useZoom(s => s.tour?.id === 'circulate')
  const cells = useRef<THREE.Group>(null!)
  useFrame(({clock}) => {
    const t = clock.elapsedTime
    const phase = (t/3.65)%1
    const forward = THREE.MathUtils.smoothstep(phase,0,0.65)
    const reverse = THREE.MathUtils.smoothstep(phase,0.67,0.9)
    const opening = THREE.MathUtils.smoothstep(phase,0,0.15) - THREE.MathUtils.smoothstep(phase,0.57,0.74)
    group.current.scale.y = vein ? 1 : 1+0.135*beat(t*0.65)
    cells.current.children.forEach((cell,i) => {
      const u = ((vein ? 1.058*forward-0.058*reverse : t/3.1) + (i+0.82)/5)%1
      cell.position.set(-1.13+u*2.26,Math.sin(t*2+i*3.1)*0.042,0.02)
      cell.scale.setScalar(0.126*Math.min(1,Math.sin(u*Math.PI)*5))
      cell.rotation.y = 0.4*Math.sin(t*2+i)
    })
    valves.current?.children.forEach((leaf,i) => {
      leaf.rotation.z = -sides[i]*(0.94-0.82*opening)
    })
  })
  return <group>
    <Clickable onTap={again}>
      <group ref={group}>
        <VesselWall vein={vein}/>
        {vein && <group ref={valves}>
          {sides.map(s => <group key={s} position={[-0.127,s*0.228,0.162]}>
            <Tube pts={[[0,0,0],[0.16,-s*0.03,0],[0.287,0,0]]} r={0.024} color="#ffebad" radial={12}/>
          </group>)}
        </group>}
        <group ref={cells}>
          {[0,1,2,3,4].map(i => <group key={i}><Red highlighted={tracking && i === 0}/>{tracking && i === 0 && <CellRing/>}</group>)}
        </group>
      </group>
    </Clickable>
    <group position-y={-0.487}>
      <FlowArrows pts={[[-0.86,0,0],[0.86,0,0]]} size={0.083} count={3} speed={0.28} color={vein ? blue : red}/>
    </group>
    <Pin at={[-0.92,0.02,0.12]} label={vein ? 'From muscles' : 'From heart'} side="left" railY={0.7} tone={vein?'blue':'red'} onTap={go(vein?'bodyCaps':'heart')}/>
    <Pin at={[0.92,0.02,0.12]} label={vein ? 'To heart' : 'To capillaries'} side="right" railY={0.7} tone={vein?'blue':'red'} onTap={go(vein?'heart':'bodyCaps')}/>
    <Pin at={[-0.45,0.242,0.03]} label={vein?'Vein wall':'Stretchy wall'} side="left" railY={0.21} tone={vein?'blue':'red'} onTap={again}/>
    {vein ? <Pin at={[-0.125,0.212,0.17]} label="Valve" side="right" railY={0.21} tone="orange" onTap={again}/>
      : <Pin at={[0.41,0.015,0.087]} label="Blood" side="right" railY={0.21} tone="red" onTap={go('bloodstream')}/>}
  </group>
}

export function ExchangeStage() {
  const tracking = useZoom(s => s.tour?.id === 'circulate')
  const cells = useRef<THREE.Group>(null!)
  const gases = useRef<THREE.Group>(null!)
  useFrame(({clock}) => {
    const phase = clock.elapsedTime/5.6
    cells.current.children.forEach((cell,i) => {
      const u = (phase+i/5)%1
      cell.position.set(-1.1+2.2*u,0,0.036)
      cell.scale.setScalar(0.126*Math.min(1,Math.sin(Math.PI*u)*4))
    })
    gases.current.children.forEach((gas,i) => {
      const u = (phase*2+i*0.173)%1
      const entersBlood = i >= 3
      gas.position.set((entersBlood ? 0.275 : -0.275) + 0.06*Math.sin(i*2.1+u*4),
        (entersBlood ? u-1 : -u)*0.658,0.194)
      gas.scale.setScalar(Math.min(1,Math.sin(Math.PI*u)*3))
    })
  })
  return <group>
    <Clickable onTap={go('bloodstream')}>
      <group position-y={0.281}>
        <VesselWall vein={false} thin/>
        <group ref={cells}>{[0,1,2,3,4].map(i => <group key={i}><Red highlighted={tracking && i === 0}/>{tracking && i === 0 && <CellRing/>}</group>)}</group>
        <group ref={gases}>
          {[0,1,2,3,4,5].map(i => <group key={i}>
            <mesh material={toon(i<3?'#ffb51e':'#9c4dcc')}><sphereGeometry args={[0.045,14,10]}/></mesh>
          </group>)}
        </group>
      </group>
    </Clickable>
    <Clickable onTap={go('muscle')}>
      <mesh position-y={-0.415} scale={[1.072,0.206,0.18]} material={toon('#e95f79')}><sphereGeometry args={[1,32,16]}/></mesh>
      {[-1,0,1].map(i => <Tube key={i} pts={[[-0.93,-0.414+i*0.051,0.085],[0,-0.422+i*0.095,0.178],[0.93,-0.414+i*0.05,0.084]]} r={0.014} color="#ff9694"/>)}
    </Clickable>
    <Pin at={[-0.485,0.43,0.02]} label="Capillary" side="left" railY={0.13} tone="red" onTap={go('bloodstream')}/>
    <Pin at={[0.884,0.281,0.021]} label="To vein" side="right" railY={0.17} tone="blue" onTap={go('vein')}/>
    <Pin at={[-0.276,-0.04,0.195]} label="Oxygen" side="left" railY={0.48} tone="orange" onTap={go('redCell')}/>
    <Pin at={[0.275,-0.04,0.195]} label="Carbon dioxide" side="right" railY={0.56} onTap={again}/>
    <Pin at={[-0.414,-0.412,0.17]} label="Muscle cell" side="left" railY={0.86} tone="red" onTap={go('muscle')}/>
  </group>
}
