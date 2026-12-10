import {createContext, useContext} from 'react';
import {useCurrentFrame} from 'remotion';
import timing from '../timing.json';
import type {Props} from '../schema';

export type Variante = 'A' | 'B';
export const T = timing;

export const t0De = (v: Variante) => (v === 'A' ? timing.ganchoA.duracao : timing.ganchoB.duracao);
export const totalDe = (v: Variante) => t0De(v) + timing.corpo.duracao;

type Segmento = (typeof timing.corpo.segmentos)[number];
const porId = new Map<string, Segmento>(timing.corpo.segmentos.map((s) => [s.id, s]));

/** Segmento da narração (quadros relativos ao T0, o instante em que o feixe acende). */
export const seg = (id: string): Segmento => {
  const s = porId.get(id);
  if (!s) throw new Error(`segmento desconhecido: ${id}`);
  return s;
};
/** Quadro (relativo ao T0) em que a k-ésima palavra do segmento começa a ser dita. */
export const pal = (id: string, k: number) => seg(id).palavras[k].f;
/** Quadro (relativo ao T0) da sílaba tônica do segmento: é onde caem cortes e impactos. */
export const ancora = (id: string) => seg(id).ancora;

/**
 * Relógio da animação. A narração agora vai na velocidade natural, com respiros entre as
 * frases; as cenas continuam escritas no quadro da animação (o relógio da V3, em que a voz
 * corria a 1,2725x). `paraVisual` leva o quadro do áudio (relativo ao T0) ao quadro da
 * animação: dentro da frase ela anda a ~0,79, nos respiros desacelera, sem trancos.
 * Antes do T0 (os ganchos) os dois relógios são o mesmo.
 */
const RELOGIO: number[] = timing.corpo.relogio;
export const paraVisual = (a: number): number => {
  if (a <= 0) return a;
  const n = RELOGIO.length - 1;
  if (a >= n) return RELOGIO[n] + (a - n) * (RELOGIO[n] - RELOGIO[n - 1]);
  const i = Math.floor(a);
  return RELOGIO[i] + (a - i) * (RELOGIO[i + 1] - RELOGIO[i]);
};
/** Quadros da animação por quadro do vídeo naquele instante (escala o desfoque de movimento). */
export const taxa = (a: number): number => paraVisual(a + 0.5) - paraVisual(a - 0.5);

/** O texto entra 2 quadros antes do som: lido e ouvido chegam juntos. */
export const AVANCO = 2;

export const Contexto = createContext<{variante: Variante; t0: number; props: Props} | null>(null);
export const useAnuncio = () => {
  const c = useContext(Contexto);
  if (!c) throw new Error('fora do <Anuncio>');
  return c;
};
/** Quadro da animação relativo ao T0. Toda cena do miolo anima a partir dele. */
export const useRel = () => paraVisual(useCurrentFrame() - useAnuncio().t0);
