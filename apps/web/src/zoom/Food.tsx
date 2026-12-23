import * as THREE from 'three'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Pin, Tube, toon } from './kit'
import { useZoom } from './zoomStore'

const peel = '#df2638'
const flesh = '#fff0bb'
const beanSkin = '#a93632'

// All snacks have a half-width of one. The slice has two continuous
// surfaces sharing an edge, so no part of its peel floats off the flesh.
function sliceLayer(skin: boolean) {
  const s = new THREE.Shape()
  s.moveTo(-0.97, 0.33)
  if (skin) {
    s.bezierCurveTo(-0.84,-0.78, 0.83,-0.84, 0.97,0.33)
    s.lineTo(0.93,0.37)
    s.bezierCurveTo(0.66,-0.55,-0.68,-0.54,-0.93,0.37)
  } else {
    s.lineTo(-0.93,0.37)
    s.bezierCurveTo(-0.68,-0.54,0.66,-0.55,0.93,0.37)
    s.bezierCurveTo(0.74,0.42,0.45,0.37,0.22,0.28)
    s.bezierCurveTo(0.04,0.21,-0.05,0.21,-0.22,0.28)
    s.bezierCurveTo(-0.49,0.38,-0.79,0.43,-0.97,0.33)
  }
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, {
    depth:0.51, bevelThickness:0.044, bevelSize:0.034, bevelSegments:3, curveSegments:16,
  })
  return g.translate(0,0,-0.255)
}

function fruitShape(kind: 'apple' | 'bean' | 'mash' | 'crumb') {
  const g = new THREE.SphereGeometry(1, kind === 'crumb' ? 9 : 30, kind === 'crumb' ? 7 : 22)
  const p = g.attributes.position
  for (let i=0; i<p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    if (kind === 'apple') {
      const lobe = Math.cos(5*Math.atan2(z,x))
      const r = 1 + 0.124*y + 0.036*lobe
      const dip = Math.exp(-7*(x*x+z*z))
      p.setXYZ(i, x*r, 0.99*y - y*dip*(y>0 ? 0.29 : 0.19), z*r)
    } else if (kind === 'bean') {
      const waist = 0.84 + 0.47*x*x
      p.setXYZ(i, x, 0.58*y*waist + 0.55*x*x - 0.18, 0.49*z*waist)
    } else {
      const lump = 1 + (kind === 'crumb' ? 0.19 : 0.064) * Math.sin(x*4 + z*3) * Math.cos(y*6 - x)
      p.setXYZ(i,x*lump,0.74*y*lump,0.75*z*lump)
    }
  }
  g.computeVertexNormals()
  return g
}
const wedge = sliceLayer(false)
const rind = sliceLayer(true)
const apple = fruitShape('apple')
const bean = fruitShape('bean')
const mash = fruitShape('mash')
const crumb = fruitShape('crumb')

function Bean() {
  return <group rotation-z={-0.22}>
    <mesh geometry={bean} material={toon(beanSkin,{roughness:0.62})}/>
    <mesh position={[0,0.185,0.243]} rotation-x={-0.6} scale={[0.23,0.064,0.066]} material={toon('#ffcd91')}>
      <sphereGeometry args={[1,16,10]}/>
    </mesh>
  </group>
}

function Apple() {
  return <group rotation-z={-0.12}>
    <mesh geometry={apple} material={toon(peel,{roughness:0.63})}/>
    <Tube pts={[[0,0.66,0],[0.005,0.98,0],[0.115,1.28,0]]} r={0.058} color="#6d3920"/>
    <mesh position={[0.36,1.1,0.03]} rotation-z={0.33} scale={[0.4,0.175,0.105]} material={toon('#60b238')}>
      <icosahedronGeometry args={[1,2]}/>
    </mesh>
    <Tube pts={[[0.02,0.98,0.05],[0.3,1.075,0.13],[0.62,1.19,0.08]]} color="#b9df5c" r={0.019}/>
  </group>
}

export function SnackIntro() {
  const isBean = useZoom(s => s.food === 'bean')
  const serving = useRef<THREE.Group>(null!)
  useFrame(({clock}) => {
    const t = clock.elapsedTime
    const lift = THREE.MathUtils.smoothstep(t,0.4,2.2)
    serving.current.position.set(-0.204+0.073*lift,-0.235+0.053*lift+0.005*Math.sin(t*2.7),0.395)
    serving.current.rotation.z = 0.04*Math.sin(t*2.2)
  })
  return <group ref={serving} scale={0.078}>
    {isBean ? <>
      <group position-y={0.27} scale={0.65}><Bean/></group>
      <mesh position-y={-0.21} scale={[0.98,0.21,0.58]} material={toon('#96cce3')}><sphereGeometry args={[1,28,12]}/></mesh>
      <Tube pts={[[-0.74,-0.22,0],[-1.24,-0.31,0],[-2.5,-0.82,0]]} r={0.11} color="#299ab9"/>
    </> : <>
      <Apple/>
      <Tube pts={[[-0.38,-1.68,-0.15],[-0.62,-2.73,-0.25],[-0.81,-4.85,-0.54]]} r={0.46} radial={20} color="#ef9e73"/>
      <mesh position={[-0.26,-1.38,-0.1]} rotation-z={-0.26} scale={[0.63,0.98,0.58]} material={toon('#f1a073')}>
        <sphereGeometry args={[1,20,14]}/>
      </mesh>
      {[-1,0,1].map(i => <mesh key={i} position={[i*0.33-0.18,-0.86+0.08*i*i,0.51]} rotation-z={-0.15} scale={[0.19,0.35,0.19]} material={toon('#ffb686')}>
        <sphereGeometry args={[1,16,12]}/>
      </mesh>)}
      <mesh position={[-0.82,-0.47,0.27]} rotation-z={0.37} scale={[0.22,0.47,0.22]} material={toon('#ffb686')}>
        <sphereGeometry args={[1,16,12]}/>
      </mesh>
    </>}
    <Pin at={[0.41,0.18,0.72]} label={isBean ? 'A bean' : 'An apple'} side="right" tone="orange" railY={0.88}/>
  </group>
}

export function FreshBite({ isBean }: { isBean: boolean }) {
  return isBean ? <Bean/> : <group rotation-x={0.24}>
    <mesh geometry={wedge} material={toon(flesh,{roughness:0.78})}/>
    <mesh geometry={rind} material={toon(peel,{roughness:0.65})}/>
  </group>
}

export function Crumb({ isBean, skin }: { isBean: boolean; skin: boolean }) {
  const color = isBean ? (skin ? beanSkin : '#ffc99f') : (skin ? peel : flesh)
  return <mesh geometry={crumb} material={toon(color,{roughness:0.76,flatShading:true})}/>
}

export function SoftBite({ isBean }: { isBean: boolean }) {
  return <group>
    <mesh geometry={mash} material={toon(isBean ? '#e49872' : '#ffd677',{roughness:0.65})}/>
    {[[0.39,0.18,0.68],[-0.4,0.27,0.63],[-0.09,-0.33,0.665]].map(([x,y,z],i) =>
      <group key={i} position={[x,y,z]} rotation-z={i*1.36+0.25} scale={[0.155,0.075,0.055]}>
        <Crumb isBean={isBean} skin={i !== 2}/>
      </group>
    )}
  </group>
}
