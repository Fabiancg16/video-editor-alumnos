import { AbsoluteFill, Composition } from 'remotion'
import { MuestraKit } from './kit/Muestra'

const Vacio = () => <AbsoluteFill style={{ backgroundColor: '#000' }} />

export const RemotionRoot = () => (
  <>
    <Composition id="Nuevo" component={Vacio} durationInFrames={300} fps={30} width={1080} height={1920} />
    <Composition id="MuestraKit" component={MuestraKit} durationInFrames={420} fps={30} width={1080} height={1920} />
  </>
)
