/** Funções puras de animação. Todas recebem o quadro (pode ser fracionário) e devolvem um valor. */

export const limitar = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const mistura = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progresso linear 0→1 entre os quadros a e b. */
export const prog = (f: number, a: number, b: number) => limitar((f - a) / (b - a), 0, 1);
export const suave = (t: number) => t * t * (3 - 2 * t);
export const entraSai = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const saiForte = (t: number) => 1 - Math.pow(1 - t, 4);
export const entraForte = (t: number) => t * t * t;

/**
 * Mola subamortecida em forma fechada: sai de 0, passa do alvo (overshoot) e assenta em 1.
 * t = quadros desde o início; dur = quadros até assentar (~2%); zeta = amortecimento.
 * Com zeta 0,55 e dur 12: chega em 1 por volta do quadro 4, pico de 13% no quadro 6.
 */
export const mola = (t: number, dur = 12, zeta = 0.55) => {
  if (t <= 0) return 0;
  const w = 4 / (zeta * dur);
  const wd = w * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t));
};

/** Saída curta (6–8 quadros), acelerando. 0 = ainda em cena, 1 = fora. */
export const saida = (f: number, quando: number, dur = 7) => entraForte(prog(f, quando, quando + dur));

/** Ruído determinístico barato (0..1) a partir de um inteiro. */
export const acaso = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Gerador pseudoaleatório com semente (mulberry32). */
export const gerador = (semente: number) => {
  let a = semente >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
