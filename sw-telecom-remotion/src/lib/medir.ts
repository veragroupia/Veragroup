import type {CSSProperties} from 'react';
import {fontes} from '../theme';

/** Estilo tipográfico. `wdth` é o eixo de largura do Archivo (62 = condensado, 125 = expandido). */
export type Tipo = {
  familia?: string;
  peso?: number;
  wdth?: number;
  /** espaçamento entre letras, em em */
  esp?: number;
};

export const TITULO: Required<Tipo> = {familia: fontes.titulo, peso: 900, wdth: 100, esp: -0.012};
export const APOIO: Required<Tipo> = {familia: fontes.texto, peso: 600, wdth: 100, esp: 0};

export const completo = (t: Tipo | undefined): Required<Tipo> => ({...TITULO, ...(t ?? {})});

export const css = (t: Tipo | undefined, tam: number): CSSProperties => {
  const c = completo(t);
  return {
    fontFamily: `${c.familia}, sans-serif`,
    fontWeight: c.peso,
    fontStretch: `${c.wdth}%`,
    letterSpacing: `${c.esp}em`,
    fontSize: tam,
    lineHeight: 1,
    whiteSpace: 'pre',
    fontKerning: 'normal',
  };
};

const cacheLargura = new Map<string, number>();
let sonda: HTMLSpanElement | null = null;

/** Largura real do texto, em px, no tamanho pedido. Medida no DOM com a fonte já carregada. */
export const largura = (texto: string, t: Tipo | undefined, tam: number): number => {
  const c = completo(t);
  const chave = `${texto}|${c.familia}|${c.peso}|${c.wdth}|${c.esp}`;
  let w = cacheLargura.get(chave);
  if (w === undefined) {
    if (!sonda) {
      sonda = document.createElement('span');
      Object.assign(sonda.style, {position: 'absolute', left: '-99999px', top: '0', visibility: 'hidden'});
      document.body.appendChild(sonda);
    }
    sonda.style.fontFamily = `${c.familia}, sans-serif`;
    sonda.style.fontWeight = String(c.peso);
    sonda.style.fontStretch = `${c.wdth}%`;
    sonda.style.letterSpacing = `${c.esp}em`;
    sonda.style.fontSize = '200px';
    sonda.style.lineHeight = '1';
    sonda.style.whiteSpace = 'pre';
    sonda.textContent = texto;
    // o espaçamento também é somado depois da última letra: descontamos
    w = (sonda.getBoundingClientRect().width - c.esp * 200) / 200;
    cacheLargura.set(chave, w);
  }
  return w * tam;
};

const cacheMetricas = new Map<string, {cap: number; topo: number; x: number}>();

/**
 * Métricas verticais em em: altura das maiúsculas, altura-x e distância do topo da
 * caixa de linha (line-height 1) até o topo das maiúsculas.
 */
export const metricas = (t: Tipo | undefined) => {
  const c = completo(t);
  const chave = `${c.familia}|${c.peso}`;
  let m = cacheMetricas.get(chave);
  if (!m) {
    const ctx = document.createElement('canvas').getContext('2d')!;
    ctx.font = `${c.peso} 200px ${c.familia}`;
    const h = ctx.measureText('H');
    const xx = ctx.measureText('x');
    const base = (200 - (h.fontBoundingBoxAscent + h.fontBoundingBoxDescent)) / 2 + h.fontBoundingBoxAscent;
    m = {cap: h.actualBoundingBoxAscent / 200, topo: (base - h.actualBoundingBoxAscent) / 200, x: xx.actualBoundingBoxAscent / 200};
    cacheMetricas.set(chave, m);
  }
  return m;
};

/** Maior tamanho de fonte em que `texto` cabe em `larguraAlvo`, limitado por `max`. */
export const ajustar = (texto: string, t: Tipo | undefined, larguraAlvo: number, max = 1000) =>
  Math.min(max, larguraAlvo / largura(texto, t, 1));
