import {entraSai} from '../lib/util';
import {ACIMA, ESCALA} from './quadro';

/**
 * Câmera de um mundo contínuo. (x, y) é o ponto do mundo que fica na MIRA da tela;
 * z é o zoom e rot a rotação, em graus. As unidades do mundo são as mesmas da área de desenho.
 */
export type Cam = {x: number; y: number; z: number; rot: number};

/** Ponto da tela (em unidades de desenho, quadro inteiro) onde a câmera aponta. */
export const MIRA = {x: 500, y: 780 + ACIMA};

export const linear = (t: number) => t;

export type Chave = {f: number; x?: number; y?: number; z?: number; rot?: number; ease?: (t: number) => number};

/**
 * Trilha da câmera por chaves. Cada chave diz onde a câmera está no quadro `f`;
 * `ease` vale para o trecho que termina nela. O zoom é interpolado em escala logarítmica,
 * para um mergulho ter a mesma velocidade aparente do começo ao fim.
 */
export const trilha = (chaves: Chave[]) => {
  const cs: {f: number; x: number; y: number; z: number; rot: number; ease?: (t: number) => number}[] = [];
  let ant = {x: 0, y: 0, z: 1, rot: 0};
  for (const c of chaves) {
    const n = {f: c.f, x: c.x ?? ant.x, y: c.y ?? ant.y, z: c.z ?? ant.z, rot: c.rot ?? ant.rot, ease: c.ease};
    cs.push(n);
    ant = n;
  }
  return (f: number): Cam => {
    const p = cs[0];
    if (f <= p.f) return {x: p.x, y: p.y, z: p.z, rot: p.rot};
    for (let i = 1; i < cs.length; i++) {
      const b = cs[i];
      if (f < b.f) {
        const a = cs[i - 1];
        const e = (b.ease ?? entraSai)((f - a.f) / (b.f - a.f));
        return {
          x: a.x + (b.x - a.x) * e,
          y: a.y + (b.y - a.y) * e,
          z: Math.exp(Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * e),
          rot: a.rot + (b.rot - a.rot) * e,
        };
      }
    }
    const u = cs[cs.length - 1];
    return {x: u.x, y: u.y, z: u.z, rot: u.rot};
  };
};

/** Mundo → tela (unidades de desenho do quadro inteiro). */
export const paraTela = (c: Cam, x: number, y: number) => {
  const a = (c.rot * Math.PI) / 180;
  const dx = (x - c.x) * c.z;
  const dy = (y - c.y) * c.z;
  return {x: MIRA.x + dx * Math.cos(a) - dy * Math.sin(a), y: MIRA.y + dx * Math.sin(a) + dy * Math.cos(a)};
};

export const transformaMundo = (c: Cam) => `translate(${MIRA.x}px, ${MIRA.y}px) rotate(${c.rot}deg) scale(${c.z}) translate(${-c.x}px, ${-c.y}px)`;

/**
 * Vida na câmera: um balanço de mão leve, sempre ligado, e tremores nos impactos
 * (quadro, força em unidades de tela). O tremor também dá um soco curto no zoom.
 */
export const comVida = (base: (f: number) => Cam, impactos: [number, number][] = [], balanco = 1) => (f: number): Cam => {
  const c = base(f);
  let sx = balanco * (5 * Math.sin(f * 0.043) + 3 * Math.sin(f * 0.071 + 1));
  let sy = balanco * (6 * Math.sin(f * 0.037 + 2) + 3 * Math.sin(f * 0.09));
  let rot = balanco * 0.35 * Math.sin(f * 0.029 + 0.5);
  let soco = 1;
  for (const [f0, a] of impactos) {
    const t = f - f0;
    if (t < 0 || t > 30) continue;
    const s = a * Math.exp(-t / 4) * Math.sin(t * 2.6);
    sx += s;
    sy += 0.45 * s;
    rot += 0.04 * s;
    soco *= 1 + (a / 400) * Math.exp(-t / 5) * (t < 2 ? t / 2 : 1);
  }
  return {x: c.x + sx / c.z, y: c.y + sy / c.z, z: c.z * soco, rot: c.rot + rot};
};

/**
 * Desfoque de movimento da câmera: mede quanto o centro da tela anda entre meio quadro de vídeo
 * antes e meio depois e devolve o filtro direcional (eixo dominante) mais um desfoque de zoom.
 * `vel` = quadros da animação por quadro de vídeo (o relógio desacelera a animação).
 */
export const borraoCam = (cam: (f: number) => Cam, f: number, vel = 1) => {
  const c = cam(f);
  const c1 = cam(f - 0.5 * vel);
  const c2 = cam(f + 0.5 * vel);
  const s1 = paraTela(c1, c.x, c.y);
  const s2 = paraTela(c2, c.x, c.y);
  const vx = Math.abs(s2.x - s1.x) * ESCALA;
  const vy = Math.abs(s2.y - s1.y) * ESCALA;
  const partes: string[] = [];
  const k = Math.max(vx, vy) / 20;
  if (k >= 0.6) partes.push(`url(#mb${vx > vy ? 'x' : 'y'}-${Math.min(14, Math.max(1, Math.round(k)))})`);
  const dz = Math.abs(Math.log(c2.z / c1.z));
  const bz = Math.min(7, dz * 34);
  if (bz >= 0.5) partes.push(`blur(${bz.toFixed(1)}px)`);
  return partes.length ? partes.join(' ') : undefined;
};
