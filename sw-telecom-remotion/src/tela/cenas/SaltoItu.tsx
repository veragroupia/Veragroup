import React from 'react';
import {AbsoluteFill} from 'remotion';
import {pal as dita} from '../../lib/tempo';
import {mola, prog} from '../../lib/util';
import {Pilha} from '../tipo';
import {Bolhas, Pilula, Selo, Traco, desde, fora} from '../elementos';
import {useAnuncio} from '../../lib/tempo';
import type {CenaProps} from './tipos';
import {saida} from '../transicoes';

/** "Em Salto e Itu": um anel em volta do sinal; os pinos das duas cidades caem nele. */
export const SAI = saida('saltoItu', 296);
const C = {x: 500, y: 900};
const R = 290;

export const SaltoItu: React.FC<CenaProps> = ({r, pal}) => {
  const {props} = useAnuncio();
  const [c1, c2] = props.cidades;
  const anel = prog(r, 274, 290);
  const u = fora(r, SAI);
  const pinos = [
    {ang: -150, f: dita('saltoItu', 1), nome: c1, dx: -10},
    {ang: -30, f: dita('saltoItu', 3), nome: c2, dx: 10},
  ];
  return (
    <AbsoluteFill>
      <Bolhas f={r} cor={pal.bolha} entra={268} itens={[{x: 70, y: 1450, r: 260}, {x: 260, y: 1560, r: 110}, {x: 980, y: 120, r: 170}]} />
      <Pilha
        r={r}
        cy={330}
        pal={pal}
        sai={SAI}
        linhas={[
          {
            p: [
              {t: 'Em', f: dita('saltoItu', 0), tam: 120, cor: 'apoio'},
              {t: c1, f: dita('saltoItu', 1), tam: 150, cor: 'destaque', ent: 'zoom'},
              {t: 'e', f: dita('saltoItu', 2), tam: 120, cor: 'apoio'},
              {t: c2, f: dita('saltoItu', 3), tam: 150, cor: 'destaque', ent: 'zoom'},
            ],
          },
        ]}
      />
      <svg width={1000} height={1560} style={{position: 'absolute', inset: 0, opacity: 1 - u}}>
        <g transform={`rotate(${-90 + r * 0.8} ${C.x} ${C.y})`}>
          <circle cx={C.x} cy={C.y} r={R} fill="none" stroke={pal.tinta} strokeOpacity={0.25} strokeWidth={4} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - anel} />
          <circle cx={C.x} cy={C.y} r={R - 70} fill="none" stroke={pal.tinta} strokeOpacity={0.12} strokeWidth={3} pathLength={1} strokeDasharray="0.02 0.03" />
          {[40, 160, 250].map((g) => (
            <circle key={g} cx={C.x + R * Math.cos((g * Math.PI) / 180)} cy={C.y + R * Math.sin((g * Math.PI) / 180)} r={9 * anel} fill={pal.destaque} />
          ))}
        </g>
      </svg>
      <Selo r={r} f={276} cx={C.x} cy={C.y} R={130} icone="sinal" cor={pal.tinta} corIcone={pal.bolha} sai={SAI} />
      {pinos.map((p) => {
        const t = desde(r, p.f);
        if (t < 0) return null;
        const m = mola(t, 12, 0.45);
        const a = (p.ang * Math.PI) / 180;
        const x = C.x + R * Math.cos(a);
        const y = C.y + R * Math.sin(a);
        return (
          <React.Fragment key={p.nome}>
            <div style={{position: 'absolute', inset: 0, transform: `translateY(${-(1 - m) * 220}px)`, opacity: prog(t, 0, 3) * (1 - u)}}>
              <Traco nome="pino" cx={x} cy={y - 60} larg={92} desenho={1} cor={pal.tinta} esp={7} preencher={pal.destaque} />
            </div>
            <Pilula r={r} f={p.f + 3} cx={x + p.dx} cy={y + 70} texto={p.nome} tam={50} pal={pal} sai={SAI} />
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
