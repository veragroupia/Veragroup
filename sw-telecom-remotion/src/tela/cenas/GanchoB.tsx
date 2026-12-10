import React from 'react';
import {AbsoluteFill} from 'remotion';
import {T, useAnuncio} from '../../lib/tempo';
import {css, completo} from '../../lib/medir';
import {prog} from '../../lib/util';
import {Pilha} from '../tipo';
import {Bolhas, Girando, Traco} from '../elementos';
import {TW} from '../Sala';
import type {CenaProps} from './tipos';

/**
 * Gancho B: "Salto e Itu: sua internet cai?". No "cai", o sinal perde as barras,
 * tudo despenca da tela e sobra o "Carregando…".
 */
const G = T.ganchoB;
const P = G.palavras;

export const GanchoB: React.FC<CenaProps> = ({r, pal}) => {
  const {props} = useAnuncio();
  const [c1, c2] = props.cidades;
  const q = Math.max(0, r - (G.cai + 3));
  const queda = 2.6 * q * q;
  const barras = [1, 1 - prog(r, G.cai + 4, G.cai + 6), 1 - prog(r, G.cai + 2, G.cai + 4), 1 - prog(r, G.cai, G.cai + 2)];
  const ti = completo({familia: 'Inter', peso: 500});
  const pontos = Math.floor(r / 6) % 4;
  return (
    <AbsoluteFill>
      <Bolhas f={r} cor={pal.bolha} op={0.22} itens={[{x: 960, y: 1450, r: 260}, {x: 40, y: 150, r: 170}]} />
      <AbsoluteFill style={{transform: `translateY(${queda}px) rotate(${q * 0.9}deg)`, transformOrigin: '30% 40%'}}>
        <Pilha
          r={r}
          cy={600}
          pal={pal}
          linhas={[
            {p: [{t: `${c1}`, f: P[0].f, tam: 130, cor: 'destaque'}, {t: 'e', f: P[1].f, tam: 110, cor: 'apoio'}, {t: `${c2}:`, f: P[2].f, tam: 130, cor: 'destaque'}], al: 'esq'},
            {p: [{t: 'sua', f: P[3].f, tam: 130}, {t: 'internet', f: P[4].f, tam: 130, ent: 'dir'}], al: 'esq'},
            {p: [{t: 'cai?', f: G.cai, tam: 360, ent: 'zoom'}], al: 'esq'},
          ]}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{transform: `translateY(${queda * 1.3}px) rotate(${-q * 1.4}deg)`, transformOrigin: '50% 75%'}}>
        <Traco nome="sinal" cx={500} cy={1200} larg={250} desenho={prog(r, 4, 16)} cor={pal.destaque} esp={14} opTracos={barras} />
      </AbsoluteFill>
      <Girando f={r} cx={TW / 2} cy={1050} R={60} cor="#FFFFFF" op={prog(r, G.cai + 16, G.cai + 20) * (1 - prog(r, G.duracao - 4, G.duracao))} />
      <div style={{...css(ti, 42), position: 'absolute', top: 1150, width: TW, textAlign: 'center', color: '#E6E9EC', opacity: prog(r, G.cai + 18, G.cai + 22) * (1 - prog(r, G.duracao - 4, G.duracao))}}>
        Carregando<span style={{display: 'inline-block', width: 50, textAlign: 'left'}}>{'.'.repeat(pontos)}</span>
      </div>
    </AbsoluteFill>
  );
};
