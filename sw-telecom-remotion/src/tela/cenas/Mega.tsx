import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ancora, pal as dita, useAnuncio} from '../../lib/tempo';
import {entraSai, prog} from '../../lib/util';
import {Odometro} from '../../componentes/Odometro';
import {PESADA, Pilha, borrao} from '../tipo';
import {Bolhas, Onda, fora} from '../elementos';
import type {CenaProps} from './tipos';
import {saida} from '../transicoes';

/** "Tem 350 mega": as casas do número giram e travam uma a uma, no ritmo da fala. */
export const SAI = saida('mega', 419);
export const Mega: React.FC<CenaProps> = ({r, pal}) => {
  const {props} = useAnuncio();
  const digitos = String(props.plano.velocidade).split('').map(Number);
  // cada casa trava num momento da fala: "trezentos", "cinquenta", "mega"
  const travas = [dita('mega', 1) + 2, dita('mega', 3) + 1, ancora('mega') - 2];
  const inicio = 380;
  const pos = digitos.map((d, i) => {
    const p = entraSai(prog(r, inicio, travas[i] ?? travas[travas.length - 1]));
    return d + 20 * (1 - p) * (1 + i * 0.3) + 10 * i;
  });
  const vel = digitos.reduce((a: number, _d, i) => a + (prog(r, inicio, travas[i] ?? 0) < 1 ? 1 : 0), 0);
  const a = ancora('mega');
  const t = r - a;
  const tremor = t >= 0 ? 14 * Math.exp(-t / 4) * Math.sin(t * 2.7) : 0;
  const u = fora(r, SAI);
  return (
    <AbsoluteFill style={{transform: `translate(${tremor}px, ${-tremor * 0.5}px)`}}>
      <Bolhas f={r} cor={pal.bolha} op={0.25} entra={a - 4} itens={[{x: 500, y: 860, r: 520}]} />
      <Pilha r={r} cy={420} pal={pal} sai={SAI} linhas={[{p: [{t: 'Tem', f: dita('mega', 0), tam: 120, cor: 'apoio'}]}]} />
      <AbsoluteFill style={{opacity: prog(r, inicio, inicio + 3) * (1 - u), filter: vel > 0 ? borrao('y', 3 + 2 * vel) : borrao('r', 12 * u)}}>
        <Odometro pos={pos} cx={500} y={780} tam={360} cor={pal.tinta} tipo={PESADA} brilho={false} />
      </AbsoluteFill>
      <Pilha r={r} cy={1110} pal={pal} sai={SAI} linhas={[{p: [{t: 'Mega', f: a, tam: 250, cor: 'destaque', ent: 'zoom'}]}]} />
      <Onda x={500} y={1080} t={t} cor={pal.destaque} R={420} />
    </AbsoluteFill>
  );
};
