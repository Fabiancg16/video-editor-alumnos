import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion'
import { tema } from './tema'

// Cortina de color que tapa un corte. La pantalla queda cubierta justo a la mitad:
// <Sequence from={corte - 10} durationInFrames={20}><Transicion /></Sequence>
export const Transicion = () => {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()
  const mitad = durationInFrames / 2
  const posicion = (retraso) =>
    frame < mitad
      ? interpolate(frame, [retraso, mitad], [-100, 0], { easing: Easing.out(Easing.cubic), extrapolateLeft: 'clamp' })
      : interpolate(frame, [mitad, durationInFrames - retraso], [0, 100], { easing: Easing.in(Easing.cubic), extrapolateRight: 'clamp' })

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: tema.acento, transform: `translateX(${posicion(0)}%)` }} />
      <AbsoluteFill style={{ background: tema.principal, transform: `translateX(${posicion(2)}%)` }} />
    </AbsoluteFill>
  )
}
