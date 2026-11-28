import { mulberry32 } from '../../lib/math'

type V = readonly [number, number, number]

const smin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - h * h * k * 0.25
}
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k)

function ell(px: number, py: number, pz: number, c: V, r: V) {
  const x = (px - c[0]) / r[0]
  const y = (py - c[1]) / r[1]
  const z = (pz - c[2]) / r[2]
  const k0 = Math.hypot(x, y, z)
  const k1 = Math.hypot(x / r[0], y / r[1], z / r[2])
  return k1 < 1e-6 ? -Math.min(r[0], r[1], r[2]) : (k0 * (k0 - 1)) / k1
}
const sph = (px: number, py: number, pz: number, c: V, r: number) => Math.hypot(px - c[0], py - c[1], pz - c[2]) - r

function capsule(px: number, py: number, pz: number, a: V, b: V, r: number) {
  const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2]
  const pax = px - a[0], pay = py - a[1], paz = pz - a[2]
  const h = Math.min(1, Math.max(0, (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz)))
  return Math.hypot(pax - bax * h, pay - bay * h, paz - baz * h) - r
}

/** A stylised human head + neck, facing +Z. Distance < 0 means inside. */
export function headSDF(x: number, y: number, z: number): number {
  const ax = Math.abs(x)
  let d = ell(x, y, z, [0, 0.2, -0.1], [0.8, 0.94, 0.9]) // cranium
  d = smin(d, ell(x, y, z, [0, -0.3, 0.2], [0.62, 0.78, 0.62]), 0.32) // face / jaw
  d = smin(d, sph(x, y, z, [0, -0.86, 0.4], 0.27), 0.22) // chin
  d = smin(d, ell(x, y, z, [0, -0.2, 0.8], [0.11, 0.25, 0.2]), 0.12) // nose
  d = smin(d, ell(x, y, z, [0, 0.12, 0.64], [0.54, 0.1, 0.22]), 0.16) // brow
  d = smin(d, ell(ax, y, z, [0.4, -0.34, 0.5], [0.22, 0.17, 0.2]), 0.14) // cheeks
  d = smin(d, ell(ax, y, z, [0.8, -0.04, -0.06], [0.07, 0.21, 0.15]), 0.08) // ears
  d = smin(d, capsule(x, y, z, [0, -0.85, -0.16], [0, -2.0, -0.16], 0.36), 0.34) // neck
  d = smin(d, ell(x, y, z, [0, -1.2, -0.45], [0.45, 0.4, 0.3]), 0.3) // nape
  // eye sockets + mouth line carved in
  d = smax(d, -sph(ax, y, z, [0.28, 0.03, 0.74], 0.105), 0.05)
  d = smax(d, -ell(x, y, z, [0, -0.58, 0.78], [0.2, 0.028, 0.12]), 0.03)
  return d
}

export interface HeadCloud {
  home: Float32Array
  rand: Float32Array
  count: number
}

/** Rejection-sample the SDF's skin (plus a thin volumetric core) into a particle cloud. */
export function buildHeadCloud(count: number): HeadCloud {
  const rnd = mulberry32(2024)
  const home = new Float32Array(count * 3)
  const rand = new Float32Array(count * 4)
  const thick = 0.017
  let n = 0
  let tries = 0
  while (n < count && tries < count * 220) {
    tries++
    const x = (rnd() * 2 - 1) * 1.0
    const y = rnd() * 3.1 - 2.05
    const z = rnd() * 2.1 - 1.0
    const d = headSDF(x, y, z)
    const skin = Math.abs(d) < thick
    const inner = d < -0.03 && d > -0.32 && rnd() < 0.014
    if (!skin && !inner) continue
    home[n * 3] = x
    home[n * 3 + 1] = y
    home[n * 3 + 2] = z
    rand[n * 4] = rnd()
    rand[n * 4 + 1] = rnd()
    rand[n * 4 + 2] = rnd()
    rand[n * 4 + 3] = rnd()
    n++
  }
  return { home: home.subarray(0, n * 3), rand: rand.subarray(0, n * 4), count: n }
}
