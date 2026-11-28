import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'
import { SCENES, TOTAL } from '../experience/layout'
import { S, useUI } from '../experience/state'
import { scrollToTime } from '../scroll'

const sceneAt = (p: number) => {
  let idx = 0
  SCENES.forEach((s, i) => {
    if (p >= s.at - 3) idx = i
  })
  return idx
}

export function Hud() {
  const bar = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const setContactOpen = useUI((s) => s.setContactOpen)

  useEffect(() => {
    let last = -1
    const tick = () => {
      if (bar.current) bar.current.style.transform = `scaleY(${S.p / TOTAL})`
      const i = sceneAt(S.p)
      if (i !== last) {
        last = i
        setActive(i)
      }
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  return (
    <>
      <header className="hud-top">
        <button className="logo" onClick={() => scrollToTime(0)} aria-label="Back to start">
          <i /> NTS
        </button>
        <p className="hud-scene" key={active}>
          <span>{SCENES[active].no}</span> {SCENES[active].title}
        </p>
        <button className="hud-contact" onClick={() => setContactOpen(true)}>
          Contact
        </button>
      </header>
      <nav className="rail" aria-label="Journey">
        <div className="rail-line">
          <div ref={bar} className="rail-fill" />
        </div>
        <ul>
          {SCENES.map((s, i) => (
            <li key={s.id}>
              <button className={i === active ? 'on' : ''} onClick={() => scrollToTime(s.at)} aria-label={`${s.no} ${s.title}`}>
                <span>{s.title}</span>
                <i />
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
