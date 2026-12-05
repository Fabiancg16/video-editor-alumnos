import { spring, useCurrentFrame, useVideoConfig } from 'remotion'
import { tema, useUnidad } from './tema'

// Agrupa las palabras en frases cortas: corta por cantidad, largo, pausa o punto.
const agrupar = (palabras, maximo) => {
  const grupos = []
  let grupo = []
  for (const p of palabras) {
    const previa = grupo[grupo.length - 1]
    const largo = grupo.reduce((n, x) => n + x.w.length + 1, 0) + p.w.length
    if (previa && (grupo.length >= maximo || largo > 22 || p.s - previa.e > 0.6 || /[.?!…]$/.test(previa.w))) {
      grupos.push(grupo)
      grupo = []
    }
    grupo.push(p)
  }
  if (grupo.length) grupos.push(grupo)
  return grupos
}

// Subtítulos que resaltan la palabra que se está diciendo.
// datos: el transcript.json que genera transcribe.py
// desde: el mismo startFrom (en cuadros) que se le puso al video
export const Subtitulos = ({ datos, desde = 0, palabrasPorFrase = 4, abajo = 0.31 }) => {
  const frame = useCurrentFrame()
  const { fps, height } = useVideoConfig()
  const u = useUnidad()
  const t = (frame + desde) / fps
  const palabras = datos
    .flatMap((segmento) => segmento.words)
    .map((p) => ({ ...p, w: p.w.trim() }))
    .filter((p) => p.w)
  const grupos = agrupar(palabras, palabrasPorFrase)
  // La frase se queda hasta medio segundo después, o hasta que empiece la siguiente
  const i = grupos.findIndex((g, n) => {
    const fin = Math.min(g[g.length - 1].e + 0.5, grupos[n + 1]?.[0].s ?? Infinity)
    return t >= g[0].s && t < fin
  })
  if (i < 0) return null
  const grupo = grupos[i]
  // Se achica si hay una palabra muy larga, para que no toque los bordes
  const tamano = Math.min(76, 1250 / Math.max(...grupo.map((p) => p.w.length))) * u
  const entra = spring({ frame: frame + desde - Math.round(grupo[0].s * fps), fps, config: { damping: 14, stiffness: 180 } })

  return (
    <div
      style={{ position: 'absolute', left: 80 * u, right: 80 * u, bottom: height * abajo, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 22 * u, rowGap: 8 * u, fontFamily: tema.fuente, transform: `scale(${0.85 + 0.15 * entra})` }}
    >
      {grupo.map((p, n) => {
        // La palabra sigue resaltada hasta que empieza la siguiente
        const activa = t >= p.s && t < (grupo[n + 1]?.s ?? Infinity)
        return (
          <span
            key={n}
            style={{ color: activa ? tema.acento : tema.texto, fontWeight: 900, fontSize: tamano, lineHeight: 1.2, textTransform: 'uppercase', WebkitTextStroke: `${12 * u}px #000`, paintOrder: 'stroke fill' }}
          >
            {p.w}
          </span>
        )
      })}
    </div>
  )
}
