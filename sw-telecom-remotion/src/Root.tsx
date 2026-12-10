import {Composition} from 'remotion';
import {Sonda} from './_teste/Sonda';

export const RemotionRoot = () => (
  <>
    {['nada', 'efeitos', 'blur', 'leak', 'grao'].map((m) => (
      <Composition key={m} id={`Sonda-${m}`} component={Sonda} width={1080} height={1920} fps={30} durationInFrames={10} defaultProps={{modo: m}} />
    ))}
  </>
);
