import React from 'react';
import {cores} from '../theme';
import {CORTE_FINAL, type Cam, energia, fasePacotes, feixeY, inchaco, projetar} from '../lib/camera';

const PASSO = 16;
const PERIODO = 430;
const PACOTE = 70;

/** Caminho SVG (em px da tela) do trecho visível do feixe, e a abscissa de mundo onde ele começa. */
export const caminhoFeixe = (c: Cam, rel: number, p = 1, dy = 0, ondas = 1) => {
  const s = 1 + (c.s - 1) * p;
  const meia = 820 / Math.max(0.5, s);
  const cx = c.x * p;
  const X0 = Math.floor((cx - meia) / PASSO) * PASSO;
  let d = '';
  for (let X = X0; X <= cx + meia; X += PASSO) {
    const Y = (feixeY(X, rel) - c.y) * (p === 1 ? 1 : 0.6) + c.y * p + dy + (ondas !== 1 ? 26 * Math.sin(X / 380 + rel * 0.05 * ondas) : 0);
    const [sx, sy] = projetar(X, Y, c, p);
    d += `${d ? 'L' : 'M'}${sx.toFixed(1)},${sy.toFixed(1)}`;
  }
  return {d, X0, s};
};

/**
 * O fio condutor: um feixe de luz que atravessa todas as cenas e nunca para.
 * Camadas: halo largo, halo médio, núcleo, centro quente e pacotes de luz correndo.
 * No fim ele incha até cobrir a tela (clarão) e volta fino sobre o cartão claro.
 */
export const Feixe: React.FC<{c: Cam; rel: number}> = ({c, rel}) => {
  const E = energia(rel);
  const claro = rel >= CORTE_FINAL;
  const inch = inchaco(rel);
  const {d, X0, s} = caminhoFeixe(c, rel);
  const fase = fasePacotes(rel);
  const k = 1 + inch * 420;
  const off = (X0 - fase) * s;
  const camadas = claro
    ? [
        {w: 70, cor: cores.verde, op: 0.1},
        {w: 26, cor: cores.verde, op: 0.22},
        {w: 9, cor: cores.verde, op: 1},
        {w: 3, cor: cores.verdeLuz, op: 0.9},
      ]
    : [
        {w: 130 * (0.8 + 0.2 * E), cor: cores.verdeGlow, op: Math.min(0.3, 0.07 * E)},
        {w: 40, cor: cores.verde, op: Math.min(0.6, 0.2 * E)},
        {w: 10, cor: cores.verdeLuz, op: 0.95},
        {w: 3.5, cor: '#ffffff', op: 1},
      ];
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, mixBlendMode: claro ? 'normal' : 'screen', overflow: 'visible'}}>
      {camadas.map((l, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke={inch > 0.02 && i >= 2 ? '#ffffff' : l.cor}
          strokeOpacity={inch > 0.02 ? Math.max(l.op, inch) : l.op}
          strokeWidth={l.w * s * k}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      {inch < 0.5 ? (
        <>
          <path d={d} fill="none" stroke={claro ? cores.verde : cores.verde} strokeOpacity={claro ? 0.35 : 0.5} strokeWidth={26 * s} strokeLinecap="round" strokeDasharray={`${PACOTE * s} ${(PERIODO - PACOTE) * s}`} strokeDashoffset={off} />
          <path d={d} fill="none" stroke={claro ? cores.verdeEscuro : '#ffffff'} strokeWidth={7 * s} strokeLinecap="round" strokeDasharray={`${PACOTE * s} ${(PERIODO - PACOTE) * s}`} strokeDashoffset={off} />
        </>
      ) : null}
    </svg>
  );
};
