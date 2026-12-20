import * as THREE from 'three'

const INV = 'uFaceInv'

/**
 * Soft lip color, hair strands, and cheek shade on the same kid mesh.
 * The look is painted in the shader so the face keeps its shape and the click mesh stays the kid.
 */
export function dressFace(root: THREE.Object3D) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh) return
    const src = mesh.material
    const mat = (Array.isArray(src) ? src[0] : src) as THREE.MeshStandardMaterial
    if (!mat?.isMeshStandardMaterial || !mat.map || mat.userData.faceLook) return
    const face = mat.clone()
    face.userData.faceLook = true
    face.onBeforeCompile = (sh) => {
      sh.uniforms[INV] = { value: new THREE.Matrix4() }
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vFaceWorld;')
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvFaceWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;')
      sh.fragmentShader = sh.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vFaceWorld;
uniform mat4 ${INV};`,
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
{
  vec3 bp = (${INV} * vec4(vFaceWorld, 1.0)).xyz;
  vec3 c = diffuseColor.rgb;
  float faceBand = smoothstep(2.06, 2.12, bp.y) * smoothstep(2.42, 2.34, bp.y) * smoothstep(0.00, 0.05, bp.z) * smoothstep(0.18, 0.12, abs(bp.x));
  float lipBand = faceBand * smoothstep(2.138, 2.152, bp.y) * smoothstep(2.214, 2.198, bp.y) * smoothstep(0.078, 0.055, abs(bp.x));
  float lipPaint = lipBand * smoothstep(0.07, 0.15, c.r - c.g) * smoothstep(0.80, 0.60, c.g);
  vec3 lipTint = c * vec3(1.08, 0.68, 0.66);
  diffuseColor.rgb = mix(c, lipTint, lipPaint * 0.78);
  float lower = lipPaint * smoothstep(2.190, 2.174, bp.y) * smoothstep(2.150, 2.166, bp.y);
  diffuseColor.rgb += vec3(0.050, 0.020, 0.016) * lower;
  float lipLine = lipPaint * smoothstep(2.186, 2.178, bp.y) * smoothstep(2.168, 2.176, bp.y);
  diffuseColor.rgb *= 1.0 - 0.10 * lipLine;

  float hairPaint = smoothstep(0.52, 0.40, c.r) * step(c.b, c.r) * step(c.g, c.r) * smoothstep(2.26, 2.32, bp.y);
  float strand = 0.5 + 0.5 * sin(bp.x * 210.0 + bp.y * 36.0 + bp.z * 70.0);
  float strand2 = 0.5 + 0.5 * sin(bp.x * 90.0 - bp.z * 140.0 + bp.y * 18.0);
  float hairShade = mix(0.82, 1.18, strand * 0.62 + strand2 * 0.38);
  float crown = hairPaint * smoothstep(2.40, 2.52, bp.y);
  float hairline = hairPaint * smoothstep(2.36, 2.30, bp.y);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * hairShade, hairPaint);
  diffuseColor.rgb += vec3(0.040, 0.026, 0.014) * crown;
  diffuseColor.rgb *= 1.0 - 0.08 * hairline;

  float skin = faceBand * smoothstep(0.50, 0.62, c.r) * step(c.b, c.r) * (1.0 - lipPaint) * (1.0 - hairPaint);
  float cheek = skin * smoothstep(0.030, 0.10, abs(bp.x)) * smoothstep(2.30, 2.21, bp.y) * smoothstep(2.15, 2.21, bp.y);
  float underLip = skin * smoothstep(2.168, 2.150, bp.y) * smoothstep(2.118, 2.140, bp.y);
  float underBrow = skin * smoothstep(2.318, 2.338, bp.y) * smoothstep(2.368, 2.348, bp.y);
  float noseSide = skin * smoothstep(0.055, 0.018, abs(bp.x)) * smoothstep(2.200, 2.220, bp.y) * smoothstep(2.268, 2.242, bp.y) * smoothstep(0.16, 0.20, bp.z);
  diffuseColor.rgb *= 1.0 - 0.11 * cheek - 0.055 * underLip - 0.07 * underBrow - 0.06 * noseSide;
}`,
        )
      face.userData.faceShader = sh
    }
    face.customProgramCacheKey = () => 'kid-face-look'
    face.needsUpdate = true
    mesh.material = face
  })
}

/** Keep the face look in the kid group's own space while the body breathes and turns. */
export function syncFaceLook(root: THREE.Object3D | null) {
  if (!root) return
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert()
  root.traverse((o) => {
    const mesh = o as THREE.Mesh
    if (!mesh.isMesh) return
    const mat = mesh.material as THREE.MeshStandardMaterial
    const sh = mat?.userData?.faceShader as { uniforms: Record<string, { value: THREE.Matrix4 }> } | undefined
    if (sh?.uniforms?.[INV]) sh.uniforms[INV].value.copy(inv)
  })
}
