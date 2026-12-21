import * as THREE from 'three'
import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { sysMat, skinRaycast, world } from '../materials'
import { life } from '../life'
import { useStore } from '../store'
import { Pulses, V, hover, unhover, insideTap, outsideTap, armExteriorShell } from './common'

function muscleGeo(c1: string, c2: string) {
  const pts: THREE.Vector2[] = []
  for (let i = 0; i <= 8; i++) {
    const t = i / 8
    pts.push(new THREE.Vector2(Math.max(0.001, Math.pow(Math.sin(Math.PI * t), 0.75)), -1 + 2 * t))
  }
  const g = new THREE.LatheGeometry(pts, 8).toNonIndexed()
  const pos = g.attributes.position
  const col = new Float32Array(pos.count * 3)
  const a = new THREE.Color(c1)
  const b = new THREE.Color(c2)
  for (let i = 0; i < pos.count; i += 3) {
    const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3
    const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3
    const k = Math.floor(((Math.atan2(cz, cx) + Math.PI) / (Math.PI * 2)) * 8) % 2
    const c = k ? a : b
    for (let j = 0; j < 3; j++) col.set([c.r, c.g, c.b], (i + j) * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  g.computeVertexNormals()
  return g
}

function Tube({ pts, r, mat, onClick }: { pts: THREE.Vector3[]; r: number; mat: THREE.Material; onClick?: (e: any) => void }) {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, r, 5, false), [pts, r])
  return (
    <mesh geometry={geo} material={mat} onClick={onClick} onPointerOver={hover} onPointerOut={unhover} />
  )
}

export function Arm({ side, skin, shirt }: { side: 1 | -1; skin: THREE.Material; shirt: THREE.Material }) {
  const upper = useRef<THREE.Group>(null!)
  const elbow = useRef<THREE.Group>(null!)
  const bicep = useRef<THREE.Mesh>(null!)
  const tricep = useRef<THREE.Mesh>(null!)
  const fore = useRef<THREE.Mesh>(null!)
  const skinSleeve = useRef<THREE.Mesh>(null!)
  const upperSkinShell = useRef<THREE.Group>(null!)
  const elbowSkinShell = useRef<THREE.Group>(null!)
  const hand = useRef<THREE.Group>(null!)
  const outsideHand = useRef<THREE.Group>(null!)
  const exterior = useRef<THREE.Group>(null!)
  const gooseGroup = useRef<THREE.Group>(null!)

  const m = useMemo(
    () => ({
      bone: sysMat('limbBones', '#fff3c4', { roughness: 0.5 }),
      bicep: sysMat('muscles', '#ffffff', { vertexColors: true, emissive: new THREE.Color('#ff3355') }),
      tricep: sysMat('muscles', '#ffffff', { vertexColors: true, emissive: new THREE.Color('#ff7a1a') }),
      forem: sysMat('muscles', '#ffffff', { vertexColors: true, emissive: new THREE.Color('#d6409f') }),
      tendon: sysMat('muscles', '#fff3d6'),
      artery: sysMat('vessels', '#ff3b3b'),
      vein: sysMat('vessels', '#3b82ff'),
      nerve: sysMat('nerves', '#ffd43b', { emissiveIntensity: 0.3 }),
      joint: sysMat('limbBones', '#ffe08a', { emissiveIntensity: 0.45 }),
    }),
    []
  )

  const geos = useMemo(() => ({ bicep: muscleGeo('#ff4d6d', '#ff8099'), tricep: muscleGeo('#e8590c', '#ffa04d'), fore: muscleGeo('#d6409f', '#ff7fc4') }), [])
  const P = useMemo(() => {
    const s = side
    return {
      artU: [V(0.035, -0.05, 0.0), V(0.035, -0.3, 0.0), V(0.03, -0.56, 0.0)],
      veinU: [V(-0.035, -0.05, 0.0), V(-0.035, -0.3, 0.0), V(-0.03, -0.56, 0.0)],
      nerveU: [V(0.0, -0.05, -0.05), V(0.0, -0.3, -0.055), V(0.0, -0.56, -0.04)],
      artF: [V(0.03, 0.0, 0.0), V(0.03, -0.28, 0.0), V(0.02, -0.55, 0.0)],
      veinF: [V(-0.03, 0.0, 0.0), V(-0.03, -0.28, 0.0), V(-0.02, -0.55, 0.0)],
      nerveF: [V(0.0, 0.0, -0.045), V(0.0, -0.28, -0.045), V(0.0, -0.58, -0.03)],
      s,
    }
  }, [side])

  const loopU = useMemo(() => new THREE.CatmullRomCurve3([...P.artU, V(0, -0.58, 0), ...[...P.veinU].reverse()]), [P])
  const loopF = useMemo(() => new THREE.CatmullRomCurve3([...P.artF, V(0, -0.6, 0), ...[...P.veinF].reverse()]), [P])
  const nerveCurveU = useMemo(() => new THREE.CatmullRomCurve3(P.nerveU), [P])
  const nerveCurveF = useMemo(() => new THREE.CatmullRomCurve3(P.nerveF), [P])

  const reflexJumpUi = useStore(
    (s) => s.part === 'arm' && s.side === side && s.excite && (s.sub === 'nerves' || s.sub === 'muscles'),
  )
  const nerveChip = useStore((s) => s.part === 'arm' && s.side === side && s.sub === 'nerves')
  const flexPing = useStore((s) => s.armFlexPing)

  const flowPhase = useRef(0)
  const bloodRefs = useRef<THREE.InstancedMesh[]>([])
  const colU = useMemo(() => new THREE.Color(), [])
  const tmp = useMemo(() => new THREE.Object3D(), [])
  const cellMat = useMemo(() => sysMat('vessels', '#ffffff', { emissive: new THREE.Color('#555555') }), [])
  const pt = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, dt) => {
    const st = useStore.getState()
    const flexing = st.part === 'arm' && (st.side === side)
    const peeled = world.peel > 0.18
    const focusMult = st.part !== 'arm' ? (peeled ? 1 : 0) : flexing ? 1 : peeled ? 0.12 : 0
    for (const k of Object.keys(m)) (m as any)[k].userData.mult = focusMult
    for (const im of bloodRefs.current) {
      if (im) im.visible = peeled || st.part === 'arm'
    }
    const shell = armExteriorShell(side)
    if (upper.current) upper.current.visible = !shell
    if (outsideHand.current) outsideHand.current.visible = shell
    if (exterior.current) exterior.current.visible = shell
    if (upperSkinShell.current) upperSkinShell.current.visible = !shell
    if (elbowSkinShell.current) elbowSkinShell.current.visible = !shell
    if (skinSleeve.current) skinSleeve.current.visible = shell
    const hinge = flexing && st.sub === 'bones'
    m.joint.userData.mult = hinge ? 1 : 0.15
    m.joint.emissiveIntensity = hinge ? 0.35 + 0.25 * Math.sin(life.t * 3) : 0.1
    const skPrev =
      (flexing && st.sub === 'bones') || (st.part === 'muscles' && st.sub === 'skeletal' && peeled)
    const skGlow = skPrev ? 0.25 + 0.35 * life.flex + (st.excite ? 0.2 * life.bounce : 0) : 0
    m.bicep.emissiveIntensity = skGlow
    m.tricep.emissiveIntensity = skGlow ? skGlow * 0.85 : 0
    m.forem.emissiveIntensity = skPrev && st.sub === 'bones' ? skGlow * 0.7 : 0
    const reflexJump = flexing && st.excite && (st.sub === 'nerves' || st.sub === 'muscles')
    m.nerve.emissiveIntensity = reflexJump ? 0.55 + 0.35 * Math.sin(life.t * 9) : flexing && st.sub === 'nerves' ? 0.45 : 0.3
    const hang = (0.1 + 0.025 * life.breath) * side
    const t = life.t
    if (skinSleeve.current && shell) skinSleeve.current.rotation.z = side * 0.02 * Math.sin(t * 1.1 + side)
    let f = 0.12 + 0.03 * Math.sin(t * 1.3)
    if (flexPing === 'biceps' && flexing) f = Math.max(f, 0.72 + 0.12 * Math.sin(t * 7))
    else if (flexPing === 'triceps' && flexing) f = Math.min(f, 0.18)
    if (flexing || life.excite > 0.05) {
      const ph = flexing ? t : t + (side > 0 ? 0 : 1.3)
      f = Math.max(f, 0.5 - 0.5 * Math.cos(ph * 1.7))
      if (!flexing) f *= life.excite
    }
    if (flexPing && flexing && st.sub === 'muscles') {
      const pulse = 0.45 + 0.35 * Math.sin(t * 8)
      if (flexPing === 'biceps') m.bicep.emissiveIntensity = Math.max(m.bicep.emissiveIntensity, pulse)
      if (flexPing === 'triceps') m.tricep.emissiveIntensity = Math.max(m.tricep.emissiveIntensity, pulse * 0.9)
    }
    elbow.current.rotation.x = -f * 1.9
    upper.current.rotation.z = hang
    upper.current.rotation.x = 0.04 * Math.sin(t * 0.8 + side) - life.excite * 0.35 * Math.sin(t * 5.2 + side)
    const bump = 1 + f * 0.5
    bicep.current.scale.set(0.085 * bump, 0.22 * (1 - f * 0.3), 0.085 * bump)
    if (flexing) life.flex = f
    tricep.current.scale.set(0.075 * (1 - f * 0.25), 0.2 * (1 + f * 0.1), 0.075 * (1 - f * 0.25))
    fore.current.scale.set(0.065 * (1 + f * 0.12), 0.2, 0.065 * (1 + f * 0.12))
    if (hand.current) {
      const outHand = armExteriorShell(side)
      hand.current.rotation.x = outHand ? 0.08 + 0.04 * Math.sin(t * 1.2 + side) : f * 0.35
      hand.current.rotation.z = side * (outHand ? 0.06 : -0.04 * f)
    }
    if (gooseGroup.current) {
      const g = st.goosebump
      gooseGroup.current.visible = g > 0.06
      if (g > 0.06) {
        const shiver = 1 + 0.04 * Math.sin(t * 14 + side)
        gooseGroup.current.scale.setScalar(0.85 + 0.35 * g * shiver)
        gooseGroup.current.position.y = 0.004 * Math.sin(t * 18 + side)
      }
    }

    const bloodTeach = flexing && st.sub === 'blood'
    const artLink = st.part === 'blood' && st.sub === 'arteries'
    const vascular = bloodTeach || (artLink && peeled)
    const jumpRush = st.excite && vascular && life.excite > 0.2
    m.artery.emissiveIntensity = vascular ? 0.32 + 0.35 * life.vent + (jumpRush ? 0.2 * life.excite : 0) : 0.12
    m.vein.emissiveIntensity = vascular ? 0.22 + 0.2 * life.vent : 0.1
    cellMat.emissiveIntensity = jumpRush ? 0.55 : vascular ? 0.35 : 0.2
    flowPhase.current += dt * 0.26 * (1 + life.beat * 1.2 + life.excite * (jumpRush ? 3.2 : vascular ? 1.8 : 1.4))
    const loops = [loopU, loopF]
    for (let k = 0; k < 2; k++) {
      const im = bloodRefs.current[k]
      if (!im) continue
      const N = 26
      for (let i = 0; i < N; i++) {
        const u = (flowPhase.current + i / N + k * 0.31) % 1
        loops[k].getPointAt(u, pt)
        tmp.position.copy(pt)
        tmp.scale.setScalar(1 + 0.25 * Math.sin(i * 7))
        tmp.updateMatrix()
        im.setMatrixAt(i, tmp.matrix)
        const sw = THREE.MathUtils.smoothstep(u, 0.4, 0.6)
        colU.setRGB(1, 0.2, 0.2).lerp(new THREE.Color(0.25, 0.5, 1), sw)
        im.setColorAt(i, colU)
      }
      im.instanceMatrix.needsUpdate = true
      if (im.instanceColor) im.instanceColor.needsUpdate = true
    }
  })

  const armTap = outsideTap('arm', side)
  const sub = (s: string, sys: any) => insideTap(sys, 'arm', () => useStore.setState({ side }), s)

  return (
    // Slight A-stance: arms hang outward so they don’t hide the legs.
    <group position={[side * 0.32, -0.02, 0.02]} rotation={[0.04, -side * 0.06, -side * 0.08]}>
      <group ref={exterior}>
      <mesh position={[0, 0.02, 0]} raycast={skinRaycast}>
        <sphereGeometry args={[0.14, 16, 12]} />
        <primitive object={shirt} attach="material" />
      </mesh>
      <mesh position={[0, -0.18, 0.01]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.095, 0.38, 6, 14]} />
        <primitive object={shirt} attach="material" />
      </mesh>
      <mesh position={[0, -0.42, 0.02]} raycast={skinRaycast}>
        <capsuleGeometry args={[0.125, 0.72, 6, 14]} />
        <primitive object={skin} attach="material" />
      </mesh>
      <mesh ref={skinSleeve} position={[0, -0.55, 0.025]} raycast={skinRaycast} onClick={armTap} onPointerOver={hover} onPointerOut={unhover}>
        <capsuleGeometry args={[0.09, 0.48, 6, 12]} />
        <primitive object={skin} attach="material" />
      </mesh>
      {/* R21: cartoon goosebump pebbles after Cold (visible on outside arms). */}
      <group ref={gooseGroup} visible={false}>
        {[
          [0.07, -0.38, 0.1],
          [-0.06, -0.48, 0.11],
          [0.05, -0.58, 0.1],
          [-0.055, -0.68, 0.09],
          [0.065, -0.44, -0.06],
          [-0.05, -0.62, -0.05],
        ].map((p, i) => (
          <mesh key={'gb' + i} position={p as [number, number, number]} scale={0.55 + (i % 3) * 0.08}>
            <sphereGeometry args={[0.014, 8, 6]} />
            <meshStandardMaterial color="#d8e7f5" roughness={0.85} emissive="#a5d8ff" emissiveIntensity={0.18} />
          </mesh>
        ))}
      </group>
      <group ref={outsideHand} position={[side * 0.02, -0.86, 0.16]} rotation={[0.85, side * 0.35, side * -0.15]} visible={false}>
        <mesh position={[0, 0.04, 0]} scale={[1.15, 0.55, 0.42]} raycast={skinRaycast} onClick={armTap} onPointerOver={hover} onPointerOut={unhover}>
          <sphereGeometry args={[0.09, 12, 10]} />
          <primitive object={skin} attach="material" />
        </mesh>
        <mesh position={[side * 0.1, 0.02, 0.04]} rotation={[0.2, 0, side * 1.2]} raycast={skinRaycast} onClick={armTap}>
          <capsuleGeometry args={[0.032, 0.1, 4, 6]} />
          <primitive object={skin} attach="material" />
        </mesh>
        {([
          [-0.09, 0.38],
          [-0.03, 0.12],
          [0.03, -0.12],
          [0.09, -0.38],
        ] as const).map(([fx, rz], i) => (
          <mesh key={i} position={[fx, -0.16, 0.02]} rotation={[0.15, 0, rz]} raycast={skinRaycast} onClick={armTap}>
            <capsuleGeometry args={[0.026, 0.16, 4, 6]} />
            <primitive object={skin} attach="material" />
          </mesh>
        ))}
      </group>
      </group>
      <group ref={upper}>
        <group ref={upperSkinShell}>
          <mesh position={[0, -0.14, 0]} scale={[1.04, 0.55, 0.92]} raycast={skinRaycast}>
            <sphereGeometry args={[0.09, 22, 16]} />
            <primitive object={skin} attach="material" />
          </mesh>
          <mesh position={[0, -0.26, 0]} scale={[0.98, 1.02, 0.94]} raycast={skinRaycast} onClick={armTap} onPointerOver={hover} onPointerOut={unhover}>
            <capsuleGeometry args={[0.082, 0.48, 18, 40]} />
            <primitive object={skin} attach="material" />
          </mesh>
          <mesh position={[0, -0.5, 0.005]} scale={[0.94, 0.42, 0.88]} raycast={skinRaycast}>
            <sphereGeometry args={[0.08, 20, 14]} />
            <primitive object={skin} attach="material" />
          </mesh>
        </group>
        <mesh position={[0, -0.3, 0]} material={m.bone} onClick={sub('bones', 'limbBones')} onPointerOver={hover} onPointerOut={unhover}>
          <cylinderGeometry args={[0.032, 0.032, 0.5, 6]} />
        </mesh>
        {[-0.02, -0.56].map((y, i) => (
          <mesh key={i} position={[0, y, 0]} material={m.bone} onClick={sub('bones', 'limbBones')}>
            <icosahedronGeometry args={[0.055, 0]} />
          </mesh>
        ))}
        <mesh ref={bicep} position={[0, -0.3, 0.06]} geometry={geos.bicep} material={m.bicep} onClick={sub('muscles', 'muscles')} onPointerOver={hover} onPointerOut={unhover} />
        {[-0.08, -0.52].map((y, i) => (
          <mesh key={i} position={[0, y, 0.035]} rotation={[i ? 0.15 : -0.15, 0, 0]} material={m.tendon}>
            <cylinderGeometry args={[0.014, 0.01, 0.1, 5]} />
          </mesh>
        ))}
        <mesh ref={tricep} position={[0, -0.3, -0.06]} geometry={geos.tricep} material={m.tricep} onClick={sub('muscles', 'muscles')} onPointerOver={hover} onPointerOut={unhover} />
        <Tube pts={P.artU} r={0.012} mat={m.artery} onClick={sub('blood', 'vessels')} />
        <Tube pts={P.veinU} r={0.012} mat={m.vein} onClick={sub('blood', 'vessels')} />
        <Tube pts={P.nerveU} r={0.008} mat={m.nerve} onClick={sub('nerves', 'nerves')} />
        <Pulses
          curve={nerveCurveU}
          count={reflexJumpUi ? 5 : nerveChip ? 3 : 2}
          speed={reflexJumpUi ? 2.2 : 0.9}
          size={reflexJumpUi ? 0.022 : 0.02}
          sys="nerves"
        />
        <instancedMesh ref={(r) => (bloodRefs.current[0] = r!)} args={[undefined, undefined, 26]} material={cellMat} frustumCulled={false}>
          <dodecahedronGeometry args={[0.02, 0]} />
        </instancedMesh>

        <group ref={elbow} position={[0, -0.52, 0]}>
          <group ref={elbowSkinShell}>
            <mesh position={[side * 0.042, 0, 0.01]} scale={[0.72, 0.46, 0.5]} raycast={skinRaycast}>
              <sphereGeometry args={[0.07, 16, 12]} />
              <primitive object={skin} attach="material" />
            </mesh>
            <mesh position={[0, -0.06, 0.005]} scale={[0.92, 0.38, 0.86]} raycast={skinRaycast}>
              <sphereGeometry args={[0.078, 18, 14]} />
              <primitive object={skin} attach="material" />
            </mesh>
            <mesh position={[0, -0.3, 0]} scale={[0.94, 1.02, 0.88]} raycast={skinRaycast} onClick={armTap} onPointerOver={hover} onPointerOut={unhover}>
              <capsuleGeometry args={[0.068, 0.44, 18, 36]} />
              <primitive object={skin} attach="material" />
            </mesh>
            <mesh position={[0, -0.54, 0.015]} scale={[0.9, 0.58, 0.74]} raycast={skinRaycast} onClick={armTap} onPointerOver={hover} onPointerOut={unhover}>
              <sphereGeometry args={[0.076, 20, 14]} />
              <primitive object={skin} attach="material" />
            </mesh>
          </group>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={m.joint} onClick={sub('bones', 'limbBones')}>
            <torusGeometry args={[0.058, 0.014, 6, 14]} />
          </mesh>
          <group ref={hand} position={[0, -0.66, 0.02]}>
            <mesh position={[0, 0, 0.004]} scale={[1.22, 0.6, 0.94]} raycast={skinRaycast} onClick={armTap} onPointerOver={hover} onPointerOut={unhover}>
              <sphereGeometry args={[0.078, 20, 16]} />
              <primitive object={skin} attach="material" />
            </mesh>
            <mesh position={[side * 0.045, 0.02, 0.01]} scale={[0.35, 0.42, 0.38]} raycast={skinRaycast} onClick={armTap} onPointerOver={hover} onPointerOut={unhover}>
              <sphereGeometry args={[0.04, 12, 10]} />
              <primitive object={skin} attach="material" />
            </mesh>
            {[-0.05, -0.025, 0, 0.025].map((fx, i) => (
              <mesh key={i} position={[fx * 1.35, -0.05, 0.018]} scale={[0.32, 0.38, 0.3]} raycast={skinRaycast}>
                <sphereGeometry args={[0.028, 10, 8]} />
                <primitive object={skin} attach="material" />
              </mesh>
            ))}
          </group>

          <mesh position={[-0.0, 0, 0]} material={m.bone}>
            <icosahedronGeometry args={[0.05, 0]} />
          </mesh>
          {[0.018, -0.018].map((x, i) => (
            <mesh key={i} position={[x, -0.29, 0]} material={m.bone} onClick={sub('bones', 'limbBones')} onPointerOver={hover} onPointerOut={unhover}>
              <cylinderGeometry args={[0.02, 0.022, 0.52, 6]} />
            </mesh>
          ))}
          <mesh position={[0, -0.6, 0]} material={m.bone} onClick={sub('bones', 'limbBones')}>
            <boxGeometry args={[0.12, 0.07, 0.04]} />
          </mesh>
          {[-0.05, -0.025, 0, 0.025, 0.05].map((x, i) => (
            <mesh key={i} position={[x * 1.4, -0.68, 0]} rotation={[0, 0, x * 1.2]} material={m.bone}>
              <cylinderGeometry args={[0.009, 0.011, 0.08, 5]} />
            </mesh>
          ))}
          <mesh ref={fore} position={[0, -0.2, 0.035]} geometry={geos.fore} material={m.forem} onClick={sub('muscles', 'muscles')} />
          <Tube pts={P.artF} r={0.01} mat={m.artery} onClick={sub('blood', 'vessels')} />
          <Tube pts={P.veinF} r={0.01} mat={m.vein} onClick={sub('blood', 'vessels')} />
          <Tube pts={P.nerveF} r={0.007} mat={m.nerve} onClick={sub('nerves', 'nerves')} />
          <Pulses curve={nerveCurveF} count={2} speed={0.9} size={0.018} sys="nerves" phase={0.25} />
          <instancedMesh ref={(r) => (bloodRefs.current[1] = r!)} args={[undefined, undefined, 26]} material={cellMat} frustumCulled={false}>
            <dodecahedronGeometry args={[0.018, 0]} />
          </instancedMesh>
        </group>
      </group>
    </group>
  )
}
