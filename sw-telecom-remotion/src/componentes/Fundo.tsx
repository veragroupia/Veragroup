import React from 'react';
import {cores} from '../theme';
import {CORTE_FINAL, type Cam, feixeY, projetar} from '../lib/camera';
import {gerador} from '../lib/util';
import {caminhoFeixe} from './Feixe';

type Ponto = {X: number; Y: number; p: number; tam: number; op: number; verde: boolean; fase: number};

const nuvem = (semente: number, n: number, pMin: number, pMax: number, tMin: number, tMax: number, oMin: number, oMax: number): Ponto[] => {
  const r = gerador(semente);
  return Array.from({length: n}, () => ({
    X: -1800 + r() * 18500,
    Y: -1500 + r() * 3000,
    p: pMin + r() * (pMax - pMin),
    tam: tMin + r() * (tMax - tMin),
    op: oMin + r() * (oMax - oMin),
    verde: r() < 0.5,
    fase: r() * 6.283,
  }));
};

const LONGE = nuvem(7, 520, 0.22, 0.5, 2, 6, 0.15, 0.6);
const PERTO = nuvem(11, 46, 1.35, 1.7, 50, 170, 0.05, 0.13);

const Pontos: React.FC<{pts: Ponto[]; c: Cam; rel: number; deriva: number; suave?: boolean}> = ({pts, c, rel, deriva, suave}) => (
  <>
    {pts.map((q, i) => {
      const s = 1 + (c.s - 1) * q.p;
      const [x, y] = projetar(q.X * q.p + rel * deriva * q.p, q.Y, c, q.p);
      const r = q.tam * s * (suave ? 1 : 2.2);
      if (x < -r || x > 1080 + r || y < -r || y > 1920 + r) return null;
      const brilho = suave ? 1 : 0.6 + 0.4 * Math.sin(rel * 0.12 + q.fase);
      const cor = q.verde ? '140,198,63' : '167,172,176';
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x - r,
            top: y - r,
            width: r * 2,
            height: r * 2,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(${cor},${(q.op * brilho).toFixed(3)}) 0%, rgba(${cor},0) ${suave ? 70 : 60}%)`,
          }}
        />
      );
    })}
  </>
);

/** Camada de fundo (paralaxe lenta): céu de partículas, fios secundários e a luz que o feixe joga no ambiente. */
export const Fundo: React.FC<{c: Cam; rel: number}> = ({c, rel}) => {
  if (rel >= CORTE_FINAL + 2) return null;
  const [, fy] = projetar(c.x, feixeY(c.x, rel), c);
  const fios = [
    {dy: -620, op: 0.16, ondas: 1.3},
    {dy: 520, op: 0.13, ondas: -0.9},
    {dy: 900, op: 0.1, ondas: 0.7},
  ];
  return (
    <>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 120% 70% at 50% ${(fy / 19.2).toFixed(1)}%, ${cores.grafite} 0%, ${cores.preto} 70%)`}} />
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 80% 22% at 50% ${(fy / 19.2).toFixed(1)}%, rgba(140,198,63,0.16) 0%, rgba(140,198,63,0) 70%)`}} />
      <Pontos pts={LONGE} c={c} rel={rel} deriva={0.9} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {fios.map((f, i) => (
          <path key={i} d={caminhoFeixe(c, rel, 0.5, f.dy, f.ondas).d} fill="none" stroke={cores.verde} strokeOpacity={f.op} strokeWidth={2} />
        ))}
      </svg>
    </>
  );
};

/** Camada da frente (paralaxe rápida): bokeh grande e desfocado passando diante da câmera. */
export const Perto: React.FC<{c: Cam; rel: number}> = ({c, rel}) => {
  if (rel >= CORTE_FINAL - 1) return null;
  return <Pontos pts={PERTO} c={c} rel={rel} deriva={-1.4} suave />;
};
