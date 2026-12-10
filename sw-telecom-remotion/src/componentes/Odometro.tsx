import React from 'react';
import {cores} from '../theme';
import {completo, css, largura, metricas, type Tipo} from '../lib/medir';
import {brilhoCss} from './Texto';

/**
 * Números que rolam como um odômetro. `pos` é a posição contínua de cada coluna
 * (3.0 mostra "3"; 3.5 está no meio da passagem do 3 para o 4).
 */
export const Odometro: React.FC<{
  pos: number[];
  cx: number;
  y: number;
  tam: number;
  cor?: string;
  brilho?: boolean;
  tipo?: Tipo;
  opacidades?: number[];
  /** espaçamento extra entre colunas, em em */
  folga?: number;
}> = ({pos, cx, y, tam, cor = cores.branco, brilho = false, tipo, opacidades, folga = -0.02}) => {
  const tp = completo(tipo);
  const col = Math.max(...'0123456789'.split('').map((d) => largura(d, tp, tam))) + folga * tam;
  const m = metricas(tp);
  const visiveis = pos.map((_, i) => (opacidades?.[i] ?? 1) > 0.001);
  const nVis = visiveis.filter(Boolean).length;
  const total = col * nVis;
  const topoLinha = y - (m.topo + m.cap / 2) * tam;
  const pad = 0.3 * tam;
  const padV = 0.1 * tam;
  const passo = tam * 1.3;
  let x = cx - total / 2;
  return (
    <>
      {pos.map((p, i) => {
        if (!visiveis[i]) return null;
        const left = x;
        x += col;
        const base = Math.floor(p);
        const fr = p - base;
        return (
          <div key={i} style={{position: 'absolute', left: left - pad, top: topoLinha - padV, width: col + 2 * pad, height: tam + 2 * padV, overflow: 'hidden', opacity: opacidades?.[i] ?? 1}}>
            {[-1, 0, 1, 2].map((k) => {
              const d = (((base + k) % 10) + 10) % 10;
              return (
                <div
                  key={k}
                  style={{
                    ...css(tp, tam),
                    position: 'absolute',
                    left: pad,
                    width: col,
                    textAlign: 'center',
                    top: padV + (fr - k) * passo,
                    color: cor,
                    textShadow: brilho ? brilhoCss(tam, cor) : undefined,
                  }}
                >
                  {d}
                </div>
              );
            })}
          </div>
        );
      })}
    </>
  );
};
