import * as THREE from 'three'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { create } from 'zustand'
import { Icon, type IconName } from '../ui/Icon'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

type CartoonMat = THREE.MeshPhongMaterial
type CartoonParams = THREE.MeshPhongMaterialParameters & { roughness?: number; metalness?: number }
const matCache = new Map<string, CartoonMat>()

/**
 * Soft cartoon edge: silhouettes fade to a deep tinted ink and a cool rim catches the light,
 * so shapes read like a drawn cartoon without a second outline pass.
 */
export function inkify(m: THREE.Material, ink = 1) {
  const mat = m as THREE.MeshStandardMaterial
  if (!((mat as any).isMeshStandardMaterial || (mat as any).isMeshPhongMaterial) || mat.userData.inked || mat.map) return m
  mat.userData.inked = true
  const k = mat.transparent ? 0 : ink
  const prev = mat.onBeforeCompile
  mat.onBeforeCompile = (sh, r) => {
    prev?.call(mat, sh, r)
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <opaque_fragment>',
      `{
        float nv = clamp(dot(normal, geometryViewDir), 0.0, 1.0);
        float edge = 1.0 - smoothstep(0.1, 0.42, nv);
        outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.34, 0.24, 0.46), edge * ${k.toFixed(2)});
        float rim = smoothstep(0.62, 0.3, nv) * (1.0 - edge);
        outgoingLight += vec3(1.0, 0.93, 0.86) * rim * 0.16;
      }
      #include <opaque_fragment>`,
    )
  }
  mat.customProgramCacheKey = () => 'ink' + k.toFixed(2)
  mat.needsUpdate = true
  return m
}

/**
 * Glossy cartoon material. Phong keeps a crisp candy highlight and is far cheaper per pixel
 * than the physical shader; roughness only sets how tight that highlight is.
 */
function cartoonMat(color: string, o: CartoonParams) {
  const { roughness = 0.3, metalness, ...rest } = o
  void metalness
  const gloss = 1 - roughness
  return inkify(
    new THREE.MeshPhongMaterial({
      color,
      flatShading: false,
      shininess: 8 + gloss * gloss * 90,
      specular: new THREE.Color(0.12 + 0.3 * gloss, 0.12 + 0.3 * gloss, 0.12 + 0.3 * gloss),
      emissive: new THREE.Color(color),
      emissiveIntensity: 0.14,
      ...rest,
    }),
  ) as CartoonMat
}

/** Patches every standard material under a root once, including inline ones and the kid's GLB skin. */
export function inkTree(root: THREE.Object3D) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh || mesh.userData.noInk) return
    const ms = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
    ms.forEach((m) => inkify(m))
  })
}

export function toon(color: string, o: CartoonParams = {}) {
  if (o.clippingPlanes) return cartoonMat(color, o)
  const key = color + JSON.stringify(o)
  let m = matCache.get(key)
  if (!m) {
    m = cartoonMat(color, o)
    matCache.set(key, m)
  }
  return m
}

export const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

/** One draw call for many same-material parts. Each part keeps only position, normal and uv. */
export function mergeParts(parts: THREE.BufferGeometry[]) {
  const indexed = parts.every((g) => g.index)
  const clean = parts.map((g) => {
    const n = indexed || !g.index ? g.clone() : g.toNonIndexed()
    for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') n.deleteAttribute(k)
    n.clearGroups()
    return n
  })
  const out = mergeGeometries(clean, false)
  clean.forEach((g) => g.dispose())
  return out
}

export function tubeGeo(pts: [number, number, number][], r: number, seg = 24, radial = 10) {
  return new THREE.TubeGeometry(curve(pts), seg, r, radial, false)
}

export function ballGeo(at: [number, number, number], s: number | [number, number, number], detail: [number, number] = [14, 10]) {
  const g = new THREE.SphereGeometry(1, detail[0], detail[1])
  const k = typeof s === 'number' ? [s, s, s] : s
  g.scale(k[0], k[1], k[2])
  g.translate(...at)
  return g
}

export function curve(pts: [number, number, number][]) {
  return new THREE.CatmullRomCurve3(pts.map((p) => V3(...p)))
}

export function Tube({
  pts, r, color, seg = 18, radial = 7, mat,
}: {
  pts: [number, number, number][]
  r: number
  color?: string
  seg?: number
  radial?: number
  mat?: THREE.Material
}) {
  const geo = useMemo(() => new THREE.TubeGeometry(curve(pts), seg, r, radial, false), [pts, r, seg, radial])
  return <mesh geometry={geo} material={mat ?? toon(color ?? '#fff')} />
}

/** Cylinder between two points. */
export function Rod({ a, b, r, color, radial = 7 }: { a: [number, number, number]; b: [number, number, number]; r: number; color: string; radial?: number }) {
  const { pos, quat, len } = useMemo(() => {
    const va = V3(...a)
    const vb = V3(...b)
    const d = vb.clone().sub(va)
    return {
      pos: va.clone().add(vb).multiplyScalar(0.5),
      quat: new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()),
      len: d.length(),
    }
  }, [a, b])
  return (
    <mesh position={pos} quaternion={quat} material={toon(color)}>
      <cylinderGeometry args={[r, r, len, radial, 1]} />
    </mesh>
  )
}

export interface PinDef {
  label: string
  side?: 'left' | 'right'
  tone?: 'teal' | 'lime' | 'orange' | 'blue' | 'red' | 'plain'
  hint?: string
  onTap?: () => void
  len?: number
  railY?: number
  icon?: IconName
}

/** 3D anchors registered by <Pin>; the DOM labels live outside the canvas. */
export const pinAnchors = new Map<string, { obj: THREE.Object3D; def: PinDef }>()
export const pinEls = new Map<string, HTMLElement>()
export const usePinList = create<{ keys: string[]; sync: () => void }>((set) => ({
  keys: [],
  sync: () => set({ keys: [...pinAnchors.keys()] }),
}))

/** Quiet label: small dot on the part, thin leader, white pill. */
export function Pin({ at, ...def }: PinDef & { at: [number, number, number] }) {
  const obj = useRef<THREE.Group>(null!)
  const key = def.label
  useEffect(() => {
    pinAnchors.set(key, { obj: obj.current, def })
    usePinList.getState().sync()
    return () => {
      pinAnchors.delete(key)
      usePinList.getState().sync()
    }
  }, [key])
  return <group ref={obj} position={at} />
}

// Project each dot from the moving mesh. Lay out the labels in two rails,
// spreading close neighbours vertically and angling their leader lines.
export function PinProjector() {
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera, size }) => {
    const { width, height } = size
    if (!width || !height) return
    const rows: { el: HTMLElement; x: number; y: number; end: number; ty: number; left: boolean; visible: boolean }[] = []
    for (const [key, { obj, def }] of pinAnchors) {
      const el = pinEls.get(key)
      if (!el) continue
      obj.getWorldPosition(v).project(camera)
      const x = (v.x + 1) * width / 2
      const y = (1 - v.y) * height / 2
      const left = def.side === 'left'
      const tag = el.lastElementChild as HTMLElement
      const inset = Math.max(9, Math.min(width * 0.085, (width - height * 1.05) / 2))
      const end = left ? inset + tag.offsetWidth : width - inset - tag.offsetWidth
      rows.push({ el, left, x, y, end, ty: def.railY === undefined ? y : def.railY * height, visible: v.z < 1 })
    }
    for (const left of [true, false]) {
      const rail = rows.filter(r => r.left === left).sort((a, b) => a.ty - b.ty)
      const step = height < 200 ? 34 : height < 246 ? 39 : width < 520 ? 52 : 62
      const gap = Math.min(step, (height - 12) / rail.length)
      let min = 0.55 * gap
      for (const r of rail) {
        r.ty = Math.max(r.ty, min)
        min = r.ty + gap
      }
      let max = height - 0.55 * gap
      for (const r of rail.reverse()) {
        r.ty = Math.min(r.ty, max)
        max = r.ty - gap
      }
    }
    for (const { el, x, y, end, ty, visible } of rows) {
      const dx = end - x, dy = ty - y
      const line = el.querySelector<HTMLElement>('.zpin-line')!
      el.style.transform = `translate3d(${x}px,${y}px,0)`
      el.style.visibility = visible ? 'visible' : 'hidden'
      line.style.transform = `rotate(${Math.atan2(dy, dx)}rad) scaleX(${Math.hypot(dx, dy)})`
      const label = el.lastElementChild as HTMLElement
      label.style.translate = `${dx}px ${dy}px`
    }
  })
  return null
}

export function PinLabels({ active }: { active?: string }) {
  const keys = usePinList((s) => s.keys)
  return (
    <div className="zpins">
      {keys.map((key) => {
        const a = pinAnchors.get(key)
        if (!a) return null
        const { label, side = 'right', tone = 'teal', hint, onTap, icon } = a.def
        return (
          <div
            key={key}
            data-pin={label}
            data-active={active === label || undefined}
            ref={(el) => {
              if (el) pinEls.set(key, el)
              else pinEls.delete(key)
            }}
            className={`zpin zpin-${side} zpin-${tone}` + (onTap ? ' zpin-tap' : '')}
          >
            <i className="zpin-dot" aria-hidden onClick={onTap} />
            <i className="zpin-line" />
            <button type="button" className="zpin-tag" tabIndex={onTap ? 0 : -1} onClick={onTap} style={{ pointerEvents: onTap ? 'auto' : 'none' }}>
              {icon && <Icon name={icon} size={22} />}
              <b>{label}</b>
              {hint ? <small>{hint}</small> : null}
            </button>
          </div>
        )
      })}
    </div>
  )
}

/** Little arrows gliding along a path to show which way things flow. */
export function FlowArrows({
  pts, color, count = 2, speed = 0.35, size = 0.07, phase = 0, fade = true,
}: {
  pts: [number, number, number][]
  color: string
  count?: number
  speed?: number
  size?: number
  phase?: number
  /** When false, arrows stay full size for the whole path, including the far end. */
  fade?: boolean
}) {
  const c = useMemo(() => curve(pts), [pts])
  const refs = useRef<(THREE.Group | null)[]>([])
  const up = useMemo(() => V3(0, 1, 0), [])
  const tan = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    refs.current.forEach((g, i) => {
      if (!g) return
      const u = (t * speed + phase + i / count) % 1
      c.getPointAt(u, g.position)
      c.getTangentAt(u, tan)
      g.quaternion.setFromUnitVectors(up, tan)
      g.scale.setScalar(fade ? Math.sin(u * Math.PI) * 1.1 : 1)
    })
  })
  const m = toon(color, { emissive: new THREE.Color(color), emissiveIntensity: 0.35 })
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <group key={i} ref={(g) => (refs.current[i] = g)}>
          <mesh position={[0, -size * 0.6, 0]} material={m}>
            <cylinderGeometry args={[size * 0.28, size * 0.28, size * 1.2, 6]} />
          </mesh>
          <mesh position={[0, size * 0.45, 0]} material={m}>
            <coneGeometry args={[size * 0.62, size * 0.9, 6]} />
          </mesh>
        </group>
      ))}
    </>
  )
}

const trailVert = /* glsl */ `
  varying float vU;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vU = uv.x;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`
const trailFrag = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uCount;
  uniform float uTail;
  uniform float uBase;
  uniform float uOn;
  uniform float uDir;
  uniform vec3 uColor;
  uniform vec3 uCore;
  uniform float uFadeEnds;
  varying float vU;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    float u = uDir > 0.0 ? vU : 1.0 - vU;
    float h = u * uCount - uTime * uSpeed * uCount;
    float d = fract(h);
    float comet = pow(d, uTail);
    float ends = mix(1.0, smoothstep(0.0, 0.04, vU) * smoothstep(1.0, 0.96, vU), uFadeEnds);
    float face = 0.55 + 0.45 * abs(dot(vN, vV));
    float a = (uBase + comet * uOn) * ends;
    vec3 c = mix(uColor, uCore, comet * comet) * face;
    gl_FragColor = vec4(c, a);
  }
`

/**
 * A glowing path with bright comets racing one way along it, fading out behind.
 * Reads as direction at a glance: nerve zaps, blood flow, spit running.
 */
export function Trail({
  pts, r = 0.02, color, core = '#ffffff', speed = 0.6, count = 2, tail = 6, base = 0.18, seg = 64, on = 1, dir = 1, phase = 0, closed = false, xray = false, fadeEnds = true,
}: {
  pts: [number, number, number][]
  r?: number
  color: string
  core?: string
  speed?: number
  count?: number
  /** Higher = shorter, sharper tail. */
  tail?: number
  /** Opacity of the dim track the comets run on. */
  base?: number
  seg?: number
  /** 0..1 strength of the comets, for fading the flow in and out. */
  on?: number | { current: number }
  /** 1 runs start → end, -1 runs end → start. */
  dir?: number | { current: number }
  phase?: number
  closed?: boolean
  /** Draw through whatever it runs inside, like air in a windpipe. */
  xray?: boolean
  /** Soft fade at the path ends. Off when the trail must fill a vessel tip. */
  fadeEnds?: boolean
}) {
  const geo = useMemo(() => {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => V3(...p)), closed)
    return new THREE.TubeGeometry(c, seg, r, 8, closed)
  }, [pts, r, seg, closed])
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: trailVert,
        fragmentShader: trailFrag,
        transparent: true,
        depthWrite: false,
        depthTest: !xray,
        uniforms: {
          uTime: { value: phase },
          uSpeed: { value: speed },
          uCount: { value: count },
          uTail: { value: tail },
          uBase: { value: base },
          uOn: { value: 1 },
          uDir: { value: 1 },
          uColor: { value: new THREE.Color(color) },
          uCore: { value: new THREE.Color(core) },
          uFadeEnds: { value: fadeEnds ? 1 : 0 },
        },
      }),
    [color, core, speed, count, tail, base, phase, xray, fadeEnds],
  )
  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.elapsedTime + phase
    mat.uniforms.uOn.value = typeof on === 'number' ? on : on.current
    mat.uniforms.uDir.value = typeof dir === 'number' ? dir : dir.current
  })
  return <mesh geometry={geo} material={mat} renderOrder={5} userData={{ noInk: true }} />
}

/** A flat strip along a path, in the plane facing +z; shaders push it sideways with `side` and `edge`. */
function ribbonGeo(pts: [number, number, number][], seg: number, pad: number) {
  const c = curve(pts)
  const pos: number[] = []
  const sides: number[] = []
  const us: number[] = []
  const edges: number[] = []
  const idx: number[] = []
  const t = new THREE.Vector3()
  const s = new THREE.Vector3()
  const z = new THREE.Vector3(0, 0, 1)
  const p = new THREE.Vector3()
  for (let i = 0; i <= seg; i++) {
    const u = i / seg
    c.getPointAt(u, p)
    c.getTangentAt(u, t)
    s.crossVectors(z, t).normalize()
    for (const e of [-1, 1]) {
      pos.push(p.x, p.y, p.z)
      sides.push(s.x, s.y, s.z)
      us.push(u)
      edges.push(e)
    }
    if (i < seg) {
      const a = i * 2
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('side', new THREE.Float32BufferAttribute(sides, 3))
  g.setAttribute('u', new THREE.Float32BufferAttribute(us, 1))
  g.setAttribute('edge', new THREE.Float32BufferAttribute(edges, 1))
  g.setIndex(idx)
  g.computeBoundingSphere()
  g.boundingSphere!.radius += pad
  return g
}

const waveVert = /* glsl */ `
  attribute vec3 side;
  attribute float u;
  attribute float edge;
  uniform float uTime;
  uniform float uLen;
  uniform float uAmp;
  uniform float uWaves;
  uniform float uSpeed;
  uniform float uWidth;
  varying float vU;
  varying float vCrest;
  void main() {
    float ph = u * uWaves * 6.2831 - uTime * uSpeed * 6.2831;
    float env = smoothstep(0.0, 0.12, u) * smoothstep(1.0, 0.85, u);
    float y = sin(ph) * uAmp * env;
    vec3 p = position + side * (y + edge * uWidth);
    vU = u;
    vCrest = 0.5 + 0.5 * cos(ph);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`
const waveFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uCore;
  uniform float uOn;
  varying float vU;
  varying float vCrest;
  void main() {
    float ends = smoothstep(0.0, 0.06, vU) * smoothstep(1.0, 0.94, vU);
    vec3 c = mix(uColor, uCore, vCrest * 0.6);
    gl_FragColor = vec4(c, 0.92 * ends * uOn);
  }
`

/**
 * Sound as a wave: a smooth wavy ribbon whose bumps roll forward along the path.
 * The ribbon lies in the plane facing +z, so it reads cleanly from the front.
 */
export function WaveRibbon({
  pts, color = '#22c3ff', core = '#d8f6ff', amp = 0.05, waves = 4, speed = 0.9, width = 0.012, seg = 160, on = 1,
}: {
  pts: [number, number, number][]
  color?: string
  core?: string
  amp?: number
  /** How many full waves fit along the path. */
  waves?: number
  speed?: number
  width?: number
  seg?: number
  on?: number | { current: number }
}) {
  const geo = useMemo(() => ribbonGeo(pts, seg, amp + width), [pts, seg, amp, width])
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: waveVert,
        fragmentShader: waveFrag,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uLen: { value: 1 },
          uAmp: { value: amp },
          uWaves: { value: waves },
          uSpeed: { value: speed },
          uWidth: { value: width },
          uOn: { value: 1 },
          uColor: { value: new THREE.Color(color) },
          uCore: { value: new THREE.Color(core) },
        },
      }),
    [amp, waves, speed, width, color, core],
  )
  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.elapsedTime
    mat.uniforms.uOn.value = typeof on === 'number' ? on : on.current
  })
  return <mesh geometry={geo} material={mat} renderOrder={6} userData={{ noInk: true }} />
}

const zapVert = /* glsl */ `
  attribute vec3 side;
  attribute float u;
  attribute float edge;
  uniform float uTime;
  uniform float uSpeed;
  uniform float uCount;
  uniform float uAmp;
  uniform float uWidth;
  varying float vA;
  float hash(float n) { return fract(sin(n) * 43758.5453); }
  void main() {
    float k = u * uCount - uTime * uSpeed * uCount;
    float lead = 1.0 - fract(k);
    float win = exp(-pow(lead / 0.05, 2.0)) + exp(-pow((1.0 - lead) / 0.12, 2.0)) * 0.9;
    float step = floor(uTime * 18.0);
    float n = u * 70.0;
    float i0 = floor(n);
    float zig = mix(hash(i0 + step * 13.1), hash(i0 + 1.0 + step * 13.1), fract(n)) * 2.0 - 1.0;
    float ends = smoothstep(0.0, 0.03, u) * smoothstep(1.0, 0.97, u);
    vA = win * ends;
    vec3 p = position + side * (zig * uAmp * win + edge * uWidth);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`
const zapFrag = /* glsl */ `
  uniform vec3 uColor;
  varying float vA;
  void main() {
    gl_FragColor = vec4(mix(uColor, vec3(1.0), 0.5 * vA), clamp(vA * 1.4, 0.0, 1.0));
  }
`

function useZapHeads(pts: [number, number, number][], speed: number, count: number) {
  const c = useMemo(() => curve(pts), [pts])
  const heads = useRef<(THREE.Object3D | null)[]>([])
  useFrame(({ clock }) => {
    heads.current.forEach((h, i) => {
      if (!h) return
      const u = (clock.elapsedTime * speed + i / count) % 1
      c.getPointAt(u, h.position)
      const fade = Math.min(1, u / 0.05, (1 - u) / 0.05)
      h.scale.setScalar(Math.max(0.001, fade * (0.9 + 0.2 * Math.sin(clock.elapsedTime * 40 + i))))
    })
  })
  return heads
}

let glowTex: THREE.Texture | null = null
/** Soft round glow: white-hot centre fading to clear. */
export function glowTexture() {
  if (glowTex) return glowTex
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,255,255,1)')
  r.addColorStop(0.22, 'rgba(255,255,255,0.95)')
  r.addColorStop(0.45, 'rgba(255,255,255,0.35)')
  r.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  glowTex = new THREE.CanvasTexture(c)
  return glowTex
}
const zapSprites: Record<string, THREE.SpriteMaterial> = {}
function zapSpriteMat(color: string, opacity = 1) {
  return (zapSprites[color + opacity] ??= new THREE.SpriteMaterial({ map: glowTexture(), color, opacity, depthTest: false, depthWrite: false, toneMapped: false }))
}

/** A nerve signal: a glowing spark racing along the nerve, crackling with a little lightning, always one way. */
export function NerveZap({ pts, r = 0.04, speed = 0.55, count = 2 }: { pts: [number, number, number][]; r?: number; speed?: number; count?: number }) {
  const geo = useMemo(() => ribbonGeo(pts, 220, r * 3), [pts, r])
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: zapVert,
        fragmentShader: zapFrag,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        toneMapped: false,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uSpeed: { value: speed },
          uCount: { value: count },
          uAmp: { value: r * 2.4 },
          uWidth: { value: r * 0.32 },
          uColor: { value: new THREE.Color('#ffd000') },
        },
      }),
    [speed, count, r],
  )
  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = clock.elapsedTime
  })
  const heads = useZapHeads(pts, speed, count)
  return (
    <>
      <Trail pts={pts} r={r * 0.55} color="#ff9d00" core="#fff6c0" speed={speed} count={count} tail={4} base={0.0} xray />
      <mesh geometry={geo} material={mat} renderOrder={7} userData={{ noInk: true }} />
      {Array.from({ length: count }, (_, i) => (
        <group key={i} ref={(g) => { heads.current[i] = g }}>
          <sprite material={zapSpriteMat('#ff9d00', 0.75)} renderOrder={8} userData={{ noInk: true }} scale={r * 6} />
          <sprite material={zapSpriteMat('#ffffff')} renderOrder={9} userData={{ noInk: true }} scale={r * 2.4} />
        </group>
      ))}
    </>
  )
}

/** Soft cartoon folds: a smooth bumpy field, plus the deep side groove kids recognise. */
export function brainGeo() {
  const g = new THREE.SphereGeometry(1, 64, 44)
  const p = g.attributes.position
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i)
    const { x, y, z } = v
    const folds = Math.sin(7 * x + 2.1 * y) * Math.sin(6.5 * y - 3 * z) * Math.sin(7.5 * z + 1.7 * x)
    const groove = -0.09 * Math.exp(-(((y + 0.15 - 0.35 * z) / 0.09) ** 2)) * (z > -0.2 ? 1 : 0.3)
    const flat = y < -0.4 ? 1 - 0.35 * (-0.4 - y) : 1
    v.multiplyScalar((1 + 0.05 * folds + groove) * flat)
    p.setXYZ(i, v.x, v.y, v.z)
  }
  g.computeVertexNormals()
  return g
}

/** Heartbeat 0..1 pulse shared by stages (lub + softer dub, ~80 bpm). */
export function beat(t: number) {
  const p = (t * 1.3) % 1
  const g = (c: number, w: number) => Math.exp(-((p - c) ** 2) / (w * w))
  return g(0.08, 0.06) + 0.55 * g(0.32, 0.06)
}

export function Clickable({ onTap, children }: { onTap: () => void; children: ReactNode }) {
  return (
    <group
      onClick={(e) => {
        if (e.nativeEvent.button !== 0 || e.delta > 7) return
        e.stopPropagation()
        onTap()
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      {children}
    </group>
  )
}
