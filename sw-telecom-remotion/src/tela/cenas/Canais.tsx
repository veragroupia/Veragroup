import React from 'react';
import {AbsoluteFill} from 'remotion';
import {pal as dita, useAnuncio} from '../../lib/tempo';
import {prog} from '../../lib/util';
import {Pilha} from '../tipo';
import {Bolhas, Pilula, Selo, fora} from '../elementos';
import type {CenaProps} from './tipos';
import {saida} from '../transicoes';

/** "Com Telecine e Universal+": o que vem junto entra em órbita em volta da TV. */
export const SAI = saida('canais', 473);
const C = {x: 500, y: 880};
const R = 310;

export const Canais: React.FC<CenaProps> = ({r, pal}) => {
  const {props} = useAnuncio();
  const inc = props.plano.inclusos;
  const anel = prog(r, 425, 440);
  const u = fora(r, SAI);
  const posicoes = [
    {ang: -140, f: dita('canais', 1)},
    {ang: -40, f: dita('canais', 3)},
    {ang: 90, f: dita('canais', 4) + 2},
  ];
  return (
    <AbsoluteFill>
      <Bolhas f={r} cor={pal.bolha} entra={420} itens={[{x: 960, y: 1450, r: 270}, {x: 40, y: 1250, r: 140}, {x: 900, y: 80, r: 160}]} />
      <Pilha r={r} cy={330} pal={pal} sai={SAI} linhas={[{p: [{t: 'Com', f: dita('canais', 0), tam: 140, cor: 'apoio'}]}]} />
      <svg width={1000} height={1560} style={{position: 'absolute', inset: 0, opacity: 1 - u}}>
        <g transform={`rotate(${-90 - r * 0.9} ${C.x} ${C.y})`}>
          <circle cx={C.x} cy={C.y} r={R} fill="none" stroke={pal.tinta} strokeOpacity={0.25} strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - anel} />
          {[20, 200].map((g) => (
            <circle key={g} cx={C.x + R * Math.cos((g * Math.PI) / 180)} cy={C.y + R * Math.sin((g * Math.PI) / 180)} r={9 * anel} fill={pal.destaque} />
          ))}
        </g>
      </svg>
      <Selo r={r} f={dita('canais', 0) + 2} cx={C.x} cy={C.y} R={175} icone="serie" cor={pal.tinta} corIcone={pal.bolha} sai={SAI} />
      {inc.map((txt, i) => {
        const p = posicoes[i];
        if (!p) return null;
        const a = (p.ang * Math.PI) / 180;
        return <Pilula key={txt} r={r} f={p.f} cx={C.x + R * Math.cos(a)} cy={C.y + R * Math.sin(a)} texto={txt} tam={i === 2 ? 54 : 66} pal={pal} sai={SAI} cheia={i < 2} />;
      })}
    </AbsoluteFill>
  );
};
