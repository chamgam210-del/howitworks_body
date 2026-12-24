import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Red } from './BloodStage'
import { curve } from './kit'
import { useZoom } from './zoomStore'

type Point = [number,number,number]

// A gold outline identifies the same blood cell at several different scales.
// It is an annotation, so a vessel wall cannot hide it on a turn.
export function CellRing() {
  return <group>
    <mesh renderOrder={12}>
      <torusGeometry args={[1.18,0.225,8,28]}/>
      <meshBasicMaterial color="#a05b02" depthTest={false} depthWrite={false} transparent/>
    </mesh>
    <mesh renderOrder={13}>
      <torusGeometry args={[1.18,0.16,8,28]}/>
      <meshBasicMaterial color="#ffe444" depthTest={false} depthWrite={false} transparent/>
    </mesh>
  </group>
}

export function Traveler({ points, radius, duration, hold = false }: {
  points: Point[]; radius: number; duration: number; hold?: boolean
}) {
  const tracking = useZoom(s => s.tour?.id === 'circulate')
  const marker = useRef<THREE.Group>(null!)
  const path = useMemo(() => curve(points), [points])
  useFrame(({clock}) => {
    if (!marker.current) return
    const t = clock.elapsedTime / duration
    const progress = hold ? Math.min(t,1) : t%1
    path.getPointAt(progress,marker.current.position)
    marker.current.scale.setScalar(radius*(hold ? 1 : Math.min(1,0.55+Math.sin(progress*Math.PI)*3)))
  })
  if (!tracking) return null
  return <group ref={marker}>
    <Red highlighted/><CellRing/>
  </group>
}
