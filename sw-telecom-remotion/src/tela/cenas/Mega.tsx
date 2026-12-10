import React from 'react';
import {ancora, pal as dita, useAnuncio} from '../../lib/tempo';
import {completo, largura, metricas} from '../../lib/medir';
import {entraForte, entraSai, prog} from '../../lib/util';
import {Odometro} from '../../componentes/Odometro';
import {PESADA, Pilha, borrao} from '../tipo';
import {Onda} from '../elementos';
import type {Paleta} from '../paleta';
import {R3} from '../regioes/geo';

/**
 * "Tem 350 mega": as casas do número giram e travam uma a uma, no ritmo da fala.
 * Depois o último algarismo (o zero) cresce e vira a órbita dos canais, empurrando o resto
 * para fora da tela.
 */
export const VIRA_ORBITA = 420;
export const ORBITA_PRONTA = 432;

/** largura da coluna e centro de cada casa (x do mundo) */
export const colunas = (n: number) => {
  const tp = completo(PESADA);
  const tam = R3.ODO_TAM;
  const col = Math.max(...'0123456789'.split('').map((d) => largura(d, tp, tam))) - 0.02 * tam;
  const xs = Array.from({length: n}, (_, i) => R3.ODO.x - (col * n) / 2 + (i + 0.5) * col);
  return {col, xs, cap: metricas(tp).cap * tam};
};

/** centro do último algarismo: é onde a órbita nasce */
export const centroOrbita = (velocidade: number) => {
  const {xs} = colunas(String(velocidade).length);
  return {x: xs[xs.length - 1], y: R3.ODO.y};
};

/** empurrão para fora, a partir do centro da órbita */
const empurra = (r: number, x: number, y: number, o: {x: number; y: number}) => {
  const e = entraForte(prog(r, VIRA_ORBITA, VIRA_ORBITA + 10));
  const dx = x - o.x;
  const dy = y - o.y;
  const n = Math.hypot(dx, dy) || 1;
  return {tx: (dx / n) * 900 * e, ty: (dy / n) * 900 * e, op: 1 - prog(r, VIRA_ORBITA + 4, VIRA_ORBITA + 10), blur: 16 * e};
};

export const Mega: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  const {props} = useAnuncio();
  if (r < 372 || r > VIRA_ORBITA + 12) return null;
  const digitos = String(props.plano.velocidade).split('').map(Number);
  const {xs} = colunas(digitos.length);
  const o = centroOrbita(props.plano.velocidade);
  // cada casa trava num momento da fala: "trezentos", "cinquenta", "mega"
  const travas = [dita('mega', 1) + 2, dita('mega', 3) + 1, ancora('mega') - 2];
  const inicio = 380;
  const a = ancora('mega');
  return (
    <>
      {(() => {
        const p = empurra(r, -230, 700, o);
        return (
          <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, transform: `translate(${p.tx}px, ${p.ty}px)`, opacity: p.op, filter: p.blur > 0.5 ? `blur(${p.blur.toFixed(1)}px)` : undefined}}>
            <Pilha r={r} cx={-230} cy={700} pal={pal} linhas={[{p: [{t: 'Tem', f: dita('mega', 0), tam: 120, cor: 'apoio'}]}]} />
          </div>
        );
      })()}
      {digitos.map((d, i) => {
        const ultimo = i === digitos.length - 1;
        const trava = travas[i] ?? travas[travas.length - 1];
        const p = entraSai(prog(r, inicio, trava));
        const pos = d + 20 * (1 - p) * (1 + i * 0.3) + 10 * i;
        const rolando = prog(r, inicio, trava) < 1;
        const e = ultimo ? {tx: 0, ty: 0, op: 1 - prog(r, VIRA_ORBITA, VIRA_ORBITA + 4), blur: 0} : empurra(r, xs[i], R3.ODO.y, o);
        const filtro = rolando ? borrao('y', 6) : e.blur > 0.5 ? `blur(${e.blur.toFixed(1)}px)` : undefined;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 0,
              height: 0,
              transform: `translate(${e.tx}px, ${e.ty}px)`,
              opacity: prog(r, inicio, inicio + 3) * e.op,
              filter: filtro,
            }}
          >
            <Odometro pos={[pos]} cx={xs[i]} y={R3.ODO.y} tam={R3.ODO_TAM} cor={pal.tinta} tipo={PESADA} brilho={false} />
          </div>
        );
      })}
      {(() => {
        const p = empurra(r, 0, 1330, o);
        return (
          <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, transform: `translate(${p.tx}px, ${p.ty}px)`, opacity: p.op, filter: p.blur > 0.5 ? `blur(${p.blur.toFixed(1)}px)` : undefined}}>
            <Pilha r={r} cx={0} cy={1330} pal={pal} linhas={[{p: [{t: 'Mega', f: a, tam: 250, cor: 'destaque', ent: 'zoom'}]}]} />
          </div>
        );
      })()}
      <Onda x={0} y={1300} t={r - a} cor={pal.destaque} R={420} />
    </>
  );
};
