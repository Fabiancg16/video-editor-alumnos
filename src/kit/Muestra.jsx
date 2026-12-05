import { AbsoluteFill, Sequence } from 'remotion'
import { BarraProgreso, Cierre, Cifra, Rotulo, Subtitulos, tema, Titulo, Transicion, useUnidad } from './index'

// Video de ejemplo con todas las piezas del kit. Los textos son de relleno.
const frase = 'Así se ven los subtítulos animados. Cada palabra se resalta cuando se dice.'
const ejemplo = [
  { words: frase.split(' ').map((w, i) => ({ w: ` ${w}`, s: 0.4 + i * 0.32, e: 0.4 + i * 0.32 + 0.28 })) },
]

const Fondo = ({ aviso }) => {
  const u = useUnidad()
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, #334155, ${tema.fondo})`, justifyContent: 'center', alignItems: 'center' }}>
      {aviso && (
        <div style={{ marginBottom: 300 * u, border: `${4 * u}px dashed #94a3b8`, borderRadius: 24 * u, padding: `${40 * u}px ${60 * u}px`, color: '#94a3b8', fontFamily: tema.fuente, fontWeight: 600, fontSize: 40 * u }}>
          Aquí va tu video
        </div>
      )}
    </AbsoluteFill>
  )
}

export const MuestraKit = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={90}>
      <Fondo />
      <Titulo antetitulo="Muestra del kit" texto="Tus videos con movimiento" />
    </Sequence>

    <Sequence from={90} durationInFrames={165}>
      <Fondo aviso />
      <Sequence durationInFrames={105}>
        <Rotulo nombre="Nombre Apellido" cargo="Cargo o profesión" />
      </Sequence>
      <Subtitulos datos={ejemplo} />
    </Sequence>

    <Sequence from={255} durationInFrames={75}>
      <Fondo />
      <Cifra valor={1500} prefijo="+" etiqueta="cifra de ejemplo" />
    </Sequence>

    <Sequence from={330} durationInFrames={90}>
      <Fondo />
      <Cierre titulo="¿Quieres uno así?" boton="Escríbenos" cuenta="@tucuenta" />
    </Sequence>

    <Sequence from={80} durationInFrames={20}>
      <Transicion />
    </Sequence>
    <Sequence from={245} durationInFrames={20}>
      <Transicion />
    </Sequence>

    <BarraProgreso />
  </AbsoluteFill>
)
