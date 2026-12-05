import { useVideoConfig } from 'remotion'
import { tema, useUnidad } from './tema'
import { useAnimacion } from './animar'

// Rótulo inferior con nombre y cargo.
export const Rotulo = ({ nombre, cargo, abajo }) => {
  const { width, height } = useVideoConfig()
  // Por debajo de los subtítulos, para que no se pisen
  const base = abajo ?? (height > width ? 0.2 : 0.08)
  const u = useUnidad()
  const { entra, sale } = useAnimacion()
  const { entra: segunda } = useAnimacion(5)
  const visible = Math.min(entra, sale)

  return (
    <div
      style={{ position: 'absolute', left: 60 * u, bottom: height * base, maxWidth: '82%', fontFamily: tema.fuente, transform: `translateX(${(1 - visible) * -110}%)`, opacity: sale }}
    >
      <div style={{ background: tema.fondo, color: tema.texto, borderLeft: `${14 * u}px solid ${tema.principal}`, padding: `${20 * u}px ${36 * u}px`, fontWeight: 800, fontSize: 52 * u }}>
        {nombre}
      </div>
      {cargo && (
        <div style={{ display: 'inline-block', background: tema.principal, color: tema.texto, padding: `${12 * u}px ${36 * u}px`, fontWeight: 600, fontSize: 34 * u, opacity: segunda, transform: `translateY(${(1 - segunda) * -30 * u}px)` }}>
          {cargo}
        </div>
      )}
    </div>
  )
}
