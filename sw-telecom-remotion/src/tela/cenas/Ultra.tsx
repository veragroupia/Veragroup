import React from 'react';
import {AbsoluteFill} from 'remotion';
import {pal as dita} from '../../lib/tempo';
import {acaso, prog} from '../../lib/util';
import {Pilha} from '../tipo';
import {fora} from '../elementos';
import type {CenaProps} from './tipos';
import {saida} from '../transicoes';

/** "Ultra rápida": a tela vira um túnel de riscos de velocidade; "rápida" entra inclinada. */
export const SAI = saida('ultra', 226);
export const Ultra: React.FC<CenaProps> = ({r, pal}) => {
  const u = fora(r, SAI);
  const riscos = Array.from({length: 16}, (_, i) => {
    const y = 120 + acaso(i * 3.1) * 1320;
    const v = 70 + 60 * acaso(i * 7.7);
    const comp = 220 + 380 * acaso(i * 1.3);
    const x = 1100 - ((r - 204) * v + acaso(i * 9.1) * 1400) % 1700;
    return {y, x, comp, esp: 3 + 7 * acaso(i * 4.4), verde: i % 3 !== 0};
  });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: prog(r, 204, 207) * (1 - u), filter: 'url(#mbx-8)'}}>
        {riscos.map((k, i) => (
          <div
            key={i}
            style={{position: 'absolute', left: k.x, top: k.y, width: k.comp, height: k.esp, borderRadius: k.esp, background: k.verde ? pal.destaque : pal.tinta, opacity: k.verde ? 0.55 : 0.18}}
          />
        ))}
      </AbsoluteFill>
      <Pilha
        r={r}
        cy={760}
        pal={pal}
        sai={SAI}
        linhas={[
          {p: [{t: 'Ultra', f: dita('ultra', 0), tam: 290, ent: 'dir'}], al: 'esq'},
          {p: [{t: 'rápida', f: dita('ultra', 1), tam: 290, cor: 'destaque', ent: 'dir', inclina: 10}], al: 'dir'},
        ]}
      />
    </AbsoluteFill>
  );
};
