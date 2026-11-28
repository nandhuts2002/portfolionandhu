import { motion, useMotionValue, useSpring } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useUI } from '../experience/state'

/** A soft glowing ring that follows the pointer and swells over anything interactive. */
export function Cursor() {
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 380, damping: 32, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 380, damping: 32, mass: 0.4 })
  const [over, setOver] = useState(false)
  const hovered = useUI((s) => s.hovered)

  useEffect(() => {
    const move = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      setOver(!!(e.target as HTMLElement | null)?.closest?.('a,button,input,textarea,label'))
    }
    window.addEventListener('pointermove', move)
    document.documentElement.classList.add('has-cursor')
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.classList.remove('has-cursor')
    }
  }, [x, y])

  const big = over || hovered !== null
  return (
    <>
      <motion.div className="cursor-ring" style={{ x: sx, y: sy }} animate={{ scale: big ? 1.9 : 1, opacity: big ? 0.9 : 0.6 }} transition={{ duration: 0.25 }} />
      <motion.div className="cursor-dot" style={{ x, y }} />
    </>
  )
}
