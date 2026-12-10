import React from 'react';
import {pal as dita, useAnuncio} from '../../lib/tempo';
import {css, completo, largura} from '../../lib/medir';
import {entraSai, mistura, mola, prog, saiForte} from '../../lib/util';
import {Pilha, PESADA, borrao} from '../tipo';
import {Cursor, Onda} from '../elementos';
import type {Paleta} from '../paleta';
import {R4} from '../regioes/geo';
import {sublinhado} from './Preco';

/**
 * "Toca no link e assina já": o traço verde embaixo do preço se solta, desce e vira o botão.
 * O cursor entra e clica no "já"; o clique abre a última região.
 */
export const RISCA_PRECO = dita('preco', 11);
export const VIRA_BOTAO = 584;
export const BOTAO_PRONTO = 598;
export const CLIQUE = dita('toca', 5);
const TAM = 76;
const ALT = 150;

/** ponto do clique, no mundo da região 4 */
export const pontoDoClique = () => ({x: R4.BOTAO.x + 110, y: R4.BOTAO.y + 10});

const BarraBotao: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  const {props} = useAnuncio();
  if (r < RISCA_PRECO - 2) return null;
  const sub = sublinhado(props.preco);
  const tp = completo({...PESADA, peso: 800});
  const larg = largura(props.botao, tp, TAM) + 2.5 * TAM;
  // 1) o traço se desenha da esquerda para a direita
  const risca = saiForte(prog(r, RISCA_PRECO - 2, RISCA_PRECO + 7));
  // 2) solta, desce em arco e incha até o tamanho do botão
  const k = entraSai(prog(r, VIRA_BOTAO, BOTAO_PRONTO));
  const pronto = r >= BOTAO_PRONTO ? mola(r - BOTAO_PRONTO, 12, 0.4) : 0;
  const w0 = sub.w * risca;
  const cx = mistura(sub.x + w0 / 2, R4.BOTAO.x, k) + 140 * Math.sin(Math.PI * k);
  const cy = mistura(sub.y, R4.BOTAO.y, k);
  // velocidade vertical estica a pílula na descida
  const vel = Math.sin(Math.PI * k);
  const w = mistura(w0, larg, k) * (1 - 0.25 * vel) * (1 + 0.06 * (pronto - 1) * (k >= 1 ? 1 : 0));
  const h = mistura(14, ALT, k) * (1 + 0.5 * vel) * (1 - 0.1 * (pronto - 1) * (k >= 1 ? 1 : 0));
  const aperto = Math.sin(Math.PI * prog(r, CLIQUE - 2, CLIQUE + 4));
  const espera = r > BOTAO_PRONTO + 8 && r < CLIQUE - 2 ? Math.sin(((r - BOTAO_PRONTO - 8) / 10) * Math.PI) ** 2 : 0;
  const rot = 6 * Math.sin(Math.PI * k) * (1 - k);
  const rotulo = prog(k, 0.75, 1);
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - w / 2,
        top: cy - h / 2,
        width: w,
        height: h,
        borderRadius: h / 2,
        background: pal.destaque,
        transform: `rotate(${rot}deg) scale(${(1 - 0.07 * aperto) * (1 + 0.035 * espera)})`,
        boxShadow: `0 0 ${18 + 40 * k}px ${pal.destaque}${k > 0.5 ? '77' : '55'}, 0 ${24 * k}px ${60 * k}px rgba(0,0,0,0.45)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {rotulo > 0 ? (
        <div style={{...css(tp, TAM), color: '#0B0D0F', opacity: rotulo, transform: `scale(${0.7 + 0.3 * rotulo})`, filter: rotulo < 1 ? borrao('r', 8 * (1 - rotulo)) : undefined}}>{props.botao}</div>
      ) : null}
    </div>
  );
};

export const Cta: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  if (r < 520 || r > 645) return null;
  const clique = pontoDoClique();
  const ida = entraSai(prog(r, 600, CLIQUE - 3));
  const x = mistura(430, clique.x, ida) + 70 * Math.sin(Math.PI * ida);
  const y = mistura(1400, clique.y, ida);
  const aperto = Math.sin(Math.PI * prog(r, CLIQUE - 2, CLIQUE + 4));
  const ti = completo({familia: 'Inter', peso: 600});
  return (
    <>
      <Pilha
        r={r}
        cx={0}
        cy={690}
        pal={pal}
        linhas={[
          {p: [{t: 'Toca', f: dita('toca', 0), tam: 130}, {t: 'no', f: dita('toca', 1), tam: 130}, {t: 'link', f: dita('toca', 2), tam: 130, cor: 'destaque', ent: 'dir'}]},
          {p: [{t: 'e', f: dita('toca', 3), tam: 130}, {t: 'assina', f: dita('toca', 4), tam: 130}, {t: 'já!', f: CLIQUE, tam: 170, cor: 'destaque', ent: 'zoom'}]},
        ]}
      />
      <BarraBotao r={r} pal={pal} />
      <Onda x={clique.x} y={clique.y} t={r - CLIQUE} cor="#FFFFFF" R={170} />
      <div style={{...css(ti, 42), position: 'absolute', left: -500, width: 1000, top: 1030, textAlign: 'center', color: pal.apoio, opacity: prog(r, 606, 612)}}>swtelecom.com.br</div>
      {r >= 600 ? <Cursor x={x} y={y} clique={aperto} op={prog(r, 600, 603)} tam={84} /> : null}
    </>
  );
};
