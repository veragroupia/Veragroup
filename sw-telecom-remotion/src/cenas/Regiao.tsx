import React from 'react';
import {cores} from '../theme';
import {ancora, pal} from '../lib/tempo';
import {mola, prog, saiForte} from '../lib/util';
import {Linha} from '../componentes/Texto';
import {Icone} from '../componentes/Icones';
import {Odometro} from '../componentes/Odometro';
import type {CenaProps} from './tipos';

const Y_FEIXE = 920;

const Pino: React.FC<{rel: number; x: number; f: number; nome: string}> = ({rel, x, f, nome}) => {
  const t = rel - (f - 2);
  if (t < 0) return null;
  const v = mola(t, 14, 0.5);
  const queda = (1 - v) * -300;
  const onda = prog(t, 4, 24);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: x - 170,
          top: Y_FEIXE - 50,
          width: 340,
          height: 100,
          borderRadius: '50%',
          border: `4px solid ${cores.verdeLuz}`,
          opacity: (1 - onda) * 0.8 * (t >= 4 ? 1 : 0),
          transform: `scale(${0.1 + 0.9 * saiForte(onda)})`,
        }}
      />
      <Icone nome="pino" cx={x} cy={Y_FEIXE - 74 + queda} larg={110} desenho={saiForte(prog(t, 0, 8))} brilho={t >= 4 ? Math.exp(-(t - 4) / 6) : 0} espessura={8} />
      <div
        style={{
          position: 'absolute',
          left: x - 200,
          width: 400,
          top: Y_FEIXE + 44,
          textAlign: 'center',
          fontFamily: 'Inter, sans-serif',
          fontWeight: 700,
          fontSize: 34,
          letterSpacing: '0.14em',
          color: cores.cinza,
          opacity: prog(t, 6, 12),
        }}
      >
        {nome.toUpperCase()}
      </div>
    </>
  );
};

/** "Em Salto e Itu, desde 2003." */
export const Regiao: React.FC<CenaProps> = ({rel, props}) => {
  const [c1, c2] = props.cidades;
  const ano = String(props.desde).split('').map(Number);
  const pousos = [pal('desde', 1), pal('desde', 1) + 4, pal('desde', 2), pal('desde', 4)];
  const ini = pal('desde', 0) + 1;
  const pos = ano.map((d, i) => d + 10 * (2 + i) * (1 - saiForte(prog(rel, ini, pousos[i] ?? pousos[3]))));
  return (
    <>
      <Linha
        rel={rel}
        y={430}
        max={150}
        palavras={[
          {t: 'EM', f: pal('saltoItu', 0)},
          {t: c1.toUpperCase(), f: pal('saltoItu', 1), cor: cores.verde, brilho: true},
          {t: 'E', f: pal('saltoItu', 2)},
          {t: c2.toUpperCase(), f: pal('saltoItu', 3), cor: cores.verde, brilho: true},
        ]}
      />
      <Pino rel={rel} x={330} f={pal('saltoItu', 1)} nome={c1} />
      <Pino rel={rel} x={750} f={pal('saltoItu', 3)} nome={c2} />
      <Linha rel={rel} y={1150} tam={70} tipo={{peso: 700, wdth: 112, esp: 0.08}} cor={cores.cinza} palavras={[{t: 'DESDE', f: pal('desde', 0)}]} />
      {rel >= ini - 1 ? (
        <div style={{position: 'absolute', inset: 0, opacity: prog(rel, ini - 1, ini + 2), transform: `scale(${1 + 0.06 * Math.exp(-Math.max(0, rel - ancora('desde')) / 5)})`, transformOrigin: '540px 1320px'}}>
          <Odometro pos={pos} cx={540} y={1320} tam={230} cor={cores.verde} brilho />
        </div>
      ) : null}
    </>
  );
};
