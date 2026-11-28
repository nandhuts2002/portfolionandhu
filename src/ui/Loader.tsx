import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useUI } from '../experience/state'

export function Loader() {
  const ready = useUI((s) => s.ready)
  const [pct, setPct] = useState(0)

  useEffect(() => {
    let raf = 0
    const t0 = performance.now()
    const loop = (t: number) => {
      // eases towards 92% by itself; jumps to 100 the moment the scene is ready
      setPct((p) => (useUI.getState().ready ? Math.min(100, p + 4) : Math.min(92, 92 * (1 - Math.exp(-(t - t0) / 900)))))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const done = ready && pct >= 100
  return (
    <AnimatePresence>
      {!done && (
        <motion.div className="loader" exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: 'easeInOut' }} role="status" aria-label="Loading">
          <div className="loader-core" style={{ ['--p' as string]: pct / 100 }} />
          <p className="loader-pct">{String(Math.round(pct)).padStart(3, '0')}</p>
          <p className="loader-label">Entering the code dimension</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
