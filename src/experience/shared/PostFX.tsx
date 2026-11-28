import { useFrame } from '@react-three/fiber'
import { Bloom, ChromaticAberration, EffectComposer, Noise, ToneMapping, Vignette } from '@react-three/postprocessing'
import { BlendFunction, type BloomEffect, ToneMappingMode } from 'postprocessing'
import { useRef } from 'react'
import { Vector2 } from 'three'
import { S, useUI } from '../state'

/** Bloom is what turns emissive orange into light. Intensity spikes on the core flash and portal ignition. */
export function PostFX() {
  const tier = useUI((s) => s.tier)
  const bloom = useRef<BloomEffect>(null)
  const ca = useRef<{ offset: Vector2 } | null>(null)

  useFrame(() => {
    if (bloom.current) bloom.current.intensity = (tier === 'high' ? 1.05 : 0.9) + S.flash * 2.6 + Math.sin(Math.PI * S.burst) * 1.3
    if (ca.current) {
      const o = 0.0004 + S.warp * 0.0035 + S.flash * 0.004
      ca.current.offset.set(o, o)
    }
  })

  if (tier === 'low') {
    return (
      <EffectComposer multisampling={0} enableNormalPass={false}>
        <Bloom ref={bloom} intensity={0.9} luminanceThreshold={0.9} luminanceSmoothing={0.2} mipmapBlur radius={0.7} levels={5} />
        <Vignette eskil={false} offset={0.2} darkness={0.9} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    )
  }
  return (
    <EffectComposer multisampling={4} enableNormalPass={false}>
      <Bloom ref={bloom} intensity={1.05} luminanceThreshold={0.85} luminanceSmoothing={0.25} mipmapBlur radius={0.78} levels={7} />
      <ChromaticAberration ref={ca as never} offset={new Vector2(0.0004, 0.0004)} radialModulation modulationOffset={0.3} />
      <Vignette eskil={false} offset={0.22} darkness={0.9} />
      <Noise opacity={0.055} blendFunction={BlendFunction.SOFT_LIGHT} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  )
}
