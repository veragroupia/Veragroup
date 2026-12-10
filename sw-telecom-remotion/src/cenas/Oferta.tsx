import React from 'react';
import {cores} from '../theme';
import {ancora, pal} from '../lib/tempo';
import {css, largura} from '../lib/medir';
import {mola, prog, saiForte} from '../lib/util';
import {Apoio, Linha} from '../componentes/Texto';
import {Odometro} from '../componentes/Odometro';
import type {CenaProps} from './tipos';

const Chip: React.FC<{rel: number; f: number; texto: string; y: number; lado: number}> = ({rel, f, texto, y, lado}) => {
  const t = rel - (f - 2);
  if (t < 0) return null;
  const tipo = {peso: 800, wdth: 108, esp: 0.04};
  const tam = 42;
  const w = largura(texto, tipo, tam) + 76;
  const v = mola(t, 12, 0.55);
  return (
    <div
      style={{
        position: 'absolute',
        left: 540 - w / 2,
        top: y - 37,
        width: w,
        height: 74,
        borderRadius: 37,
        border: `3px solid ${cores.verde}`,
        background: 'rgba(22,25,27,0.92)',
        boxShadow: `0 0 ${18 + 30 * Math.exp(-t / 5)}px rgba(140,198,63,${0.25 + 0.4 * Math.exp(-t / 5)})`,
        opacity: prog(t, 0, 3),
        transform: `translateX(${(1 - v) * 320 * lado}px)`,
      }}
    >
      <div style={{...css(tipo, tam), position: 'absolute', left: 38, top: 16, color: cores.branco}}>{texto}</div>
    </div>
  );
};

/** "E o combo mais pedido tem 350 mega, com Telecine e Universal Plus." */
export const Oferta: React.FC<CenaProps> = ({rel, props}) => {
  const {plano} = props;
  // cada coluna gira sozinha e pousa numa sílaba: "trezentos", "cinquenta", "mega"
  const alvo = String(plano.velocidade).split('').map(Number);
  const pousos = [pal('mega', 3) - 1, pal('mega', 4) - 2, ancora('mega')];
  const giroIni = pal('mega', 1) - 2;
  const colunas = alvo.map((d, i) => d + 10 * (2 + i) * (1 - saiForte(prog(rel, giroIni, pousos[Math.min(i, pousos.length - 1)]))));
  const tSelo = rel - (pal('combo', 3) - 2);
  const tipoSelo = {peso: 900, wdth: 104, esp: 0.02};
  const wSelo = largura(plano.selo.toUpperCase(), tipoSelo, 50) + 72;
  const vSelo = mola(tSelo, 10, 0.42);
  const pousou = rel >= ancora('mega') ? Math.exp(-(rel - ancora('mega')) / 6) : 0;
  return (
    <>
      <Apoio texto={plano.nome} rel={rel} f={ancora('combo')} y={314} tam={34} peso={700} esp={0.16} maiusculas />
      <Linha rel={rel} y={430} max={150} palavras={[{t: 'O', f: pal('combo', 1)}, {t: 'COMBO', f: pal('combo', 2)}]} />
      {plano.mostrarSelo ? (
        tSelo >= 0 ? (
          <div
            style={{
              position: 'absolute',
              left: 540 - wSelo / 2,
              top: 560 - 44,
              width: wSelo,
              height: 88,
              borderRadius: 44,
              background: cores.verde,
              boxShadow: `0 0 ${30 + 50 * Math.exp(-tSelo / 5)}px rgba(140,198,63,0.55)`,
              opacity: prog(tSelo, 0, 2),
              transform: `rotate(-4deg) scale(${1 + 0.9 * (1 - vSelo)})`,
            }}
          >
            <div style={{...css(tipoSelo, 50), position: 'absolute', left: 36, top: 20, color: cores.preto}}>{plano.selo.toUpperCase()}</div>
          </div>
        ) : null
      ) : (
        <Linha rel={rel} y={560} max={110} palavras={[{t: 'MAIS', f: pal('combo', 3), cor: cores.verde, brilho: true}, {t: 'PEDIDO', f: pal('combo', 4), cor: cores.verde, brilho: true}]} />
      )}
      <Linha rel={rel} y={658} tam={40} tipo={{peso: 700, wdth: 112, esp: 0.08}} cor={cores.cinza} palavras={[{t: 'TEM', f: pal('mega', 0)}]} />
      {rel >= pal('mega', 1) - 3 ? (
        <div style={{position: 'absolute', inset: 0, opacity: prog(rel, pal('mega', 1) - 3, pal('mega', 1)), transform: `scale(${1 + 0.07 * pousou})`, transformOrigin: '540px 800px'}}>
          <Odometro pos={colunas} cx={540} y={800} tam={260} brilho={pousou > 0.02} cor={cores.branco} />
        </div>
      ) : null}
      <Linha rel={rel} y={968} max={150} entrada="impacto" palavras={[{t: plano.unidade.toUpperCase(), f: ancora('mega'), cor: cores.verde, brilho: true}]} />
      <Linha rel={rel} y={1112} tam={36} tipo={{peso: 700, wdth: 112, esp: 0.1}} cor={cores.cinza} palavras={[{t: 'COM', f: pal('canais', 0)}]} />
      {plano.inclusos.map((txt, i) => (
        <Chip key={i} rel={rel} f={[pal('canais', 1), pal('canais', 3), pal('canais', 4) + 9][i]} texto={txt.toUpperCase()} y={1180 + i * 90} lado={i % 2 ? 1 : -1} />
      ))}
    </>
  );
};
