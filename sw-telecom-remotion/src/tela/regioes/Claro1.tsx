import React from 'react';
import {acaso, entraForte, entraSai, mola, prog, saiForte} from '../../lib/util';
import {completo, metricas} from '../../lib/medir';
import {comVida, linear, trilha} from '../camera';
import {caminho, trecho} from '../caminho';
import {Onda} from '../elementos';
import {Logo, LOGO_ALT, SOLTA} from '../cenas/Logo';
import {LINHAS_NAO, NaoAcontece, RISCA} from '../cenas/NaoAcontece';
import {medirPilha, PESADA} from '../tipo';
import type {Paleta} from '../paleta';
import {R1} from './geo';
import type {MundoProps, Regiao} from './tipos';

/**
 * Região 1, clara. O logo sai do disco do spinner, solta uma gota verde que cai, quica
 * e estoura no "não"; o risco que corta o spinner continua como um cabo, e a câmera
 * entra pela ponta do cabo.
 */

const centroDoNao = () => {
  const m = medirPilha(LINHAS_NAO, R1.NAO.x, R1.NAO.y).palavras[1];
  const cap = metricas(completo(PESADA)).cap;
  return {x: m.x + m.w / 2, y: m.base - (cap * m.pal.tam) / 2};
};

// gota: pendura, cai, quica e estoura
const CAI = SOLTA + 2;
const BATE = 42;
const ESTOURA = 47;
const Y0 = LOGO_ALT / 2 + 26;

const posGota = (r: number, alvoY: number) => {
  const g = (2 * (alvoY - Y0)) / (BATE - CAI) ** 2;
  if (r < CAI) return {y: Y0, v: 0};
  if (r < BATE) return {y: Y0 + 0.5 * g * (r - CAI) ** 2, v: g * (r - CAI)};
  const u = (r - BATE) / (ESTOURA - BATE);
  return {y: alvoY - 70 * 4 * u * (1 - u), v: -70 * 4 * (1 - 2 * u) / (ESTOURA - BATE)};
};

const Gota: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  if (r < SOLTA - 1 || r > ESTOURA + 14) return null;
  const alvo = centroDoNao();
  if (r < ESTOURA) {
    const {y, v} = posGota(r, alvo.y);
    const R = 26 * mola(r - (SOLTA - 1), 8, 0.5);
    // estica na queda, achata ao bater
    const achata = r >= BATE ? Math.exp(-(r - BATE) / 1.2) : 0;
    const sy = (1 + Math.min(0.9, Math.abs(v) / 90)) * (1 - 0.45 * achata);
    const sx = 1 / Math.sqrt(sy);
    const rastro = Math.min(200, Math.abs(v) * 2.2);
    return (
      <>
        {v > 4 ? (
          <div
            style={{
              position: 'absolute',
              left: alvo.x - R * 0.7,
              top: y - rastro,
              width: R * 1.4,
              height: rastro,
              borderRadius: R,
              background: `linear-gradient(to bottom, ${pal.bolha}00, ${pal.bolha}88)`,
            }}
          />
        ) : null}
        <div
          style={{
            position: 'absolute',
            left: alvo.x - R,
            top: y - R,
            width: 2 * R,
            height: 2 * R,
            borderRadius: '50%',
            background: `radial-gradient(circle at 35% 30%, #D6F2A8 0%, ${pal.bolha} 45%, #6FA92E 100%)`,
            transform: `scale(${sx}, ${sy})`,
            transformOrigin: r >= BATE ? '50% 100%' : '50% 50%',
            boxShadow: `0 10px 30px ${pal.bolha}66`,
          }}
        />
        <Onda x={alvo.x} y={alvo.y + 20} t={r - BATE} cor={pal.bolha} R={120} />
      </>
    );
  }
  // estouro: anel e faíscas
  const t = r - ESTOURA;
  const p = saiForte(t / 14);
  return (
    <>
      <Onda x={alvo.x} y={alvo.y} t={t} cor={pal.bolha} R={420} />
      {Array.from({length: 12}, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + acaso(i) * 0.4;
        const d = (180 + 260 * acaso(i * 3.3)) * p;
        const R = 10 * (1 - p) + 2;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: alvo.x + Math.cos(a) * d - R,
              top: alvo.y + Math.sin(a) * d - R + 40 * p * p,
              width: 2 * R,
              height: 2 * R,
              borderRadius: '50%',
              background: pal.bolha,
              opacity: 1 - p,
            }}
          />
        );
      })}
    </>
  );
};

// cabo: nasce do fim do risco e termina de frente para a câmera
const CABO_INI = RISCA + 3;
const CABO_FIM = CABO_INI + 9;
const PONTA_INI = CABO_FIM - 2;

const Cabo: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  if (r < CABO_INI) return null;
  const c = caminho(R1.CABO);
  const b = saiForte(prog(r, CABO_INI, CABO_FIM));
  const cab = c.ponto(b);
  const tr = trecho(0, b);
  const tp = r - PONTA_INI;
  const mp = tp >= 0 ? mola(tp, 10, 0.5) : 0;
  const P = R1.PONTA;
  const RP = R1.RAIO_PONTA;
  return (
    <>
      <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={R1.CABO} pathLength={1} fill="none" stroke="#2C3135" strokeWidth={34} strokeLinecap="round" {...tr} />
        <path d={R1.CABO} pathLength={1} fill="none" stroke={pal.bolha} strokeOpacity={0.35} strokeWidth={18} strokeLinecap="round" {...tr} />
        <path d={R1.CABO} pathLength={1} fill="none" stroke={pal.bolha} strokeWidth={7} strokeLinecap="round" {...tr} />
        {/* pulsos de luz correndo para a ponta */}
        <path d={R1.CABO} pathLength={1} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" strokeDasharray="0.05 0.2" strokeDashoffset={-r * 0.06} strokeOpacity={b} />
      </svg>
      {b < 1 ? (
        <div
          style={{
            position: 'absolute',
            left: cab.x - 30,
            top: cab.y - 30,
            width: 60,
            height: 60,
            borderRadius: '50%',
            background: `radial-gradient(circle, #FFFFFF 0%, ${pal.bolha} 35%, ${pal.bolha}00 70%)`,
          }}
        />
      ) : null}
      {tp >= 0 ? (
        <div style={{position: 'absolute', left: P.x, top: P.y, width: 0, height: 0, transform: `scale(${mp})`}}>
          {/* capa do cabo vista de frente */}
          <div style={{position: 'absolute', left: -RP - 16, top: -RP - 16, width: 2 * RP + 32, height: 2 * RP + 32, borderRadius: '50%', background: '#2C3135', boxShadow: '0 14px 40px rgba(0,0,0,0.35)'}} />
          <div style={{position: 'absolute', left: -RP, top: -RP, width: 2 * RP, height: 2 * RP, borderRadius: '50%', background: '#0C0E10', boxShadow: `inset 0 0 0 5px #3A4045`}} />
          <div
            style={{
              position: 'absolute',
              left: -30,
              top: -30,
              width: 60,
              height: 60,
              borderRadius: '50%',
              background: `radial-gradient(circle, #FFFFFF 0%, ${pal.bolha} 22%, ${pal.bolha}55 45%, ${pal.bolha}00 70%)`,
              transform: `scale(${1 + 0.15 * Math.sin(r * 0.6)})`,
            }}
          />
        </div>
      ) : null}
    </>
  );
};

const Mundo: React.FC<MundoProps> = ({r, pal}) => (
  <>
    <Logo r={r} pal={pal} />
    <NaoAcontece r={r} pal={pal} />
    <Cabo r={r} pal={pal} />
    <Gota r={r} pal={pal} />
  </>
);

const MERGULHO = 70;
const FIM = 78;

const base = trilha([
  {f: -3, x: 0, y: -60, z: 0.5},
  {f: 16, x: 0, y: 0, z: 1, ease: saiForte},
  {f: SOLTA + 1, z: 1.035, ease: linear},
  // acompanha a gota: acelera com ela e freia quando ela bate
  {f: 40, y: 760, ease: (t) => t * t},
  {f: 48, y: 1000, z: 1.0, ease: saiForte},
  {f: 61, z: 1.06, ease: linear},
  {f: MERGULHO, x: R1.PONTA.x, y: R1.PONTA.y, z: 1.7, ease: entraSai},
  {f: FIM, z: 26, ease: entraForte},
]);

export const CLARO1: Regiao = {
  id: 'claro1',
  fundo: 'claro',
  ambiente: 'bolhas',
  de: -3,
  cam: comVida(base, [
    [23, 5],
    [BATE, 6],
    [48, 16],
  ]),
  Mundo,
  saida: {de: MERGULHO - 2, ate: FIM, circulo: () => ({x: R1.PONTA.x, y: R1.PONTA.y, R: R1.RAIO_PONTA})},
};
