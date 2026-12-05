import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'

// entra: 0 → 1 con rebote suave desde el cuadro `retraso`
// sale: 1 → 0 en los últimos cuadros de la <Sequence> que contiene el elemento
export const useAnimacion = (retraso = 0) => {
  const frame = useCurrentFrame()
  const { fps, durationInFrames } = useVideoConfig()
  const entra = spring({ frame: frame - retraso, fps, config: { damping: 15, stiffness: 130 } })
  const sale = interpolate(frame, [durationInFrames - 8, durationInFrames - 1], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  return { entra, sale }
}
