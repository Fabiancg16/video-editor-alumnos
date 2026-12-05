import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion'
import { tema, useUnidad } from './tema'
import { useAnimacion } from './animar'

// Pantalla final con llamado a la acción.
export const Cierre = ({ titulo, boton, cuenta }) => {
  const frame = useCurrentFrame()
  const u = useUnidad()
  const { entra: uno } = useAnimacion()
  const { entra: dos } = useAnimacion(8)
  const { entra: tres } = useAnimacion(16)
  const fondo = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: 'clamp' })
  // Latido suave del botón
  const latido = 1 + 0.035 * Math.sin(frame / 5)

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 90 * u, textAlign: 'center', fontFamily: tema.fuente }}>
      <AbsoluteFill style={{ background: tema.fondo, opacity: fondo }} />
      <div style={{ position: 'relative', color: tema.texto, fontWeight: 900, fontSize: 90 * u, lineHeight: 1.15, opacity: uno, transform: `translateY(${(1 - uno) * 60 * u}px)` }}>
        {titulo}
      </div>
      {boton && (
        <div style={{ position: 'relative', marginTop: 70 * u, background: tema.acento, color: tema.fondo, fontWeight: 800, fontSize: 52 * u, padding: `${32 * u}px ${70 * u}px`, borderRadius: 100 * u, transform: `scale(${dos * latido})` }}>
          {boton}
        </div>
      )}
      {cuenta && (
        <div style={{ position: 'relative', marginTop: 60 * u, color: tema.principal, fontWeight: 800, fontSize: 46 * u, opacity: tres }}>{cuenta}</div>
      )}
    </AbsoluteFill>
  )
}
