import React from 'react';
import {AbsoluteFill} from 'remotion';
import {cores} from '../theme';
import {gerador} from '../lib/util';

const r = gerador(42);
const RISCOS = Array.from({length: 22}, () => ({x: r() * 1800, y: 180 + r() * 1600, w: 200 + r() * 520, h: 2 + r() * 4, v: 30 + r() * 50, op: 0.12 + r() * 0.3, verde: r() < 0.6}));

/** Fundo dos ganchos: brilho verde, riscos de velocidade e (no gancho A) o feixe já correndo. */
export const FundoGancho: React.FC<{f: number; feixeY?: number; apagar?: number}> = ({f, feixeY, apagar = 0}) => (
  <AbsoluteFill style={{opacity: 1 - apagar}}>
    <AbsoluteFill style={{background: `radial-gradient(ellipse 110% 60% at ${50 + 10 * Math.sin(f * 0.05)}% 45%, #1b2a0e 0%, ${cores.preto} 72%)`}} />
    <AbsoluteFill
      style={{
        background: `linear-gradient(105deg, rgba(140,198,63,0) ${-40 + f * 3.2}%, rgba(140,198,63,0.16) ${-25 + f * 3.2}%, rgba(140,198,63,0) ${-10 + f * 3.2}%)`,
      }}
    />
    {RISCOS.map((q, i) => {
      const x = ((((q.x - f * q.v) % 1900) + 1900) % 1900) - 500;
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
            transform: 'rotate(-10deg)',
            background: `linear-gradient(90deg, rgba(${q.verde ? '140,198,63' : '255,255,255'},${q.op}) 0%, rgba(255,255,255,0) 100%)`,
          }}
        />
      );
    })}
    {feixeY !== undefined ? (
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
        <path d={`M-40,${feixeY} L1120,${feixeY}`} stroke={cores.verdeGlow} strokeOpacity={0.12} strokeWidth={120} />
        <path d={`M-40,${feixeY} L1120,${feixeY}`} stroke={cores.verde} strokeOpacity={0.3} strokeWidth={36} />
        <path d={`M-40,${feixeY} L1120,${feixeY}`} stroke={cores.verdeLuz} strokeWidth={10} />
        <path d={`M-40,${feixeY} L1120,${feixeY}`} stroke="#ffffff" strokeWidth={3.5} />
        <path d={`M-40,${feixeY} L1120,${feixeY}`} stroke="#ffffff" strokeWidth={7} strokeLinecap="round" strokeDasharray="70 360" strokeDashoffset={-f * 40} />
      </svg>
    ) : null}
  </AbsoluteFill>
);
