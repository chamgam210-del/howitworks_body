import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Clickable, Pin, Tube, curve, toon } from './kit'
import { useZoom } from './zoomStore'

type Point = [number, number, number]
const branches: Point[][] = [
  [[-0.77,0.49,0.23],[-0.51,0.36,0.29],[-0.23,0.26,0.29],[0.02,0.12,0.24]],
  [[0.55,0.44,0.18],[0.33,0.36,0.24],[0.13,0.29,0.26],[0.02,0.12,0.24]],
]
const store: Point[] = [[0.02,0.12,0.24],[-0.04,-0.08,0.26],[-0.22,0.01,0.28],[-0.34,-0.13,0.3]]
const drain: Point[] = [[-0.04,-0.08,0.26],[0.024,-0.31,0.27],[0.24,-0.43,0.24],[0.39,-0.56,0.15]]
const paths = [...branches, store, drain].map(curve)
const intestine: Point[] = [[0.97,-0.24,0],[0.68,-0.29,0],[0.42,-0.5,0],[0.42,-0.75,0],[0.68,-0.88,0],[1.02,-0.83,0]]
const tissue = new THREE.Shape()
tissue.moveTo(-1.06,0.13)
tissue.bezierCurveTo(-1.08,0.77,-0.56,0.91,-0.09,0.78)
tissue.bezierCurveTo(0.36,0.67,0.8,0.73,0.94,0.57)
tissue.bezierCurveTo(0.8,0.29,0.42,0.15,0.16,0.12)
tissue.bezierCurveTo(-0.13,0.11,-0.27,0.15,-0.52,-0.04)
tissue.bezierCurveTo(-0.88,-0.32,-1.05,-0.19,-1.06,0.13)
const geometry = new THREE.ExtrudeGeometry(tissue, {
  depth:0.18, bevelSize:0.065, bevelThickness:0.077, bevelSegments:6, curveSegments:16,
})
geometry.translate(0,0,-0.12)

export function LiverStage() {
  const bag = useRef<THREE.Group>(null!)
  const drops = useRef<THREE.Group>(null!)
  const { into, tryIt } = useZoom.getState()
  useFrame(({ clock }) => {
    // Bile enters the gallbladder through the same duct it later leaves.
    const t = clock.elapsedTime % 6.6
    const full = THREE.MathUtils.smoothstep(t,1.4,3.1) - THREE.MathUtils.smoothstep(t,3.4,4.9)
    bag.current.scale.setScalar(0.79 + 0.21 * full)
    drops.current.children.forEach((dot, i) => {
      const a = t-i*0.24
      if (a < 1.3) paths[i%2].getPointAt(Math.max(0,a/1.3), dot.position)
      else if (a < 2.5) paths[2].getPointAt((a-1.3)/1.2,dot.position)
      else if (a < 3.4) paths[2].getPointAt(1,dot.position)
      else if (a < 4.3) paths[2].getPointAt(1-(a-3.4)/0.9*0.66,dot.position)
      else paths[3].getPointAt(Math.min(1,(a-4.3)/1.28),dot.position)
      dot.position.z += 0.055
      dot.visible = a >= 0 && a < 5.58 && (a < 2.41 || a > 3.42)
    })
  })
  return <group>
    <Clickable onTap={tryIt}>
      <mesh geometry={geometry} material={toon('#b44455',{roughness:0.8})}/>
      <Tube pts={[[-0.065,0.83,0.13],[0.02,0.56,0.15],[0.04,0.25,0.16],[0.1,0.1,0.15]]} r={0.025} color="#f1a087"/>
    </Clickable>
    <Clickable onTap={() => into('gut')}>
      <Tube pts={intestine} r={0.15} color="#fa9873" radial={18}/>
    </Clickable>
    <Clickable onTap={tryIt}>
      {[...branches,store,drain].map((pts,i) => <Tube key={i} pts={pts} r={i<2 ? 0.035 : 0.046} color="#57953f"/>)}
    </Clickable>
    <Clickable onTap={() => into('bile')}>
      <mesh position={[0.55,0.44,0.23]} material={toon('#d4fd5e')}><sphereGeometry args={[0.062,14,10]}/></mesh>
      <group ref={drops}>{[0,1,2,3].map(i =>
        <mesh key={i} material={toon('#d4fd5e')}><sphereGeometry args={[0.046,14,10]}/></mesh>
      )}</group>
    </Clickable>
    <Clickable onTap={() => into('gallbladder')}>
      <group ref={bag} position={[-0.32,-0.09,0.26]}>
        <mesh position={[-0.099,-0.154,0]} rotation-z={-0.49} scale={[0.142,0.253,0.14]} material={toon('#8abd42')}>
          <icosahedronGeometry args={[1,3]}/>
        </mesh>
      </group>
    </Clickable>
    <Pin at={[-0.61,0.63,0.14]} label="Liver" side="left" railY={0.14} tone="red" onTap={tryIt}/>
    <Pin at={[-0.42,-0.23,0.39]} label="Gallbladder" side="left" railY={0.69} onTap={() => into('gallbladder')}/>
    <Pin at={[0.55,0.44,0.29]} label="Bile drops" tone="lime" side="right" railY={0.22} onTap={() => into('bile')}/>
    <Pin at={[0.02,-0.304,0.31]} label="Bile duct" side="right" railY={0.54} onTap={tryIt}/>
    <Pin at={[0.61,-0.85,0.14]} label="Small intestine" side="right" railY={0.9} tone="orange" onTap={() => into('gut')}/>
  </group>
}
