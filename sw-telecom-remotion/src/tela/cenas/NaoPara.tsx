import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ancora, pal as dita} from '../../lib/tempo';
import {prog} from '../../lib/util';
import {Pilha} from '../tipo';
import {Bolhas, Etiqueta, Selo, fora} from '../elementos';
import type {CenaProps} from './tipos';
import {saida} from '../transicoes';

/**
 * "...que não para no jogo, não para na série, não para no vídeo."
 * O título fica; no centro, um selo com ícone que troca a cada item (jogo, série, vídeo),
 * com a etiqueta embaixo. Cada "não para" dá um soco no título.
 */
export const SAI = saida('naoPara', 198);
const ITENS = [
  {seg: 'jogo', icone: 'jogo' as const, rotulo: 'no jogo', pal: 6},
  {seg: 'serie', icone: 'serie' as const, rotulo: 'na série', pal: 2},
  {seg: 'video', icone: 'video' as const, rotulo: 'no vídeo', pal: 2},
];

export const NaoPara: React.FC<CenaProps> = ({r, pal}) => {
  const socos = [dita('jogo', 4), dita('serie', 0), dita('video', 0)];
  const soco = socos.reduce((a, s) => a + 0.07 * Math.sin(Math.PI * prog(r, s - 2, s + 6)), 0);
  const u = fora(r, SAI);
  // anel que gira em volta do selo
  const anel = prog(r, 108, 122);
  return (
    <AbsoluteFill>
      <Bolhas f={r} cor={pal.bolha} op={0.2} entra={100} itens={[{x: 980, y: 1400, r: 240}, {x: 20, y: 200, r: 160}]} />
      <AbsoluteFill style={{transform: `translate(0px, 360px) scale(${1 + soco}) translate(0px, -360px)`}}>
        <Pilha
          r={r}
          cy={360}
          pal={pal}
          sai={SAI}
          linhas={[
            {p: [{t: 'que', f: 104, tam: 100, cor: 'apoio'}], al: 'esq', dx: 20},
            {p: [{t: 'não', f: 105, tam: 200}, {t: 'para', f: dita('jogo', 5), tam: 200, cor: 'destaque', ent: 'dir'}]},
          ]}
        />
      </AbsoluteFill>
      <svg width={1000} height={1560} style={{position: 'absolute', inset: 0, opacity: anel * (1 - u)}}>
        <g transform={`rotate(${r * 1.2} 500 860)`}>
          <circle cx={500} cy={860} r={300} fill="none" stroke={pal.apoio} strokeOpacity={0.35} strokeWidth={3} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - anel} />
          {[0, 120, 240].map((g) => (
            <circle key={g} cx={500 + 300 * Math.cos((g * Math.PI) / 180)} cy={860 + 300 * Math.sin((g * Math.PI) / 180)} r={11} fill={pal.destaque} />
          ))}
        </g>
      </svg>
      {ITENS.map((it, i) => {
        const prox = ITENS[i + 1];
        const fim = prox ? ancora(prox.seg) - 4 : SAI;
        const ini = ancora(it.seg);
        const rot = dita(it.seg, it.pal) - 1;
        return (
          <React.Fragment key={it.seg}>
            <Selo r={r} f={ini} cx={500} cy={860} R={190} icone={it.icone} cor={pal.destaque} corIcone="#0B0D0F" sai={fim} />
            <Etiqueta r={r} f={Math.min(rot, ini)} cx={500} cy={1210} texto={it.rotulo} tam={96} fundo="#FFFFFF" cor="#0B0D0F" rot={i % 2 ? 2.5 : -2.5} sai={prox ? dita(prox.seg, 0) : SAI} />
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
