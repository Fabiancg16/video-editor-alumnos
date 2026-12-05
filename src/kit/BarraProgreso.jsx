import { useCurrentFrame, useVideoConfig } from 'remotion'
import { tema, useUnidad } from './tema'

// Barra que avanza con el video. Va fuera de cualquier <Sequence> para medir el video completo.
export const BarraProgreso = ({ posicion = 'arriba' }) => {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()
  const u = useUnidad()

  return (
    <div style={{ position: 'absolute', left: 0, [posicion === 'abajo' ? 'bottom' : 'top']: 0, width: '100%', height: 14 * u, background: 'rgba(255,255,255,.2)' }}>
      <div style={{ width: `${(frame / Math.max(1, durationInFrames - 1)) * 100}%`, height: '100%', background: tema.acento }} />
    </div>
  )
}
