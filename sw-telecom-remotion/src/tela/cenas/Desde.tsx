import React from 'react';
import {AbsoluteFill} from 'remotion';
import {pal as dita, useAnuncio} from '../../lib/tempo';
import {css, completo, metricas} from '../../lib/medir';
import {entraSai, limitar, prog} from '../../lib/util';
import {Pilha, PESADA, borrao} from '../tipo';
import {RABISCOS, Rabisco, fora} from '../elementos';
import type {CenaProps} from './tipos';
import {saida} from '../transicoes';

/** "Desde 2003": os anos rolam como um seletor e param no ano certo, na palavra "três". */
export const SAI = saida('desde', 339);
const PASSO = 250;
const TAM = 250;
const CY = 880;

export const Desde: React.FC<CenaProps> = ({r, pal}) => {
  const {props} = useAnuncio();
  const alvo = props.desde;
  const ini = alvo - 9;
  const pousa = dita('desde', 4);
  const p = entraSai(prog(r, dita('desde', 0), pousa));
  const pos = ini + (alvo - ini) * p;
  const vel = Math.abs((alvo - ini) * (entraSai(prog(r + 0.5, dita('desde', 0), pousa)) - entraSai(prog(r - 0.5, dita('desde', 0), pousa))));
  const u = fora(r, SAI);
  const tp = completo(PESADA);
  const m = metricas(tp);
  const assentou = prog(r, pousa - 1, pousa + 3);
  return (
    <AbsoluteFill>
      <Pilha r={r} cy={420} pal={pal} sai={SAI} linhas={[{p: [{t: 'Desde', f: dita('desde', 0), tam: 140}]}]} />
      <AbsoluteFill
        style={{
          opacity: prog(r, 302, 306) * (1 - u),
          filter: borrao('y', limitar(vel * 9, 0, 14)),
          maskImage: `linear-gradient(to bottom, transparent ${CY - 420}px, black ${CY - 200}px, black ${CY + 200}px, transparent ${CY + 420}px)`,
          WebkitMaskImage: `linear-gradient(to bottom, transparent ${CY - 420}px, black ${CY - 200}px, black ${CY + 200}px, transparent ${CY + 420}px)`,
        }}
      >
        {Array.from({length: 12}, (_, k) => ini - 1 + k).map((ano) => {
          const d = ano - pos;
          if (Math.abs(d) > 2.2) return null;
          const atual = ano === alvo ? assentou : 0;
          const s = 1 - 0.32 * Math.min(1, Math.abs(d));
          return (
            <div
              key={ano}
              style={{
                ...css(tp, TAM),
                position: 'absolute',
                width: 1000,
                textAlign: 'center',
                top: CY + d * PASSO - (m.topo + m.cap / 2) * TAM,
                color: atual > 0 ? pal.destaque : pal.tinta,
                opacity: 0.28 + 0.72 * Math.max(atual, 1 - Math.min(1, Math.abs(d)) * 1.2),
                transform: `scale(${s * (1 + 0.08 * Math.sin(Math.PI * atual))})`,
                textShadow: atual > 0 ? `0 0 30px ${pal.destaque}99, 0 0 90px ${pal.destaque}44` : undefined,
              }}
            >
              {ano}
            </div>
          );
        })}
      </AbsoluteFill>
      <Rabisco r={r} f={pousa + 3} d={RABISCOS.circulo(640, 270)} x={190} y={CY - 150} cor={pal.destaque} esp={9} dur={10} sai={SAI} />
    </AbsoluteFill>
  );
};
