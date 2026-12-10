import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ancora, pal as dita} from '../../lib/tempo';
import {prog} from '../../lib/util';
import {Pilha} from '../tipo';
import {Bolhas, Girando, Rabisco, desde, fora} from '../elementos';
import type {CenaProps} from './tipos';
import {saida} from '../transicoes';

/** "Isso não acontece." O "não" bate, a tela treme e o spinner é riscado. */
export const SAI = saida('naoAcontece', 67);
export const NaoAcontece: React.FC<CenaProps> = ({r, pal}) => {
  const a = ancora('naoAcontece');
  const t = r - a;
  const tremor = t >= 0 ? 16 * Math.exp(-t / 4) * Math.sin(t * 2.6) : 0;
  const u = fora(r, SAI);
  return (
    <AbsoluteFill style={{transform: `translate(${tremor}px, ${tremor * 0.4}px)`}}>
      <Bolhas f={r} cor={pal.bolha} op={0.22} entra={36} itens={[{x: 960, y: 1460, r: 260}, {x: 40, y: 120, r: 180}]} />
      <Pilha
        r={r}
        cy={640}
        pal={pal}
        sai={SAI}
        linhas={[
          {p: [{t: 'Isso', f: dita('naoAcontece', 0), tam: 120, cor: 'apoio'}], al: 'esq', dx: 30},
          {p: [{t: 'não', f: a, tam: 360, cor: 'destaque', ent: 'zoom'}]},
          {p: [{t: 'acontece.', f: dita('naoAcontece', 2), tam: 130, ent: 'dir'}], al: 'dir', dx: -20},
        ]}
      />
      {desde(r, 42) >= 0 && u < 1 ? (
        <AbsoluteFill style={{opacity: prog(r, 40, 44) * (1 - u)}}>
          <Girando f={r} cx={500} cy={1210} R={62} cor={pal.apoio} op={0.8 * (1 - 0.5 * prog(r, a, a + 6))} />
        </AbsoluteFill>
      ) : null}
      <Rabisco r={r} f={a + 2} d="M0,0 L170,150" x={415} y={1135} cor={pal.destaque} esp={14} dur={5} sai={SAI} />
    </AbsoluteFill>
  );
};
