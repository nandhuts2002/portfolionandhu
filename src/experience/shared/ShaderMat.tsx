import { useMemo } from 'react'
import { ShaderMaterial, type ShaderMaterialParameters } from 'three'

type Props = Omit<ShaderMaterialParameters, 'uniforms' | 'vertexShader' | 'fragmentShader'> & {
  uniforms: NonNullable<ShaderMaterialParameters['uniforms']>
  vertexShader: string
  fragmentShader: string
}

/**
 * A ShaderMaterial that keeps *your* uniforms object. (Passing `uniforms` as a JSX prop ends up
 * with the material holding a different copy, so per-frame updates would never reach the GPU.)
 */
export function ShaderMat({ uniforms, vertexShader, fragmentShader, ...rest }: Props) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const material = useMemo(() => new ShaderMaterial({ uniforms, vertexShader, fragmentShader, ...rest }), [uniforms, vertexShader, fragmentShader])
  return <primitive object={material} attach="material" />
}
