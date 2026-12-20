import type { Stage } from './zoomStore'

const HIT = { transparent: true, opacity: 0, depthWrite: false }

/** Invisible targets on the visible eyes, nose, mouth, and ears.
 *  Nose and mouth stay apart so a lower-nose click does not open the mouth. */
export function FaceHits({ onPart, tight = false }: { onPart: (path: Stage[]) => void; tight?: boolean }) {
  const tap = (path: Stage[]) => (e: { stopPropagation: () => void; nativeEvent: MouseEvent }) => {
    if (e.nativeEvent.button !== 0) return
    e.stopPropagation()
    onPart(path)
  }
  const eyes: [number, number, number][] = tight
    ? [[-0.055, 2.29, 0.18], [0.07, 2.29, 0.18]]
    : [[0.0, 2.29, 0.2]]
  const noseAt: [number, number, number] = tight ? [0.0, 2.195, 0.21] : [0.01, 2.232, 0.21]
  const mouthAt: [number, number, number] = tight ? [0.0, 2.095, 0.14] : [0.016, 2.208, 0.19]
  const eyeR = tight ? 0.02 : 0.026
  const noseR = tight ? 0.026 : 0.01
  const mouthR = tight ? 0.02 : 0.008
  const earR = tight ? 0.04 : 0.05
  return (
    <group>
      {eyes.map((at) => (
        <mesh key={at.join(',')} position={at} onClick={tap(['head', 'eye'])}>
          <sphereGeometry args={[eyeR, 10, 8]} />
          <meshBasicMaterial {...HIT} />
        </mesh>
      ))}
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
