import * as THREE from 'three'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { life } from '../life'
import { Milo } from '../scene/Milo'
import { ChestCut } from './ChestStage'
import { TummyStage } from './TummyStage'
import { Pin } from './kit'
import { useZoom } from './zoomStore'

// Keep Milo and his face in view while the moving window follows his shirt.
export function InsideBody() {
  const into = useZoom(s => s.into)
  const window = useRef<THREE.Group>(null!)
  useFrame(() => {
    window.current.position.y = 1.49 + 0.027 * life.breath
    window.current.position.x = Math.sin(life.t * 0.98) * 0.017
  })
  return (
    <group>
      <Milo onTap={s => into(s === 'arm' ? 'skin' : s)} />
      <Pin at={[0.44, 1.36, 0.03]} label="Skin" side="right" railY={0.86} onTap={() => into('skin')} />
      <group ref={window} position={[0, 1.49, 0.192]}>
        <mesh position-z={-0.027} scale={[0.292, 0.512, 0.101]}>
          <sphereGeometry args={[1, 36, 28]} />
          <meshStandardMaterial color="#562044" />
        </mesh>
        <mesh scale={[0.295, 0.51, 0.09]}>
          <torusGeometry args={[1, 0.036, 8, 48]} />
          <meshBasicMaterial color="#ffe9cc" />
        </mesh>
        <group position={[0, 0.198, 0.102]} scale={0.281}>
          <ChestCut onPart={into} />
        </group>
        <group position={[0, -0.209, 0.092]} scale={0.206}>
          <TummyStage focus="tummy" compact />
        </group>
        <Pin at={[-0.102, 0.288, 0.21]} label="Lungs" side="left" railY={0.36} onTap={() => into('lungs')} />
        <Pin at={[0.04, 0.166, 0.245]} label="Heart" side="right" railY={0.42} tone="red" onTap={() => into('heart')} />
        <Pin at={[-0.184, 0.074, 0.17]} label="Ribs" side="left" railY={0.55} tone="blue" onTap={() => into('ribs')} />
        <Pin at={[0.069, -0.091, 0.13]} label="Stomach" side="right" railY={0.65} tone="orange" onTap={() => into('stomach')} />
        <Pin at={[-0.069, -0.282, 0.14]} label="Food trail" side="left" railY={0.8} onTap={() => into('tummy')} />
      </group>
    </group>
  )
}
