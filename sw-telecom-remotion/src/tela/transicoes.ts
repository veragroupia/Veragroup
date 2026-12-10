import {entraForte, entraSai, limitar, prog, saiForte} from '../lib/util';
import type {Cena} from './cenas/tipos';
import {ALTURA, LARGURA} from './quadro';

/**
 * Como cada cena sai para a próxima.
 * cima/baixo/esq/dir: chicote (whip pan). O quadro inteiro corre naquela direção com
 * desfoque de movimento e a cena seguinte chega colada, com um assentamento no fim.
 * zoom: a cena voa na direção da câmera e a próxima vem do fundo.
 * corte: corte seco (o "Travou, né?" do gancho A).
 */
export type Transicao = 'cima' | 'baixo' | 'esq' | 'dir' | 'zoom' | 'corte';

export const SAIDA: Record<string, Transicao> = {
  ganchoA: 'corte',
  travou: 'cima',
  ganchoB: 'cima',
  logo: 'baixo',
  naoAcontece: 'cima',
  fibra: 'esq',
  naoPara: 'dir',
  ultra: 'cima',
  pegadinha: 'baixo',
  saltoItu: 'cima',
  desde: 'zoom',
  combo: 'cima',
  mega: 'baixo',
  canais: 'cima',
  preco: 'zoom',
  cta: 'baixo',
};

/**
 * Quadro em que os elementos de uma cena começam a sair. Numa saída por chicote ou zoom
 * o conteúdo inteiro é levado pela transição, então os elementos ficam até o fim.
 */
export const saida = (id: string, sai: number) => (SAIDA[id] === 'corte' ? sai : sai + 100000);

/** quadros da transição antes e depois da troca de cena */
const ANTES = 3;
const DEPOIS = 4;
const ASSENTA = 9;

/** tf/filtro valem para a camada inteira (fundo junto); tfConteudo/filtroConteudo só para o desenho da cena. */
export type Camada = {c: Cena; i: number; tf: string; filtro?: string; op: number; tfConteudo?: string; filtroConteudo?: string};

const DIRECAO: Record<'cima' | 'baixo' | 'esq' | 'dir', [number, number]> = {
  cima: [0, -1],
  baixo: [0, 1],
  esq: [-1, 0],
  dir: [1, 0],
};

/** Movimento lento dentro da cena, para o quadro nunca ficar parado. Alterna o tipo por cena. */
const deriva = (i: number, f: number, c: Cena) => {
  const t = prog(f, c.de, c.ate);
  const e = entraSai(t) * 0.6 + t * 0.4;
  switch (i % 4) {
    case 0:
      return {x: 0, y: 0, s: 1 + 0.025 * e, r: 0};
    case 1:
      return {x: 0, y: 24 - 48 * e, s: 1.008, r: 0};
    case 2:
      return {x: 0, y: 0, s: 1.025 - 0.022 * e, r: 0.45 - 0.9 * e};
    default:
      return {x: 0, y: -22 + 44 * e, s: 1.008, r: 0};
  }
};

const tfDe = (x: number, y: number, s: number, r: number) =>
  `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${s.toFixed(4)}) rotate(${r.toFixed(3)}deg)`;

const desfoqueDir = (eixo: 'x' | 'y', v: number) => {
  const k = Math.round(limitar(Math.abs(v) / 34, 0, 14));
  return k >= 1 ? `url(#mb${eixo}-${k})` : undefined;
};

/** Camadas (uma ou duas cenas) a desenhar no quadro f, já com transformação e filtro. */
export const camadasEm = (cenas: Cena[], f: number): Camada[] => {
  let i = cenas.findIndex((c) => f >= c.de && f < c.ate);
  if (i < 0) i = cenas.length - 1;
  // a troca mais próxima: a do começo desta cena ou a do fim
  let a = -1;
  if (i > 0 && f < cenas[i].de + DEPOIS + ASSENTA) a = i - 1;
  else if (i < cenas.length - 1 && f >= cenas[i].ate - ANTES) a = i;

  const sozinha = (k: number, extra = {x: 0, y: 0, s: 1}): Camada => {
    const d = deriva(k, f, cenas[k]);
    return {c: cenas[k], i: k, tf: tfDe(d.x + extra.x, d.y + extra.y, d.s * extra.s, d.r), op: 1};
  };

  if (a < 0) return [sozinha(i)];
  const tipo = SAIDA[cenas[a].id] ?? 'corte';
  if (tipo === 'corte') return [sozinha(i)];
  const b = cenas[a].ate;
  const t = prog(f, b - ANTES, b + DEPOIS);
  const dur = ANTES + DEPOIS;

  if (tipo === 'zoom') {
    if (f >= b + DEPOIS) return [sozinha(i)];
    // a cena que sai acelera na direção da câmera e some; a que entra vem do fundo
    const sai = entraForte(prog(f, b - ANTES, b + 1));
    const entra = saiForte(prog(f, b - 1, b + DEPOIS));
    const camadas: Camada[] = [];
    if (f >= b - 1) {
      const d = deriva(a + 1, f, cenas[a + 1]);
      // o fundo da cena nova já ocupa o quadro; só o desenho vem pequeno, do fundo
      camadas.push({
        c: cenas[a + 1],
        i: a + 1,
        tf: tfDe(d.x, d.y, d.s, d.r),
        tfConteudo: `scale(${(0.62 + 0.38 * entra).toFixed(4)})`,
        filtroConteudo: entra < 0.97 ? `blur(${(16 * (1 - entra)).toFixed(1)}px)` : undefined,
        op: prog(f, b - 1, b + 1),
      });
    }
    if (f < b + 1) {
      const d = deriva(a, f, cenas[a]);
      camadas.push({
        c: cenas[a],
        i: a,
        tf: tfDe(d.x, d.y, d.s * (1 + 1.1 * sai), d.r),
        filtro: sai > 0.03 ? `blur(${(22 * sai).toFixed(1)}px)` : undefined,
        op: 1 - prog(f, b - 1, b + 1),
      });
    }
    return camadas;
  }

  const [dx, dy] = DIRECAO[tipo];
  const D = dx ? LARGURA : ALTURA;
  const eixo = dx ? 'x' : 'y';
  if (f >= b + DEPOIS) {
    // assentamento: a cena nova passa um pouco do ponto e volta
    const s = prog(f, b + DEPOIS, b + DEPOIS + ASSENTA);
    const amp = 46 * Math.sin(Math.PI * s) * Math.pow(1 - s, 1.4);
    return [sozinha(i, {x: dx * amp, y: dy * amp, s: 1})];
  }
  const p = entraSai(t);
  const v = ((entraSai(limitar(t + 0.5 / dur, 0, 1)) - entraSai(limitar(t - 0.5 / dur, 0, 1))) * D);
  const filtro = desfoqueDir(eixo, v);
  const dA = deriva(a, f, cenas[a]);
  const dB = deriva(a + 1, f, cenas[a + 1]);
  return [
    {c: cenas[a], i: a, tf: tfDe(dA.x + dx * p * D, dA.y + dy * p * D, dA.s, dA.r), filtro, op: 1},
    {c: cenas[a + 1], i: a + 1, tf: tfDe(dB.x + dx * (p - 1) * D, dB.y + dy * (p - 1) * D, dB.s, dB.r), filtro, op: 1},
  ];
};
