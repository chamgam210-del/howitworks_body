const skip = () => {}

/** Soft cheek blush on the same kid. Hits are skipped so clicks still land on the face. */
export function LivingFace() {
  return (
    <group>
      {([-1, 1] as const).map((side) => (
        <mesh key={side} position={[side * 0.072, 2.242, 0.158]} raycast={skip} scale={[1.2, 0.7, 0.28]}>
          <sphereGeometry args={[0.026, 12, 8]} />
          <meshStandardMaterial color="#ee9a94" roughness={0.72} metalness={0} transparent opacity={0.2} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}
