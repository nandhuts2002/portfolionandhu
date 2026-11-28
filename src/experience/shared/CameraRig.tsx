import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import { CatmullRomCurve3, type PerspectiveCamera, Vector3 } from 'three'
import { clamp } from '../../lib/math'
import { WAYPOINTS } from '../layout'
import { HOVER, S } from '../state'

const N = WAYPOINTS.length

/**
 * One continuous camera. GSAP scrubs S.cam (a fractional waypoint index) and the rig samples two
 * Catmull-Rom curves — one for position, one for the look-at target — then damps for filmic inertia.
 */
export function CameraRig() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const size = useThree((s) => s.size)

  const curves = useMemo(
    () => ({
      pos: new CatmullRomCurve3(WAYPOINTS.map((w) => new Vector3(...w.p)), false, 'centripetal'),
      look: new CatmullRomCurve3(WAYPOINTS.map((w) => new Vector3(...w.l)), false, 'centripetal'),
    }),
    [],
  )
  const st = useRef({
    pos: new Vector3(...WAYPOINTS[0].p),
    look: new Vector3(...WAYPOINTS[0].l),
    prev: new Vector3(...WAYPOINTS[0].p),
    px: 0,
    py: 0,
    fov: 45,
  })
  const tmp = useMemo(
    () => ({ p: new Vector3(), l: new Vector3(), dir: new Vector3(), zp: new Vector3(), hp: new Vector3() }),
    [],
  )

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const s = st.current
    const t = clamp(S.cam / (N - 1))
    curves.pos.getPoint(t, tmp.p)
    curves.look.getPoint(t, tmp.l)

    // hover-zoom: ease towards the planet under the cursor
    HOVER.blend += ((HOVER.active ? 1 : 0) - HOVER.blend) * (1 - Math.exp(-dt * 3.2))
    if (HOVER.blend > 0.002) {
      const e = HOVER.blend * HOVER.blend * (3 - 2 * HOVER.blend)
      tmp.hp.set(HOVER.x, HOVER.y, HOVER.z)
      tmp.dir.subVectors(tmp.p, tmp.hp).normalize()
      tmp.zp.copy(tmp.hp).addScaledVector(tmp.dir, HOVER.r * 4.4).add({ x: 0, y: HOVER.r * 0.55, z: 0 } as Vector3)
      tmp.p.lerp(tmp.zp, e)
      tmp.l.lerp(tmp.hp, e)
    }

    const k = 1 - Math.exp(-dt * (HOVER.blend > 0.01 ? 4 : 6.5))
    s.pos.lerp(tmp.p, k)
    s.look.lerp(tmp.l, k)

    // warp factor from real camera speed (streaky stars when flying fast)
    const speed = s.pos.distanceTo(s.prev) / Math.max(dt, 1e-4)
    s.prev.copy(s.pos)
    S.speed += (speed - S.speed) * (1 - Math.exp(-dt * 5))
    S.warp = clamp((S.speed - 14) / 120)

    // responsive field of view keeps worlds framed on portrait phones
    const aspect = size.width / size.height
    const fov = aspect < 0.75 ? 66 : aspect < 1.1 ? 54 : 45
    if (Math.abs(fov - s.fov) > 0.01) {
      s.fov += (fov - s.fov) * 0.2
      camera.fov = s.fov
      camera.updateProjectionMatrix()
    }

    camera.position.copy(s.pos)
    camera.lookAt(s.look)

    // gentle mouse parallax — the "camera is alive" feeling
    s.px += (state.pointer.x - s.px) * (1 - Math.exp(-dt * 3))
    s.py += (state.pointer.y - s.py) * (1 - Math.exp(-dt * 3))
    const dist = s.pos.distanceTo(s.look)
    const amp = clamp(dist * 0.028, 0.35, 3.2) * (1 - HOVER.blend * 0.8)
    camera.translateX(s.px * amp)
    camera.translateY(s.py * amp * 0.7)
    camera.rotateY(-s.px * 0.018)
    camera.rotateX(s.py * 0.012)
    camera.rotateZ(Math.sin(state.clock.elapsedTime * 0.31) * 0.004 + S.warp * s.px * 0.05)
  })
  return null
}
