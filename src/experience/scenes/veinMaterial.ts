import { MeshPhysicalMaterial } from 'three'
import { NOISE } from '../shared/glsl'

/**
 * Black polished metal whose surface is threaded with flowing orange energy veins.
 * Built on MeshPhysicalMaterial so it still receives env reflections + lights.
 */
export function makeVeinMaterial(seed: number) {
  const uniforms = { uTime: { value: 0 }, uEnergy: { value: 0 }, uSeed: { value: seed } }
  const m = new MeshPhysicalMaterial({
    color: '#050507',
    metalness: 1,
    roughness: 0.3,
    clearcoat: 0.7,
    clearcoatRoughness: 0.22,
    envMapIntensity: 1.25,
  })
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vOPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOPos = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vOPos;
uniform float uTime;
uniform float uEnergy;
uniform float uSeed;
${NOISE}`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
{
  vec3 q = vOPos * 0.2 + vec3(uSeed * 7.1, uSeed * 3.3, uSeed * 1.7);
  float n = snoise(q + vec3(0.0, 0.0, uTime * 0.04));
  float v1 = smoothstep(0.935, 0.992, 1.0 - abs(n));
  float n2 = snoise(q * 2.4 + 11.0);
  float v2 = smoothstep(0.95, 0.994, 1.0 - abs(n2)) * 0.7;
  float vein = max(v1, v2);
  float flow = 0.5 + 0.5 * sin(vOPos.y * 0.55 + vOPos.x * 0.3 - uTime * 1.9 + n * 6.0);
  flow = pow(flow, 3.0);
  // inset rim lines etched around the panel
  float ed = max(abs(vOPos.x), abs(vOPos.y));
  float rim1 = smoothstep(0.035, 0.0, abs(ed - 4.35));
  float rim2 = smoothstep(0.02, 0.0, abs(ed - 4.1)) * 0.5;
  float rim = (rim1 + rim2) * step(0.0, vOPos.z) * step(0.5, abs(vOPos.z));
  float e = (vein * (0.2 + 1.7 * flow) + rim * (0.35 + 0.65 * flow)) * uEnergy;
  vec3 col = mix(vec3(1.0, 0.26, 0.02), vec3(1.0, 0.72, 0.3), flow * vein);
  totalEmissiveRadiance += col * e * 3.2;
}`,
      )
  }
  m.customProgramCacheKey = () => 'vein-metal'
  return { material: m, uniforms }
}
