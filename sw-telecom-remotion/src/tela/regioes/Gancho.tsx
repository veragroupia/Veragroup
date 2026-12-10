import React from 'react';
import {T, type Variante} from '../../lib/tempo';
import {entraSai, limitar, prog, saiForte} from '../../lib/util';
import {GanchoA} from '../cenas/GanchoA';
import {GanchoB} from '../cenas/GanchoB';
import {TH, TW} from '../quadro';
import type {MundoProps, Regiao} from './tipos';

/**
 * O gancho, desenhado como antes (quadro fixo). No fim, o spinner volta a girar,
 * fecha o anel e se abre num disco claro: é por ele que o anúncio inteiro entra.
 */
const SPINNER = {A: {x: 500, y: 1180, R: 54}, B: {x: 500, y: 1050, R: 60}};
/** começo do anel (rel) */
export const ANEL_INI = -10;
const FECHA = -3;
const ABRE = 0;
const FIM = 11;

const raioPortal = (v: Variante, r: number) => {
  const s = SPINNER[v];
  if (r < ABRE) return (s.R - 5) * saiForte(prog(r, FECHA, ABRE));
  const t = prog(r, ABRE, FIM);
  return s.R - 5 + 2300 * t ** 2.2;
};

const AnelPortal: React.FC<{v: Variante; r: number}> = ({v, r}) => {
  if (r < ANEL_INI) return null;
  const s = SPINNER[v];
  const R = Math.max(s.R, raioPortal(v, r) + 6);
  const arco = 0.28 + 0.72 * entraSai(prog(r, ANEL_INI, FECHA));
  // gira rápido e freia quando fecha
  const giro = 300 + 26 * (r - ANEL_INI) - 6 * Math.max(0, r - FECHA) ** 1.3;
  const abre = prog(r, ABRE, FIM);
  const esp = 10 * (1 - abre) + 3 * abre;
  const op = limitar(1 - abre * 1.1, 0, 1);
  const C = 2 * Math.PI * R;
  return (
    <svg width={2 * R + 40} height={2 * R + 40} style={{position: 'absolute', left: s.x - R - 20, top: s.y - R - 20, overflow: 'visible', opacity: op}}>
      <g transform={`rotate(${giro} ${R + 20} ${R + 20})`}>
        <circle cx={R + 20} cy={R + 20} r={R} fill="none" stroke="#FFFFFF" strokeOpacity={0.18 * (1 - prog(r, FECHA - 2, FECHA))} strokeWidth={esp} />
        <circle cx={R + 20} cy={R + 20} r={R} fill="none" stroke="#FFFFFF" strokeWidth={esp} strokeLinecap="round" strokeDasharray={`${C * arco} ${C}`} />
      </g>
      {/* clarão no instante em que abre */}
      <circle cx={R + 20} cy={R + 20} r={R + 10} fill="none" stroke="#FFFFFF" strokeOpacity={0.5 * Math.exp(-Math.max(0, r - ABRE) / 3) * (r >= ABRE ? 1 : 0)} strokeWidth={30} style={{filter: 'blur(8px)'}} />
    </svg>
  );
};

export const regiaoGancho = (v: Variante): Regiao => {
  const t0 = v === 'A' ? T.ganchoA.duracao : T.ganchoB.duracao;
  const Mundo: React.FC<MundoProps> = ({r, pal}) => {
    const abs = r + t0;
    return (
      <>
        <div style={{position: 'absolute', left: 0, top: 0, width: TW, height: TH}}>
          {v === 'A' ? <GanchoA r={abs} pal={pal} /> : <GanchoB r={abs} pal={pal} />}
        </div>
        <AnelPortal v={v} r={r} />
      </>
    );
  };
  const s = SPINNER[v];
  return {
    id: 'gancho',
    fundo: 'escuro',
    ambiente: 'nenhum',
    de: -100000,
    cam: () => ({x: 500, y: 780, z: 1, rot: 0}),
    Mundo,
    saida: {de: FECHA, ate: FIM, circulo: (r) => ({x: s.x, y: s.y, R: raioPortal(v, r)})},
  };
};
