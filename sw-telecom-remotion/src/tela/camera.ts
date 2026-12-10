import type {Variante} from '../lib/tempo';
import {T, t0De} from '../lib/tempo';
import {prog, suave} from '../lib/util';

/**
 * A "filmagem": uma tela num quarto escuro, câmera na mão.
 * Cada plano é um ângulo diferente da mesma tela; entre planos o corte é seco
 * (como trocar de tomada). Dentro do plano, a câmera respira e empurra devagar.
 */
export type Plano = {
  /** quadro (absoluto) em que o plano começa */
  de: number;
  /** giro da tela em graus (positivo: lado direito se afasta) */
  rotY: number;
  rotX: number;
  rotZ: number;
  /** deslocamento do centro da tela, em px do quadro */
  x: number;
  y: number;
  escala: number;
  /** quanto a câmera avança ao longo do plano (0,04 = 4%) */
  empurra: number;
  /** altura da faixa de persiana na parede */
  persianaY: number;
};

type Def = Omit<Plano, 'de'> & {de: number};

const p = (de: number, rotY: number, rotZ: number, escala: number, extra: Partial<Def> = {}): Def => ({
  de,
  rotY,
  rotX: 3,
  rotZ,
  x: 0,
  y: 10,
  escala,
  empurra: 0.035,
  persianaY: -120,
  ...extra,
});

/** Planos do miolo, em quadros relativos ao T0 (o mesmo para as duas variantes). */
const MIOLO: Def[] = [
  p(0, 16, -2, 0.756, {x: -10, persianaY: -200}),
  p(73, -12, 1.5, 0.815, {x: 10, persianaY: -40}),
  p(104, 19, -1, 0.79, {rotX: 5, persianaY: -260}),
  p(204, -17, 2.4, 0.773, {x: 14, persianaY: -120}),
  p(273, 11, -2.8, 0.806, {persianaY: 0}),
  p(344, -14, 1, 0.798, {persianaY: -220}),
  p(424, 17, -2, 0.781, {x: -8, persianaY: -80}),
  p(478, -7, 1, 0.84, {y: 30, empurra: 0.03, persianaY: -160}),
  p(585, 14, -2, 0.798, {persianaY: -40}),
  p(636, -10, 1.5, 0.806, {empurra: -0.05, persianaY: -180}),
];

const GANCHO: Record<Variante, Def[]> = {
  A: [p(0, 14, -2.5, 0.773, {x: -10, persianaY: -140}), p(T.ganchoA.corte, -11, 1.5, 0.84, {x: 10, empurra: 0.05, persianaY: -60})],
  B: [p(0, -14, 2, 0.781, {persianaY: -100}), p(T.ganchoB.cai, -9, 4, 0.8, {persianaY: -60, empurra: -0.02, y: 30})],
};

export const planos = (v: Variante): Plano[] => {
  const t0 = t0De(v);
  return [...GANCHO[v], ...MIOLO.map((d) => ({...d, de: d.de + t0}))];
};

/** Câmera na mão: soma de senos lentos, sem repetição perceptível. */
export const mao = (f: number) => ({
  x: 7 * Math.sin(f * 0.045 + 1) + 3 * Math.sin(f * 0.12 + 2) + 1.2 * Math.sin(f * 0.37),
  y: 5 * Math.sin(f * 0.038 + 3) + 2.5 * Math.sin(f * 0.11) + 1 * Math.sin(f * 0.41 + 1),
  r: 0.35 * Math.sin(f * 0.03 + 0.5) + 0.15 * Math.sin(f * 0.09 + 2),
  guinada: 1.1 * Math.sin(f * 0.026 + 1) + 0.4 * Math.sin(f * 0.07),
});

/** Quão perto a câmera está da tela, em todos os planos. */
const ZOOM = 1.09;

export type Pose = Plano & {k: number; tempo: number; foco: number; mao: ReturnType<typeof mao>};

export const pose = (planosV: Plano[], f: number, total: number): Pose => {
  let k = 0;
  for (let i = 0; i < planosV.length; i++) if (f >= planosV[i].de) k = i;
  const pl = planosV[k];
  const fim = planosV[k + 1]?.de ?? total;
  const tempo = prog(f, pl.de, fim);
  // logo depois do corte a lente ainda "procura" o foco por 4 quadros
  const foco = k === 0 ? 0 : 1 - suave(prog(f, pl.de, pl.de + 4));
  return {...pl, k, tempo, foco, escala: pl.escala * ZOOM * (1 + pl.empurra * suave(tempo)), mao: mao(f)};
};
