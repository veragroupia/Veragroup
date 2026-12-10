import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {Audio} from '@remotion/media';
import {HtmlInCanvasMotionBlur} from '@remotion/motion-blur';
import {cores} from './theme';
import type {Props} from './schema';
import {Contexto, T, t0De} from './lib/tempo';
import {amostras} from './lib/camera';
import {PortaoDeFontes} from './lib/fontes';
import {Mundo} from './Mundo';
import {GanchoACongelado} from './cenas/GanchoA';
import {Pos} from './componentes/Pos';
import {Guias} from './componentes/Guias';

export const Anuncio: React.FC<Props & {semAudio?: boolean}> = ({semAudio, ...props}) => {
  const frame = useCurrentFrame();
  const v = props.variante;
  const t0 = t0De(v);
  const rel = frame - t0;
  const congelado = v === 'A' && frame >= T.ganchoA.congela && frame < T.ganchoA.corte;
  const n = congelado ? 1 : rel < 0 ? 10 : amostras(rel);
  return (
    <AbsoluteFill style={{background: cores.preto}}>
      {semAudio ? null : <Audio src={staticFile(`audio/master-${v.toLowerCase()}.wav`)} />}
      <Contexto.Provider value={{variante: v, t0, props}}>
        <PortaoDeFontes>
          <AbsoluteFill>
            <HtmlInCanvasMotionBlur width={1080} height={1920} samples={n} shutterAngle={180}>
              <Mundo />
            </HtmlInCanvasMotionBlur>
          </AbsoluteFill>
          {v === 'A' ? <GanchoACongelado /> : null}
          <Pos rel={rel} frame={frame} />
          {props.guias ? <Guias /> : null}
        </PortaoDeFontes>
      </Contexto.Provider>
    </AbsoluteFill>
  );
};
