import { useFrame } from '@react-three/fiber'
import type { RefObject } from 'react'
import type { Object3D } from 'three'
import { S } from '../state'

/** Hides a whole scene outside its slice of the timeline so it costs nothing to render. */
export function useRangeVisible(ref: RefObject<Object3D | null>, from: number, to: number) {
  useFrame(() => {
    if (ref.current) ref.current.visible = S.p > from && S.p < to
  })
}

export const inRange = (from: number, to: number) => S.p > from && S.p < to
