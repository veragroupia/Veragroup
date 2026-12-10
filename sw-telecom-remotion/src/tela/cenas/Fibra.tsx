import React from 'react';
import {pal as dita} from '../../lib/tempo';
import {entraSai, limitar, mistura, prog, saiForte} from '../../lib/util';
import {Pilha} from '../tipo';
import type {Cam} from '../camera';
import {caminho, trecho} from '../caminho';
import type {Paleta} from '../paleta';
import {FIBRAS, R2} from '../regioes/geo';

/**
 * A fibra é um elemento só, do começo ao fim da região escura:
 * nasce do núcleo (a luz que estava na ponta do cabo) como três fios de luz,
 * se enrola no anel do "não para", desenrola em velocidade no "ultra rápida" e
 * termina deitada no contrato como as linhas do texto.
 */
export const ACENDE = 74;
export const ENROLA = [94, 108] as const;
export const DESENROLA = 199;
export const CHEGA_CONTRATO = 240;
const VIRA_LINHA = [238, 250] as const;

const A = R2.ANEL;
const RA = R2.RAIO_ANEL;
const N = 96;

const pontoOnda = (i: number, s: number, r: number) => {
  const f = FIBRAS[i];
  const amp = [42, 30, 34][i] * (0.4 + 0.6 * Math.sin(Math.PI * s));
  return {x: -720 + 1440 * s, y: f.d * 1.6 + amp * Math.sin(s * 11 + i * 1.9 + r * 0.09)};
};
const pontoAnel = (i: number, s: number) => {
  const R = RA + FIBRAS[i].d;
  const th = Math.PI + 2 * Math.PI * s;
  return {x: A.x + R * Math.cos(th), y: A.y + R * Math.sin(th)};
};
/** forma da fibra i no quadro r (antes de desenrolar) */
const ponto = (i: number, s: number, r: number) => {
  const k = entraSai(prog(r, ENROLA[0] + Math.abs(s - 0.5) * 6, ENROLA[1]));
  if (k <= 0) return pontoOnda(i, s, r);
  if (k >= 1) return pontoAnel(i, s);
  const a = pontoOnda(i, s, r);
  const b = pontoAnel(i, s);
  return {x: mistura(a.x, b.x, k), y: mistura(a.y, b.y, k)};
};
const linhaDe = (i: number, r: number) => {
  let d = '';
  for (let j = 0; j <= N; j++) {
    const p = ponto(i, j / N, r);
    d += `${j ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }
  return d;
};

/** caminho da fibra depois de desenrolar: do anel até a linha do contrato */
export const viagem = (i: number) => {
  const f = FIBRAS[i];
  const R = RA + f.d;
  const ly = R2.LINHAS_Y[f.linha];
  const lx = R2.LINHAS_X0 + R2.LINHAS_W[f.linha];
  const y = 1100 + f.d;
  return caminho(`M${A.x + R},${A.y} C${A.x + R + 420},${A.y} 900,${y} 1400,${y} L2800,${y} C3200,${y} 3250,${ly} ${R2.LINHAS_X0},${ly} L${lx},${ly}`);
};
/** x da cabeça da fibra durante a viagem */
const cabecaX = (i: number, r: number) => {
  const f = FIBRAS[i];
  const x0 = A.x + RA + f.d;
  const fim = R2.LINHAS_X0 + R2.LINHAS_W[f.linha];
  if (r < 212) return mistura(x0, 2650, entraSai(prog(r, DESENROLA, 212)));
  if (r < 226) return mistura(2650, 2800, prog(r, 212, 226));
  return mistura(2800, fim, entraSai(prog(r, 226, CHEGA_CONTRATO)));
};

const VERDE_LUZ = '#B8F26A';

const Pulso: React.FC<{x: number; y: number; ang: number; tam: number; op: number}> = ({x, y, ang, tam, op}) => (
  <div
    style={{
      position: 'absolute',
      left: x - tam * 2.2,
      top: y - tam / 2,
      width: tam * 4.4,
      height: tam,
      borderRadius: tam,
      background: `linear-gradient(to right, #FFFFFF00, #FFFFFF 70%, #FFFFFF)`,
      transform: `rotate(${ang}rad)`,
      opacity: op,
      boxShadow: `0 0 ${tam * 2}px ${VERDE_LUZ}`,
    }}
  />
);

export const Fibras: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  if (r < ACENDE - 2) return null;
  const vira = saiForte(prog(r, VIRA_LINHA[0], VIRA_LINHA[1]));
  const cor = vira > 0 ? `color-mix(in srgb, ${pal.destaque} ${(100 * (1 - vira)).toFixed(0)}%, #D5DAD2)` : pal.destaque;
  const brilho = 1 - vira;
  const elementos: React.ReactNode[] = [];
  const pulsos: React.ReactNode[] = [];
  FIBRAS.forEach((f, i) => {
    const esp = mistura(f.esp, 16, vira);
    const op = mistura(f.op, 1, vira);
    if (r < DESENROLA + 8) {
      // fase 1 e 2: onda que nasce do centro, depois anel
      const d = r < ENROLA[0] ? saiForte(prog(r, ACENDE + i * 2, ACENDE + 14 + i * 2)) : 1;
      const tr = trecho(0.5 - d / 2, 0.5 + d / 2);
      const desenrola = entraSai(prog(r, DESENROLA, DESENROLA + 8));
      const pathD = r < ENROLA[1] ? linhaDe(i, r) : null;
      const R = RA + f.d;
      const anelD = `M${A.x + R},${A.y} A${R},${R} 0 1 1 ${A.x - R},${A.y} A${R},${R} 0 1 1 ${A.x + R},${A.y}`;
      const usa = pathD ?? anelD;
      const t2 = pathD ? tr : trecho(desenrola, 1);
      elementos.push(
        <g key={`a${i}`} opacity={op}>
          <path d={usa} pathLength={1} fill="none" stroke={pal.destaque} strokeOpacity={0.22} strokeWidth={esp * 4} strokeLinecap="round" {...t2} />
          <path d={usa} pathLength={1} fill="none" stroke={pal.destaque} strokeWidth={esp} strokeLinecap="round" {...t2} />
        </g>,
      );
      // pulsos: para fora do centro na onda, girando no anel (cada vez mais rápido)
      const n = i === 0 ? 8 : 5;
      for (let k = 0; k < n; k++) {
        let s: number;
        let visivel = true;
        if (r < ENROLA[1]) {
          const lado = k % 2 ? 1 : -1;
          const u = (k * 0.11 + (r - ACENDE) * 0.014) % 0.5;
          s = 0.5 + lado * u;
          visivel = u < d / 2;
        } else {
          const giro = (r - ENROLA[1]) * 0.012 + 0.006 * Math.max(0, r - 186) ** 2 / 2;
          s = (k / n + giro + i * 0.13) % 1;
          if (r >= DESENROLA) {
            // no desenrolar, só o arco que sobra
            const sAnel = (s + 0.5) % 1;
            visivel = sAnel >= desenrola;
          }
        }
        if (!visivel) continue;
        const p = ponto(i, s, Math.min(r, ENROLA[1]));
        const q = ponto(i, s + 0.002, Math.min(r, ENROLA[1]));
        pulsos.push(<Pulso key={`p${i}-${k}`} x={p.x} y={p.y} ang={Math.atan2(q.y - p.y, q.x - p.x) + (r < ENROLA[1] && s < 0.5 ? Math.PI : 0)} tam={esp * 1.1} op={0.9 * f.op} />);
      }
    }
    if (r >= DESENROLA) {
      // fase 3: a viagem até o contrato
      const c = viagem(i);
      const b = c.fracDoX(cabecaX(i, r));
      const a = mistura(0, c.fracDoX(R2.LINHAS_X0), entraSai(prog(r, CHEGA_CONTRATO, CHEGA_CONTRATO + 10)));
      const tr = trecho(a, b);
      elementos.push(
        <g key={`v${i}`} opacity={op}>
          {brilho > 0 ? <path d={c.d} pathLength={1} fill="none" stroke={pal.destaque} strokeOpacity={0.22 * brilho} strokeWidth={esp * 4} strokeLinecap="round" {...tr} /> : null}
          <path d={c.d} pathLength={1} fill="none" stroke={cor} strokeWidth={esp} strokeLinecap="round" {...tr} />
        </g>,
      );
      const cab = c.ponto(b);
      if (brilho > 0.05 && b < 0.999) {
        pulsos.push(
          <div
            key={`c${i}`}
            style={{
              position: 'absolute',
              left: cab.x - esp * 5,
              top: cab.y - esp * 5,
              width: esp * 10,
              height: esp * 10,
              borderRadius: '50%',
              background: `radial-gradient(circle, #FFFFFF 0%, ${VERDE_LUZ} 30%, ${pal.destaque}00 70%)`,
              opacity: brilho,
            }}
          />,
        );
      }
      // pulsos correndo atrás da cabeça
      const n = i === 0 ? 10 : 6;
      for (let k = 0; k < n; k++) {
        const s = a + ((k / n + (r - DESENROLA) * 0.03) % 1) * (b - a);
        const p = c.ponto(s);
        pulsos.push(<Pulso key={`q${i}-${k}`} x={p.x} y={p.y} ang={c.angulo(s)} tam={esp * 1.1} op={0.9 * f.op * brilho} />);
      }
    }
  });
  return (
    <>
      <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {elementos}
      </svg>
      {pulsos}
    </>
  );
};

/** O núcleo de luz: a ponta do cabo vista por dentro. Vai para o centro do anel e vira o selo. */
export const Nucleo: React.FC<{r: number; pal: Paleta; cam: Cam}> = ({r, pal, cam}) => {
  if (r >= 121) return null;
  const k = entraSai(prog(r, ENROLA[0], ENROLA[1]));
  const x = mistura(0, A.x, k);
  const y = mistura(0, A.y, k);
  const R = Math.max(26, limitar(20 / cam.z, 0, 320)) * (1 + 0.12 * Math.sin(r * 0.5));
  return (
    <div
      style={{
        position: 'absolute',
        left: x - R * 2.4,
        top: y - R * 2.4,
        width: R * 4.8,
        height: R * 4.8,
        borderRadius: '50%',
        background: `radial-gradient(circle, #FFFFFF 0%, #FFFFFF 12%, ${VERDE_LUZ} 22%, ${pal.destaque}66 38%, ${pal.destaque}00 70%)`,
      }}
    />
  );
};

export const FibraTexto: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  if (r > 130) return null;
  return (
    <Pilha
      r={r}
      cx={0}
      cy={-465}
      pal={pal}
      maxLarg={780}
      linhas={[
        {p: [{t: 'É', f: dita('jogo', 0), tam: 130, cor: 'apoio'}, {t: 'fibra', f: dita('jogo', 1), tam: 270, cor: 'destaque', ent: 'zoom'}], al: 'esq'},
        {p: [{t: 'óptica', f: dita('jogo', 2), tam: 270, ent: 'dir'}], al: 'dir'},
      ]}
    />
  );
};
