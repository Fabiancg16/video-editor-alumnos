import { AbsoluteFill, Composition } from 'remotion'

const Vacio = () => <AbsoluteFill style={{ backgroundColor: '#000' }} />

export const RemotionRoot = () => (
  <Composition id="Nuevo" component={Vacio} durationInFrames={300} fps={30} width={1080} height={1920} />
)
