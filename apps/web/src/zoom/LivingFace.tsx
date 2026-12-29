import * as THREE from 'three'
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { mouthOpening } from '../narration'
import { delight, life } from '../life'
import { Pin } from './kit'
import { useZoom } from './zoomStore'
import { useStore } from '../store'

export type Feature = 'eye' | 'nose' | 'mouth' | 'ear' | 'brain' | 'hair' | 'eyebrow'
type XYZ = [number, number, number]
type Pick = (feature: Feature | null) => void
export const faceted = !new URLSearchParams(location.search).has('smooth')
// Model and callouts share these points in the moving head's local space.
export const nostril: XYZ = [-0.016, -0.096, 0.305]
export const noseTip: XYZ = [0.012, -0.075, 0.314]
const SKIN = '#ffb68e'
const HAIR = '#673119'
const DARK = '#412135'
const HEAD_WIDTH = 0.302
export const HEAD_Y = 2.36
const sq = (x: number) => x * x

// The same cheek profile is used by the skin, freckles, smile and hit areas.
function widthAt(y: number) {
  return HEAD_WIDTH * (1 + 0.082 * Math.exp(-sq((y + 0.105) / 0.082)))
}
function front(x: number, y: number) {
  return 0.278 * Math.sqrt(Math.max(0, 1 - sq(x / widthAt(y)) - sq(y / 0.303))) - y * 0.105
}

function skinGeometry() {
  const g = new THREE.SphereGeometry(1, faceted ? 28 : 72, faceted ? 24 : 60)
  const p = g.attributes.position
  const color = new THREE.Color()
  const blush = new THREE.Color('#ff786b')
  const colors = new Float32Array(3 * p.count)
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) * 0.303
    const x = p.getX(i) * widthAt(y)
    const z = p.getZ(i) * 0.278 - y * 0.105
    p.setXYZ(i, x, y, z)
    const cheek = Math.exp(-sq((Math.abs(x) - 0.176) / 0.074) - sq((y + 0.088) / 0.049))
    const shade = 1 - 0.24 * THREE.MathUtils.smoothstep(y, 0.085, 0.16)
    color.set(SKIN).lerp(blush, z > 0 ? cheek * 0.84 : 0).multiplyScalar(shade).toArray(colors, i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  g.computeVertexNormals()
  return g
}

function Puff({ at, size, color, turn = 0, shine = 0.72 }: {
  at: XYZ; size: XYZ; color: string; turn?: number; shine?: number
}) {
  return (
    <mesh position={at} scale={size} rotation-z={turn} userData={{ noInk: true }}>
      <sphereGeometry args={faceted && size[0] > 0.04 ? [1, 16, 12] : [1, 24, 16]} />
      <meshStandardMaterial flatShading={faceted && size[0] > 0.08 && shine > 0.6} color={color} roughness={shine} />
    </mesh>
  )
}

// Sweep an oval along each lock, with round roots and tapered tips.
function lock(points: XYZ[], radius: number, thickness: number) {
  const path = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)))
  const g = new THREE.PlaneGeometry(1, 1, faceted ? 10 : 18, faceted ? 13 : 36)
  const pos = g.attributes.position
  const side = new THREE.Vector3(), depth = new THREE.Vector3(), v = new THREE.Vector3()
  const forward = new THREE.Vector3(0, 0, 1)
  for (let j = 0; j <= g.parameters.heightSegments; j++) {
    const t = j / g.parameters.heightSegments
    const center = path.getPoint(t), tangent = path.getTangent(t)
    side.crossVectors(tangent, forward).normalize()
    depth.crossVectors(side, tangent).normalize()
    const r = Math.pow(Math.sin(t * Math.PI), 0.56) * (1.23 - 0.6 * t)
    for (let i = 0; i <= g.parameters.widthSegments; i++) {
      const a = i * 2 * Math.PI / g.parameters.widthSegments
      v.copy(center).addScaledVector(side, Math.cos(a) * r * radius)
        .addScaledVector(depth, Math.sin(a) * r * thickness)
      pos.setXYZ(j * (g.parameters.widthSegments + 1) + i, v.x, v.y, v.z)
    }
  }
  g.computeVertexNormals()
  return g
}

function Lock({ points, radius, thickness, color = HAIR }: {
  points: XYZ[]; radius: number; thickness: number; color?: string
}) {
  const shape = useMemo(() => lock(points, radius, thickness), [points, radius, thickness])
  return (
    <mesh geometry={shape} userData={{ noInk: true }}>
      <meshStandardMaterial flatShading={faceted} color={color} side={THREE.DoubleSide} roughness={0.66} />
    </mesh>
  )
}

function Hair() {
  return (
    <group>
      <Puff at={[0, 0.08, -0.095]} size={[0.334, 0.317, 0.274]} color="#502114" />
      <Puff at={[0, 0.225, -0.004]} size={[0.322, 0.183, 0.277]} color={HAIR} />
      {[-1, 1].map(s => (
        <Puff key={s} at={[s * 0.28, 0.094, 0.033]} size={[0.052, 0.15, 0.116]} turn={s * -0.14} color="#572614" />
      ))}
      <Lock points={[[0.12, 0.27, 0.11], [0.235, 0.213, 0.157], [0.288, 0.125, 0.121], [0.311, 0.047, 0.086]]} radius={0.084} thickness={0.083} />
      <Lock points={[[0.07, 0.29, 0.162], [0.16, 0.22, 0.23], [0.217, 0.162, 0.208], [0.299, 0.099, 0.142]]} radius={0.061} thickness={0.055} color="#804020" />
      <Lock points={[[0.12, 0.31, 0.146], [0.044, 0.234, 0.248], [-0.05, 0.185, 0.275], [-0.161, 0.139, 0.224]]} radius={0.058} thickness={0.046} color="#773617" />
      <Lock points={[[0.146, 0.28, 0.14], [0.033, 0.289, 0.22], [-0.134, 0.214, 0.236], [-0.255, 0.157, 0.169], [-0.356, 0.197, 0.085]]} radius={0.097} thickness={0.09} color="#743619" />
      <Lock points={[[0.18, 0.288, 0.084], [0.039, 0.338, 0.137], [-0.146, 0.312, 0.182], [-0.302, 0.276, 0.108], [-0.349, 0.317, 0.068]]} radius={0.071} thickness={0.092} color="#884321" />
      <Lock points={[[0.103, 0.312, 0], [0.042, 0.391, 0.04], [-0.062, 0.434, 0.028], [-0.124, 0.419, 0.012]]} radius={0.035} thickness={0.05} color="#71331b" />
    </group>
  )
}

function Eye({ side, iris, onBrow }: { side: number; onBrow?: () => void; iris?: () => void }) {
  const open = useRef<THREE.Group>(null!)
  const pupil = useRef<THREE.Group>(null!)
  const brow = useRef<THREE.Group>(null!)
  const lid = useRef<THREE.Group>(null!)
  useFrame(() => {
    const amount = 1 - life.blink
    open.current.scale.y = 0.025 + (0.74 + Math.sin(life.t * 1.84) * 0.049 - 0.32 * delight()) * amount
    open.current.visible = amount > 0.08
    lid.current.visible = amount < 0.18
    const { path, action } = useZoom.getState()
    const lift = path.at(-1) === 'eyebrow' ? (action ? action % 2 : 0.5 - 0.5 * Math.cos(life.t*2.8)) * 0.022 : 0
    brow.current.position.y = lift + life.blink * -0.009 + Math.sin(life.t * 2.2 + side) * 0.005 + 0.012 * mouthOpening() + delight() * 0.016
    pupil.current.position.set(-side * 0.005 + life.gaze[0] * 0.043, 0.002 + life.gaze[1] * 0.043, 0)
  })
  return (
    <group scale={[0.91, 0.89, 0.90]} position={[side * 0.116, -0.017, front(0.116, -0.017)]} rotation-y={side * 0.365}>
      <group ref={brow} userData={{ feature: 'eyebrow' }}>
        {onBrow && <Pin at={[0, 0.114, -0.006]} label="Eyebrow" side="left" railY={0.22} onTap={onBrow} />}
        <Lock points={[[-side * 0.055, 0.101, -0.007], [-side * 0.017, 0.117, -0.014], [side * 0.028, 0.113, -0.017], [side * 0.06, 0.097, -0.017]]} radius={0.012} thickness={0.01} color="#592617" />
      </group>
      <group ref={open} scale-x={0.92}>
        <Puff at={[0, 0.006, -0.003]} size={[0.077, 0.073, 0.027]} color="#54242a" />
        <Puff at={[0, 0, 0.001]} size={[0.076, 0.072, 0.032]} color="#fffcf7" />
        <group ref={pupil}>
          {iris && <Pin at={side < 0 ? [-0.016, -0.045, 0.039] : [0, 0.005, 0.052]}
            label={side < 0 ? 'Iris' : 'Pupil'} side={side < 0 ? 'left' : 'right'}
            tone={side < 0 ? 'teal' : 'blue'} railY={side < 0 ? 0.4 : 0.38} onTap={iris} />}
          <Puff at={[0, 0, 0.023]} size={[0.048, 0.059, 0.02]} color="#371931" />
          <Puff at={[0, -0.002, 0.028]} size={[0.047, 0.053, 0.018]} color="#9e502b" />
          <Puff at={[0, 0.005, 0.035]} size={[0.034, 0.042, 0.016]} color="#241324" shine={0.53} />
          <Puff at={[-0.014, 0.024, 0.05]} size={[0.013, 0.013, 0.006]} color="white" />
          <Puff at={[0.02, -0.014, 0.049]} size={[0.005, 0.005, 0.003]} color="white" />
        </group>
      </group>
      <group ref={lid}>
        <Lock points={[[-0.072, 0.001, 0], [0, -0.012, 0.009], [0.072, 0.001, 0]]} radius={0.006} thickness={0.004} color={DARK} />
      </group>
    </group>
  )
}

// Smile, upper teeth and tongue follow the chin instead of hovering on a flat plane.
const mouthBands = [
  [0, 1.12, 0.002, '#bc513a'],
  [0, 1, 0.003, '#54172b'],
  [0.05, 0.28, 0.004, '#fff8ed'],
  [0.74, 0.96, 0.004, '#ff8198'],
] as const

function Smile({ teeth }: { teeth?: () => void }) {
  const tooth = useRef<THREE.Group>(null!)
  const bands = useMemo(() => mouthBands.map(() => new THREE.PlaneGeometry(1, 1, 28, 4)), [])
  const jaw = useRef(0)
  useFrame((_, dt) => {
    // Keep the corners anchored to the cheeks. The lip shape changes from
    // a shallow resting smile through narrow vowels and a wide, open grin.
    const voice = mouthOpening()
    jaw.current = THREE.MathUtils.damp(jaw.current, voice, 26, dt)
    const talk = jaw.current
    const smile = Math.min(1.5, 0.57 + 0.37 * Math.sin(1.91 * life.t + 0.2) + delight())
    const width = 0.069 + smile * 0.014 - 0.026 * talk
    const gap = 0.011 + smile * 0.02 + talk * 0.055
    for (const [b, g] of bands.entries()) {
      const [start, end, offset] = mouthBands[b]
      const p = g.attributes.position
      const uv = g.attributes.uv
      for (let i = 0; i < p.count; i++) {
        const t = uv.getX(i) * 2 - 1
        const x = t * width
        const f = end + (start - end) * uv.getY(i)
        const arch = (1 - t * t) ** (0.55 + 0.28 * smile)
        const y = -0.15 + 0.015 * smile - arch * (0.013 + gap * f) + t * 0.003 * smile
        p.setXYZ(i, x, y, front(x, y) + offset)
      }
      p.needsUpdate = true
      // Row two is the middle of the tooth strip. Track it as Milo speaks.
      if (b === 2 && tooth.current) tooth.current.position.fromBufferAttribute(p, 2 * 29 + 9)
    }
  })
  return (
    <group>
      {teeth && <group ref={tooth}>
        <Pin at={[0,0,0]} label="Teeth" side="left" railY={0.82} onTap={teeth} />
      </group>}
      {bands.map((g, i) => (
        <mesh key={i} geometry={g} frustumCulled={false}>
          <meshBasicMaterial color={mouthBands[i][3]} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

function Hit({ at, size }: { at: XYZ; size: XYZ }) {
  return (
    <mesh position={at} scale={size}>
      <sphereGeometry args={[1, 16, 10]} />
      <meshBasicMaterial colorWrite={false} depthWrite={false} transparent opacity={0} />
    </mesh>
  )
}

export function LivingFace({ onPick, children, iris, teeth, home, highlight, onHighlight }: { highlight?: string; onHighlight?: (part?: 'head' | 'hair') => void; onPick: Pick; children?: React.ReactNode; iris?: () => void; teeth?: () => void; home?: boolean }) {
  const head = useRef<THREE.Group>(null!)
  const skin = useMemo(skinGeometry, [])
  const hair = useRef<THREE.Group>(null!)
  useEffect(() => {
    if (!home) return
    hair.current.traverse(obj => {
      if (obj instanceof THREE.Mesh && obj.material.emissive) {
        obj.material.emissive.set(highlight === 'hair' ? '#b27800' : '#000')
      }
    })
  }, [home, highlight])
  const greeting = useRef(0)
  const aim = useRef({ x: 0, y: 0, until: 0, moved: false })
  const center = useMemo(() => new THREE.Vector3(), [])
  useEffect(() => {
    const look = (e: PointerEvent) => {
      if (e.pointerType === 'touch' && e.type !== 'pointerdown') return
      aim.current = { x: e.clientX, y: e.clientY, until: life.t + 1.6, moved: true }
    }
    window.addEventListener('pointermove', look)
    window.addEventListener('pointerdown', look)
    return () => {
      window.removeEventListener('pointermove', look)
      window.removeEventListener('pointerdown', look)
    }
  }, [])
  useFrame(({ camera, size }, dt) => {
    const calm = useStore.getState().reducedMotion
    const target = aim.current
    if (target.moved) {
      // The eye line sits high on the home screen and left of the lesson card.
      // Use the projected face, not the window midpoint, as the gaze origin.
      head.current.localToWorld(center.set(0, -0.017, 0.26)).project(camera)
      const dx = (target.x - size.left) / size.width - (1 + center.x) / 2
      const dy = (1 - center.y) / 2 - (target.y - size.top) / size.height
      target.x = 0.315 * Math.tanh(dx * 3)
      target.y = 0.21 * Math.tanh(dy * 3)
      target.moved = false
    }
    const { x, y, until } = target
    const { tour, path } = useZoom.getState()
    if (!calm && tour?.id === 'feed' && path.at(-1) === 'mouth' && greeting.current < 1.85) {
      life.gazeGoal[0] = -0.21
      life.gazeGoal[1] = -0.2
      life.nextGaze = 0.06
    } else if (!calm && until > life.t) {
      life.gazeGoal[0] = x
      life.gazeGoal[1] = y
      life.nextGaze = 0.06
    }
    const t = life.t
    greeting.current = Math.min(2, greeting.current + dt)
    const nod = Math.sin(greeting.current * Math.PI * 2) * Math.exp(-greeting.current * 2.65)
    const emphasis = mouthOpening()
    const follow = 1 - Math.exp(-dt * 6)
    const rot = head.current.rotation
    const goal = [
      calm ? 0 : -life.gaze[1] * 0.55 + 0.05 * (0.5 - life.breath) + 0.19 * nod + emphasis * 0.026 - delight() * 0.16,
      calm ? 0 : life.gaze[0] * 0.67 + 0.05 * Math.sin(t * 1.2),
      calm ? 0 : 0.075 * Math.sin(t * 1.04) + 0.03 + 0.07 * nod + 0.125 * delight(),
    ]
    rot.set(THREE.MathUtils.lerp(rot.x, goal[0], follow), THREE.MathUtils.lerp(rot.y, goal[1], follow), THREE.MathUtils.lerp(rot.z, goal[2], follow))
  })
  // Resolve the hit at pointer-down, before a blink or a turn can carry
  // a different mesh under the pointer. Commit only on a short click.
  const pressed = useRef<Feature | null>(null)
  const featureAt = (e: ThreeEvent<PointerEvent>): Feature | null => {
    let mesh: THREE.Object3D | null = e.object
    while (mesh && mesh !== head.current) {
      if (mesh.userData.feature) return mesh.userData.feature
      mesh = mesh.parent
    }
    // A moving cheek can pass under the pointer between aiming and release.
    // Include the skin bordering the small features in their hit areas.
    const { x, y } = head.current.worldToLocal(e.point.clone())
    const side = Math.abs(x)
    if (side > 0.048 && side < 0.19 && y > 0.056 && y < 0.105) return 'eyebrow'
    if (side > 0.244 && y < 0.063 && y > -0.16) return 'ear'
    if (side < 0.076 && y < -0.032 && y >= -0.122) return 'nose'
    if (side < 0.122 && y < -0.122 && y > -0.234) return 'mouth'
    if (y > -0.073 && y < 0.092) return 'eye'
    if (y >= 0.092) return 'brain'
    return null
  }
  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    document.body.style.cursor = 'pointer'
    if (home) {
      onHighlight?.(featureAt(e) === 'hair' ? 'hair' : 'head')
      return
    }
    document.body.dataset.pointing = children ? featureAt(e) ?? '' : 'head'
  }
  const leave = () => {
    onHighlight?.()
    document.body.style.cursor = ''
    delete document.body.dataset.pointing
  }
  useEffect(() => leave, [])
  return (
    <group ref={head}
      onPointerDown={e => {
        e.stopPropagation()
        pressed.current = featureAt(e)
      }}
      onClick={e => {
        if (e.nativeEvent.button !== 0 || e.delta > 7) return
        e.stopPropagation()
        onPick(pressed.current)
      }}
      onPointerOver={over} onPointerMove={over} onPointerOut={leave}>
      {children}
      <mesh geometry={skin} userData={{ noInk: true }}>
        <meshStandardMaterial emissive={highlight === 'head' ? '#b27800' : '#000'} flatShading={faceted} vertexColors roughness={0.8} />
      </mesh>
      <group ref={hair} userData={{ feature: 'hair' }}><Hair /></group>
      {[-1, 1].map(s => (
        <group key={s}>
          <group userData={{ feature: 'ear' }} position={[s * 0.306, -0.05, -0.007]} rotation-y={s * 0.42}>
            <Puff at={[0, 0, 0]} size={[0.072, 0.093, 0.054]} color={SKIN} turn={s * -0.25} />
            <Puff at={[0.008 * s, 0.002, 0.039]} size={[0.044, 0.056, 0.018]} color="#ec856b" />
            <Puff at={[-0.012 * s, -0.018, 0.051]} size={[0.025, 0.023, 0.012]} color={SKIN} />
            <Hit at={[0, 0, 0]} size={[0.112, 0.128, 0.098]} />
          </group>
          <group userData={{ feature: 'eye' }}>
            <Eye side={s} iris={iris} onBrow={children && s < 0 ? () => onPick('eyebrow') : undefined} />
            <Hit at={[s * 0.116, -0.008, 0.254]} size={[0.101, 0.093, 0.046]} />
          </group>
          {[[0.137, -0.105], [0.166, -0.093], [0.19, -0.112]].map(([x, y]) => (
            <Puff key={x} at={[s * x, y, front(x, y)]} size={[0.005, 0.004, 0.002]} color="#c97554" />
          ))}
        </group>
      ))}
      <group userData={{ feature: 'nose' }}>
        <Puff at={[0, -0.079, 0.271]} size={[0.044, 0.033, 0.044]} color="#ff9d74" />
        {[-1, 1].map(side => (
          <group key={side} position={[-side * nostril[0], nostril[1], nostril[2]]} rotation={[0.52, side * 0.35, side * -0.18]}>
            <Puff at={[0, 0, 0]} size={[0.009, 0.006, 0.003]} color="#b96548" />
            <Puff at={[0, 0, 0.001]} size={[0.0078, 0.0047, 0.003]} color="#7a3a2a" />
          </group>
        ))}
        <Hit at={[0, -0.079, 0.286]}  size={[0.069, 0.052, 0.048]} />
      </group>
      <group userData={{ feature: 'mouth' }}>
        <Smile teeth={teeth} />
        <Hit at={[0, -0.165, 0.242]} size={[0.117, 0.055, 0.042]} />
      </group>
    </group>
  )
}
