import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import type {Props} from '../schema';
import {Contexto, t0De} from '../lib/tempo';
import {PortaoDeFontes} from '../lib/fontes';
import {Guias} from '../componentes/Guias';
import {FiltrosMovimento} from './tipo';
import {Camada} from './Camada';
import {ativasEm, corrente} from './corrente';
import {ALTURA, LARGURA} from './quadro';

/**
 * O anúncio em tela cheia, sem troca de tela: uma câmera que anda por mundos contínuos,
 * e cada mundo nasce de dentro de um elemento do anterior (ver corrente.ts).
 */
export const Anuncio: React.FC<Props & {semAudio?: boolean}> = ({semAudio, ...props}) => {
  const frame = useCurrentFrame();
  const v = props.variante;
  const t0 = t0De(v);
  const regioes = useMemo(() => corrente(v, props), [v, props]);
  const r = frame - t0;
  const ativas = ativasEm(regioes, r);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {semAudio ? null : <Audio src={staticFile(`audio/master-${v.toLowerCase()}.wav`)} />}
      <Contexto.Provider value={{variante: v, t0, props}}>
        <PortaoDeFontes>
          <FiltrosMovimento />
          {ativas.map((a) => (
            <Camada key={a.reg.id} reg={a.reg} r={r} recorte={a.recorte} desvio={a.desvio} />
          ))}
          {/* granulação leve, só textura */}
          <Img
            src={staticFile(`sala/grao-${Math.floor(frame) % 8}.png`)}
            style={{position: 'absolute', inset: 0, width: LARGURA, height: ALTURA, mixBlendMode: 'overlay', opacity: 0.1}}
          />
          {props.guias ? <Guias /> : null}
        </PortaoDeFontes>
      </Contexto.Provider>
    </AbsoluteFill>
  );
};
