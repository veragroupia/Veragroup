import React, {useMemo} from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import type {Props} from '../schema';
import {Contexto, t0De, totalDe} from '../lib/tempo';
import {PortaoDeFontes} from '../lib/fontes';
import {Guias} from '../componentes/Guias';
import {Sala} from './Sala';
import {planos, pose} from './camera';
import {cenaEm, roteiro} from './roteiro';
import {PALETAS} from './paleta';
import {FiltrosMovimento} from './tipo';

/** O anúncio: cenas que se alternam numa tela filmada num quarto escuro. */
export const Anuncio: React.FC<Props & {semAudio?: boolean}> = ({semAudio, ...props}) => {
  const frame = useCurrentFrame();
  const v = props.variante;
  const t0 = t0De(v);
  const total = totalDe(v);
  const cenas = useMemo(() => roteiro(v), [v]);
  const ps = useMemo(() => planos(v), [v]);
  const c = cenaEm(cenas, frame);
  const pal = PALETAS[c.fundo];
  const po = pose(ps, frame, total);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {semAudio ? null : <Audio src={staticFile(`audio/master-${v.toLowerCase()}.wav`)} />}
      <Contexto.Provider value={{variante: v, t0, props}}>
        <PortaoDeFontes>
          <FiltrosMovimento />
          <Sala f={frame} pose={po} fundo={c.fundo}>
            <AbsoluteFill style={{background: pal.fundo}} />
            <c.C r={frame - c.base} pal={pal} />
          </Sala>
          {props.guias ? <Guias /> : null}
        </PortaoDeFontes>
      </Contexto.Provider>
    </AbsoluteFill>
  );
};
