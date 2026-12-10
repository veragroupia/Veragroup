import React from 'react';
import {AbsoluteFill} from 'remotion';
import {pal as dita} from '../../lib/tempo';
import {css, completo} from '../../lib/medir';
import {mola, prog, saiForte} from '../../lib/util';
import {Pilha, borrao, MEDIA, PESADA} from '../tipo';
import {Traco, desde, fora} from '../elementos';
import type {CenaProps} from './tipos';
import {saida} from '../transicoes';

/** "E sem pegadinha no contrato": um contrato limpo sobe na tela e os itens recebem o check. */
export const SAI = saida('pegadinha', 267);
const ITENS = ['Cobrança fixa', 'Sem pegadinha'];

export const Pegadinha: React.FC<CenaProps> = ({r, pal}) => {
  const t = desde(r, 233);
  const m = mola(t, 14, 0.6);
  const u = fora(r, SAI);
  const bate = Math.sin(Math.PI * prog(r, dita('pegadinha', 4) - 2, dita('pegadinha', 4) + 6));
  const tp = completo(PESADA);
  const ti = completo({familia: 'Inter', peso: 600});
  const W = 600;
  const H = 520;
  return (
    <AbsoluteFill>
      <Pilha
        r={r}
        cy={330}
        pal={pal}
        sai={SAI}
        linhas={[
          {p: [{t: 'E', f: dita('pegadinha', 0), tam: 110, cor: 'apoio'}, {t: 'sem', f: dita('pegadinha', 1), tam: 110, cor: 'apoio'}], al: 'esq', dx: 20},
          {p: [{t: 'pegadinha', f: dita('pegadinha', 2), tam: 190, cor: 'destaque', ent: 'zoom'}]},
        ]}
      />
      {t >= 0 && u < 1 ? (
        <div
          style={{
            position: 'absolute',
            left: 500 - W / 2,
            top: 900 - H / 2,
            width: W,
            height: H,
            borderRadius: 26,
            background: '#F4F6F2',
            boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 0 2px ${pal.destaque}44`,
            transform: `translateY(${(1 - m) * 260}px) rotate(${-4 + 1.5 * bate}deg) scale(${(1 + 0.05 * bate) * (1 + 0.15 * u)})`,
            opacity: prog(t, 0, 4) * (1 - u),
            filter: borrao('y', 12 * (1 - saiForte(prog(t, 0, 7)))),
            padding: '46px 50px',
          }}
        >
          <div style={{...css(tp, 58), color: '#1D2023', display: 'flex', alignItems: 'center', gap: 22}}>
            <svg width={46} height={56} viewBox="0 0 46 56">
              <path d="M4,2 H30 L42,14 V54 H4 Z" fill="none" stroke="#1D2023" strokeWidth={4} strokeLinejoin="round" />
              <path d="M30,2 V14 H42" fill="none" stroke="#1D2023" strokeWidth={4} strokeLinejoin="round" />
            </svg>
            Contrato
          </div>
          {[0, 1, 2].map((k) => (
            <div key={k} style={{height: 16, borderRadius: 8, background: '#D5DAD2', width: [440, 380, 410][k], marginTop: k ? 18 : 34}} />
          ))}
          {ITENS.map((txt, k) => {
            const fk = dita('pegadinha', 4) + 1 + k * 5;
            const c = saiForte(prog(r, fk - 2, fk + 6));
            return (
              <div key={txt} style={{display: 'flex', alignItems: 'center', gap: 20, marginTop: k ? 22 : 40, ...css(ti, 42), color: '#1D2023'}}>
                <div style={{position: 'relative', width: 58, height: 58, borderRadius: 14, background: c > 0 ? pal.destaque : '#E2E6DF', transform: `scale(${1 + 0.25 * Math.sin(Math.PI * c)})`}}>
                  <Traco nome="check" cx={29} cy={29} larg={64} desenho={c} cor="#0B0D0F" esp={12} semCorpo />
                </div>
                {txt}
              </div>
            );
          })}
        </div>
      ) : null}
      <Pilha
        r={r}
        cy={1270}
        pal={pal}
        sai={SAI}
        linhas={[{p: [{t: 'no', f: dita('pegadinha', 3), tam: 110, tipo: MEDIA}, {t: 'contrato.', f: dita('pegadinha', 4), tam: 110, ent: 'dir'}]}]}
      />
    </AbsoluteFill>
  );
};
