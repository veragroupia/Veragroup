import React from 'react';
import {cores} from '../theme';
import {pal, seg} from '../lib/tempo';
import {limitar, prog, saiForte} from '../lib/util';
import {Linha} from '../componentes/Texto';
import type {CenaProps} from './tipos';

/** "Com a SW Telecom, isso não acontece." O feixe acaba de acender. */
export const Marca: React.FC<CenaProps> = ({rel}) => {
  const w = seg('swTelecom').palavras;
  const nao = pal('naoAcontece', 1);
  // o spinner riscado: "isso" (o travamento) "não acontece"
  const giro = rel * 9;
  const risco = saiForte(prog(rel, nao - 1, nao + 6));
  const some = saiForte(prog(rel, 60, 67));
  const op = prog(rel, pal('naoAcontece', 0) - 2, pal('naoAcontece', 0) + 3) * (1 - some);
  return (
    <>
      <Linha rel={rel} y={560} max={84} tipo={{peso: 700, wdth: 112, esp: 0.04}} cor={cores.cinza} palavras={[{t: 'COM A', f: w[0].f}]} sai={37} />
      <Linha rel={rel} y={730} max={200} palavras={[{t: 'SW', f: w[2].f, cor: cores.verde, brilho: true}, {t: 'TELECOM', f: w[4].f}]} sai={38} />
      <Linha rel={rel} y={520} max={92} tipo={{peso: 700, wdth: 112, esp: 0.04}} cor={cores.cinza} palavras={[{t: 'ISSO', f: pal('naoAcontece', 0)}]} />
      <Linha rel={rel} y={735} max={340} entrada="impacto" palavras={[{t: 'NÃO', f: nao, cor: cores.verde, brilho: true}]} />
      <Linha rel={rel} y={935} max={150} palavras={[{t: 'ACONTECE.', f: pal('naoAcontece', 2)}]} />
      {op > 0 ? (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: op}}>
          <g transform={`translate(540 1330) scale(${1 - 0.4 * some})`}>
            <circle r={52} fill="none" stroke={cores.chumbo} strokeWidth={10} />
            <circle r={52} fill="none" stroke={cores.cinza} strokeWidth={10} strokeLinecap="round" strokeDasharray="230 400" transform={`rotate(${giro})`} />
            <line x1={-74} y1={74} x2={-74 + 148 * risco} y2={74 - 148 * risco} stroke={cores.verde} strokeWidth={12} strokeLinecap="round" style={{filter: `drop-shadow(0 0 12px ${cores.verde})`}} opacity={limitar(risco * 4, 0, 1)} />
          </g>
        </svg>
      ) : null}
    </>
  );
};
