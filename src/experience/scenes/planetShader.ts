import { NOISE } from '../shared/glsl'

export const planetVert = /* glsl */ `
varying vec3 vN;
varying vec3 vW;
varying vec3 vP;
void main(){
  vP = position;
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`

/** One shader, eight planetary identities — chosen by uKind. */
export const planetFrag = /* glsl */ `
uniform vec3 uColA;
uniform vec3 uColB;
uniform vec3 uSun;
uniform float uKind;
uniform float uTime;
uniform float uHover;
uniform float uSeed;
varying vec3 vN;
varying vec3 vW;
varying vec3 vP;
${NOISE}

float hexd(vec2 p){ p = abs(p); return max(dot(p, vec2(0.8660254, 0.5)), p.y); }
float hexEdge(vec2 uv){
  vec2 r = vec2(1.0, 1.7320508);
  vec2 h = r * 0.5;
  vec2 a = mod(uv, r) - h;
  vec2 b = mod(uv - h, r) - h;
  vec2 g = dot(a, a) < dot(b, b) ? a : b;
  return hexd(g);
}

void main(){
  vec3 n = normalize(vN);
  vec3 L = normalize(uSun - vW);
  vec3 V = normalize(cameraPosition - vW);
  vec3 p = normalize(vP);
  float lat = p.y;
  float lon = atan(p.z, p.x);
  float k = uKind;
  vec3 base = uColB;
  float emis = 0.0;
  vec3 emisCol = uColA;

  if (k < 0.5) {
    // NODE — hexagonal shell over deep green terrain
    float n1 = fbm(p * 2.2 + uSeed) * 0.5 + 0.5;
    base = mix(uColB, uColA * 0.5, smoothstep(0.35, 0.8, n1));
    float e = hexEdge(vec2(lon * 2.7, lat * 4.6));
    float line = smoothstep(0.40, 0.47, e);
    base *= 1.0 - line * 0.55;
    emis = line * (0.55 + 0.45 * sin(uTime * 1.3 + n1 * 9.0)) * 1.3;
  } else if (k < 1.5) {
    // REACT — electric circuit clouds
    float c = fbm(p * 3.0 + vec3(uTime * 0.03, 0.0, uSeed)) * 0.5 + 0.5;
    base = mix(uColB, uColA * 0.45, c);
    float line = smoothstep(0.93, 0.992, 1.0 - abs(snoise(p * 5.0 + uSeed)));
    emis = line * 1.6 + smoothstep(0.6, 0.0, abs(lat)) * 0.12;
  } else if (k < 2.5) {
    // VUE — chevron stripes
    float wob = snoise(p * 2.0 + uSeed) * 0.08;
    float ch = abs(fract(lat * 4.2 + abs(sin(lon * 0.5)) * 1.5 + wob) - 0.5);
    float band = smoothstep(0.17, 0.2, ch);
    base = mix(uColB, uColA * 0.75, band);
    emis = (1.0 - band) * 0.18;
  } else if (k < 3.5) {
    // FLUTTER — diagonal blades
    float w = snoise(p * 1.6 + uSeed) * 0.25;
    float d = fract((p.x * 0.8 + p.y * 1.0) * 3.2 + w);
    float bl = smoothstep(0.42, 0.46, d) - smoothstep(0.88, 0.92, d);
    base = mix(uColB, uColA * 0.85, bl);
    emis = smoothstep(0.015, 0.0, abs(d - 0.44)) * 1.4;
  } else if (k < 4.5) {
    // MONGODB — living green cells
    float c = fbm(p * 3.6 + vec3(0.0, uTime * 0.02, uSeed));
    base = mix(uColB, uColA * 0.55, smoothstep(-0.15, 0.55, c));
    float vein = smoothstep(0.95, 0.995, 1.0 - abs(snoise(p * 7.0 + 3.0)));
    emis = vein * 1.3;
  } else if (k < 5.5) {
    // EXPRESS — pale mineral rock
    float r = fbm(p * 4.0 + uSeed) * 0.5 + 0.5;
    float cr = smoothstep(0.55, 0.9, 1.0 - abs(snoise(p * 9.0)));
    base = mix(uColB, uColA * 0.82, r) - cr * 0.12;
    base += snoise(p * 40.0) * 0.03;
  } else if (k < 6.5) {
    // JAVASCRIPT — golden gas giant with a storm
    float y = lat + 0.07 * fbm(p * 3.0 + vec3(uTime * 0.02, 0.0, uSeed));
    float band = sin(y * 19.0) * 0.5 + 0.5;
    band = band * 0.7 + (sin(y * 41.0) * 0.5 + 0.5) * 0.3;
    base = mix(uColB * 1.8, uColA, band);
    float d = length(vec2((lon - 1.1) * 0.55, lat + 0.32));
    base = mix(base, vec3(1.0, 0.95, 0.75), smoothstep(0.22, 0.0, d) * 0.7);
  } else {
    // TYPESCRIPT — blue world with city lights
    float h = fbm(p * 2.4 + uSeed);
    float land = smoothstep(0.02, 0.1, h);
    base = mix(uColB * 1.7, uColA * 0.7, land);
    base += smoothstep(0.8, 0.95, abs(lat)) * 0.5;
    float night = 1.0 - smoothstep(-0.12, 0.2, dot(n, L));
    float lights = smoothstep(0.55, 0.95, snoise(p * 34.0)) * land * night;
    emis = lights * 1.8;
    emisCol = vec3(1.0, 0.8, 0.4);
  }

  float ndl = dot(n, L);
  float diff = smoothstep(-0.08, 0.7, ndl);
  float fres = pow(1.0 - max(dot(n, V), 0.0), 3.0);
  vec3 col = base * (0.05 + 1.0 * diff);
  col += uColA * fres * (0.1 + 0.9 * diff) * 1.1;
  col += emisCol * emis * (1.0 - 0.5 * diff);
  col += uColA * (fres * 1.6 + 0.07) * uHover;
  gl_FragColor = vec4(col, 1.0);
}
`

export const atmoVert = /* glsl */ `
varying vec3 vN;
varying vec3 vW;
void main(){
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`
export const atmoFrag = /* glsl */ `
uniform vec3 uCol;
uniform vec3 uSun;
uniform float uHover;
varying vec3 vN;
varying vec3 vW;
void main(){
  vec3 V = normalize(cameraPosition - vW);
  vec3 L = normalize(uSun - vW);
  float rim = pow(max(0.0, 0.72 - dot(normalize(vN), V)), 3.0);
  float lit = 0.25 + 0.75 * smoothstep(-0.4, 0.6, dot(normalize(vN), L));
  gl_FragColor = vec4(uCol * rim * lit * (1.8 + uHover * 2.0), rim * lit);
}
`

export const sunVert = /* glsl */ `
varying vec3 vN;
varying vec3 vW;
varying vec3 vP;
void main(){
  vP = position;
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`
export const sunFrag = /* glsl */ `
uniform float uTime;
varying vec3 vN;
varying vec3 vW;
varying vec3 vP;
${NOISE}
void main(){
  vec3 p = normalize(vP);
  float n = fbm(p * 3.0 + vec3(0.0, 0.0, uTime * 0.12));
  float n2 = fbm(p * 8.0 - vec3(uTime * 0.18, 0.0, 0.0));
  vec3 col = mix(vec3(1.0, 0.26, 0.02), vec3(1.0, 0.72, 0.28), smoothstep(-0.35, 0.65, n));
  col += vec3(1.0, 0.9, 0.6) * smoothstep(0.3, 0.8, n2) * 0.7;
  vec3 V = normalize(cameraPosition - vW);
  float limb = pow(max(dot(normalize(vN), V), 0.0), 0.6);
  col *= mix(0.45, 1.0, limb);
  gl_FragColor = vec4(col * 2.6, 1.0);
}
`
