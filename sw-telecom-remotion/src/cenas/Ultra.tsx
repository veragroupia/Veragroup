import React from 'react';
import {cores} from '../theme';
import {ancora, pal} from '../lib/tempo';
import {css, largura} from '../lib/medir';
import {gerador, mola, prog, saiForte} from '../lib/util';
import {Linha} from '../componentes/Texto';
import {Icone} from '../componentes/Icones';
import type {CenaProps} from './tipos';

const r = gerador(5);
const RISCOS = Array.from({length: 30}, () => ({x: r() * 2600, y: 260 + r() * 1300, w: 240 + r() * 600, h: 2 + r() * 5, op: 0.15 + r() * 0.35, v: 0.7 + r() * 0.6}));

/** "Ultra rápida, e sem pegadinha no contrato." */
export const Ultra: React.FC<CenaProps> = ({rel}) => {
  const rapido = 1 - saiForte(prog(rel, 228, 245));
  const deslocamento = 55 * (rel - 200) + 50 * Math.min(rel - 200, 30);
  const tag = 'COBRANÇA FIXA';
  const tTag = rel - (ancora('pegadinha') + 20);
  const tipoTag = {peso: 800, wdth: 110, esp: 0.08};
  const wTag = largura(tag, tipoTag, 44);
  const vTag = mola(tTag, 12, 0.55);
  return (
    <>
      {RISCOS.map((q, i) => {
        const x = ((((q.x - deslocamento * q.v) % 2600) + 2600) % 2600) - 760;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: q.y,
              width: q.w,
              height: q.h,
              borderRadius: q.h,
              opacity: q.op * (0.35 + 0.65 * rapido),
              background: `linear-gradient(90deg, rgba(210,245,140,0) 0%, rgba(210,245,140,1) 70%, rgba(255,255,255,0) 100%)`,
            }}
          />
        );
      })}
      <Linha rel={rel} y={600} max={270} entrada="estica" palavras={[{t: 'ULTRA', f: pal('ultra', 0)}]} sai={224} />
      <Linha rel={rel} y={850} max={270} entrada="estica" palavras={[{t: 'RÁPIDA', f: pal('ultra', 1), cor: cores.verde, brilho: true}]} sai={225} />
      {rel >= 232 ? (
        <>
          <Icone nome="contrato" cx={540} cy={470} larg={200} desenho={saiForte(prog(rel, 232, 244))} escala={0.9 + 0.1 * mola(rel - 232, 14, 0.6)} espessura={8} />
          {rel >= ancora('pegadinha') + 10 ? (
            <Icone nome="check" cx={640} cy={580} larg={110} desenho={saiForte(prog(rel, ancora('pegadinha') + 10, ancora('pegadinha') + 18))} brilho={Math.exp(-Math.max(0, rel - ancora('pegadinha') - 18) / 6)} fundo={cores.preto} espessura={9} />
          ) : null}
        </>
      ) : null}
      <Linha rel={rel} y={740} max={110} palavras={[{t: 'E', f: pal('pegadinha', 0)}, {t: 'SEM', f: pal('pegadinha', 1), cor: cores.verde, brilho: true}]} />
      <Linha rel={rel} y={890} max={200} entrada="impacto" palavras={[{t: 'PEGADINHA', f: pal('pegadinha', 2)}]} />
      <Linha rel={rel} y={1035} max={96} tipo={{peso: 800, wdth: 105}} palavras={[{t: 'NO', f: pal('pegadinha', 3)}, {t: 'CONTRATO.', f: pal('pegadinha', 4)}]} />
      {tTag >= 0 ? (
        <div
          style={{
            position: 'absolute',
            left: 540 - (wTag + 80) / 2,
            top: 1340 - 40,
            width: wTag + 80,
            height: 80,
            borderRadius: 40,
            border: `3px solid ${cores.verde}`,
            background: 'rgba(10,12,13,0.85)',
            boxShadow: `0 0 30px rgba(140,198,63,0.35)`,
            opacity: prog(tTag, 0, 3),
            transform: `scale(${0.7 + 0.3 * vTag})`,
          }}
        >
          <div style={{...css(tipoTag, 44), position: 'absolute', left: 40, top: 18, color: cores.branco}}>{tag}</div>
        </div>
      ) : null}
    </>
  );
};
