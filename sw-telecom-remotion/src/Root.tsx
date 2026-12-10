import React from 'react';
import {Composition, Freeze, Still} from 'remotion';
import {Anuncio} from './Anuncio';
import {esquema, padrao, type Props} from './schema';
import {T, totalDe} from './lib/tempo';
import {ancora} from './lib/tempo';

const metadados = ({props}: {props: Props}) => ({durationInFrames: totalDe(props.variante)});

/** Capa: o quadro do preço, já assentado. */
const Capa: React.FC<Props> = (props) => (
  <Freeze frame={T.ganchoA.duracao + ancora('preco') + 40}>
    <Anuncio {...props} variante="A" semAudio />
  </Freeze>
);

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
    <Still id="Capa" component={Capa} width={1080} height={1920} schema={esquema} defaultProps={{...padrao}} />
  </>
);
