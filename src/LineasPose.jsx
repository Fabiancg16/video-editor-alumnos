import { useCurrentFrame, useVideoConfig } from 'remotion'

// Dibuja las líneas y ángulos de pose.py sobre un video mostrado a pantalla completa con objectFit: 'cover'.
// datos: el JSON de pose.py · desde: el mismo startFrom que se le puso al video
export const LineasPose = ({ datos, desde = 0, color = '#0ea5e9', etiquetas = true }) => {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const cuadro = datos.cuadros[desde + frame]
  if (!cuadro) return null

  const escala = Math.max(width / datos.ancho, height / datos.alto)
  const dx = (width - datos.ancho * escala) / 2
  const dy = (height - datos.alto * escala) / 2
  const p = Object.fromEntries(
    Object.entries(cuadro.puntos).map(([n, [x, y]]) => [n, [x * escala + dx, y * escala + dy]]),
  )
  const medio = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const hombros = medio(p.hombroI, p.hombroD)
  const caderas = medio(p.caderaI, p.caderaD)

  const linea = (puntos, grosor, trazo = color) => (
    <polyline points={puntos.join(' ')} fill="none" stroke={trazo} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round" />
  )
  // Las etiquetas no se salen del cuadro
  const etiqueta = ([x, y], texto) => (
    <text x={Math.min(Math.max(x, texto.length * 14 + 20), width - texto.length * 14 - 20)} y={Math.min(Math.max(y, 50), height - 20)} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={42} fill="#fff" stroke="#0f172a" strokeWidth={10} paintOrder="stroke">
      {texto}
    </text>
  )

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} style={{ position: 'absolute', top: 0, left: 0 }}>
      {linea([p.caderaI, p.rodillaI, p.tobilloI], 14)}
      {linea([p.caderaD, p.rodillaD, p.tobilloD], 14)}
      {linea([p.caderaI, p.caderaD], 8)}
      {linea([p.hombroI, p.hombroD], 8)}
      {linea([caderas, hombros], 22, '#fff')}
      {linea([caderas, hombros], 12)}
      {Object.entries(p).map(([n, [x, y]]) => (
        <circle key={n} cx={x} cy={y} r={13} fill="#0f172a" stroke="#fff" strokeWidth={5} />
      ))}
      {etiquetas && (
        <>
          {etiqueta([hombros[0], hombros[1] - 50], `ESPALDA ${Math.round(cuadro.angulos.espalda)}°`)}
          {etiqueta([p.rodillaI[0] + 85, p.rodillaI[1] - 40], `${Math.round(cuadro.angulos.rodillaI)}°`)}
          {etiqueta([p.rodillaD[0] - 85, p.rodillaD[1] - 40], `${Math.round(cuadro.angulos.rodillaD)}°`)}
        </>
      )}
    </svg>
  )
}
