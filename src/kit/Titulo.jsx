import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { tema, useUnidad } from './tema'
import { useAnimacion } from './animar'

// Título de entrada: las palabras aparecen una por una.
export const Titulo = ({ texto, antetitulo, posicion = 'centro' }) => {
  const frame = useCurrentFrame()
  const { fps, height } = useVideoConfig()
  const u = useUnidad()
  const palabras = texto.split(' ')
  const { entra, sale } = useAnimacion(6 + palabras.length * 3)
  // Se achica si hay una palabra muy larga, para que no se salga del cuadro
  const tamano = Math.min(108, 1200 / Math.max(...palabras.map((p) => p.length))) * u
  const sombra = `0 ${6 * u}px ${30 * u}px rgba(0,0,0,.55)`

  return (
    <AbsoluteFill
      style={{
        justifyContent: posicion === 'arriba' ? 'flex-start' : 'center',
        alignItems: 'center',
        paddingTop: posicion === 'arriba' ? height * 0.14 : 0,
        paddingLeft: 80 * u,
        paddingRight: 80 * u,
        fontFamily: tema.fuente,
        textAlign: 'center',
        opacity: sale,
      }}
    >
      {antetitulo && (
        <div style={{ color: tema.acento, fontWeight: 800, fontSize: 40 * u, letterSpacing: 6 * u, textTransform: 'uppercase', marginBottom: 24 * u, textShadow: sombra }}>
          {antetitulo}
        </div>
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 26 * u }}>
        {palabras.map((palabra, i) => {
          const s = spring({ frame: frame - i * 3, fps, config: { damping: 14, stiffness: 140 } })
          return (
            <span
              key={i}
              style={{ color: tema.texto, fontWeight: 900, fontSize: tamano, lineHeight: 1.12, textTransform: 'uppercase', opacity: s, transform: `translateY(${(1 - s) * 60 * u}px)`, textShadow: sombra }}
            >
              {palabra}
            </span>
          )
        })}
      </div>
      <div style={{ width: 260 * u * entra, height: 14 * u, borderRadius: 7 * u, background: tema.principal, marginTop: 36 * u }} />
    </AbsoluteFill>
  )
}
