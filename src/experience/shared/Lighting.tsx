import { Environment, Lightformer } from '@react-three/drei'

/** Procedural studio environment — no HDR downloads. Gives the black metal something to reflect. */
export function Lighting() {
  return (
    <>
      <ambientLight intensity={0.12} />
      <Environment resolution={256} frames={1} environmentIntensity={0.85}>
        <color attach="background" args={['#000000']} />
        <Lightformer form="rect" intensity={5} color="#ff6a1a" position={[-9, 1, 3]} rotation-y={Math.PI / 2} scale={[24, 3, 1]} />
        <Lightformer form="rect" intensity={4} color="#3d7bff" position={[9, 2, 2]} rotation-y={-Math.PI / 2} scale={[24, 2.4, 1]} />
        <Lightformer form="rect" intensity={2.6} color="#ffffff" position={[0, 9, 0]} rotation-x={Math.PI / 2} scale={[22, 7, 1]} />
        <Lightformer form="rect" intensity={3.2} color="#ff5a0a" position={[0, -8, -2]} rotation-x={-Math.PI / 2} scale={[22, 3, 1]} />
        <Lightformer form="circle" intensity={3} color="#ffd9b0" position={[0, 1, -9]} scale={6} />
        <Lightformer form="ring" intensity={4} color="#ffffff" position={[0, 0, 10]} scale={5} />
      </Environment>
    </>
  )
}
