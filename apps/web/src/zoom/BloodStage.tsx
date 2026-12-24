import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Clickable, Pin, Tube, toon } from './kit'
import { useZoom } from './zoomStore'

type Focus = 'bloodstream' | 'redCell' | 'whiteCell' | 'platelet' | 'plasma' | 'marrow'
type Point = [number, number, number]

const profile = [[0,-0.18],[0.36,-0.23],[0.7,-0.39],[0.88,-0.35],[1,-0.15],
  [1,0.15],[0.88,0.35],[0.7,0.39],[0.36,0.23],[0,0.18]].map(([x,y]) => new THREE.Vector2(x,y))
const disc = new THREE.LatheGeometry(profile, 24)
const smooth = THREE.MathUtils.smoothstep

export function Red({ highlighted=false }: { highlighted?: boolean }) {
  return <mesh rotation={[0.95,0,-0.3]} geometry={disc} renderOrder={highlighted ? 11 : 0}
    material={highlighted ? toon('#e62247',{transparent:true,depthTest:false,depthWrite:false}) : toon('#e62247')} />
}

function White() {
  return <group>
    <mesh material={toon('#fff1ff')}><icosahedronGeometry args={[1, 2]} /></mesh>
    {[-1,0,1].map(i => <mesh key={i} position={[i*0.43, i===0 ? -0.18 : 0.12,0.77]} material={toon('#9052bf')}>
      <icosahedronGeometry args={[0.34, 1]} />
    </mesh>)}
  </group>
}

function Plate() {
  return <mesh scale={[1,0.72,0.8]} material={toon('#ef8e13')}><dodecahedronGeometry args={[1]} /></mesh>
}

function Stream({ plasma }: { plasma: boolean }) {
  const flow = useRef<THREE.Group>(null!)
  const { into, tryIt } = useZoom.getState()
  const tap = (id: Focus) => () => plasma ? tryIt() : into(id)
  useFrame(({ clock }, dt) => {
    const speed = plasma && useZoom.getState().action % 2 ? 0.16 : 0.51
    flow.current.children.forEach((c,i) => {
      c.position.x = (c.position.x + 1.21 + dt * speed) % 2.42 - 1.21
      c.position.y = Math.sin(i*2.3 + clock.elapsedTime*0.9)*0.46
      c.rotation.z += dt*0.55
    })
  })
  return <>
    <Clickable onTap={tap('plasma')}>
      <mesh position-z={-0.41} material={toon('#ffe39b')}><boxGeometry args={[2.6,1.27,0.14]} /></mesh>
    </Clickable>
    {[-1,1].map(i => <mesh key={i} position={[0,i*0.66,-0.23]} rotation-z={Math.PI/2} material={toon('#df5968')}>
      <capsuleGeometry args={[0.11,2.43,5,12]} />
    </mesh>)}
    <group ref={flow}>
      {Array.from({length:12},(_,i) => <group key={i} position={[-1.1+i*0.2,0,-0.16]} scale={i%3 ? 0.092 : 0.054}>
        <Clickable onTap={tap(i%3 ? 'redCell' : 'platelet')}>{i%3 ? <Red/> : <Plate/>}</Clickable>
      </group>)}
    </group>
    {!plasma && <>
      <Clickable onTap={tap('redCell')}><group position={[-0.61,0.21,0.14]} scale={0.32}><Red/></group></Clickable>
      <Clickable onTap={tap('whiteCell')}><group position={[0.52,0.08,0.14]} scale={0.33}><White/></group></Clickable>
      <Clickable onTap={tap('platelet')}><group position={[-0.28,-0.32,0.13]} scale={0.15}><Plate/></group></Clickable>
      <Pin label="Red cell" at={[-0.62,0.21,0.27]} side="left" railY={0.27} onTap={tap('redCell')} />
      <Pin label="White cell" at={[0.52,0.08,0.41]} side="right" railY={0.34} onTap={tap('whiteCell')} />
      <Pin label="Platelet" at={[-0.28,-0.32,0.21]} side="left" railY={0.74} onTap={tap('platelet')} />
      <Pin label="Plasma" at={[0.75,-0.42,-0.26]} side="right" railY={0.71} onTap={tap('plasma')} />
    </>}
  </>
}

function Demo({ focus }: { focus: Exclude<Focus,'bloodstream'|'plasma'> }) {
  const moving = useRef<THREE.Group>(null!)
  const start = useRef(0)
  const action = useRef(-1)
  useFrame(({clock}) => {
    const n = useZoom.getState().action
    if (n !== action.current) {
      action.current = n
      start.current = clock.elapsedTime
    }
    // Give young explorers time to find the germ before the first catch.
    const duration = focus === 'whiteCell' && !n ? 7 : 4
    const t = ((clock.elapsedTime - start.current) % duration) / duration
    moving.current.children.forEach((obj,i) => {
      if (focus === 'whiteCell') {
        const catchIt = smooth(t,n ? 0.02 : 0.42,0.74)
        if (!i) {
          obj.position.x = 0.86 - catchIt
          obj.scale.setScalar(0.18 * (1-smooth(t,0.59,0.74)))
        } else {
          const reach = Math.sin(Math.PI*smooth(t,n ? 0 : 0.35,0.94))
          obj.position.set(-0.28 + reach*0.59,(i===1 ? 1 : -1)*0.29,0)
          obj.scale.set(0.28+reach*0.13,0.2,0.26)
        }
      } else if (focus === 'platelet') {
        const k = smooth(t,0.05*i,0.41+0.05*i)
        obj.position.set((1-k)*(i%2 ? 1 : -1)+k*(i%3-1)*0.17,0.67-k*(1.02-0.13*Math.floor(i/3)),0.07)
        obj.rotation.z = k*3+i
      } else if (focus === 'marrow') {
        const k = (t+i/5)%1
        const enter = smooth(k,0,0.68)
        obj.position.set(-0.41+1.13*enter, 0.18*Math.sin(5*k+i)+0.72*smooth(k,0.66,1),0.39)
        obj.scale.setScalar(0.155*Math.sin(Math.PI*k))
      } else {
        const x = 1.58*smooth(t,0.22,0.74)-0.79
        if (!i) obj.position.x = x
        else {
          obj.position.set(x+(i-2)*0.14,0.14+0.62*(1-smooth(t,0,0.2))-0.89*smooth(t,0.76,0.95),0.39)
          obj.scale.setScalar(0.083*(1-smooth(t,0.93,1)))
        }
      }
    })
  })
  const ball = (p: Point, color: string, r: number) => <mesh position={p} material={toon(color)}><icosahedronGeometry args={[r,2]} /></mesh>
  if (focus === 'whiteCell') return <>
    <group position-x={-0.32} scale={0.59}><White/></group>
    <group ref={moving}>
      <group>{ball([0,0,0],'#39b57b',1)}
        {Array.from({length:8},(_,i)=><mesh key={i} rotation-z={i*Math.PI/8} material={toon('#39b57b')}><capsuleGeometry args={[0.13,2.55]} /></mesh>)}
      </group>
      {ball([0,0,0],'#fff1ff',1)}{ball([0,0,0],'#fff1ff',1)}
    </group>
  </>
  if (focus === 'platelet') return <>
    {[-1,1].map(i => <mesh key={i} position={[i*0.75,-0.39,0]} rotation-z={Math.PI/2} material={toon('#dc515c')}><capsuleGeometry args={[0.13,0.95]} /></mesh>)}
    <group ref={moving}>{Array.from({length:9},(_,i)=><group scale={0.13} key={i}><Plate/></group>)}</group>
  </>
  if (focus === 'marrow') return <>
    {[-1,1].flatMap(i => [-1,1].map(j => <mesh key={i+','+j} position={[-0.44+j*0.21,i*0.68,0]} material={toon('#ffe6c0')}>
      <icosahedronGeometry args={[0.26,2]} />
    </mesh>))}
    <mesh position={[0.72,0,0]} material={toon('#ffc3b6')}><boxGeometry args={[0.4,1.74,0.06]}/></mesh>
    {[-1,1].map(i => <mesh key={i} position={[0.72+i*0.21,0,0]} material={toon('#e24459')}><capsuleGeometry args={[0.042,1.68]} /></mesh>)}
    <Pin label="Marrow" at={[-0.45,0.36,0.42]} side="left" />
    <Pin label="Vessel" at={[0.76,-0.28,0.03]} side="right" />
    <mesh position-x={-0.44} material={toon('#ffe6c0')}><capsuleGeometry args={[0.35,1.05]} /></mesh>
    <mesh position={[-0.44,0,0.22]} material={toon('#b0294f')}><capsuleGeometry args={[0.21,1.04]} /></mesh>
    <group ref={moving}>{[0,1,2,3,4].map(i=><group key={i}>{i===1 ? <White/> : <Red/>}</group>)}</group>
  </>
  return <>
    <group position={[-0.79,0.69,0]}>
      <Tube pts={[[0,0.24,0],[0,0.09,0],[0,-0.03,0]]} r={0.045} color="#8e91ba" />
      {[-1,1].map(i => <group key={i}>
        <Tube pts={[[0,0.09,0],[0.06*i,0.02,0],[0.15*i,-0.07,0]]} r={0.029} color="#8e91ba"/>
        <mesh position={[0.15*i,0,0]} rotation-z={0.31*i} scale={[0.125,0.235,0.1]} material={toon('#fc7396')}>
          <icosahedronGeometry args={[1,2]}/>
        </mesh>
      </group>)}
    </group>
    <group position={[0.79,-0.69,0]} rotation-z={0.26}>
      {[-2,-1,0,1,2].map(i => <mesh key={i} position-y={i*0.058} scale={[0.34-i*i*0.018,0.045,0.085]} material={toon(i%2 ? '#c53951' : '#ef5463')}>
        <sphereGeometry args={[1,16,10]}/>
      </mesh>)}
    </group>
    <Pin label="Lungs" at={[-0.79,0.65,0]} side="left" />
    <Pin label="Muscle" at={[0.79,-0.66,0]} side="right" />
    <group ref={moving}>
      <group scale={0.39}><Red/></group>
      {[1,2,3].map(i=><mesh key={i} material={toon('#23bfee')}><sphereGeometry args={[1,14,10]}/></mesh>)}
    </group>
  </>
}

export function BloodStage({ focus }: { focus: Focus }) {
  if (focus === 'bloodstream' || focus === 'plasma') return <Stream plasma={focus === 'plasma'} />
  return <Clickable onTap={useZoom.getState().tryIt}><Demo key={focus} focus={focus}/></Clickable>
}
