import React from 'react';
import {AbsoluteFill, HtmlInCanvas} from 'remotion';
import {chromaticAberration} from '@remotion/effects/chromatic-aberration';
import {T} from '../../lib/tempo';
import {acaso, prog, saiForte} from '../../lib/util';
import {css, completo} from '../../lib/medir';
import {medirPilha, Pilha, PESADA, type LinhaDef} from '../tipo';
import {Bolhas, Girando, RABISCOS, Rabisco} from '../elementos';
import {PALETAS} from '../paleta';
import {ABAIXO, ACIMA, TH, TH_TOTAL, TW} from '../quadro';

const ALTO = Math.round(TH_TOTAL);
import type {CenaProps} from './tipos';

/**
 * Gancho A, "travamento falso", na tela filmada.
 * 0–1,4 s: um anúncio comum, já em movimento. 1,4 s: a tela congela (a câmera não),
 * a voz engasga e a imagem repete o mesmo trecho, com rasgos e separação RGB.
 * 2,4 s: corte seco, tela escura, "Travou, né?".
 */
const G = T.ganchoA;
const P = G.palavras;
const CLARO = PALETAS.claro;

const LINHAS: LinhaDef[] = [
  {p: [{t: 'Olha', f: -4, tam: 132}, {t: 'só', f: P[1].f, tam: 132}, {t: 'essa', f: P[2].f, tam: 132, ent: 'dir'}], al: 'esq', dx: 6},
  {p: [{t: 'oferta', f: P[3].f, tam: 300, cor: 'destaque', ent: 'zoom'}]},
  {p: [{t: 'de', f: P[4].f, tam: 132}, {t: 'internet', f: P[5].f, tam: 132, ent: 'dir'}], al: 'dir', dx: -6},
];
const CY = 740;
const ENTRE = 1.05;

/** O anúncio "normal", desenhado num quadro explícito para poder congelar. */
const Conteudo: React.FC<{r: number}> = ({r}) => {
  const OFERTA = medirPilha(LINHAS, 500, CY, ENTRE).palavras[3];
  return (
  <AbsoluteFill>
    {/* o fundo cobre o quadro inteiro, acima e abaixo da área de desenho */}
    <div style={{position: 'absolute', left: 0, right: 0, top: -ACIMA, bottom: -ABAIXO, background: CLARO.fundo}} />
    <Bolhas
      f={r}
      cor={CLARO.bolha}
      itens={[
        {x: 900, y: 170, r: 250},
        {x: 700, y: 40, r: 110},
        {x: 90, y: 1400, r: 290},
        {x: 300, y: 1530, r: 120},
      ]}
    />
    <AbsoluteFill style={{transform: `scale(${1 + 0.0012 * r}) rotate(${-0.02 * r}deg)`}}>
      <Pilha r={r} cy={CY} pal={CLARO} linhas={LINHAS} entrelinha={ENTRE} />
      <Rabisco r={r} f={P[3].f + 6} d={RABISCOS.sublinha(OFERTA.w * 0.82)} x={OFERTA.x + OFERTA.w * 0.09} y={OFERTA.base + 6} cor={CLARO.destaque} esp={11} dur={10} />
    </AbsoluteFill>
  </AbsoluteFill>
  );
};

const Congelado: React.FC<{f: number}> = ({f}) => {
  // durante o engasgo a imagem repete os últimos 2,7 quadros, no laço de 90 ms do áudio
  const laco = (G.fimGagueira - G.congela) / 6;
  const fz = f < G.fimGagueira ? G.congela - laco + ((f - G.congela) % laco) : G.congela;
  const k = Math.floor(f);
  const rasgo = f >= G.congela + 2 && acaso(k * 7.13) < 0.6;
  const ca = 3 + (rasgo ? 8 + 18 * acaso(k * 3.31) : 0) + 6 * prog(f, G.fimGagueira, G.corte);
  const n = 14;
  const bordas = [0];
  for (let i = 1; i < n; i++) bordas.push((i + (acaso(k * 1.7 + i) - 0.5) * 0.8) / n);
  bordas.push(1);
  const escuro = 0.55 * saiForte(prog(f, G.congela + 2, G.congela + 12));
  const tp = completo({familia: 'Inter', peso: 500});
  const pontos = Math.floor(f / 6) % 4;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, top: -ACIMA, width: TW, height: ALTO}}>
      <HtmlInCanvas width={TW} height={ALTO} effects={[chromaticAberration({amount: ca})]}>
        <AbsoluteFill style={{background: '#000'}}>
          {bordas.slice(0, -1).map((a, i) => {
            const b = bordas[i + 1];
            const desloca = rasgo && acaso(k * 13.7 + i * 2.1) < 0.4 ? (acaso(k * 5.3 + i * 3.7) - 0.5) * 160 : 0;
            return (
              <AbsoluteFill key={i} style={{clipPath: `inset(${(a * 100).toFixed(2)}% 0 ${(100 - b * 100).toFixed(2)}% 0)`, transform: `translateX(${desloca}px)`}}>
                <div style={{position: 'absolute', left: 0, top: ACIMA, width: TW, height: TH}}>
                  <Conteudo r={fz} />
                </div>
              </AbsoluteFill>
            );
          })}
          <AbsoluteFill style={{background: `rgba(10,12,13,${escuro})`}} />
        </AbsoluteFill>
      </HtmlInCanvas>
      </div>
      <Girando f={f} cx={TW / 2} cy={1130} cor="#FFFFFF" op={prog(f, G.congela + 3, G.congela + 7)} />
      <div style={{...css(tp, 40), position: 'absolute', top: 1220, width: TW, textAlign: 'center', color: '#E6E9EC', opacity: prog(f, G.congela + 6, G.congela + 10)}}>
        Carregando<span style={{display: 'inline-block', width: 50, textAlign: 'left'}}>{'.'.repeat(pontos)}</span>
      </div>
    </AbsoluteFill>
  );
};

export const GanchoA: React.FC<CenaProps> = ({r, pal}) => {
  if (r < G.congela) return <Conteudo r={r} />;
  if (r < G.corte) return <Congelado f={r} />;
  return (
    <AbsoluteFill style={{background: pal.fundo}}>
      <Pilha
        r={r}
        cy={740}
        pal={pal}
        linhas={[
          {p: [{t: 'Travou,', f: G.travou, tam: 150, ent: 'zoom', tipo: PESADA}]},
          {p: [{t: 'né?', f: G.ne, tam: 330, cor: 'destaque', ent: 'zoom'}]},
        ]}
      />
      {/* a partir de 10 quadros do fim o anel do portal (regioes/Gancho) toma o lugar */}
      {r < G.duracao - 10 ? <Girando f={G.corte} cx={TW / 2} cy={1180} cor={pal.apoio} op={0.5 * prog(r, G.corte, G.corte + 4)} /> : null}
    </AbsoluteFill>
  );
};
