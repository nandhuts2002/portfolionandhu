import { PerformanceMonitor } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import { NoToneMapping } from 'three'
import { useUI } from './state'
import { World } from './World'

export default function Experience() {
  const tier = useUI((s) => s.tier)
  const setReady = useUI((s) => s.setReady)
  const [dpr, setDpr] = useState(tier === 'high' ? 1.75 : 1.2)

  useEffect(() => {
    // give shaders a moment to compile (Preload) before the loader lifts
    const id = window.setTimeout(() => setReady(true), 1400)
    return () => window.clearTimeout(id)
  }, [setReady])

  return (
    <Canvas
      className="stage-canvas"
      dpr={dpr}
      camera={{ fov: 45, near: 0.1, far: 2600, position: [0, 3, 78] }}
      gl={{ antialias: false, powerPreference: 'high-performance', toneMapping: NoToneMapping, alpha: false }}
      eventSource={document.getElementById('root') ?? undefined}
      eventPrefix="client"
    >
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(1, d - 0.25))}
        onIncline={() => setDpr((d) => Math.min(tier === 'high' ? 1.75 : 1.2, d + 0.25))}
      />
      <World />
    </Canvas>
  )
}
