import { Preload } from '@react-three/drei'
import { lazy, Suspense } from 'react'
import { Atmosphere } from './shared/Atmosphere'
import { CameraRig } from './shared/CameraRig'
import { Lighting } from './shared/Lighting'
import { Nebulae } from './shared/Nebulae'
import { PostFX } from './shared/PostFX'
import { Stars } from './shared/Stars'
import { Monolith } from './scenes/Monolith'

// Heavy scenes are split into their own chunks and loaded after the first frame.
const DigitalMind = lazy(() => import('./scenes/DigitalMind').then((m) => ({ default: m.DigitalMind })))
const Skills = lazy(() => import('./scenes/Skills').then((m) => ({ default: m.Skills })))
const ProjectMotifs = lazy(() => import('./scenes/ProjectMotifs').then((m) => ({ default: m.ProjectMotifs })))
const Bridge = lazy(() => import('./scenes/Bridge').then((m) => ({ default: m.Bridge })))
const Portal = lazy(() => import('./scenes/Portal').then((m) => ({ default: m.Portal })))

export function World() {
  return (
    <>
      <Atmosphere />
      <CameraRig />
      <Lighting />
      <Stars />
      <Nebulae />
      <Monolith />
      <Suspense fallback={null}>
        <DigitalMind />
        <Skills />
        <ProjectMotifs />
        <Bridge />
        <Portal />
        <Preload all />
      </Suspense>
      <PostFX />
    </>
  )
}
