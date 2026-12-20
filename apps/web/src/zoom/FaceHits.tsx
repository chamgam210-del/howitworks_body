import type { Stage } from './zoomStore'

const HIT = { transparent: true, opacity: 0, depthWrite: false }

/** Invisible targets on the visible eyes, nose, mouth, and ears.
 *  Body hits stay tight so a cheek click does not open an eye. */
export function FaceHits({ onPart, tight = false }: { onPart: (path: Stage[]) => void; tight?: boolean }) {
  const tap = (path: Stage[]) => (e: { stopPropagation: () => void; nativeEvent: MouseEvent }) => {
    if (e.nativeEvent.button !== 0) return
    e.stopPropagation()
    onPart(path)
  }
  const eyeAt: [number, number, number] = tight ? [0.05, 2.261, 0.2] : [0.0, 2.29, 0.2]
  const noseAt: [number, number, number] = tight ? [0.04, 2.179, 0.24] : [0.0, 2.231, 0.23]
  const mouthAt: [number, number, number] = tight ? [0.04, 2.1, 0.22] : [0.0, 2.2, 0.19]
  const eyeR = tight ? 0.022 : 0.04
  const noseR = tight ? 0.018 : 0.016
  const mouthR = tight ? 0.022 : 0.04
  const earR = tight ? 0.04 : 0.05
  return (
    <group>
      <mesh position={eyeAt} onClick={tap(['head', 'eye'])}>
        <sphereGeometry args={[eyeR, 10, 8]} />
        <meshBasicMaterial {...HIT} />
      </mesh>
      <mesh position={noseAt} onClick={tap(['head', 'nose'])}>
        <sphereGeometry args={[noseR, 10, 8]} />
        <meshBasicMaterial {...HIT} />
      </mesh>
      <mesh position={mouthAt} onClick={tap(['head', 'mouth'])}>
        <sphereGeometry args={[mouthR, 10, 8]} />
        <meshBasicMaterial {...HIT} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <mesh key={side} position={[side * 0.17, 2.22, -0.01]} onClick={tap(['head', 'ear'])}>
          <sphereGeometry args={[earR, 10, 8]} />
          <meshBasicMaterial {...HIT} />
        </mesh>
      ))}
    </group>
  )
}
