import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import type {Props} from '../schema';
import {Contexto, t0De} from '../lib/tempo';
import {PortaoDeFontes} from '../lib/fontes';
import {Guias} from '../componentes/Guias';
import {roteiro} from './roteiro';
import {PALETAS} from './paleta';
import {FiltrosMovimento} from './tipo';
import {camadasEm} from './transicoes';
import {ALTURA, ESCALA, LARGURA, SOBE, TH, TW} from './quadro';

/**
 * O anúncio em tela cheia: cenas curtas que se alternam (claro, escuro, verde),
 * ligadas por chicotes para cima, para baixo e para os lados, com o quadro sempre em movimento.
 */
export const Anuncio: React.FC<Props & {semAudio?: boolean}> = ({semAudio, ...props}) => {
  const frame = useCurrentFrame();
  const v = props.variante;
  const t0 = t0De(v);
  const cenas = useMemo(() => roteiro(v), [v]);
  const camadas = camadasEm(cenas, frame);
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {semAudio ? null : <Audio src={staticFile(`audio/master-${v.toLowerCase()}.wav`)} />}
      <Contexto.Provider value={{variante: v, t0, props}}>
        <PortaoDeFontes>
          <FiltrosMovimento />
          {camadas.map((cm) => {
            const pal = PALETAS[cm.c.fundo];
            return (
              <AbsoluteFill key={cm.c.id} style={{transform: cm.tf, filter: cm.filtro, opacity: cm.op}}>
                {/* o fundo passa um pouco das bordas para a deriva não mostrar o vazio */}
                <div style={{position: 'absolute', inset: -90, background: pal.fundo}} />
                <div
                  style={{
                    position: 'absolute',
                    left: (LARGURA - TW) / 2,
                    top: (ALTURA - TH) / 2 - SOBE * ESCALA,
                    width: TW,
                    height: TH,
                    transform: `scale(${ESCALA})`,
                  }}
                >
                  <AbsoluteFill style={{transform: cm.tfConteudo, filter: cm.filtroConteudo}}>
                    <cm.c.C r={frame - cm.c.base} pal={pal} />
                  </AbsoluteFill>
                </div>
              </AbsoluteFill>
            );
          })}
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
