import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { lazy, Suspense, useLayoutEffect, useRef } from 'react'
import { buildTimeline } from '../experience/timeline'
import { initScroll } from '../scroll'
import { ContactModal } from './ContactModal'
import { Cursor } from './Cursor'
import { Hud } from './Hud'
import { Loader } from './Loader'
import { Overlay } from './Overlay'

const Experience = lazy(() => import('../experience/Experience'))
const finePointer = typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches

export function Stage() {
  const root = useRef<HTMLDivElement>(null)
  const scroller = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    const stop = initScroll()
    const ctx = gsap.context(() => {
      buildTimeline(root.current!, scroller.current!)
    }, root)
    ScrollTrigger.refresh()
    return () => {
      ctx.revert()
      stop()
    }
  }, [])

  return (
    <div ref={root}>
      <div ref={scroller} className="scroll-space" aria-hidden="true" />
      <div className="stage-fixed" aria-hidden="true">
        <Suspense fallback={null}>
          <Experience />
        </Suspense>
      </div>
      <Overlay />
      <Hud />
      {finePointer && <Cursor />}
      <ContactModal />
      <Loader />
    </div>
  )
}
