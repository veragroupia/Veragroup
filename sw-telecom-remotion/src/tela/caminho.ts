import {getLength, getPointAtLength} from '@remotion/paths';

/**
 * Caminho SVG com amostras pré-calculadas: ponto numa fração do comprimento e
 * fração em que o caminho passa por um x (para caminhos que só andam para a direita).
 */
export type Caminho = {d: string; L: number; ponto: (fr: number) => {x: number; y: number}; fracDoX: (x: number) => number; angulo: (fr: number) => number};

const cache = new Map<string, Caminho>();

export const caminho = (d: string, n = 240): Caminho => {
  const c = cache.get(d);
  if (c) return c;
  const L = getLength(d);
  const pts = Array.from({length: n + 1}, (_, i) => getPointAtLength(d, (L * i) / n) ?? {x: 0, y: 0});
  const ponto = (fr: number) => {
    const f = Math.min(1, Math.max(0, fr)) * n;
    const i = Math.min(n - 1, Math.floor(f));
    const u = f - i;
    return {x: pts[i].x + (pts[i + 1].x - pts[i].x) * u, y: pts[i].y + (pts[i + 1].y - pts[i].y) * u};
  };
  const angulo = (fr: number) => {
    const a = ponto(fr - 0.004);
    const b = ponto(fr + 0.004);
    return Math.atan2(b.y - a.y, b.x - a.x);
  };
  const fracDoX = (x: number) => {
    if (x <= pts[0].x) return 0;
    for (let i = 0; i < n; i++) {
      if (pts[i + 1].x >= x) {
        const dx = pts[i + 1].x - pts[i].x;
        return (i + (dx > 0 ? (x - pts[i].x) / dx : 0)) / n;
      }
    }
    return 1;
  };
  const novo = {d, L, ponto, fracDoX, angulo};
  cache.set(d, novo);
  return novo;
};

/** Traço visível entre as frações a (cauda) e b (cabeça), para um <path pathLength={1}>. */
export const trecho = (a: number, b: number) => ({
  strokeDasharray: `${Math.max(0, b - a)} 2`,
  strokeDashoffset: -a,
});
