import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { Pulses, V, hover, unhover, insideTap } from './common'

function AdhTouchDryLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const adh = part === 'kidneys' && sub === 'adh'
  const touch = part === 'skin' && sub === 'touch'
  if (!adh && !touch) return null
  const dry = [V(0.04, 1.68, 0.34), V(-0.02, 1.78, 0.32), V(-0.08, 1.88, 0.28)]
  const conserve = [V(-0.06, 1.72, 0.18), V(-0.02, 1.78, 0.28), V(0.04, 1.68, 0.34)]
  return (
    <>
      <Pulses poly={dry} count={adh && touch ? 6 : 5} speed={adh ? 0.13 : 0.1} size={0.011} color="#d0ebff" sys="dermis" />
      {adh ? (
        <Pulses poly={conserve} count={touch ? 4 : 3} speed={0.11} size={0.01} color="#69db7c" sys="hormones" phase={0.4} />
      ) : null}
    </>
  )
}

function TouchSweatThermalLink() {
  const part = useStore((s) => s.part)
  const sub = useStore((s) => s.sub)
  const excite = useStore((s) => s.excite)
  const touch = part === 'skin' && sub === 'touch'
  const sweat = part === 'skin' && sub === 'sweat'
  if (!touch && !sweat) return null
  const thermal = [V(-0.08, 1.88, 0.3), V(-0.04, 1.78, 0.32), V(0.04, 1.68, 0.34)]
  const hot = excite && (touch || sweat)
  return (
    <Pulses
      poly={thermal}
      count={hot ? 6 : touch || sweat ? 5 : 3}
      speed={hot ? 0.3 : touch ? 0.18 : 0.14}
      size={0.012}
      color="#9be7ff"
      sys="sweat"
      phase={0.2}
    />
  )
}

export function Skin() {
  const layers = useRef<THREE.Group>(null!)
  const sweatIM = useRef<THREE.InstancedMesh>(null!)
  const nodes = useRef<THREE.Group>(null!)
  const epi = useMemo(() => sysMat('dermis', '#ffd8b5', { opacity: 0.92 }), [])
  const derm = useMemo(() => sysMat('dermis', '#e8a87c', { opacity: 0.85 }), [])
  const hypo = useMemo(() => sysMat('dermis', '#ffc9a8', { opacity: 0.7 }), [])
  const sweatMat = useMemo(() => sysMat('sweat', '#9be7ff', { emissiveIntensity: 0.45, opacity: 0.8 }), [])
  const immuneMat = useMemo(() => sysMat('immune', '#7bd34a', { emissiveIntensity: 0.35 }), [])
  const melaninMat = useMemo(() => sysMat('dermis', '#c47a5a', { emissiveIntensity: 0.12 }), [])
  const melaninDots = useRef<THREE.Mesh[]>([])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const N = 18

  const layerTap = insideTap('dermis', 'skin', undefined, 'layers')
  const sweatTap = insideTap('sweat', 'skin', undefined, 'sweat')
  const sunTap = insideTap('dermis', 'skin', undefined, 'melanin')
  const defTap = insideTap('immune', 'skin', undefined, 'defense')
  const touchTap = insideTap('nerves', 'skin', undefined, 'touch')
  const defenseOn = useStore((s) => s.part === 'skin' && s.sub === 'defense')
  const touchOn = useStore((s) => s.part === 'skin' && s.sub === 'touch')
  const myelinPrev = useStore((s) => s.part === 'nerves' && (s.sub === 'myelin' || s.sub === 'spinal'))
  const plateLink = useStore((s) => s.part === 'blood' && s.sub === 'platelets')
  const lymphLink = useStore((s) => s.part === 'blood' && s.sub === 'lymph')
  const patrolJump = useStore((s) => s.excite && ((s.part === 'skin' && s.sub === 'defense') || (s.part === 'blood' && s.sub === 'platelets')))

  useFrame((_, dt) => {
    const st = useStore.getState()
    const peel = st.part === 'skin' && st.sub === 'layers' ? 0.22 + 0.12 * Math.sin(life.t * 1.5) : 0.08
    if (layers.current) layers.current.position.z = peel
    const sweatChip = st.part === 'skin' && st.sub === 'sweat'
    const adhPreview = st.part === 'kidneys' && st.sub === 'adh'
    const sweatOn = sweatChip || life.excite > 0.35 || adhPreview
    const conserve = adhPreview
    const spd = sweatOn ? (conserve ? 0.2 + life.excite * 0.2 : 0.35 + life.excite * 0.4) : adhPreview ? 0.14 : 0.08
    let off = (life.t * spd) % 1
    for (let i = 0; i < N; i++) {
      const u = (off + i / N) % 1
      const side = i % 2 ? 1 : -1
      dummy.position.set(side * (0.06 + (i % 5) * 0.02), 1.55 + u * 0.55, 0.38 + Math.sin(i * 2.1) * 0.03)
      const bead = sweatOn
        ? (conserve ? 0.01 : 0.012) + 0.008 * Math.sin(u * Math.PI) + (adhPreview && !sweatChip ? 0.004 : 0)
        : 0.006
      dummy.scale.setScalar(bead)
      dummy.updateMatrix()
      sweatIM.current.setMatrixAt(i, dummy.matrix)
    }
    sweatIM.current.instanceMatrix.needsUpdate = true
    sweatMat.userData.mult = sweatOn ? 1 : 0.55
    sweatMat.emissiveIntensity = adhPreview ? 0.35 + 0.2 * Math.sin(life.t * 2) : sweatChip ? 0.45 : 0.25
    if (nodes.current) {
      const show = st.part === 'skin' && st.sub === 'defense'
      const lymphNodes = st.part === 'blood' && st.sub === 'lymph'
      const shown = show || lymphNodes || st.part === 'skin'
      nodes.current.visible = shown
      nodes.current.children.forEach((c, i) => {
        const patrol = show || lymphNodes || (st.part === 'blood' && st.sub === 'platelets')
        // Keep the authored node size. A unit scale covers the resting face.
        c.scale.setScalar(patrol ? 0.04 * (1 + 0.2 * Math.sin(life.t * 3 + i)) : 0.04)
        const mesh = c as THREE.Mesh
        mesh.raycast = shown ? THREE.Mesh.prototype.raycast : () => {}
      })
    }
    const lymphPrev = st.part === 'blood' && st.sub === 'lymph'
    const platePrev = st.part === 'blood' && st.sub === 'platelets'
    const patrolHot =
      (st.part === 'skin' && st.sub === 'defense') || platePrev || lymphPrev || (platePrev && lymphPrev)
    immuneMat.emissiveIntensity = patrolHot
      ? 0.45 + 0.2 * Math.sin(life.t * 2) + (st.excite && patrolHot ? 0.15 * life.excite : 0)
      : 0.35
    const thySun = st.part === 'hormones' && st.sub === 'thyroid'
    const touchChip = st.part === 'skin' && st.sub === 'touch'
    const touchDry = touchChip && (adhPreview || (!st.excite && life.bladder > 0.38))
    const sun = st.part === 'skin' && (st.sub === 'melanin' || life.excite > 0.35) || thySun
    if (touchChip) sweatMat.userData.mult = Math.max(sweatMat.userData.mult as number, touchDry ? 0.52 : 0.72)
    if (touchChip)
      sweatMat.emissiveIntensity = Math.max(
        sweatMat.emissiveIntensity,
        touchDry ? 0.2 + 0.06 * Math.sin(life.t * 1.8) : 0.32 + 0.12 * Math.sin(life.t * 2.2),
      )
    melaninMat.emissiveIntensity = sun ? 0.35 + 0.25 * Math.sin(life.t * 2) : 0.12
    melaninMat.userData.mult = sun ? 1 : 0.85
    const touchHot = (st.part === 'skin' && st.sub === 'touch') || (st.part === 'nerves' && (st.sub === 'myelin' || st.sub === 'spinal'))
    immuneMat.userData.mult = touchHot ? 1 : 0.9
    if (touchHot) immuneMat.emissiveIntensity = Math.max(immuneMat.emissiveIntensity, 0.42 + 0.15 * Math.sin(life.t * 3))
    melaninDots.current.forEach((m, i) => {
      if (!m) return
      const sc = sun ? 0.035 + 0.018 * Math.sin(life.t * 2.5 + i) : 0.035
      m.scale.setScalar(sc)
    })
  })

  const nodePos: [number, number, number][] = [
    [-0.15, 1.85, 0.25], [0.18, 1.72, 0.22], [-0.22, 1.55, 0.28], [0.12, 2.05, 0.2],
  ]

  return (
    <group position={[0.05, 0, 0]}>
      <group ref={layers} position={[0, 1.78, 0.32]}>
        <mesh scale={[0.42, 0.55, 0.04]} material={epi} onClick={layerTap} onPointerOver={hover} onPointerOut={unhover}>
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
        <mesh position={[0, 0, -0.045]} scale={[0.4, 0.5, 0.035]} material={derm} onClick={layerTap}>
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
        <mesh position={[0, 0, -0.085]} scale={[0.38, 0.46, 0.03]} material={hypo} onClick={layerTap}>
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
        {[
          [-0.12, 0.15, 0.025], [0.1, -0.1, 0.02], [0.05, 0.2, 0.022],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]} scale={0.035} material={melaninMat} onClick={sunTap} ref={(el) => { if (el) melaninDots.current[i] = el }}>
            <icosahedronGeometry args={[1, 0]} />
          </mesh>
        ))}
        {[
          [-0.08, 0.05, 0.03], [0.14, -0.05, 0.028], [-0.15, -0.12, 0.032],
        ].map((p, i) => (
          <mesh key={'t' + i} position={p as [number, number, number]} scale={0.022} material={immuneMat} onClick={touchTap}>
            <icosahedronGeometry args={[1, 0]} />
          </mesh>
        ))}
      </group>
      <instancedMesh ref={sweatIM} args={[undefined, undefined, N]} material={sweatMat} frustumCulled={false} onClick={sweatTap}>
        <icosahedronGeometry args={[1, 0]} />
      </instancedMesh>
      <group ref={nodes}>
        {nodePos.map((p, i) => (
          <mesh key={i} position={p} scale={0.04} material={immuneMat} onClick={defTap}>
            <icosahedronGeometry args={[1, 1]} />
          </mesh>
        ))}
      </group>
      <Pulses
        poly={[V(-0.15, 1.85, 0.25), V(0, 1.9, 0.3), V(0.15, 1.95, 0.28)]}
        count={patrolJump ? 6 : defenseOn || plateLink ? 5 : 4}
        speed={patrolJump ? 0.42 : defenseOn || plateLink ? 0.32 : 0.25}
        size={patrolJump ? 0.017 : 0.015}
        color="#b8ff9e"
        sys="immune"
      />
      {touchOn || myelinPrev ? (
        <Pulses
          poly={[V(-0.08, 1.88, 0.28), V(0, 2.0, 0.15), V(0, 2.35, -0.08)]}
          count={touchOn ? 3 : 2}
          speed={touchOn ? 0.22 : 0.12}
          size={0.012}
          color="#fff3bf"
          sys="nerves"
        />
      ) : null}
      {lymphLink || defenseOn || plateLink ? (
        <Pulses
          poly={[V(-0.15, 1.85, 0.25), V(0, 1.72, 0.16), V(0.18, 1.72, 0.22)]}
          count={lymphLink && plateLink ? 5 : lymphLink ? 4 : plateLink ? 3 : 3}
          speed={lymphLink ? 0.14 : plateLink ? 0.12 : 0.1}
          size={0.012}
          color="#8ce99a"
          sys="immune"
        />
      ) : null}
      {plateLink || defenseOn ? (
        <Pulses
          poly={[V(0.12, 1.92, 0.26), V(0.14, 1.88, 0.2), V(0.12, 1.82, 0.14)]}
          count={patrolJump ? 4 : 2}
          speed={patrolJump ? 0.28 : 0.14}
          size={0.012}
          color="#ffd43b"
          sys="vessels"
        />
      ) : null}
      <AdhTouchDryLink />
      <TouchSweatThermalLink />
    </group>
  )
}