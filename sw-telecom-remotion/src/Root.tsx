import React from 'react';
import {Composition} from 'remotion';
import {Anuncio} from './tela/Anuncio';
import {esquema, padrao, type Props} from './schema';
import {T, totalDe} from './lib/tempo';

const metadados = ({props}: {props: Props}) => ({durationInFrames: totalDe(props.variante)});

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="SwTelecomReels"
      component={Anuncio}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={T.totalA}
      schema={esquema}
      defaultProps={{...padrao, variante: 'A' as const}}
      calculateMetadata={metadados}
    />
    <Composition
      id="SwTelecomGanchoB"
      component={Anuncio}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={T.totalB}
      schema={esquema}
      defaultProps={{...padrao, variante: 'B' as const}}
      calculateMetadata={metadados}
    />
  </>
);
