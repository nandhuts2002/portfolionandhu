import { CanvasTexture, LinearFilter, SRGBColorSpace } from 'three'

function canvas(w: number, h = w) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return { c, g: c.getContext('2d')! }
}

function finish(c: HTMLCanvasElement) {
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.minFilter = LinearFilter
  t.generateMipmaps = false
  return t
}

let glow: CanvasTexture | undefined
/** Soft white radial falloff — tint it with the material colour. */
export function glowTexture() {
  if (glow) return glow
  const { c, g } = canvas(256)
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.12, 'rgba(255,255,255,0.55)')
  grd.addColorStop(0.35, 'rgba(255,255,255,0.16)')
  grd.addColorStop(0.7, 'rgba(255,255,255,0.03)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 256, 256)
  glow = finish(c)
  return glow
}

let rays: CanvasTexture | undefined
/** Radial light shafts, used as an additive billboard for god-rays. */
export function raysTexture() {
  if (rays) return rays
  const { c, g } = canvas(512)
  g.filter = 'blur(3px)'
  g.translate(256, 256)
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 70; i++) {
    const a = rnd() * Math.PI * 2
    const w = 0.004 + rnd() * 0.03
    const len = 120 + rnd() * 136
    g.save()
    g.rotate(a)
    const grd = g.createLinearGradient(0, 0, len, 0)
    grd.addColorStop(0, `rgba(255,255,255,${0.25 + rnd() * 0.5})`)
    grd.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = grd
    g.beginPath()
    g.moveTo(0, 0)
    g.lineTo(len, -len * w)
    g.lineTo(len, len * w)
    g.closePath()
    g.fill()
    g.restore()
  }
  rays = finish(c)
  return rays
}

/** One line of glowing code as a transparent texture. */
export function codeTexture(text: string, color: string, size = 44) {
  const font = `400 ${size}px "JetBrains Mono", ui-monospace, Menlo, monospace`
  const probe = canvas(16).g
  probe.font = font
  const w = Math.ceil(probe.measureText(text).width) + 48
  const h = size + 36
  const { c, g } = canvas(w, h)
  g.font = font
  g.textBaseline = 'middle'
  g.shadowColor = color
  g.shadowBlur = 16
  g.fillStyle = color
  g.fillText(text, 24, h / 2 + 1)
  g.shadowBlur = 0
  g.fillText(text, 24, h / 2 + 1)
  return { texture: finish(c), aspect: w / h }
}

/** Big display label (years, numbers) as a glowing texture. */
export function labelTexture(text: string, color: string, size = 160) {
  const font = `700 ${size}px "Unbounded", system-ui, sans-serif`
  const probe = canvas(16).g
  probe.font = font
  const w = Math.ceil(probe.measureText(text).width) + 80
  const h = size * 1.5
  const { c, g } = canvas(w, h)
  g.font = font
  g.textBaseline = 'middle'
  g.textAlign = 'center'
  g.shadowColor = color
  g.shadowBlur = 30
  g.fillStyle = color
  g.fillText(text, w / 2, h / 2)
  g.shadowBlur = 0
  g.fillText(text, w / 2, h / 2)
  return { texture: finish(c), aspect: w / h }
}
