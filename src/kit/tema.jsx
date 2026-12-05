import { useVideoConfig } from 'remotion'
import { loadFont } from '@remotion/google-fonts/Montserrat'

const { fontFamily } = loadFont('normal', { weights: ['600', '800', '900'], subsets: ['latin', 'latin-ext'] })

// Colores y tipografía de todo el kit: para cambiar de marca, edita solo esto.
export const tema = {
  fondo: '#0f172a',
  principal: '#0ea5e9',
  acento: '#facc15',
  texto: '#ffffff',
  fuente: fontFamily,
}

// Unidad de tamaño: 1 = un píxel en un video de 1080 de lado corto
export const useUnidad = () => {
  const { width, height } = useVideoConfig()
  return Math.min(width, height) / 1080
}
