import React from 'react';
import {Img, staticFile} from 'remotion';
import {ancora, pal as dita, useAnuncio} from '../../lib/tempo';
import {entraSai, mistura, mola, prog, saiForte} from '../../lib/util';
import {Pilha} from '../tipo';
import {Botao, Cursor, Onda, Pilula, desde} from '../elementos';
import type {Paleta} from '../paleta';

/**
 * Logo oficial (inteiro, sem alteração), assinatura, cidades e o botão clicado de novo.
 * Nasce do clique da região anterior. A última imagem fica 1 s.
 * Mundo da região 5: a assinatura fica em (0, 30).
 */
export const FIM_FALA = ancora('assinatura');
export const BOTAO_FINAL = {x: 0, y: 410};
export const ENTRA_BOTAO = FIM_FALA + 9;
export const CLIQUE_FINAL = FIM_FALA + 19;

export const Final: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  const {props} = useAnuncio();
  if (r < 625) return null;
  const t = desde(r, dita('marca', 0));
  const m = mola(t, 14, 0.55);
  const soco = 1 + 0.05 * Math.sin(Math.PI * prog(r, dita('marca', 2) - 2, dita('marca', 2) + 6));
  const btn = BOTAO_FINAL;
  const ida = entraSai(prog(r, ENTRA_BOTAO, CLIQUE_FINAL - 3));
  const cx = mistura(420, btn.x + 110, ida);
  const cy = mistura(740, btn.y + 10, ida);
  const clique = Math.sin(Math.PI * prog(r, CLIQUE_FINAL - 2, CLIQUE_FINAL + 4));
  const pulso = r > CLIQUE_FINAL + 4 ? Math.sin(((r - CLIQUE_FINAL) / 14) * Math.PI) ** 2 : 0;
  const [c1, c2] = props.cidades;
  return (
    <>
      {t >= 0 ? (
        <Img
          src={staticFile('logo.svg')}
          style={{
            position: 'absolute',
            left: -330,
            top: -485,
            width: 660,
            transform: `scale(${(0.6 + 0.4 * m) * soco * (1 + 0.0016 * Math.max(0, t))})`,
            opacity: prog(t, 0, 3),
            filter: t < 7 ? `blur(${(10 * (1 - saiForte(prog(t, 0, 7)))).toFixed(1)}px)` : undefined,
          }}
        />
      ) : null}
      <Pilha
        r={r}
        cx={0}
        cy={30}
        pal={pal}
        linhas={[
          {p: props.assinatura.antes.split(' ').map((w, k) => ({t: w, f: dita('assinatura', k), tam: 118}))},
          {
            p: props.assinatura.destaque.split(' ').map((w, k) => ({
              t: w,
              f: dita('assinatura', 2 + Math.min(k, 2)),
              tam: 140,
              cor: k ? ('destaque' as const) : ('tinta' as const),
              ent: k === 2 ? ('zoom' as const) : ('sobe' as const),
            })),
          },
        ]}
      />
      <Pilula r={r} f={FIM_FALA + 4} cx={0} cy={250} texto={`${c2} e ${c1}`} tam={48} pal={pal} />
      <Botao r={r} cx={btn.x} cy={btn.y} texto={props.botao} tam={74} fundo={pal.destaque} cor="#FFFFFF" entra={ENTRA_BOTAO} aperto={clique} pulso={pulso} sombra="0 22px 60px rgba(60,100,20,0.35)" />
      <Onda x={btn.x + 110} y={btn.y + 10} t={r - CLIQUE_FINAL} cor={pal.destaque} R={150} />
      {r >= ENTRA_BOTAO ? <Cursor x={cx} y={cy} clique={clique} op={prog(r, ENTRA_BOTAO, ENTRA_BOTAO + 3)} tam={84} /> : null}
    </>
  );
};
