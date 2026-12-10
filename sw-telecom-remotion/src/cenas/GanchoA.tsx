import React from 'react';
import {AbsoluteFill, HtmlInCanvas, useCurrentFrame} from 'remotion';
import {chromaticAberration} from '@remotion/effects/chromatic-aberration';
import {cores} from '../theme';
import {T} from '../lib/tempo';
import {ESTACOES} from '../lib/camera';
import {acaso, prog, saiForte} from '../lib/util';
import {Linha} from '../componentes/Texto';
import {Carregando, Spinner} from '../componentes/Spinner';
import {FundoGancho} from './FundoGancho';

/**
 * Gancho A, "travamento falso".
 * 0–1,4 s: um anúncio comum, já em movimento e com texto legível desde o quadro 0.
 * 1,4 s: tudo congela; a voz engasga (6 x 90 ms) e a imagem repete o mesmo trecho; spinner,
 * "Carregando…", rasgos horizontais e separação RGB. 2,4 s: corte seco para o preto, "TRAVOU, NÉ?".
 * O spinner se desenrola e vira o feixe de fibra (match cut) no T0.
 */
const G = T.ganchoA;
export const Y_SPINNER = 960 + ESTACOES[0].b;
const P = G.palavras;

/** O "anúncio" antes de travar, desenhado num quadro explícito (para poder congelar). */
export const GanchoAConteudo: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: cores.preto, overflow: 'hidden'}}>
    <FundoGancho f={f} feixeY={Y_SPINNER} />
    <AbsoluteFill style={{transform: `scale(${1.02 + 0.0024 * f}) rotate(${-1.2 + 0.03 * f}deg) translateY(${-0.6 * f}px)`}}>
      <Linha rel={f} y={430} max={200} palavras={[{t: 'OLHA', f: -3}, {t: 'SÓ', f: P[1].f}]} />
      <Linha rel={f} y={640} max={200} palavras={[{t: 'ESSA', f: P[2].f}, {t: 'OFERTA', f: P[3].f, cor: cores.verde, brilho: true}]} />
      <Linha rel={f} y={850} max={200} palavras={[{t: 'DE', f: P[4].f}, {t: 'INTERNET', f: P[5].f}]} />
    </AbsoluteFill>
  </AbsoluteFill>
);

/** Parte com movimento (vai dentro do motion blur). */
export const GanchoA: React.FC = () => {
  const f = useCurrentFrame();
  if (f < G.congela) return <GanchoAConteudo f={f} />;
  if (f < G.corte) return null;
  return (
    <AbsoluteFill style={{background: cores.preto}}>
      <Linha rel={f} y={700} max={230} entrada="impacto" palavras={[{t: 'TRAVOU,', f: G.travou}]} sai={G.duracao - 7} />
      <Linha rel={f} y={910} max={230} entrada="impacto" palavras={[{t: 'NÉ?', f: G.ne, cor: cores.verde, brilho: true}]} sai={G.duracao - 6} />
      <Spinner f={f} cx={540} cy={Y_SPINNER} abre={G.duracao - 8} />
    </AbsoluteFill>
  );
};

/** Parte congelada, com rasgos e separação RGB (fica fora do motion blur). */
export const GanchoACongelado: React.FC = () => {
  const f = useCurrentFrame();
  if (f < G.congela || f >= G.corte) return null;
  // durante o engasgo, a imagem repete os últimos 2,7 quadros, no mesmo laço de 90 ms do áudio
  const laco = (G.fimGagueira - G.congela) / 6;
  const fz = f < G.fimGagueira ? G.congela - laco + ((f - G.congela) % laco) : G.congela;
  const k = Math.floor(f);
  const rasgo = f >= G.congela + 2 && acaso(k * 7.13) < 0.6;
  const ca = 4 + (rasgo ? 10 + 22 * acaso(k * 3.31) : 0) + 8 * prog(f, G.fimGagueira, G.corte);
  const n = 16;
  const bordas = [0];
  for (let i = 1; i < n; i++) bordas.push((i + (acaso(k * 1.7 + i) - 0.5) * 0.8) / n);
  bordas.push(1);
  const escuro = 0.62 * saiForte(prog(f, G.congela + 2, G.congela + 12));
  return (
    <AbsoluteFill>
      <HtmlInCanvas width={1080} height={1920} effects={[chromaticAberration({amount: ca})]}>
        <AbsoluteFill style={{background: cores.preto}}>
          {bordas.slice(0, -1).map((a, i) => {
            const b = bordas[i + 1];
            const desloca = rasgo && acaso(k * 13.7 + i * 2.1) < 0.4 ? (acaso(k * 5.3 + i * 3.7) - 0.5) * 180 : 0;
            return (
              <AbsoluteFill key={i} style={{clipPath: `inset(${(a * 100).toFixed(2)}% 0 ${(100 - b * 100).toFixed(2)}% 0)`, transform: `translateX(${desloca}px)`}}>
                <GanchoAConteudo f={fz} />
              </AbsoluteFill>
            );
          })}
          <AbsoluteFill style={{background: `rgba(0,0,0,${escuro})`}} />
        </AbsoluteFill>
      </HtmlInCanvas>
      <Spinner f={f} cx={540} cy={Y_SPINNER} abre={G.duracao - 8} opacidade={prog(f, G.congela + 3, G.congela + 7)} />
      <Carregando f={f} y={Y_SPINNER + 100} opacidade={prog(f, G.congela + 6, G.congela + 10)} />
    </AbsoluteFill>
  );
};
