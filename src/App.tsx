import { Component, type ReactNode, useState } from 'react'
import { useUI } from './experience/state'
import { detectTier, hasWebGL2, prefersReducedMotion } from './lib/device'
import { Lite } from './ui/Lite'
import { Stage } from './ui/Stage'

class Boundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

type Mode = 'experience' | 'lite'

function initial(): { mode: Mode; reason: string } {
  const webgl = hasWebGL2()
  if (!webgl) return { mode: 'lite', reason: 'Your device can’t run WebGL 2, so you’re seeing the lightweight edition.' }
  if (new URLSearchParams(location.search).has('lite')) return { mode: 'lite', reason: 'Lightweight edition.' }
  if (prefersReducedMotion()) return { mode: 'lite', reason: 'You prefer reduced motion, so the cinematic scroll film is switched off. You can still enter it.' }
  return { mode: 'experience', reason: '' }
}

export default function App() {
  const [{ mode, reason }, setState] = useState(() => {
    useUI.setState({ tier: detectTier() })
    return initial()
  })
  const canEnter = hasWebGL2()

  if (mode === 'lite')
    return <Lite reason={reason} onEnter={canEnter ? () => setState({ mode: 'experience', reason: '' }) : undefined} />

  return (
    <Boundary onError={() => setState({ mode: 'lite', reason: 'The 3D renderer hit a problem, so you’re seeing the lightweight edition.' })}>
      <Stage />
    </Boundary>
  )
}
