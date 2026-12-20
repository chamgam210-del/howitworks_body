import * as THREE from 'three'

const INV = 'uFaceInv'

/**
 * Fuller lips, hair volume, and softer face form on the same kid mesh.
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
        .replace('#include <common>', `#include <common>\nvarying vec3 vFaceWorld;\nuniform mat4 ${INV};\n#ifdef USE_MAP\nuniform sampler2D map;\n#endif`)
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
#ifdef USE_MAP
{
  vec4 hairTex = texture2D(map, vMapUv);
  vec3 faceLocal = (${INV} * modelMatrix * vec4(transformed, 1.0)).xyz;
  float hairV = smoothstep(0.58, 0.42, hairTex.r) * step(hairTex.b, hairTex.r + 0.02) * step(hairTex.g, hairTex.r + 0.04);
  hairV *= smoothstep(2.26, 2.32, faceLocal.y);
  float browBand = smoothstep(0.15, 0.10, abs(faceLocal.x)) * smoothstep(0.10, 0.16, faceLocal.z) * smoothstep(2.355, 2.325, faceLocal.y) * smoothstep(2.300, 2.322, faceLocal.y);
  hairV *= 1.0 - browBand;
  float bangV = hairV * smoothstep(2.41, 2.33, faceLocal.y) * smoothstep(0.12, 0.18, faceLocal.z);
  transformed += objectNormal * (0.0260 * hairV + 0.0160 * bangV);
}
#endif`,
        )
        .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvFaceWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;')
      sh.fragmentShader = sh.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vFaceWorld;
uniform mat4 ${INV};`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
{
  vec3 bpR = (${INV} * vec4(vFaceWorld, 1.0)).xyz;
  vec4 skinTex = texture2D(map, vMapUv);
  float faceR = smoothstep(2.06, 2.12, bpR.y) * smoothstep(2.44, 2.34, bpR.y) * smoothstep(0.00, 0.05, bpR.z);
  float skinR = faceR * smoothstep(0.20, 0.32, skinTex.r) * step(skinTex.b, skinTex.r);
  float hairR = smoothstep(0.52, 0.40, skinTex.r) * step(skinTex.b, skinTex.r) * smoothstep(2.26, 2.32, bpR.y);
  roughnessFactor = mix(roughnessFactor, 0.50, skinR * 0.62);
  roughnessFactor = mix(roughnessFactor, 0.58, hairR * 0.40);
}`,
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
{
  vec3 bp = (${INV} * vec4(vFaceWorld, 1.0)).xyz;
  vec3 c = diffuseColor.rgb;
  float faceBand = smoothstep(2.06, 2.12, bp.y) * smoothstep(2.42, 2.34, bp.y) * smoothstep(0.00, 0.05, bp.z) * smoothstep(0.18, 0.12, abs(bp.x));
  float smileY = 2.2154 - 3.2 * (bp.x - 0.010) * (bp.x - 0.010);
  float lipAlong = smoothstep(0.046, 0.028, abs(bp.x - 0.002)) * smoothstep(0.088, 0.122, bp.z);
  float lipPaint = faceBand * lipAlong * smoothstep(0.74, 0.62, c.r) * smoothstep(0.04, 0.10, c.r - c.g);
  float lipX = abs(bp.x - 0.002);
  float bow = smoothstep(0.004, 0.012, lipX) * smoothstep(0.026, 0.014, lipX);
  float upperTop = smileY + 0.0340 + 0.0100 * bow - 0.0010 * smoothstep(0.010, 0.0, lipX);
  float lowerBot = smileY - 0.0360 + 0.0030 * smoothstep(0.016, 0.040, lipX);
  float upperLip = lipAlong * smoothstep(smileY - 0.0004, smileY + 0.0012, bp.y) * smoothstep(upperTop, upperTop - 0.0040, bp.y);
  float lowerLip = lipAlong * smoothstep(smileY + 0.0004, smileY - 0.0016, bp.y) * smoothstep(lowerBot, lowerBot + 0.0048, bp.y);
  float mouthLine = lipAlong * smoothstep(0.0018, 0.0003, abs(bp.y - smileY));
  vec3 upperRose = vec3(0.66, 0.30, 0.28);
  vec3 lowerRose = vec3(0.74, 0.36, 0.32);
  diffuseColor.rgb = mix(c, mix(c, lowerRose, 0.70), lipPaint);
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, upperRose, 0.84), upperLip);
  diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, lowerRose, 0.86), lowerLip);
  float lipLight = lowerLip * smoothstep(lowerBot + 0.0024, lowerBot + 0.0070, bp.y) * smoothstep(smileY - 0.0024, smileY - 0.0080, bp.y);
  diffuseColor.rgb += vec3(0.070, 0.028, 0.024) * lipLight;
  diffuseColor.rgb *= 1.0 - 0.08 * mouthLine;

  float hairPaint = smoothstep(0.52, 0.40, c.r) * step(c.b, c.r) * step(c.g, c.r) * smoothstep(2.26, 2.32, bp.y);
  float strand = 0.5 + 0.5 * sin(bp.x * 210.0 + bp.y * 36.0 + bp.z * 70.0);
  float strand2 = 0.5 + 0.5 * sin(bp.x * 90.0 - bp.z * 140.0 + bp.y * 18.0);
  float strand3 = 0.5 + 0.5 * sin(bp.x * 48.0 + bp.z * 64.0 - bp.y * 22.0);
  float hairShade = mix(0.38, 1.72, strand * 0.46 + strand2 * 0.32 + strand3 * 0.22);
  float crown = hairPaint * smoothstep(2.38, 2.52, bp.y);
  float hairline = hairPaint * smoothstep(2.37, 2.30, bp.y);
  float lock = hairPaint * (0.5 + 0.5 * sin(bp.x * 42.0 + bp.z * 16.0)) * smoothstep(2.44, 2.32, bp.y);
  float bangUnder = hairPaint * smoothstep(2.355, 2.318, bp.y) * smoothstep(2.285, 2.318, bp.y);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * hairShade, hairPaint);
  diffuseColor.rgb += vec3(0.056, 0.034, 0.018) * crown;
  diffuseColor.rgb *= 1.0 - 0.16 * hairline - 0.12 * lock - 0.14 * bangUnder;

  float skin = faceBand * smoothstep(0.20, 0.32, c.r) * step(c.b, c.r) * (1.0 - lipPaint) * (1.0 - hairPaint) * (1.0 - upperLip) * (1.0 - lowerLip);
  float underHair = skin * smoothstep(2.300, 2.328, bp.y) * smoothstep(2.372, 2.346, bp.y);
  float cheek = skin * smoothstep(0.024, 0.12, abs(bp.x)) * smoothstep(2.32, 2.20, bp.y) * smoothstep(2.13, 2.21, bp.y);
  float underLip = skin * smoothstep(2.200, 2.176, bp.y) * smoothstep(2.138, 2.164, bp.y);
  float underBrow = skin * smoothstep(2.312, 2.336, bp.y) * smoothstep(2.372, 2.346, bp.y);
  float noseSide = skin * smoothstep(0.110, 0.055, abs(bp.x + 0.055)) * smoothstep(2.200, 2.214, bp.y) * smoothstep(2.250, 2.228, bp.y) * smoothstep(0.12, 0.16, bp.z);
  float jaw = skin * smoothstep(2.168, 2.128, bp.y) * smoothstep(2.055, 2.100, bp.y) * smoothstep(0.02, 0.08, abs(bp.x));
  float temple = skin * smoothstep(0.078, 0.128, abs(bp.x)) * smoothstep(2.26, 2.32, bp.y) * smoothstep(2.40, 2.34, bp.y);
  float socket = skin * smoothstep(2.258, 2.286, bp.y) * smoothstep(2.340, 2.304, bp.y) * smoothstep(0.016, 0.078, abs(bp.x));
  float eyeWell = skin * (
    smoothstep(0.046, 0.018, length(vec2((bp.x + 0.060) * 1.15, (bp.y - 2.280) * 1.7))) +
    smoothstep(0.050, 0.020, length(vec2((bp.x - 0.068) * 1.05, (bp.y - 2.280) * 1.7)))
  );
  float forehead = skin * smoothstep(2.318, 2.348, bp.y) * smoothstep(2.410, 2.372, bp.y) * smoothstep(0.12, 0.04, abs(bp.x));
  float noseBridge = skin * smoothstep(0.030, 0.006, abs(bp.x + 0.01)) * smoothstep(2.218, 2.248, bp.y) * smoothstep(2.312, 2.274, bp.y) * smoothstep(0.16, 0.20, bp.z);
  float cheekLight = skin * smoothstep(0.04, 0.09, abs(bp.x)) * smoothstep(2.28, 2.24, bp.y) * smoothstep(2.20, 2.23, bp.y) * smoothstep(0.12, 0.18, bp.z);
  float noseTip = skin * smoothstep(0.034, 0.008, abs(bp.x + 0.008)) * smoothstep(2.208, 2.222, bp.y) * smoothstep(2.248, 2.232, bp.y) * smoothstep(0.17, 0.21, bp.z);
  float noseUnder = skin * smoothstep(2.214, 2.200, bp.y) * smoothstep(2.186, 2.200, bp.y) * smoothstep(0.040, 0.010, abs(bp.x + 0.01)) * smoothstep(0.15, 0.19, bp.z);
  diffuseColor.rgb *= 1.0 - 0.26 * cheek - 0.14 * underLip - 0.16 * underBrow - 0.30 * noseSide - 0.14 * jaw - 0.12 * temple - 0.18 * socket - 0.14 * eyeWell - 0.14 * underHair - 0.10 * noseTip - 0.18 * noseUnder;
  diffuseColor.rgb += vec3(0.090, 0.058, 0.040) * forehead + vec3(0.096, 0.062, 0.042) * noseBridge + vec3(0.074, 0.048, 0.032) * cheekLight;
}`,
        )
      face.userData.faceShader = sh
    }
    face.customProgramCacheKey = () => 'kid-face-look-55'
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
