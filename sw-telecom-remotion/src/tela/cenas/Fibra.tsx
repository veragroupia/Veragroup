import React from 'react';
import {AbsoluteFill} from 'remotion';
import {pal as dita} from '../../lib/tempo';
import {prog, saiForte} from '../../lib/util';
import {Pilha} from '../tipo';
import {Bolhas, fora} from '../elementos';
import type {CenaProps} from './tipos';
import {saida} from '../transicoes';

/** "É fibra óptica": três fios de luz atravessam a tela, com pulsos correndo neles. */
export const SAI = saida('fibra', 99);
const onda = (y0: number, amp: number, fase: number, r: number) => {
  let d = '';
  for (let i = 0; i <= 40; i++) {
    const x = -60 + (1120 * i) / 40;
    const y = y0 + amp * Math.sin(i * 0.32 + fase + r * 0.06);
    d += `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
  }
  return d;
};

export const Fibra: React.FC<CenaProps> = ({r, pal}) => {
  const desenho = saiForte(prog(r, 75, 95));
  const u = fora(r, SAI);
  const fios = [
    {y: 1090, a: 60, fase: 0, esp: 10, op: 1},
    {y: 1150, a: 44, fase: 1.4, esp: 5, op: 0.55},
    {y: 1030, a: 50, fase: 2.6, esp: 4, op: 0.4},
  ];
  return (
    <AbsoluteFill>
      <Bolhas f={r} cor={pal.bolha} entra={70} itens={[{x: 950, y: 150, r: 230}, {x: 760, y: 40, r: 90}, {x: 60, y: 1500, r: 220}]} />
      <svg width={1000} height={1560} style={{position: 'absolute', inset: 0, opacity: 1 - u}}>
        {fios.map((fio, i) => {
          const d = onda(fio.y, fio.a, fio.fase, r);
          return (
            <g key={i}>
              <path d={d} pathLength={1} fill="none" stroke={pal.destaque} strokeOpacity={0.18 * fio.op} strokeWidth={fio.esp * 5} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - desenho} />
              <path d={d} pathLength={1} fill="none" stroke={pal.destaque} strokeOpacity={fio.op} strokeWidth={fio.esp} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - desenho} />
              {/* pulsos de luz correndo no fio */}
              <path
                d={d}
                pathLength={1}
                fill="none"
                stroke="#FFFFFF"
                strokeOpacity={0.9 * fio.op * desenho}
                strokeWidth={fio.esp * 0.8}
                strokeLinecap="round"
                strokeDasharray="0.06 0.24"
                strokeDashoffset={-r * 0.03 - i * 0.1}
              />
            </g>
          );
        })}
      </svg>
      <Pilha
        r={r}
        cy={560}
        pal={pal}
        sai={SAI}
        linhas={[
          {p: [{t: 'É', f: dita('jogo', 0), tam: 130, cor: 'apoio'}, {t: 'fibra', f: dita('jogo', 1), tam: 270, cor: 'destaque', ent: 'zoom'}], al: 'esq'},
          {p: [{t: 'óptica', f: dita('jogo', 2), tam: 270, ent: 'dir'}], al: 'dir'},
        ]}
      />
    </AbsoluteFill>
  );
};
