import React from 'react';
import {AVANCO} from '../lib/tempo';
import {completo, css, largura, metricas, type Tipo} from '../lib/medir';
import {entraForte, mola, prog, saiForte} from '../lib/util';
import type {Paleta} from './paleta';

/** Tipografia do estilo: grotesca pesada, apertada, caixa alta e baixa misturadas. */
export const PESADA: Tipo = {familia: 'Archivo', peso: 800, wdth: 96, esp: -0.035};
export const MEDIA: Tipo = {familia: 'Archivo', peso: 700, wdth: 96, esp: -0.025};

export type Entrada = 'sobe' | 'dir' | 'esq' | 'zoom' | 'desce';

export type Pal = {
  t: string;
  /** quadro em que a palavra é dita (o texto entra AVANCO quadros antes) */
  f: number;
  tam: number;
  /** 'destaque' usa o verde da paleta; 'apoio' o cinza; senão a tinta */
  cor?: 'tinta' | 'destaque' | 'apoio' | string;
  tipo?: Tipo;
  ent?: Entrada;
  brilho?: boolean;
  /** inclinação (graus) como itálico falso */
  inclina?: number;
};

export type LinhaDef = {p: Pal[]; al?: 'esq' | 'centro' | 'dir'; dx?: number; dy?: number; /** multiplica o espaço entre palavras */ esp?: number};

/** Filtros SVG de desfoque direcional (motion blur barato), níveis 1..14. */
export const FiltrosMovimento: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      {Array.from({length: 14}, (_, i) => i + 1).map((k) => (
        <React.Fragment key={k}>
          <filter id={`mbx-${k}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={`${k * 1.6} 0`} />
          </filter>
          <filter id={`mby-${k}`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={`0 ${k * 1.6}`} />
          </filter>
        </React.Fragment>
      ))}
    </defs>
  </svg>
);

export const borrao = (eixo: 'x' | 'y' | 'r', v: number) => {
  if (v < 0.4) return undefined;
  if (eixo === 'r') return `blur(${v.toFixed(1)}px)`;
  return `url(#mb${eixo}-${Math.min(14, Math.max(1, Math.round(v)))})`;
};

export const corDe = (c: Pal['cor'], pal: Paleta) =>
  c === undefined || c === 'tinta' ? pal.tinta : c === 'destaque' ? pal.destaque : c === 'apoio' ? pal.apoio : c;

/**
 * Animação de uma palavra (ou qualquer bloco): entra no quadro `f - AVANCO` com mola,
 * desfoque e deslocamento; sai a partir de `sai` desfocando e crescendo.
 */
export const anima = (r: number, f: number, ent: Entrada, tam: number, sai?: number) => {
  const t = r - (f - AVANCO);
  if (t < 0) return null;
  const m = mola(t, 11, 0.6);
  const e = saiForte(prog(t, 0, 7));
  const u = sai === undefined ? 0 : entraForte(prog(r, sai, sai + 6));
  if (u >= 1) return null;
  let dx = 0;
  let dy = 0;
  let s = 1;
  let filtro: string | undefined;
  const op = prog(t, 0, 3) * (1 - u);
  if (ent === 'sobe' || ent === 'desce') {
    dy = (ent === 'sobe' ? 1 : -1) * 0.42 * tam * (1 - m);
    s = 1 + 0.08 * (1 - e);
    filtro = borrao('y', 12 * (1 - e));
  } else if (ent === 'dir' || ent === 'esq') {
    dx = (ent === 'dir' ? 1 : -1) * 0.7 * tam * (1 - m);
    filtro = borrao('x', 14 * (1 - e));
  } else {
    s = 1 + 0.9 * (1 - m);
    filtro = borrao('r', 14 * (1 - e));
  }
  if (u > 0) {
    s *= 1 + 0.18 * u;
    dy -= 0.2 * tam * u;
    filtro = borrao('r', 16 * u);
  }
  return {dx, dy, s, op, filtro};
};

export type Medida = {pal: Pal; tp: Required<Tipo>; w: number; x: number; base: number};

/** Largura máxima de um bloco de texto na tela (TW = 1000, com respiro dos dois lados). */
export const LARGURA_UTIL = 830;

/** Mede e posiciona uma pilha de linhas. Devolve as palavras com x (esquerda) e linha de base. */
export const medirPilha = (
  linhas: LinhaDef[],
  cx: number,
  cy: number,
  entrelinha = 0.9,
  maxLarg = LARGURA_UTIL,
): {palavras: Medida[]; largura: number; altura: number; topo: number; fator: number} => {
  // encaixe automático: se a linha mais larga passa da área útil, tudo encolhe na mesma proporção
  const largBruta = Math.max(
    ...linhas.map((l) => {
      const maior = Math.max(...l.p.map((p) => p.tam));
      const esp = largura(' ', completo(PESADA), maior) * 0.9 * (l.esp ?? 1);
      return l.p.reduce((a, p) => a + largura(p.t, completo(p.tipo ?? PESADA), p.tam), 0) + esp * (l.p.length - 1);
    }),
  );
  if (largBruta > maxLarg) {
    const k = maxLarg / largBruta;
    const menores = linhas.map((l) => ({...l, dx: (l.dx ?? 0) * k, p: l.p.map((p) => ({...p, tam: p.tam * k}))}));
    return {...medirPilha(menores, cx, cy, entrelinha, Infinity), fator: k};
  }
  const ls = linhas.map((l) => {
    const ms = l.p.map((p) => {
      const tp = completo(p.tipo ?? PESADA);
      return {pal: p, tp, w: largura(p.t, tp, p.tam)};
    });
    const maior = Math.max(...l.p.map((p) => p.tam));
    const espaco = largura(' ', completo(PESADA), maior) * 0.9 * (l.esp ?? 1);
    const w = ms.reduce((a, m) => a + m.w, 0) + espaco * (ms.length - 1);
    return {l, ms, w, maior, espaco};
  });
  const B = Math.max(...ls.map((l) => l.w));
  // altura: cada linha ocupa a altura das maiúsculas da maior palavra + entrelinha
  const cap = metricas(completo(PESADA)).cap;
  const alturas = ls.map((l, i) => l.maior * cap + (i ? l.maior * (entrelinha - cap) * 0.9 + 0.18 * l.maior : 0) + (l.l.dy ?? 0));
  const H = alturas.reduce((a, b) => a + b, 0);
  let y = cy - H / 2;
  const out: Medida[] = [];
  ls.forEach((l, i) => {
    y += alturas[i];
    const al = l.l.al ?? 'centro';
    let x = (al === 'esq' ? cx - B / 2 : al === 'dir' ? cx + B / 2 - l.w : cx - l.w / 2) + (l.l.dx ?? 0);
    l.ms.forEach((m) => {
      out.push({...m, x, base: y});
      x += m.w + l.espaco;
    });
  });
  return {palavras: out, largura: B, altura: H, topo: cy - H / 2, fator: 1};
};

/** Uma palavra posicionada pela linha de base. */
export const Palavra: React.FC<{m: Medida; r: number; pal: Paleta; sai?: number; atraso?: number}> = ({m, r, pal, sai, atraso = 0}) => {
  const p = m.pal;
  const a = anima(r, p.f, p.ent ?? 'sobe', p.tam, sai === undefined ? undefined : sai + atraso);
  if (!a) return null;
  const mt = metricas(m.tp);
  const cor = corDe(p.cor, pal);
  const brilho = p.brilho ?? (pal.escuro && p.cor === 'destaque');
  return (
    <div
      style={{
        ...css(m.tp, p.tam),
        position: 'absolute',
        left: m.x,
        top: m.base - (mt.topo + mt.cap) * p.tam,
        color: cor,
        opacity: a.op,
        transform: `translate(${a.dx}px, ${a.dy}px) scale(${a.s}) skewX(${-(p.inclina ?? 0)}deg)`,
        transformOrigin: '50% 60%',
        filter: a.filtro,
        textShadow: brilho ? `0 0 ${Math.round(p.tam * 0.12)}px ${cor}99, 0 0 ${Math.round(p.tam * 0.4)}px ${cor}44` : undefined,
      }}
    >
      {p.t}
    </div>
  );
};

/** Pilha de linhas de texto, centrada em (cx, cy). */
export const Pilha: React.FC<{
  r: number;
  linhas: LinhaDef[];
  cx?: number;
  cy: number;
  pal: Paleta;
  sai?: number;
  entrelinha?: number;
  maxLarg?: number;
}> = ({r, linhas, cx = 500, cy, pal, sai, entrelinha, maxLarg}) => {
  const {palavras} = medirPilha(linhas, cx, cy, entrelinha, maxLarg);
  return (
    <>
      {palavras.map((m, i) => (
        <Palavra key={i} m={m} r={r} pal={pal} sai={sai} atraso={i * 0.7} />
      ))}
    </>
  );
};

