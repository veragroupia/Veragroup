import React from 'react';
import {cores} from '../theme';
import {limitar} from '../lib/util';

/**
 * Ícones genéricos de traço (nenhuma marca de terceiros).
 * `corpo` é preenchido de escuro para o feixe parecer entrar e sair do ícone.
 */
type Def = {vb: [number, number]; corpo?: string; tracos: string[]};

export const ICONES: Record<string, Def> = {
  jogo: {
    vb: [240, 170],
    corpo: 'M62,32 H178 C214,32 234,62 237,102 C240,142 219,162 199,157 C184,153 174,132 159,127 H81 C66,132 56,153 41,157 C21,162 0,142 3,102 C6,62 26,32 62,32 Z',
    tracos: ['M58,78 V110 M42,94 H74', 'M168,84 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0 M188,104 a8,8 0 1,0 16,0 a8,8 0 1,0 -16,0'],
  },
  serie: {
    vb: [240, 180],
    corpo: 'M28,38 H212 Q228,38 228,54 V150 Q228,166 212,166 H28 Q12,166 12,150 V54 Q12,38 28,38 Z',
    tracos: ['M88,4 L120,36 L152,4', 'M40,66 H96 V138 H40 Z M104,66 H160 V138 H104 Z M168,66 H200 V138 H168 Z'],
  },
  video: {
    vb: [200, 200],
    corpo: 'M10,100 a90,90 0 1,0 180,0 a90,90 0 1,0 -180,0',
    tracos: ['M80,60 L144,100 L80,140 Z'],
  },
  contrato: {
    vb: [200, 250],
    corpo: 'M20,10 H140 L180,50 V240 H20 Z',
    tracos: ['M140,10 V50 H180', 'M50,92 H150 M50,126 H150 M50,160 H118'],
  },
  pino: {
    vb: [120, 160],
    corpo: 'M60,156 C60,156 10,96 10,58 A50,50 0 1,1 110,58 C110,96 60,156 60,156 Z',
    tracos: ['M40,58 a20,20 0 1,0 40,0 a20,20 0 1,0 -40,0'],
  },
  check: {
    vb: [100, 100],
    corpo: 'M10,50 a40,40 0 1,0 80,0 a40,40 0 1,0 -80,0',
    tracos: ['M30,52 L44,66 L72,36'],
  },
  sinal: {
    vb: [200, 160],
    tracos: ['M90,140 a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0', 'M71.7,111.7 A40,40 0 0,1 128.3,111.7', 'M43.4,83.4 A80,80 0 0,1 156.6,83.4', 'M15.1,55.1 A120,120 0 0,1 184.9,55.1'],
  },
};

type Props = {
  nome: keyof typeof ICONES;
  cx: number;
  cy: number;
  larg: number;
  /** 0..1: quanto do traço já foi desenhado */
  desenho: number;
  /** 0..1: clarão de chegada */
  brilho?: number;
  escala?: number;
  cor?: string;
  fundo?: string;
  espessura?: number;
  /** opacidade por traço (para apagar barras do sinal, por exemplo) */
  opTracos?: number[];
  rot?: number;
};

export const Icone: React.FC<Props> = ({nome, cx, cy, larg, desenho, brilho = 0, escala = 1, cor = cores.verde, fundo = cores.grafite, espessura = 7, opTracos, rot = 0}) => {
  const def = ICONES[nome];
  const [w, h] = def.vb;
  const alt = (larg * h) / w;
  const partes = [...(def.corpo ? [def.corpo] : []), ...def.tracos];
  const n = partes.length;
  const sombra = `drop-shadow(0 0 ${8 + 26 * brilho}px ${cor}${brilho > 0.05 ? 'cc' : '77'})`;
  return (
    <svg
      viewBox={`-12 -12 ${w + 24} ${h + 24}`}
      width={larg + (24 * larg) / w}
      height={alt + (24 * larg) / w}
      style={{
        position: 'absolute',
        left: cx - (larg + (24 * larg) / w) / 2,
        top: cy - (alt + (24 * larg) / w) / 2,
        overflow: 'visible',
        transform: `scale(${escala}) rotate(${rot}deg)`,
        filter: sombra,
      }}
    >
      {def.corpo ? <path d={def.corpo} fill={fundo} fillOpacity={limitar(desenho * 1.6, 0, 0.96)} /> : null}
      {partes.map((d, j) => {
        const p = limitar(desenho * n - j * 0.75, 0, 1);
        if (p <= 0) return null;
        return (
          <path
            key={j}
            d={d}
            pathLength={1}
            fill="none"
            stroke={brilho > 0.05 ? cores.verdeLuz : cor}
            strokeWidth={espessura}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="1 1"
            strokeDashoffset={1 - p}
            strokeOpacity={opTracos?.[j - (def.corpo ? 1 : 0)] ?? 1}
          />
        );
      })}
    </svg>
  );
};
