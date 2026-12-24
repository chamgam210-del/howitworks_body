import * as THREE from 'three'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Clickable, Pin, Tube, curve, toon } from './kit'
import { useZoom } from './zoomStore'

type Helper = 'gallbladder' | 'pancreas' | 'villi' | 'bile'
type Point = [number, number, number]
const smooth = THREE.MathUtils.smoothstep
const bileDuct: Point[] = [[-0.44,0.18,0.02], [-0.24,0.42,0.02], [-0.06,0.2,0.02], [0,-0.31,0.02], [0.21,-0.52,0.09]]
const pancreaticDuct: Point[] = [[0.84,0.28,0.23],[0.26,0.11,0.27],[-0.29,0.06,0.32],[-0.61,-0.03,0.31],[-0.81,-0.31,0.2]]
const tracks = [curve(bileDuct),curve(pancreaticDuct)]

function Gland({ pancreas }: { pancreas: boolean }) {
  const organ = useRef<THREE.Group>(null!)
  const drops = useRef<THREE.Group>(null!)
  const track = tracks[pancreas ? 1 : 0]
  useFrame(({ clock }) => {
    const t = clock.elapsedTime % 3.8
    const k = smooth(t,0,1.4) - smooth(t,2.3,3.8)
    organ.current.scale.setScalar(1 - k * (pancreas ? 0.025 : 0.31))
    drops.current.children.forEach((drop,i) => {
      const u = THREE.MathUtils.clamp((t - i * 0.28) / 2, 0, 1)
      track.getPointAt(u,drop.position)
      drop.position.z += 0.075
      drop.scale.setScalar(0.054 * Math.sin(Math.PI * u) ** 0.35)
    })
  })
  return <>
    {pancreas ? <>
      <Tube pts={[[-0.86,0.48,0],[-0.97,0.06,0],[-0.83,-0.38,0],[-0.42,-0.54,0],[0.41,-0.48,0]]} r={0.16} color="#fb9076" />
      <group ref={organ}>
        {Array.from({length:24},(_,i) => {
          const u = Math.floor(i/3)/7
          return <mesh key={i} position={[-0.55+1.37*u,0.3*u*u+(i%3-1)*(0.17-0.09*u),i%3===1 ? 0.1 : 0]} material={toon(i%2 ? '#ffb132' : '#ffd569')}>
            <icosahedronGeometry args={[0.22-0.081*u,1]} />
          </mesh>
        })}
      </group>
      <Pin at={[0.49,0.18,0.29]} label="Juice tube" side="right" railY={0.21}/>
      <Pin at={[-0.82,-0.39,0.15]} label="Intestine" side="left" railY={0.83}/>
    </> : <>
      <Tube pts={[[-0.23,-0.75,0],[0.2,-0.59,0],[0.66,-0.46,0],[0.88,-0.14,0]]} r={0.15} color="#fa9872" />
      <group ref={organ} position={[-0.44,0.2,0]}>
        <mesh position={[-0.125,-0.119,0]} scale={[0.284,0.482,0.242]} rotation-z={-0.48} material={toon('#7fc13c')}>
          <icosahedronGeometry args={[1,3]} />
        </mesh>
      </group>
      <Pin at={[-0.59,0.08,0.22]} label="Gallbladder" side="left" railY={0.17} />
      <Pin at={[0,0,0.09]} label="Bile duct" side="right" railY={0.28}/>
      <Pin at={[0.55,-0.49,0.15]} label="Intestine" side="right" railY={0.8}/>
    </>}
    <Tube pts={pancreas ? pancreaticDuct : bileDuct} r={0.047} color={pancreas ? '#f1841a' : '#459647'} />
    <group ref={drops}>
      {[0,1,2,3,4].map(i => <mesh key={i} material={toon(pancreas ? '#fffbe5' : '#cdff51')}><sphereGeometry args={[1,14,10]} /></mesh>)}
    </group>
  </>
}

function FatDrops() {
  const drops = useRef<THREE.Group>(null!)
  const bile = useRef<THREE.Mesh>(null!)
  useFrame(({clock}) => {
    const t = clock.elapsedTime % 4.4
    const split = smooth(t,1.22,2.93) - smooth(t,3.72,4.4)
    bile.current.position.y = 0.91 - smooth(t,0,1.28)*0.85
    bile.current.scale.setScalar(0.135*(1-smooth(t,1.05,1.52)))
    drops.current.children.forEach((d,i) => {
      const a = i * Math.PI / 4 + 0.09*t
      d.position.set(0.77*split*Math.cos(a), 0.54*split*Math.sin(a)-0.08,0)
      d.scale.setScalar(0.36-0.18*split)
    })
  })
  return <>
    <group ref={drops}>{Array.from({length:8},(_,i)=><mesh key={i} material={toon('#ffb81b')}><icosahedronGeometry args={[1,2]} />{i === 4 && <Pin at={[0,0,1]} label="Fat" side="left" railY={0.65} />}</mesh>)}</group>
    <mesh ref={bile} material={toon('#74bd32')}><sphereGeometry args={[1,16,12]} /></mesh>
  </>
}

function Villi() {
  const sugar = useRef<THREE.Group>(null!)
  useFrame(({clock}) => {
    sugar.current.children.forEach((d,i) => {
      const t = (clock.elapsedTime / 3.4 + i * 0.23) % 1
      d.position.set((i-2)*0.405+0.13*(1-smooth(t,0.2,0.53))+0.091*smooth(t,0.48,0.66),0.95-1.65*t,0.24)
      d.scale.setScalar(0.062*Math.sin(Math.PI*t)**0.4)
      d.rotation.y = clock.elapsedTime*2
    })
  })
  return <>
    <mesh position-y={-0.61} rotation-z={Math.PI/2} material={toon('#f48a88')}><capsuleGeometry args={[0.19,1.84]} /></mesh>
    {[-2,-1,0,1,2].map(i => <group key={i} position-x={i*0.405}>
      <mesh position-y={-0.07} material={toon(i%2 ? '#ff987d' : '#ffba91')}><capsuleGeometry args={[0.18,0.97,6,16]} /></mesh>
      <Tube pts={[[-0.08,-0.62,0.17],[-0.08,0.29,0.17],[0,0.367,0.17],[0.08,0.29,0.17],[0.08,-0.62,0.17]]} r={0.039} color="#d53e59" />
    </group>)}
    <Tube pts={[[-1,-0.61,0.16],[0,-0.61,0.16],[1,-0.61,0.16]]} r={0.062} color="#d53e59" />
    <group ref={sugar}>{[0,1,2,3,4].map(i=><mesh key={i} material={toon('#ffdb28')}><octahedronGeometry /></mesh>)}</group>
    <Pin at={[-0.4,0.51,0.1]} label="One villus" side="left" railY={0.15}/>
    <Pin at={[0.49,-0.36,0.21]} label="Blood" side="right" railY={0.79}/>
  </>
}

export function DigestHelpers({ focus }: { focus: Helper }) {
  return <Clickable onTap={useZoom.getState().tryIt}>
    {focus === 'villi' ? <Villi /> : focus === 'bile' ? <FatDrops /> : <Gland pancreas={focus === 'pancreas'} />}
  </Clickable>
}
