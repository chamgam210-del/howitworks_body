import * as THREE from 'three'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clickable, Pin, Tube, ballGeo, mergeParts, toon, tubeGeo } from './kit'
import { useZoom, type Stage } from './zoomStore'

type P = [number, number, number]
const ivory = '#fff0c3'
const hinge = '#65cdd6'
const sides = [-1,1]
const go = (s: Stage) => () => useZoom.getState().into(s)
const move = () => useZoom.getState().tryIt()

// Both whole-body maps share Milo's proportions, so a child can compare
// exactly where the ribs, heart, hips and long vessels are from view to view.
const outline = (() => {
  const half = [
    [0,2.74],[0.2,2.7],[0.33,2.57],[0.355,2.43],[0.39,2.4],[0.38,2.3],[0.33,2.27],
    [0.26,2.14],[0.115,2.05],[0.122,2.0],[0.336,1.912],[0.405,1.79],
    [0.477,1.52],[0.556,1.24],[0.546,1.06],[0.5,1.035],[0.45,1.107],
    [0.43,1.226],[0.337,1.48],[0.278,1.645],[0.258,1.425],[0.284,1.155],
    [0.27,0.912],[0.248,0.682],[0.252,0.489],[0.218,0.177],[0.278,0.06],
    [0.253,0.017],[0.086,0.023],[0.089,0.15],[0.073,0.465],[0.077,0.66],
    [0.023,1.003],[0,1.064],
  ]
  const mirrored = [...half,...half.slice(1,-1).reverse().map(([x,y]) => [-x,y])]
  const loop = new THREE.CatmullRomCurve3(mirrored.map(([x,y]) => new THREE.Vector3(x,y,0)),true)
  const shape = new THREE.Shape(loop.getPoints(240).map(({x,y}) => new THREE.Vector2(x,y)))
  return { body: new THREE.ShapeGeometry(shape), border: new THREE.TubeGeometry(loop,240,0.009,6,true) }
})()

export function BodyOutline() {
  return <group position-z={-0.16}>
    <mesh geometry={outline.body}>
      <meshBasicMaterial color="#437db3" side={THREE.DoubleSide} transparent opacity={0.42} depthWrite={false}/>
    </mesh>
    <mesh geometry={outline.border}><meshBasicMaterial color="#679dce"/></mesh>
  </group>
}

function Orb({ at, size, color = ivory }: { at: P; size: P | number; color?: string }) {
  return <mesh position={at} scale={size} material={toon(color,{roughness:0.61})}>
    <sphereGeometry args={[1,24,16]}/>
  </mesh>
}

// Sculpt two hollows into the front of the bone. The color darkens
// inside each socket so its rim can still be seen on a small phone.
const cranium = (() => {
  const g = new THREE.SphereGeometry(1,104,76)
  const p = g.attributes.position
  const base = new THREE.Color(ivory), shade = new THREE.Color('#857093')
  const color = base.clone()
  const colors: number[] = []
  for (let i=0; i<p.count; i++) {
    const y = p.getY(i), z = p.getZ(i)
    const width = 1 - 0.16*THREE.MathUtils.smoothstep(-y,0.2,0.92)
    const x = p.getX(i)*0.298*width
    const h = 0.065 + y*0.23
    const distance = Math.hypot((Math.abs(x)-0.113)/0.077,(h+0.034)/0.066)
    const socket = z > 0 ? 1-THREE.MathUtils.smoothstep(distance,0.56,1.12) : 0
    const jaw = THREE.MathUtils.smoothstep(-y,0.3,1)
    const cheek = 0.053*jaw*THREE.MathUtils.smoothstep(z,0.02,0.44)
    p.setXYZ(i,x,h,z*0.222 + cheek - socket*0.061)
    color.copy(base).lerp(shade,socket*0.93)
    colors.push(color.r,color.g,color.b)
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  return g
})()

function Skull({ detail = false }: { detail?: boolean }) {
  const jaw = useRef<THREE.Group>(null!)
  const action = useZoom(s => s.action)
  useFrame(({clock}) => {
    const t = clock.elapsedTime
    const open = action ? (action%2)*(1-Math.exp(-7*t)) + (1-action%2)*Math.exp(-7*t) : 0.5-0.5*Math.cos(2.7*t)
    jaw.current.rotation.x = open*0.37
    jaw.current.position.y = -0.011*open
  })
  return <group>
    <Clickable onTap={detail ? go('brain') : go('skull')}>
      <mesh geometry={cranium}><meshStandardMaterial vertexColors roughness={0.84}/></mesh>
      <Orb at={[0,-0.124,0.092]} size={[0.132,0.053,0.089]}/>
      {sides.map(s => <group key={s}>
        <Orb at={[s*0.172,-0.086,0.087]} size={[0.052,0.034,0.036]}/>
        <Orb at={[s*0.013,-0.112,0.185]} size={[0.015,0.023,0.008]} color="#ac8077"/>
      </group>)}
    </Clickable>
    <Clickable onTap={detail ? move : go('skull')}>
      {[-2,-1,0,1,2].map(i => <Orb key={i} at={[i*0.039,-0.172+0.003*i*i,0.183-0.006*i*i]} size={[0.021,0.022,0.02]} color="#fffdf6"/>)}
      <group ref={jaw}>
        <Tube pts={[[-0.192,-0.086,0.064],[-0.163,-0.184,0.077],[-0.085,-0.218,0.129],[0,-0.229,0.157],[0.085,-0.218,0.129],[0.163,-0.184,0.077],[0.192,-0.086,0.064]]} r={0.033} color={ivory} radial={14}/>
        {[-2,-1,0,1,2].map(i => <Orb key={i} at={[i*0.038,-0.207+0.003*i*i,0.17-0.005*i*i]} size={[0.02,0.019,0.02]} color="#fffdf6"/>)}
        {detail && <Pin at={[0.04,-0.234,0.185]} label="Lower jaw" railY={0.84} side="right" onTap={move}/>}
      </group>
    </Clickable>
    {detail && <>
      <Pin at={[-0.13,0.185,0.144]} label="Brain case" side="left" railY={0.16} onTap={go('brain')}/>
      <Pin at={[0.113,-0.034,0.137]} label="Eye socket" side="right" railY={0.39} onTap={go('eye')}/>
      <Pin at={[-0.06,-0.169,0.2]} label="Teeth" side="left" railY={0.7} onTap={go('teeth')}/>
    </>}
  </group>
}

// Rounded bone ends are merged with the shaft to keep the full body light.
function longBone(a: P, b: P, r: number) {
  return [tubeGeo([a,b],r,4,10),ballGeo(a,r*1.38),ballGeo(b,r*1.38)]
}
const thigh = mergeParts([
  ...longBone([0,0,0],[0.055,-0.037,0],0.026),
  ...longBone([0.055,-0.037,0],[0.035,-0.401,0],0.032),
  ballGeo([0,0,0],0.047),ballGeo([0.058,-0.392,0],0.035),
])

function Pelvis({ detail = false }: { detail?: boolean }) {
  const leg = useRef<THREE.Group>(null!)
  const action = useZoom(s => s.action)
  useFrame(({clock}) => {
    const t = clock.elapsedTime
    const swing = action ? (action%2)*(1-Math.exp(-7*t)) + (1-action%2)*Math.exp(-7*t) : 0.5-0.5*Math.cos(2.3*t)
    leg.current.rotation.z = detail ? 0.59*swing : 0
    leg.current.rotation.x = detail ? -0.21*swing : 0
  })
  return <group>
    <Clickable onTap={detail ? go('back') : go('pelvis')}>
      <Orb at={[0,0.096,-0.025]} size={[0.072,0.094,0.041]}/>
      {sides.map(s => <group key={s} scale-x={s}>
        <group position={[0.123,0.126,-0.012]} rotation-z={-0.7}>
          <Orb at={[0,0,0]} size={[0.102,0.121,0.038]}/>
        </group>
        <Tube pts={[[0.021,0.126,-0.018],[0.118,0.05,0],[0.087,-0.024,0.021],[0,-0.025,0.056]]} r={0.034} color={ivory} radial={14}/>
        <Tube pts={[[0.145,0.089,0.026],[0.099,0.061,0.075],[0,0.003,0.089]]} r={0.029} color={ivory}/>
        <Orb at={[0.134,0.025,0.045]} size={[0.061,0.055,0.035]} color={hinge}/>
      </group>)}
    </Clickable>
    {sides.map(s => <group key={s} scale-x={s}>
      <group ref={s === 1 ? leg : undefined} position={[0.134,0,0.077]}>
        <Clickable onTap={detail ? move : go('thigh')}>
          <mesh geometry={thigh} material={toon(ivory)}/>
        </Clickable>
        {s === 1 && detail && <Pin at={[0.049,-0.239,0.03]} label="Thigh bone" side="right" railY={0.77} onTap={go('thigh')}/>}
      </group>
    </group>)}
    {detail && <>
      <Pin at={[-0.129,0.14,0.02]} label="Pelvis" side="left" railY={0.16} onTap={move}/>
      <Pin at={[0.128,0.05,0.076]} label="Hip socket" side="right" railY={0.28} onTap={move}/>
      <Pin at={[-0.134,0,0.124]} label="Ball" side="left" railY={0.49} onTap={move}/>
    </>}
  </group>
}

const spine = mergeParts(Array.from({length:19},(_,i) =>
  ballGeo([0,1.34+i*0.043,-0.04],[0.055-i*0.001,0.022,0.048])
))
const ribs = mergeParts(sides.flatMap(s => [
  tubeGeo([[0,1.84,0.084],[s*0.136,1.882,0.064],[s*0.281,1.88,0]],0.021),
  ...Array.from({length:7},(_,i) => {
    const y = 1.83-i*0.051, w = 0.143+0.085*Math.sin(i*0.415)
    return tubeGeo([[0,y,-0.056],[s*w*0.7,y-0.008,-0.079],[s*w,y-0.028,0],
      [s*w*0.82,y-0.046,0.074],[s*(i<5?0.014:0.09),y-0.012,0.111]],0.015)
  }),
]).concat(tubeGeo([[0,1.851,0.114],[0,1.597,0.115]],0.026)))

const arms = mergeParts([
  ...longBone([0.287,1.845,0],[0.39,1.534,0],0.028),
  ...longBone([0.379,1.475,0],[0.457,1.237,0],0.015),
  ...longBone([0.427,1.487,0],[0.504,1.242,0],0.014),
])
const hands = mergeParts([
  ballGeo([0.483,1.201,0],[0.038,0.037,0.019]),
  ...Array.from({length:5},(_,i) => {
    const x = 0.46+i*0.015, y=1.066+(i-2.5)**2*0.009
    return tubeGeo([[x,1.191,0],[x+(i-2)*0.008,1.152,0.01],[x+(i-2)*0.012,y,0.021]],0.007)
  }),
])
const shins = mergeParts([
  ...longBone([0.149,0.622,0],[0.135,0.156,0],0.023),
  ...longBone([0.203,0.619,0],[0.189,0.151,0],0.013),
])
const feet = mergeParts([
  ballGeo([0.163,0.102,0.016],[0.053,0.041,0.067]),
  ...Array.from({length:5},(_,i) =>
    tubeGeo([[0.13+i*0.016,0.098,0],[0.13+i*0.023,0.067,0.07],[0.12+i*0.032,0.056,0.112]],0.012)),
])

export function SkeletonStage() {
  const chest = useRef<THREE.Group>(null!)
  useFrame(({clock}) => {
    const lift = 0.5 - 0.5*Math.cos(clock.elapsedTime*1.74)
    chest.current.position.y = lift*0.022
    chest.current.scale.x = 1+0.055*lift
  })
  return <group>
    <BodyOutline/>
    <group position-y={2.39}><Skull/></group>
    <Clickable onTap={go('back')}>
      <mesh geometry={spine} material={toon(ivory)}/>
      <Tube pts={[[0,1.34,-0.04],[0,2.155,-0.04]]} r={0.031} color={hinge}/>
    </Clickable>
    <group ref={chest}>
      <Clickable onTap={go('ribs')}><mesh geometry={ribs} material={toon(ivory)}/></Clickable>
      <Pin at={[0.142,1.732,0.09]} label="Ribs" side="right" railY={0.31} onTap={go('ribs')}/>
    </group>
    <group position-y={1.09}><Pelvis/></group>
    {sides.map(s => <group key={s} scale-x={s}>
      <Clickable onTap={go('bone')}><mesh geometry={arms} material={toon(ivory)}/>
        <Orb at={[0.402,1.508,0.006]} size={0.035} color={hinge}/>
      </Clickable>
      <Clickable onTap={go('hand')}><mesh geometry={hands} material={toon(ivory)}/></Clickable>
      <Clickable onTap={go('knee')}>
        <mesh geometry={shins} material={toon(ivory)}/>
        <Orb at={[0.168,0.65,0.082]} size={[0.041,0.041,0.025]} color={hinge}/>
      </Clickable>
      <Clickable onTap={go('foot')}><mesh geometry={feet} material={toon(ivory)}/></Clickable>
    </group>)}
    <Pin at={[-0.16,2.536,0.154]} label="Skull" side="left" railY={0.09} onTap={go('skull')}/>
    <Pin at={[0,2.013,0]} label="Spine" side="right" railY={0.164} onTap={go('back')}/>
    <Pin at={[-0.402,1.51,0.037]} label="Elbow" side="left" railY={0.36} onTap={go('bone')}/>
    <Pin at={[-0.494,1.169,0.018]} label="Hand" side="left" railY={0.54} onTap={go('hand')}/>
    <Pin at={[0.102,1.211,0.056]} label="Pelvis" side="right" railY={0.54} onTap={go('pelvis')}/>
    <Pin at={[-0.178,0.906,0.117]} label="Thigh" side="left" railY={0.692} onTap={go('thigh')}/>
    <Pin at={[0.17,0.65,0.11]} label="Knee" side="right" railY={0.75} onTap={go('knee')}/>
    <Pin at={[-0.17,0.085,0.07]} label="Foot" side="left" railY={0.916} onTap={go('foot')}/>
  </group>
}
export function SkullStage() { return <Skull detail/> }
export function PelvisStage() { return <Pelvis detail/> }
