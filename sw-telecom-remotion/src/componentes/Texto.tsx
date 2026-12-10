import React from 'react';
import {cores} from '../theme';
import {AVANCO} from '../lib/tempo';
import {ajustar, completo, css, largura, metricas, type Tipo} from '../lib/medir';
import {limitar, mola, prog, saida, saiForte} from '../lib/util';

export type Palavra = {t: string; f: number; cor?: string; brilho?: boolean};
export type Entrada = 'sobe' | 'impacto' | 'estica';

export const brilhoCss = (tam: number, cor: string = cores.verde) =>
  `0 0 ${Math.round(tam * 0.1)}px ${cor}bb, 0 0 ${Math.round(tam * 0.38)}px ${cor}55`;

type Props = {
  palavras: Palavra[];
  rel: number;
  /** centro vertical das maiúsculas, em px do quadro */
  y: number;
  /** tamanho fixo; sem ele, o maior que cabe em `larg` (até `max`) */
  tam?: number;
  max?: number;
  larg?: number;
  x?: number;
  tipo?: Tipo;
  /** quadro em que a linha sai (6–8 quadros, palavra a palavra) */
  sai?: number;
  entrada?: Entrada;
  cor?: string;
  dur?: number;
};

/**
 * Uma linha de tipografia cinética. Cada palavra entra no quadro em que é dita
 * (2 quadros antes do som), revelada por máscara e com overshoot.
 * As posições vêm da medição real do texto: nada transborda.
 */
export const Linha: React.FC<Props> = ({palavras, rel, y, tam, max = 400, larg = 880, x = 540, tipo, sai, entrada = 'sobe', cor = cores.branco, dur = 12}) => {
  const tp = completo(tipo);
  const texto = palavras.map((p) => p.t).join(' ');
  const T = tam ?? ajustar(texto, tp, larg, max);
  const ws = palavras.map((p) => largura(p.t, tp, T));
  const esp = largura(' ', tp, T);
  const m = metricas(tp);
  const topo = y - (m.topo + m.cap / 2) * T;
  const padX = 0.32 * T;
  const padY = 0.34 * T;
  const H = T + 2 * padY;
  // a linha se recentraliza à medida que as palavras chegam (empurra as anteriores)
  const chegou = palavras.map((p) => saiForte(prog(rel - (p.f - AVANCO), 0, 7)));
  const parcial = ws.reduce((a, w, k) => a + chegou[k] * (w + (k ? esp : 0)), 0);
  let cx = x - parcial / 2;
  return (
    <>
      {palavras.map((p, k) => {
        const left = cx;
        cx += (ws[k] + esp) * chegou[k];
        const t = rel - (p.f - AVANCO);
        if (t < 0) return null;
        const u = sai === undefined ? 0 : saida(rel, sai + k * 0.8, 7);
        if (u >= 1) return null;
        const c = p.cor ?? cor;
        const estilo: React.CSSProperties = {
          ...css(tp, T),
          color: c,
          textShadow: p.brilho ? brilhoCss(T, c) : undefined,
          position: 'absolute',
        };
        if (entrada === 'sobe') {
          const v = mola(t, dur, 0.55);
          return (
            <div key={k} style={{position: 'absolute', left: left - padX, top: topo - padY, width: ws[k] + 2 * padX, height: H, overflow: 'hidden'}}>
              <div style={{...estilo, left: padX, top: padY, transform: `translateY(${(1 - v) * H - u * H}px)`}}>{p.t}</div>
            </div>
          );
        }
        if (entrada === 'impacto') {
          const v = mola(t, dur, 0.42);
          const esc = 1 + 0.9 * (1 - v);
          return (
            <div
              key={k}
              style={{
                ...estilo,
                left,
                top: topo,
                opacity: limitar(t / 1.5, 0, 1) * (1 - u),
                transform: `translateY(${-u * T * 0.4}px) scale(${esc})`,
                transformOrigin: `${ws[k] / 2}px ${(m.topo + m.cap / 2) * T}px`,
              }}
            >
              {p.t}
            </div>
          );
        }
        // estica: chega deslizando, esticada na horizontal
        const v = mola(t, dur, 0.5);
        return (
          <div
            key={k}
            style={{
              ...estilo,
              left,
              top: topo,
              opacity: prog(t, 0, 2) * (1 - u),
              transform: `translateX(${(1 - v) * T * 1.4 - u * T}px) scaleX(${1 + 1.5 * (1 - v)})`,
              transformOrigin: `0px ${(m.topo + m.cap / 2) * T}px`,
            }}
          >
            {p.t}
          </div>
        );
      })}
    </>
  );
};

/** Texto de apoio (Inter), centralizado, que quebra linha sozinho dentro da largura. */
export const Apoio: React.FC<{
  texto: string;
  rel: number;
  f: number;
  y: number;
  tam: number;
  cor?: string;
  larg?: number;
  peso?: number;
  esp?: number;
  maiusculas?: boolean;
  sai?: number;
  alinhar?: 'center' | 'left';
}> = ({texto, rel, f, y, tam, cor = cores.cinza, larg = 880, peso = 600, esp = 0, maiusculas = false, sai, alinhar = 'center'}) => {
  const t = rel - (f - AVANCO);
  if (t < 0) return null;
  const u = sai === undefined ? 0 : saida(rel, sai, 7);
  if (u >= 1) return null;
  const v = mola(t, 12, 0.7);
  return (
    <div
      style={{
        position: 'absolute',
        left: 540 - larg / 2,
        width: larg,
        top: y,
        textAlign: alinhar,
        fontFamily: 'Inter, sans-serif',
        fontWeight: peso,
        fontSize: tam,
        lineHeight: 1.3,
        letterSpacing: `${esp}em`,
        textTransform: maiusculas ? 'uppercase' : undefined,
        color: cor,
        opacity: limitar(t / 6, 0, 1) * (1 - u),
        transform: `translateY(${(1 - v) * 24 - u * 30}px)`,
      }}
    >
      {texto}
    </div>
  );
};
