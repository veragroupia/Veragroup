import React from 'react';
import {cores} from '../theme';
import {entraSai, saiForte} from '../lib/util';

/**
 * O spinner de "carregando". Com `desenrola` de 0 a 1 ele se abre e vira uma reta:
 * é o match cut que transforma o travamento no feixe de fibra.
 */
export const Spinner: React.FC<{f: number; cx: number; cy: number; abre: number; opacidade?: number; R?: number}> = ({
  f,
  cx,
  cy,
  abre,
  opacidade = 1,
  R = 56,
}) => {
  // o giro está em fase: no quadro `abre` o meio do arco aponta para baixo, e o arco se abre em reta
  const DUR = 8;
  const desenrola = Math.min(1, Math.max(0, (f - abre) / DUR));
  const e = entraSai(desenrola);
  const giro = f < abre ? 13 * (f - abre) : 13 * DUR * desenrola * (1 - desenrola) ** 4;
  const phi = (giro * Math.PI) / 180;
  const k = (1 / R) * (1 - e) ** 3 + 1e-6;
  const respiro = 0.68 + 0.12 * Math.sin(f * 0.35);
  const L = 2 * Math.PI * R * respiro * (1 - saiForte(desenrola)) + 1300 * saiForte(desenrola);
  const Px = cx - Math.sin(phi) * R * (1 - e);
  const Py = cy + Math.cos(phi) * R * (1 - e);
  let d = '';
  const n = 64;
  for (let i = 0; i <= n; i++) {
    const s = -L / 2 + (L * i) / n;
    const lx = Math.sin(k * s) / k;
    const ly = -(1 - Math.cos(k * s)) / k;
    const x = Px + lx * Math.cos(phi) - ly * Math.sin(phi);
    const y = Py + lx * Math.sin(phi) + ly * Math.cos(phi);
    d += `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
  }
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: opacidade, mixBlendMode: 'screen'}}>
      <path d={d} fill="none" stroke={cores.verdeGlow} strokeOpacity={0.25 + 0.2 * e} strokeWidth={36} strokeLinecap="round" />
      <path d={d} fill="none" stroke={cores.verde} strokeWidth={11} strokeLinecap="round" />
      <path d={d} fill="none" stroke={cores.verdeLuz} strokeWidth={4} strokeLinecap="round" strokeOpacity={0.4 + 0.6 * e} />
    </svg>
  );
};

/** "Carregando…" com reticências que andam. */
export const Carregando: React.FC<{f: number; y: number; opacidade?: number}> = ({f, y, opacidade = 1}) => {
  const n = Math.floor(f / 6) % 4;
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top: y, textAlign: 'center', fontFamily: 'Inter, sans-serif', fontWeight: 500, fontSize: 40, color: cores.cinza, opacity: opacidade, letterSpacing: '0.02em'}}>
      Carregando<span style={{display: 'inline-block', width: 60, textAlign: 'left'}}>{'.'.repeat(n)}</span>
    </div>
  );
};
