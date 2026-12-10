import React from 'react';
import {cores} from '../theme';
import {ancora, pal} from '../lib/tempo';
import {mola, prog, saiForte} from '../lib/util';
import {Linha} from '../componentes/Texto';
import {Icone, ICONES} from '../componentes/Icones';
import type {CenaProps} from './tipos';

/**
 * "É fibra óptica que não para no jogo. Não para na série. Não para no vídeo."
 * "NÃO PARA" fica preso na tela (HUD) enquanto a câmera chicoteia por baixo
 * entre três estações, cada uma com um ícone genérico atravessado pelo feixe.
 */
const IconeQueChega: React.FC<{rel: number; nome: keyof typeof ICONES; de: number; chega: number; larg: number}> = ({rel, nome, de, chega, larg}) => {
  const desenho = saiForte(prog(rel, de, chega - 1));
  const brilho = rel >= chega ? Math.exp(-(rel - chega) / 5) : 0;
  const esc = 0.86 + 0.14 * mola(rel - de, 16, 0.6) + 0.08 * brilho;
  if (rel < de) return null;
  return <Icone nome={nome} cx={540} cy={970} larg={larg} desenho={desenho} brilho={brilho} escala={esc} espessura={8} />;
};

export const Jogo: React.FC<CenaProps> = ({rel}) => (
  <>
    <Linha
      rel={rel}
      y={470}
      max={130}
      palavras={[
        {t: 'É', f: pal('jogo', 0)},
        {t: 'FIBRA', f: pal('jogo', 1), cor: cores.verde, brilho: true},
        {t: 'ÓPTICA', f: pal('jogo', 2), cor: cores.verde, brilho: true},
      ]}
      sai={pal('jogo', 3) - 3}
    />
    <IconeQueChega rel={rel} nome="jogo" de={pal('jogo', 4)} chega={ancora('jogo')} larg={400} />
    <Linha rel={rel} y={1290} max={170} palavras={[{t: 'NO', f: pal('jogo', 6)}, {t: 'JOGO', f: pal('jogo', 7)}]} />
  </>
);

export const Serie: React.FC<CenaProps> = ({rel}) => (
  <>
    <IconeQueChega rel={rel} nome="serie" de={pal('serie', 0) + 2} chega={ancora('serie')} larg={380} />
    <Linha rel={rel} y={1290} max={170} palavras={[{t: 'NA', f: pal('serie', 2)}, {t: 'SÉRIE', f: pal('serie', 3)}]} />
  </>
);

export const Video: React.FC<CenaProps> = ({rel}) => (
  <>
    <IconeQueChega rel={rel} nome="video" de={pal('video', 0) + 2} chega={ancora('video')} larg={300} />
    <Linha rel={rel} y={1290} max={170} palavras={[{t: 'NO', f: pal('video', 2)}, {t: 'VÍDEO', f: pal('video', 3)}]} />
  </>
);

/** "NÃO PARA" fixo na tela, pulsando a cada vez que é dito de novo. */
export const NaoParaHud: React.FC<{rel: number}> = ({rel}) => {
  const ini = pal('jogo', 3);
  const fim = 207;
  if (rel < ini - 3 || rel > fim) return null;
  let pulso = 0;
  for (const q of [pal('serie', 0), pal('serie', 1), pal('video', 0), pal('video', 1)]) {
    if (rel >= q - 2) pulso += Math.exp(-(rel - q + 2) / 4) * 0.5;
  }
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + 0.07 * pulso})`, transformOrigin: '540px 470px'}}>
      <Linha rel={rel} y={330} tam={58} tipo={{peso: 700, wdth: 112, esp: 0.06}} cor={cores.cinza} palavras={[{t: 'QUE', f: ini}]} sai={TROCA_SERIE - 1} />
      <Linha
        rel={rel}
        y={470}
        max={220}
        palavras={[
          {t: 'NÃO', f: pal('jogo', 4), cor: cores.verde, brilho: true},
          {t: 'PARA', f: pal('jogo', 5), cor: cores.verde, brilho: true},
        ]}
        sai={fim - 8}
      />
    </div>
  );
};
const TROCA_SERIE = 127;
