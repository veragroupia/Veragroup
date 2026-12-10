import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {cores} from './theme';
import {useAnuncio} from './lib/tempo';
import {CORTE_FINAL, ESTACOES, camera, transformMundo, visivel} from './lib/camera';
import {Feixe} from './componentes/Feixe';
import {Fundo, Perto} from './componentes/Fundo';
import {GanchoA} from './cenas/GanchoA';
import {GanchoB} from './cenas/GanchoB';
import {Marca} from './cenas/Marca';
import {Jogo, NaoParaHud, Serie, Video} from './cenas/NaoPara';
import {Ultra} from './cenas/Ultra';
import {Regiao} from './cenas/Regiao';
import {Oferta} from './cenas/Oferta';
import {Preco} from './cenas/Preco';
import {Cta} from './cenas/Cta';
import {Final} from './cenas/Final';
import type {CenaProps} from './cenas/tipos';

const CENAS: React.FC<CenaProps>[] = [Marca, Jogo, Serie, Video, Ultra, Regiao, Oferta, Preco, Cta, Final];

/**
 * Tudo que se move e recebe motion blur. Antes do T0 é o gancho (em tela);
 * do T0 em diante, o mundo visto pela câmera, em três planos de paralaxe:
 * partículas e fios ao fundo, feixe e textos no meio, bokeh na frente.
 */
export const Mundo: React.FC = () => {
  const frame = useCurrentFrame();
  const {t0, variante, props} = useAnuncio();
  const rel = frame - t0;
  if (rel < 0) return variante === 'A' ? <GanchoA /> : <GanchoB />;
  const c = camera(rel);
  const fim = ESTACOES[ESTACOES.length - 1];
  return (
    <AbsoluteFill style={{background: cores.preto, overflow: 'hidden'}}>
      <Fundo c={c} rel={rel} />
      {rel >= CORTE_FINAL - 1 ? (
        <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: transformMundo(c)}}>
          <div style={{position: 'absolute', left: fim.x - 1600, top: fim.y - 2200, width: 3200, height: 4400, background: cores.offWhite}} />
        </div>
      ) : null}
      <Feixe c={c} rel={rel} />
      <div style={{position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: transformMundo(c)}}>
        {ESTACOES.map((e, i) => {
          if (!visivel(i, rel)) return null;
          const Cena = CENAS[i];
          return (
            <div key={e.id} style={{position: 'absolute', left: e.x - 540, top: e.y - 960, width: 1080, height: 1920}}>
              <Cena rel={rel} props={props} />
            </div>
          );
        })}
      </div>
      <NaoParaHud rel={rel} />
      <Perto c={c} rel={rel} />
    </AbsoluteFill>
  );
};
