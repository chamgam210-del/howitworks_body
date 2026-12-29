import * as THREE from 'three'
import type { ThreeEvent } from '@react-three/fiber'
import type { rigMilo } from './miloRig'
import type { Stage } from '../zoom/zoomStore'

// Use the fitted rest mesh for both hover and picking. A waving hand stays
// a hand even while it passes the shoulder or head.
const regions = ['neck','shoulder','arm','hand','chest','back','stomach','thigh','legs','calf','foot'] as const
type Region = typeof regions[number]

function region(x: number, y: number, z: number): Region {
  const side = Math.abs(x)
  if (side < 0.12 && y > 1.96) return 'neck'
  if (side > 0.2 && y > 1.815) return 'shoulder'
  if (side > 0.342 && y > 0.8 && y < 1.15) return 'hand'
  if (side > 0.278 && y > 1.09) return 'arm'
  if (y < 0.178) return 'foot'
  if (y < 0.614) return z < -0.074 ? 'calf' : 'legs'
  if (y < 1.17) return 'thigh'
  if (z < -0.055) return 'back'
  return y < 1.54 ? 'stomach' : 'chest'
}

// Waving hands and narrow forearms can move a few pixels during a tap.
// Only extend the target into empty space, following the live skeleton.
export function extendArmHits({ mesh, limbs }: ReturnType<typeof rigMilo>) {
  const raycast = mesh.raycast.bind(mesh)
  const a = new THREE.Vector3(), b = new THREE.Vector3(), point = new THREE.Vector3()
  mesh.raycast = (caster, hits) => {
    const count = hits.length
    raycast(caster, hits)
    if (hits.length !== count) return
    const test = (part: 'arm' | 'hand', radius: number) => {
      if (caster.ray.distanceSqToSegment(a, b, point) > radius * radius) return
      const distance = point.distanceTo(caster.ray.origin)
      if (distance < caster.near || distance > caster.far) return
      const hit = { distance, point: point.clone(), object: mesh, part }
      hits.push(hit)
    }
    for (const { elbow, wrist } of limbs) {
      elbow.getWorldPosition(a)
      wrist.getWorldPosition(b)
      test('arm', 0.087)
      a.copy(b)
      wrist.localToWorld(b.set(0, -0.21, 0))
      test('hand', 0.082)
    }
  }
}

export function pickSurface(e: ThreeEvent<PointerEvent | MouseEvent> & { part?: Region }): Region {
  if (e.part) return e.part
  const mesh = e.object as THREE.Mesh
  const { a, b, c } = e.face!
  const p = mesh.geometry.attributes.position
  return region((p.getX(a)+p.getX(b)+p.getX(c))/3,
    (p.getY(a)+p.getY(b)+p.getY(c))/3, (p.getZ(a)+p.getZ(b)+p.getZ(c))/3)
}

export function paintSurface(g: THREE.BufferGeometry, material: THREE.MeshStandardMaterial) {
  const p = g.attributes.position
  const ids = new Float32Array(p.count)
  for (let i=0; i<p.count; i++) ids[i] = regions.indexOf(region(p.getX(i),p.getY(i),p.getZ(i)))
  g.setAttribute('partId',new THREE.BufferAttribute(ids,1))
  const selected = { value: -1 }
  material.onBeforeCompile = shader => {
    shader.uniforms.selectedRegion = selected
    shader.vertexShader = 'attribute float partId; uniform float selectedRegion; varying float litRegion;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlitRegion = 1.0-step(0.1, abs(selectedRegion-partId));')
    shader.fragmentShader = 'varying float litRegion;\n' +
      shader.fragmentShader.replace('#include <opaque_fragment>', `
        outgoingLight = mix(outgoingLight, outgoingLight*0.65+vec3(0.55,0.33,0.018),smoothstep(0.2,0.8,litRegion));
        #include <opaque_fragment>`)
  }
  return (id?: Stage) => { selected.value = regions.indexOf(id === 'tummy' ? 'stomach' : id as Region) }
}
