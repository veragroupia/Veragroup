import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {cores} from '../theme';
import {T, useAnuncio} from '../lib/tempo';
import {acaso, prog} from '../lib/util';
import {Linha} from '../componentes/Texto';
import {Icone} from '../componentes/Icones';
import {Carregando, Spinner} from '../componentes/Spinner';
import {FundoGancho} from './FundoGancho';
import {Y_SPINNER} from './GanchoA';

/**
 * Gancho B, para teste A/B: "Salto e Itu: sua internet cai?".
 * No "cai" o texto despenca, o sinal some e entra o mesmo spinner que vira o feixe.
 */
const G = T.ganchoB;
const P = G.palavras;

export const GanchoB: React.FC = () => {
  const f = useCurrentFrame();
  const {props} = useAnuncio();
  const [c1, c2] = props.cidades;
  const queda = (atraso: number, giro: number) => {
    const t = Math.max(0, f - (G.cai + atraso));
    return {transform: `translateY(${0.5 * 3.4 * t * t}px) rotate(${giro * t * t * 0.02}deg)`, transformOrigin: '540px 700px'};
  };
  const barras = [1, prog(f, 47, 49), prog(f, 42, 44), prog(f, 37, 39)].map((v, i) => (i === 0 ? 1 : 1 - v));
  const piscar = f >= G.cai && f < G.cai + 8 && acaso(Math.floor(f) * 3.7) < 0.5 ? 0.35 : 0;
  return (
    <AbsoluteFill style={{background: cores.preto, overflow: 'hidden'}}>
      <FundoGancho f={f} apagar={prog(f, G.cai, G.cai + 12)} />
      <AbsoluteFill style={{transform: `scale(${1.02 + 0.0022 * Math.min(f, G.cai)}) rotate(${1 - 0.025 * Math.min(f, G.cai)}deg)`}}>
        <AbsoluteFill style={queda(2, -1)}>
          <Linha
            rel={f}
            y={470}
            max={200}
            palavras={[
              {t: c1.toUpperCase(), f: -4, cor: cores.verde, brilho: true},
              {t: 'E', f: P[1].f},
              {t: `${c2.toUpperCase()}:`, f: P[2].f, cor: cores.verde, brilho: true},
            ]}
          />
        </AbsoluteFill>
        <AbsoluteFill style={queda(4, 1.2)}>
          <Linha rel={f} y={690} max={190} palavras={[{t: 'SUA', f: P[3].f}, {t: 'INTERNET', f: P[4].f}]} />
        </AbsoluteFill>
        <AbsoluteFill style={queda(8, -0.6)}>
          <Linha rel={f} y={930} max={320} entrada="impacto" palavras={[{t: 'CAI?', f: P[5].f}]} />
        </AbsoluteFill>
        <AbsoluteFill style={queda(0, 2)}>
          <Icone nome="sinal" cx={540} cy={1230} larg={210} desenho={prog(f, -10, 6)} opTracos={barras} brilho={0} espessura={12} />
        </AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{background: `rgba(255,255,255,${piscar})`}} />
      <Spinner f={f} cx={540} cy={Y_SPINNER} opacidade={prog(f, G.cai + 11, G.cai + 15)} abre={G.duracao - 8} />
      <Carregando f={f} y={Y_SPINNER + 100} opacidade={prog(f, G.cai + 13, G.cai + 17) * (1 - prog(f, G.duracao - 10, G.duracao - 5))} />
    </AbsoluteFill>
  );
};
