/**
 * Uma única câmera virtual para o anúncio inteiro.
 *
 * O "mundo" é uma faixa horizontal com uma estação por cena. Cada estação é um quadro
 * de 1080x1920 cujo centro fica em (x, y). A câmera faz push-in lento e constante dentro
 * da estação e chicoteia (whip pan) até a próxima nas trocas. O feixe de fibra atravessa
 * todas as estações sem parar: ele é uma curva só, em coordenadas do mundo.
 */
import {ancora, pal} from './tempo';
import {limitar, mistura, prog, saiForte, entraForte} from './util';

export type Estacao = {id: string; x: number; y: number; /** altura do feixe na tela, relativa ao centro (960) */ b: number};

export const ESTACOES: Estacao[] = [
  {id: 'marca', x: 0, y: 0, b: 160},
  {id: 'jogo', x: 1500, y: -150, b: 10},
  {id: 'serie', x: 3000, y: 120, b: 10},
  {id: 'video', x: 4500, y: -90, b: 10},
  {id: 'ultra', x: 6000, y: 60, b: 250},
  {id: 'regiao', x: 7500, y: -120, b: -40},
  {id: 'oferta', x: 9000, y: 80, b: 95},
  {id: 'preco', x: 10500, y: -60, b: 120},
  {id: 'cta', x: 12000, y: 100, b: -100},
  {id: 'final', x: 14000, y: 0, b: 50},
];

/** Chicotes entre estações [início, fim], em quadros relativos ao T0. Batem com os whooshes da trilha. */
export const TROCAS: [number, number][] = [
  [66, 75],
  [127, 136],
  [161, 170],
  [199, 208],
  [270, 280],
  [342, 351],
  [470, 479],
  [579, 589],
];
/** O feixe engole a tela (clarão) e a câmera troca para o cartão final. */
export const CLARAO: [number, number] = [627, 636];
export const CORTE_FINAL = CLARAO[1];
export const FIM = 737;

export const chegada = (i: number) => (i === 0 ? -12 : i <= TROCAS.length ? TROCAS[i - 1][1] : CORTE_FINAL);
export const partida = (i: number) => (i < TROCAS.length ? TROCAS[i][0] : i === TROCAS.length ? CORTE_FINAL : FIM);
export const visivel = (i: number, rel: number) => rel >= chegada(i) - 14 && rel <= partida(i) + 14;

const pose = (i: number, f: number) => {
  const e = ESTACOES[i];
  const a = chegada(i);
  const d = partida(i);
  const dur = d - a;
  const t = f - a;
  const dir = i % 2 === 0 ? 1 : -1;
  return {
    x: e.x + dir * (t - dur / 2) * 0.32,
    y: e.y + (t - dur / 2) * 0.1,
    s: 1 + 0.06 * limitar(t / dur, 0, 1),
  };
};

export type Cam = {x: number; y: number; s: number; r: number; shx: number; shy: number; shr: number; chicote: number};

/** Impactos (quadro relativo, força): tremem a câmera e acendem o feixe. */
export const impactos = (): [number, number][] => [
  [0, 1.0],
  [ancora('naoAcontece'), 0.6],
  [ancora('jogo'), 0.5],
  [ancora('serie'), 0.5],
  [ancora('video'), 0.6],
  [ancora('ultra'), 0.45],
  [ancora('pegadinha'), 0.7],
  [ancora('desde'), 0.45],
  [ancora('combo'), 0.9],
  [ancora('mega'), 1.0],
  [ancora('preco'), 1.25],
  [pal('toca', 5), 0.35],
  [CORTE_FINAL, 0.5],
  [ancora('assinatura'), 0.5],
];
const IMP = impactos();

const tremor = (rel: number) => {
  let x = 0;
  let y = 0;
  let r = 0;
  for (const [f, a] of IMP) {
    const t = rel - f;
    if (t < 0 || t > 14) continue;
    const env = a * Math.exp(-t / 3) * (1 - t / 14);
    x += env * 16 * Math.sin(t * 2.3 + f);
    y += env * 12 * Math.cos(t * 3.1 + f * 1.7);
    r += env * 0.45 * Math.sin(t * 1.9 + f);
  }
  return {x, y, r};
};

/** Energia do feixe: 1 em repouso, sobe nos impactos. */
export const energia = (rel: number) => {
  let e = 1;
  for (const [f, a] of IMP) {
    const t = rel - f;
    if (t >= 0 && t < 40) e += a * 1.4 * Math.exp(-t / 5);
  }
  return e;
};

const quartica = (u: number) => (u < 0.5 ? 8 * u ** 4 : 1 - 8 * (1 - u) ** 4);

export const camera = (rel: number): Cam => {
  let i = 0;
  while (i < TROCAS.length && rel >= TROCAS[i][1]) i++;
  let x: number;
  let y: number;
  let s: number;
  let r = 0;
  let chicote = 0;
  if (i < TROCAS.length && rel >= TROCAS[i][0]) {
    const [w0, w1] = TROCAS[i];
    const u = prog(rel, w0, w1);
    const e = quartica(u);
    const a = pose(i, w0);
    const b = pose(i + 1, w1);
    x = mistura(a.x, b.x, e);
    y = mistura(a.y, b.y, e);
    s = mistura(a.s, b.s, e) * (1 - 0.16 * Math.sin(Math.PI * u));
    r = (i % 2 ? -1 : 1) * 2.4 * Math.sin(Math.PI * u);
    chicote = Math.sin(Math.PI * u);
  } else {
    const k = i === TROCAS.length && rel >= CORTE_FINAL ? ESTACOES.length - 1 : i;
    const p = pose(k, rel);
    x = p.x;
    y = p.y;
    s = p.s;
  }
  const t = tremor(rel);
  return {x, y, s, r, shx: t.x, shy: t.y, shr: t.r, chicote};
};

/** Mundo -> tela. p é o fator de paralaxe (1 = mesmo plano do feixe e dos textos). */
export const projetar = (X: number, Y: number, c: Cam, p = 1): [number, number] => {
  const s = 1 + (c.s - 1) * p;
  const dx = (X - c.x * p) * s;
  const dy = (Y - c.y * p) * s;
  const ang = ((c.r + c.shr) * p * Math.PI) / 180;
  const co = Math.cos(ang);
  const si = Math.sin(ang);
  return [540 + c.shx * p + dx * co - dy * si, 960 + c.shy * p + dx * si + dy * co];
};

/** Transformação CSS equivalente a projetar(), para o contêiner do mundo. */
export const transformMundo = (c: Cam) =>
  `translate(${540 + c.shx}px, ${960 + c.shy}px) rotate(${c.r + c.shr}deg) scale(${c.s}) translate(${-c.x}px, ${-c.y}px)`;

const YB = ESTACOES.map((e) => e.y + e.b);

/** Altura do feixe (mundo) na abscissa X. */
export const feixeY = (X: number, rel: number) => {
  let i = 0;
  while (i < ESTACOES.length - 1 && X > ESTACOES[i + 1].x) i++;
  let y: number;
  if (i === ESTACOES.length - 1 || X <= ESTACOES[0].x) {
    y = X <= ESTACOES[0].x ? YB[0] : YB[i];
  } else {
    const a = ESTACOES[i].x;
    const b = ESTACOES[i + 1].x;
    const u = limitar((X - a - 560) / (b - a - 1120), 0, 1);
    const e = u * u * (3 - 2 * u);
    y = mistura(YB[i], YB[i + 1], e);
  }
  return y + 6 * Math.sin(X / 210 + rel * 0.21) + 3 * Math.sin(X / 77 - rel * 0.33);
};

/** Posição (mundo) do primeiro pacote de luz: eles correm mais rápido que a câmera e aceleram no "ultra rápida". */
export const fasePacotes = (rel: number) => 40 * rel + 75 * (limitar(rel, 204, 268) - 204);

/** Inchaço do feixe no clarão final: 0 normal, 1 tela toda. */
export const inchaco = (rel: number) =>
  rel < CORTE_FINAL ? entraForte(prog(rel, CLARAO[0], CORTE_FINAL)) : 1 - saiForte(prog(rel, CORTE_FINAL, CORTE_FINAL + 12));

/** Número de amostras de motion blur: muitas nos chicotes, poucas no resto. */
export const amostras = (rel: number) => {
  for (const [a, b] of TROCAS) if (rel >= a - 1 && rel <= b + 1) return 24;
  if (rel >= CLARAO[0] - 1 && rel <= CORTE_FINAL + 4) return 12;
  if (rel >= pal('mega', 1) - 3 && rel <= ancora('mega') + 2) return 16;
  return 8;
};
