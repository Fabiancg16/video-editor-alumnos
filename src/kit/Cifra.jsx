import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion'
import { tema, useUnidad } from './tema'
import { useAnimacion } from './animar'

// Número que cuenta desde cero hasta el valor. Ej.: <Cifra valor={1500} prefijo="+" etiqueta="alumnos" />
export const Cifra = ({ valor, etiqueta, prefijo = '', sufijo = '', decimales = 0, segundos = 1.4 }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const u = useUnidad()
  const { entra, sale } = useAnimacion()
  const actual = interpolate(frame, [0, segundos * fps], [0, valor], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: 'clamp',
  })
  const formato = new Intl.NumberFormat('es-CO', { minimumFractionDigits: decimales, maximumFractionDigits: decimales })
  const numero = `${prefijo}${formato.format(actual)}${sufijo}`
  // Se achica si el número final es largo, para que no se salga del cuadro
  const letras = `${prefijo}${formato.format(valor)}${sufijo}`.length
  const tamano = Math.min(250, 1400 / letras) * u

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 80 * u, textAlign: 'center', fontFamily: tema.fuente, opacity: sale, transform: `scale(${0.7 + 0.3 * entra})` }}>
      <div style={{ color: tema.acento, fontWeight: 900, fontSize: tamano, lineHeight: 1.1, fontVariantNumeric: 'tabular-nums', textShadow: `0 ${8 * u}px ${40 * u}px rgba(0,0,0,.5)` }}>
        {numero}
      </div>
      {etiqueta && (
        <div style={{ color: tema.texto, fontWeight: 800, fontSize: 56 * u, marginTop: 24 * u, textTransform: 'uppercase' }}>{etiqueta}</div>
      )}
    </AbsoluteFill>
  )
}
