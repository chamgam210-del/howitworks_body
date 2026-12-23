import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { create } from 'zustand'
import { narrationTime } from '../narration'
import { Clickable, Pin, PinLabels, Rod, Tube, brainGeo, curve, toon } from './kit'
import { useZoom, type Stage } from './zoomStore'

type Point = [number, number, number]
type HearingPart = Extract<Stage, 'canal' | 'eardrum' | 'ossicles' | 'cochlea' | 'hairCells' | 'nerve' | 'soundBrain'>
const skin = '#ffb28c'
const gold = '#ffbc36'
const spiral = '#eb5485'
const signal = '#ffac18'
const air = '#128ee7'
const fluid = '#11b6cb'
const tryIt = () => useZoom.getState().tryIt()
const open = (stage: Stage) => () => useZoom.getState().into(stage)
const smooth = THREE.MathUtils.smoothstep
const cycle = 7.8
// During the first chapter, give the listener time to hear the bell
// before showing the waves reaching the outer ear. Later chapters zoom in.
function overviewTime(elapsed: number) {
  if (useZoom.getState().tour?.id !== 'hear') return elapsed % cycle
  const seconds = narrationTime() ?? elapsed
  return Math.min(1.46, Math.max(0, seconds - 1.12) * 0.207)
}
const phases = [
  [0, 'The bell shakes the air'],
  [0.95, 'Sound travels down the canal'],
  [2.05, 'The eardrum vibrates'],
  [2.85, 'Three bones pass it on'],
  [3.95, 'Liquid moves in the spiral'],
  [5.55, 'A nerve carries the message'],
  [6.85, 'The brain hears a bell'],
] as const
const useMoment = create(() => ({ index: 0 }))

const activePins = ['Bell','Ear canal','Eardrum','Three bones','Cochlea','Hearing nerve','Brain']

export function EarLabels() {
  const index = useMoment(s => s.index)
  const guided = useZoom(s => s.tour?.id === 'hear')
  return <PinLabels active={guided && index === 1 ? 'Outer ear' : activePins[index]}/>
}

export function HearingCaption() {
  const index = useMoment(s => s.index)
  const guided = useZoom(s => s.tour?.id === 'hear')
  if (guided) return null
  return <div className="hearing-caption" aria-hidden="true">
    <b>{index + 1}</b> {phases[index][1]}
  </div>
}

function Bell({ overview = false }: { overview?: boolean }) {
  const bell = useRef<THREE.Group>(null!)
  const body = useMemo(() => new THREE.LatheGeometry([
    [0.01,0.54],[0.21,0.5],[0.32,0.36],[0.37,0.14],[0.42,-0.11],
    [0.56,-0.24],[0.56,-0.33],[0.46,-0.33],[0.33,-0.19],[0.21,0.31],[0.01,0.43],
  ].map(([x,y]) => new THREE.Vector2(x,y)),24),[])
  useFrame(({clock}) => {
    const t = overview ? overviewTime(clock.elapsedTime) : clock.elapsedTime % 2.6
    bell.current.rotation.z = -0.18 + 0.35 * Math.exp(-t*2) * Math.sin(t*20)
  })
  return <group ref={bell}>
    <mesh geometry={body} material={toon(gold,{side: THREE.DoubleSide})} />
    <mesh position-y={0.59} material={toon('#c87318')}><torusGeometry args={[0.13,0.056,8,20]}/></mesh>
    <mesh position-y={-0.35} material={toon('#9f5017')}><sphereGeometry args={[0.15,16,12]}/></mesh>
    <mesh position-y={-0.28} rotation-x={Math.PI/2} material={toon('#ffe992')}><torusGeometry args={[0.56,0.035,6,28]}/></mesh>
  </group>
}

function OuterEar() {
  const outline = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0.18,-0.13)
    shape.bezierCurveTo(0.13,-0.35,0.05,-0.6,-0.14,-0.46)
    shape.bezierCurveTo(-0.35,-0.28,-0.38,0.25,-0.22,0.43)
    shape.bezierCurveTo(-0.04,0.64,0.28,0.48,0.26,0.2)
    shape.bezierCurveTo(0.26,0.04,0.18,0,0.18,-0.13)
    return new THREE.ExtrudeGeometry(shape,{depth:0.05, bevelSize:0.05,bevelThickness:0.075,bevelSegments:5})
  },[])
  return <group>
    <mesh geometry={outline} material={toon(skin,{roughness:0.7})}/>
    <mesh position={[-0.035,0.075,0.105]} rotation-z={-0.06} scale={[0.207,0.32,0.053]} material={toon('#ec7968')}>
      <sphereGeometry args={[1,24,16]}/>
    </mesh>
    <Tube pts={[[0.14,0.2,0.14],[0.04,0.34,0.144],[-0.15,0.3,0.147],[-0.19,0.06,0.14],[-0.1,-0.21,0.15]]} r={0.044} color="#ffc29d"/>
    <Tube pts={[[-0.11,0.2,0.16],[-0.03,0.12,0.16],[-0.08,-0.04,0.16],[-0.035,-0.14,0.16]]} r={0.03} color={skin}/>
  </group>
}

// A longitudinal cutaway leaves the air space open. Sound fronts move
// through the channel, never through the bones or the fluid as airborne sound.
function Canal({ length, r }: { length: number; r: number }) {
  return <group>
    <mesh position-x={length/2} rotation-z={-Math.PI/2} material={toon('#f49987',{side:THREE.DoubleSide,roughness:0.72})}>
      <cylinderGeometry args={[r,r,length,24,1,true,Math.PI/2,Math.PI]}/>
    </mesh>
    {[-1,1].map(side => <Rod key={side} a={[0,side*r,0]} b={[length,side*r,0]} r={r*0.14} radial={12} color="#ffb5a4"/>)}
  </group>
}

function AirWaves({ from, to, radius, overview=false }: { from: number; to: number; radius: number; overview?: boolean }) {
  const crests = useRef<THREE.Group>(null!)
  useFrame(({clock}) => {
    const t = overview ? overviewTime(clock.elapsedTime) : clock.elapsedTime % 2.65
    crests.current.children.forEach((wave,i) => {
      const p = (t - (overview ? 0.18 : 0.29)*i) / (overview ? 2.05 : 1.45)
      wave.visible = p > 0 && p < 1
      wave.position.x = from + (to-from)*p
      wave.scale.setScalar(radius * (0.5 + 0.5 * smooth(p,0,0.2)))
    })
  })
  return <group ref={crests}>
    {[0,1,2,3].map(i => <mesh key={i} rotation-z={-Math.PI*0.365} material={toon(air)}>
      <torusGeometry args={[1,0.105,7,20,Math.PI*0.73]}/>
    </mesh>)}
  </group>
}

function Drum({ named=false, overview=false }: { named?: boolean; overview?: boolean }) {
  const membrane = useRef<THREE.Mesh>(null!)
  useFrame(({clock}) => {
    const t = overview ? overviewTime(clock.elapsedTime) : clock.elapsedTime % 2.65
    const delay = overview ? 2.05 : 1.45
    const energy = t > delay ? Math.exp(-(t-delay)*1.58) : 0
    // Fixed rim, flexible center. The displacement is enlarged for children.
    const p = membrane.current.geometry.attributes.position
    p.setZ(0, 0.26 * energy * Math.sin(t*21))
    p.needsUpdate = true
    membrane.current.geometry.computeVertexNormals()
  })
  return <group rotation={[0,1.08,0.09]}>
    <mesh ref={membrane} material={toon('#ffa1b6',{side:THREE.DoubleSide,roughness:0.55})}>
      <circleGeometry args={[1,48]}/>
    </mesh>
    <mesh material={toon('#cd4967')}><torusGeometry args={[1,0.09,10,44]}/></mesh>
    {named && <Pin at={[0,-0.55,0]} label="Eardrum" side="left" railY={0.76} tone="red" onTap={open('eardrum')}/>}
  </group>
}

/** Joined chain. A small rocking motion at the handle moves the stirrup's footplate. */
function Bones({ named=false, overview=false, withDrum=false }: { named?: boolean; overview?: boolean; withDrum?: boolean }) {
  const linkage = useRef<THREE.Group>(null!)
  useFrame(({clock}) => {
    const t = overview ? overviewTime(clock.elapsedTime) : clock.elapsedTime % 2.65
    const delay = overview ? 2.1 : withDrum ? 1.45 : 0
    const energy = t < delay ? 0 : Math.exp(-(t-delay)*(overview ? 0.54 : 0.86))
    const rock = energy * Math.sin(t*21)
    linkage.current.rotation.z = rock * 0.062
    linkage.current.position.x = 0.043 * rock
  })
  return <group ref={linkage}>
    <Tube pts={[[0,-0.04,0],[0.075,0.095,0],[0.23,0.32,0]]} r={0.044} color={gold}/>
    <mesh position={[0.25,0.32,0]} scale={[0.123,0.137,0.1]} material={toon(gold)}><sphereGeometry args={[1,18,12]}/></mesh>
    <mesh position={[0.475,0.33,0]} rotation-z={0.28} scale={[0.165,0.106,0.094]} material={toon('#f18a37')}><sphereGeometry args={[1,18,12]}/></mesh>
    <Tube pts={[[0.47,0.31,0],[0.58,0.25,0],[0.685,0.066,0],[0.75,0.01,0]]} r={0.038} color="#f18a37"/>
    <Tube pts={[[0.42,0.36,0],[0.56,0.415,0],[0.67,0.48,-0.04]]} r={0.033} color="#f18a37"/>
    <mesh position={[0.77,0.01,0]} material={toon('#ffe796')}><sphereGeometry args={[0.06,14,10]}/></mesh>
    {[-1,1].map(s => <Tube key={s} pts={[[0.76,0.01,0],[0.86,0.01+0.075*s,0],[1,0.01+0.12*s,0],[1.07,0.01+0.115*s,0]]} r={0.024} color="#ffdd81"/>)}
    <mesh position={[1.07,0.01,0]} scale={[0.034,0.163,0.08]} material={toon('#ffdd81')}><sphereGeometry args={[1,18,10]}/></mesh>
    {named && <>
      <Pin at={[0.22,0.32,0.1]} label="Hammer" side="left" railY={0.19} tone="orange" onTap={tryIt}/>
      <Pin at={[0.46,0.34,0.1]} label="Anvil" side="right" railY={0.16} tone="orange" onTap={tryIt}/>
      <Pin at={[0.9,0.105,0.015]} label="Stirrup" side="right" railY={0.43} tone="orange" onTap={tryIt}/>
    </>}
  </group>
}

// The first turn starts at the window beside the stirrup. A bright crest
// illustrates the travelling wave, not a piece of liquid escaping the ear.
const spiralPoints = Array.from({ length: 96 }, (_, i): Point => {
  const u = i/95
  const a = Math.PI + u * Math.PI * 4.8
  const r = 1 - 0.93*u
  return [r*Math.cos(a),0.91*r*Math.sin(a),0.12*u]
})
const snail = curve(spiralPoints)
function Cochlea({ overview=false, pitch=false }: { overview?: boolean; pitch?: boolean }) {
  const ripple = useRef<THREE.Group>(null!)
  const focus = useRef<THREE.Mesh>(null!)
  const action = useZoom(s => s.action)
  const high = action % 2 === 1
  const peak = high ? 0.12 : 0.78
  useFrame(({clock}) => {
    const t = overview ? overviewTime(clock.elapsedTime) : clock.elapsedTime % 3.5
    const p = overview ? (t-3.95)/1.6 : t/2.7
    ripple.current.children.forEach((dot,i) => {
      const u = p - i*0.024
      dot.visible = u >= 0 && u <= 1
      if (dot.visible) {
        snail.getPointAt(u,dot.position)
        dot.position.z += 0.168
        const size = pitch ? 0.6+Math.exp(-(((u-peak)/0.11)**2)) : 1
        dot.scale.setScalar((0.082 - i*0.008)*size)
      }
    })
    if (focus.current) {
      snail.getPointAt(peak,focus.current.position)
      focus.current.position.z += 0.21
      focus.current.scale.setScalar(1+0.12*Math.sin(7*t))
    }
  })
  return <group>
    <Tube pts={spiralPoints} r={0.178} color={spiral} radial={14} seg={160}/>
    <Tube pts={spiralPoints.map(([x,y,z])=>[x,y,z+0.13] as Point)} r={0.082} color="#6fe5f2" radial={10} seg={144}/>
    <group ref={ripple}>{[0,1,2,3,4,5].map(i => <mesh key={i} material={toon('#015ec0')}>
      <sphereGeometry args={[1,12,10]}/>
    </mesh>)}</group>
    {pitch && action > 0 && <mesh ref={focus} material={toon('#ffea58')}><torusGeometry args={[0.165,0.028,8,32]}/></mesh>}
  </group>
}

const nervePath: Point[] = [[0,0,0],[0.31,0.1,0],[0.64,0.15,0],[0.83,0.29,0],[1,0.38,0]]
const nerveLine = curve(nervePath)
function Nerve({ overview = false }: { overview?: boolean }) {
  const pulses = useRef<THREE.Group>(null!)
  const brain = useMemo(brainGeo, [])
  const brainGroup = useRef<THREE.Group>(null!)
  useFrame(({clock}) => {
    const t = overview ? overviewTime(clock.elapsedTime) : clock.elapsedTime % 3.2
    const p = overview ? (t-5.55)/1.28 : (t-0.15)/1.9
    pulses.current.children.forEach((dot,i) => {
      const u = p - i*0.16
      dot.visible = u >= 0 && u <= 1
      if (dot.visible) {
        nerveLine.getPointAt(u,dot.position)
        dot.position.z += 0.045
      }
    })
    brainGroup.current.scale.setScalar(1 + (p>1 && p<1.58 ? 0.075*Math.sin((p-1)*Math.PI*5)**2 : 0))
  })
  return <group>
    <Tube pts={nervePath} r={0.051} color={signal} radial={14}/>
    <group ref={pulses}>{[0,1,2].map(i => <mesh key={i}>
      <sphereGeometry args={[0.046,16,10]}/><meshBasicMaterial color="#fffce3"/>
    </mesh>)}</group>
    <group ref={brainGroup} position={[1.165,0.43,0]}>
      <mesh geometry={brain} scale={[0.25,0.199,0.17]} material={toon('#f977a3')}/>
      <mesh geometry={brain} position={[0.065,-0.135,-0.01]} scale={[0.119,0.08,0.12]} material={toon('#e05686')}/>
    </group>
  </group>
}

export function EarStage({ onPart }: { onPart: (s: Stage) => void }) {
  useFrame(({clock}) => {
    const t = overviewTime(clock.elapsedTime)
    let index = 0
    while (index+1 < phases.length && t >= phases[index+1][0]) index++
    if (index !== useMoment.getState().index) useMoment.setState({index})
  })
  return <group>
    <Clickable onTap={tryIt}>
      <group position={[-1.38,0.17,0.15]} scale={0.34}><Bell overview/></group>
    </Clickable>
    <Clickable onTap={() => onPart('canal')}>
      <group position={[-0.87,0,0]} scale={0.83}><OuterEar/></group>
      <group position={[-0.875,0,0.13]}><Canal length={0.68} r={0.102}/></group>
    </Clickable>
    <group position={[0,0,0.22]}><AirWaves from={-1.4} to={-0.29} radius={0.084} overview/></group>
    <Clickable onTap={() => onPart('eardrum')}>
      <group position={[-0.2,0,0.13]} scale={0.16}><Drum overview/></group>
    </Clickable>
    <Clickable onTap={() => onPart('ossicles')}>
      <group position={[-0.19,0,0.14]} scale={0.54}><Bones overview/></group>
    </Clickable>
    <Clickable onTap={() => onPart('cochlea')}>
      <group position={[0.73,0,0.11]} scale={0.335}><Cochlea overview/></group>
    </Clickable>
    <Clickable onTap={() => onPart('nerve')}>
      <group position={[0.74,0,0.24]} scale={0.63}><Nerve overview/></group>
    </Clickable>
    <Pin at={[-1.38,0.18,0.27]} label="Bell" side="left" railY={0.1} tone="orange" onTap={tryIt}/>
    <Pin at={[-0.96,0.25,0.13]} label="Outer ear" side="left" railY={0.25} onTap={open('canal')}/>
    <Pin at={[-0.54,-0.077,0.13]} label="Ear canal" side="left" railY={0.69} tone="blue" onTap={open('canal')}/>
    <Pin at={[-0.2,-0.09,0.16]} label="Eardrum" side="left" railY={0.87} tone="red" onTap={open('eardrum')}/>
    <Pin at={[0.06,0.18,0.17]} label="Three bones" side="right" railY={0.1} tone="orange" onTap={open('ossicles')}/>
    <Pin at={[1.46,0.28,0.34]} label="Brain" side="right" railY={0.25} tone="red" onTap={open('soundBrain')}/>
    <Pin at={[1.12,0.09,0.28]} label="Hearing nerve" side="right" railY={0.67} tone="orange" onTap={open('nerve')}/>
    <Pin at={[0.76,-0.244,0.19]} label="Cochlea" side="right" railY={0.86} onTap={open('cochlea')}/>
  </group>
}

function HairCells() {
  const cells = useRef<THREE.Group>(null!)
  useFrame(({clock}) => {
    cells.current.children.forEach((cell,i) => {
      const p = clock.elapsedTime*4.2 - i*0.82
      const lift = Math.sin(p)
      cell.position.y = lift*0.065
      cell.children[1].rotation.z = Math.cos(p)*0.33
      const flash = cell.children[3]
      flash.visible = lift > 0
      flash.position.y = -0.23 - ((p % Math.PI + Math.PI) % Math.PI)/Math.PI*0.42
    })
  })
  return <group>
    <group ref={cells}>
      {[-2,-1,0,1,2].map(i => <group key={i} position-x={i*0.32}>
        <mesh scale={[0.136,0.245,0.13]} material={toon('#e45686')}><sphereGeometry args={[1,24,14]}/></mesh>
        <group position-y={0.184}>
          {[-2,-1,0,1,2].map(j => <Rod key={j} a={[j*0.037,0,0]} b={[j*0.037,0.32+j*0.032,0]} r={0.015} color={fluid}/>)}
        </group>
        <Tube pts={[[0,-0.2,0],[0,-0.48,0],[0,-0.64,0]]} r={0.04} color={signal}/>
        <mesh position-z={0.04} material={toon('#fff1ac')}><sphereGeometry args={[0.048,12,10]}/></mesh>
        {i === -1 && <Pin at={[0,0,0.13]} side="left" label="Hair cell" tone="red" railY={0.53} onTap={tryIt}/>}
      </group>)}
    </group>
    <Tube pts={[[-0.67,-0.61,-0.01],[0,-0.64,-0.01],[0.84,-0.61,0]]} r={0.084} color={signal}/>
    <Pin at={[0.305,0.43,0.015]} label="Bristles" side="right" railY={0.18} onTap={tryIt}/>
    <Pin at={[0.38,-0.62,0.08]} label="To the nerve" side="right" railY={0.79} tone="orange" onTap={open('nerve')}/>
  </group>
}
function SoundRecognition() {
  const brain = useMemo(brainGeo, [])
  const waves = useRef<THREE.Group>(null!)
  useFrame(({clock}) => {
    waves.current.children.forEach((wave,i) => {
      const p = (clock.elapsedTime*0.67 + i/3)%1
      wave.scale.setScalar(0.2 + 1.6*p)
      const mat = (wave as THREE.Mesh<THREE.BufferGeometry,THREE.MeshBasicMaterial>).material
      mat.opacity = Math.sin(p*Math.PI)*0.9
    })
  })
  return <group>
    <mesh geometry={brain} scale={[0.78,0.59,0.58]} material={toon('#ff779c')}/>
    <mesh geometry={brain} position={[0.29,-0.414,0]} scale={[0.34,0.23,0.34]} material={toon('#de5789')}/>
    <Tube pts={[[-0.76,-0.47,0.39],[-0.41,-0.33,0.57],[-0.09,-0.08,0.59]]} r={0.056} color={signal}/>
    <group ref={waves} position={[-0.09,-0.08,0.61]}>
      {[0,1,2].map(i=><mesh key={i}>
        <torusGeometry args={[0.146,0.015,8,32]}/>
        <meshBasicMaterial transparent color="#fff998" depthWrite={false}/>
      </mesh>)}
    </group>
    <Pin at={[0.1,0.24,0.54]} label="Brain" side="right" tone="red" railY={0.22} onTap={open('brain')}/>
    <Pin at={[-0.38,-0.31,0.61]} label="Signals" side="left" railY={0.8} tone="orange"/>
  </group>
}

export function EarFocus({ part }: { part: HearingPart }) {
  switch(part) {
    case 'canal':
      return <group>
        <Clickable onTap={tryIt}>
          <group position={[-0.86,0,-0.11]} scale={1.15}><OuterEar/></group>
          <group position={[-0.85,0,0.05]}><Canal length={1.64} r={0.24}/></group>
          <group position-z={0.14}><AirWaves from={-1.22} to={0.63} radius={0.165}/></group>
        </Clickable>
        <Clickable onTap={open('eardrum')}>
          <group position={[0.8,0,0.045]} scale={0.252}><Drum named/></group>
        </Clickable>
        <Pin at={[-0.94,0.346,0.08]} label="Outer ear" side="left" railY={0.18} onTap={tryIt}/>
        <Pin at={[0,0.23,0.07]} label="Ear canal" side="right" railY={0.26} tone="blue" onTap={tryIt}/>
      </group>
    case 'eardrum':
      return <group>
        <Clickable onTap={tryIt}>
          <group position={[-0.24,0,0]} scale={0.482}><Drum/></group>
          <group position={[0,0,0.2]}><AirWaves from={-0.95} to={-0.43} radius={0.18}/></group>
        </Clickable>
        <Clickable onTap={open('ossicles')}>
          <group position={[-0.238,0,0.12]} scale={0.85}><Bones withDrum/></group>
        </Clickable>
        <Pin at={[-0.26,-0.29,0.06]} label="Eardrum" side="left" tone="red" railY={0.76} onTap={tryIt}/>
        <Pin at={[-0.035,0.26,0.2]} label="Hammer" side="right" tone="orange" railY={0.19} onTap={open('ossicles')}/>
      </group>
    case 'ossicles':
      return <group>
        <Clickable onTap={tryIt}>
          <group position={[0,0,-0.05]} scale={0.232}><Drum/></group>
          <Bones named/>
        </Clickable>
        <Clickable onTap={open('cochlea')}>
          <mesh position={[1.138,0.01,0]} scale={[0.054,0.217,0.174]} material={toon('#3bc3ce')}><sphereGeometry args={[1,18,12]}/></mesh>
        </Clickable>
        <Pin at={[1.138,-0.084,0.09]} label="Oval window" side="right" railY={0.75} onTap={open('cochlea')}/>
      </group>
    case 'cochlea':
      return <group>
        <Clickable onTap={tryIt}>
          <group position={[0.08,0,0]} scale={0.75}><Cochlea pitch/></group>
          <mesh position={[-0.804,0,0]} scale={[0.062,0.18,0.128]} material={toon(gold)}><sphereGeometry args={[1,20,10]}/></mesh>
        </Clickable>
        <Pin at={[-0.8,0,0.12]} label="Window" side="left" railY={0.28} tone="orange" onTap={tryIt}/>
        <Pin at={[0.67,-0.085,0.135]} label="Liquid" side="right" railY={0.78} tone="blue" onTap={tryIt}/>
        <Clickable onTap={open('hairCells')}>
          <group position={[0.41,0.368,0.167]} rotation-z={-0.48}>
            {[-1,0,1].map(i => <group key={i} position-x={i*0.077}>
              <mesh scale={[0.034,0.062,0.033]} material={toon('#e45686')}><sphereGeometry args={[1,12,8]}/></mesh>
              {[-1,0,1].map(j => <Rod key={j} a={[0.015*j,0.038,0]} b={[0.015*j,0.122+0.013*j,0]} r={0.007} color="#138798"/>)}
            </group>)}
            <Pin at={[0,0.013,0.04]} label="Hair cells" side="right" railY={0.22} onTap={open('hairCells')}/>
          </group>
        </Clickable>
      </group>
    case 'hairCells':
      return <Clickable onTap={tryIt}><HairCells/></Clickable>
    case 'nerve':
      return <group>
        <group position={[-0.74,-0.19,0]} scale={0.314}><Cochlea/></group>
        <Clickable onTap={open('soundBrain')}>
          <group position={[-0.73,-0.19,0.15]} scale={1.28}><Nerve/></group>
        </Clickable>
        <Pin at={[-0.86,-0.325,0.04]} label="Cochlea" side="left" railY={0.79}/>
        <Pin at={[-0.095,-0.03,0.2]} label="Nerve" side="left" railY={0.28} tone="orange" onTap={tryIt}/>
        <Pin at={[0.741,0.351,0.31]} label="Brain" side="right" railY={0.16} tone="red" onTap={open('soundBrain')}/>
      </group>
    case 'soundBrain': return <SoundRecognition/>
  }
}
