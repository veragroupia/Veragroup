import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {ancora, pal as dita, useAnuncio} from '../../lib/tempo';
import {entraSai, mola, prog, saiForte} from '../../lib/util';
import {Pilha} from '../tipo';
import {Bolhas, Botao, Cursor, Onda, Pilula, desde} from '../elementos';
import type {CenaProps} from './tipos';

/** Logo oficial, assinatura, cidades e o botão clicado. A última imagem fica 1 s. */
export const Final: React.FC<CenaProps> = ({r, pal}) => {
  const {props} = useAnuncio();
  const t = desde(r, dita('marca', 0));
  const m = mola(t, 14, 0.55);
  const soco = 1 + 0.05 * Math.sin(Math.PI * prog(r, dita('marca', 2) - 2, dita('marca', 2) + 6));
  const fim = ancora('assinatura');
  const estouro = r >= fim ? Math.exp(-(r - fim) / 10) : 0;
  const btn = {x: 500, y: 1190};
  const entraBotao = fim + 9;
  const clicaEm = fim + 19;
  const ida = entraSai(prog(r, entraBotao, clicaEm - 3));
  const cx = 920 + (btn.x + 110 - 920) * ida;
  const cy = 1520 + (btn.y + 10 - 1520) * ida;
  const clique = Math.sin(Math.PI * prog(r, clicaEm - 2, clicaEm + 4));
  const pulso = r > clicaEm + 4 ? Math.sin(((r - clicaEm) / 14) * Math.PI) ** 2 : 0;
  const [c1, c2] = props.cidades;
  return (
    <AbsoluteFill>
      <Bolhas
        f={r}
        cor={pal.bolha}
        entra={632}
        op={1}
        itens={[
          {x: 930 + 30 * estouro, y: 1420, r: 300 * (1 + 0.15 * estouro)},
          {x: 760, y: 1560, r: 120},
          {x: 60, y: 120, r: 210 * (1 + 0.15 * estouro)},
        ]}
      />
      {t >= 0 ? (
        <Img
          src={staticFile('logo.svg')}
          style={{
            position: 'absolute',
            left: 500 - 330,
            top: 470 - 175,
            width: 660,
            transform: `scale(${(0.6 + 0.4 * m) * soco * (1 + 0.0016 * Math.max(0, t))})`,
            opacity: prog(t, 0, 3),
            filter: `blur(${(10 * (1 - saiForte(prog(t, 0, 7)))).toFixed(1)}px)`,
          }}
        />
      ) : null}
      <Pilha
        r={r}
        cy={810}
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
      <Pilula r={r} f={fim + 4} cx={500} cy={1030} texto={`${c2} e ${c1}`} tam={48} pal={pal} />
      <Botao r={r} cx={btn.x} cy={btn.y} texto={props.botao} tam={74} fundo={pal.destaque} cor="#FFFFFF" entra={entraBotao} aperto={clique} pulso={pulso} sombra="0 22px 60px rgba(60,100,20,0.35)" />
      <Onda x={btn.x + 110} y={btn.y + 10} t={r - clicaEm} cor={pal.destaque} R={150} />
      {r >= entraBotao ? <Cursor x={cx} y={cy} clique={clique} op={prog(r, entraBotao, entraBotao + 3)} tam={84} /> : null}
    </AbsoluteFill>
  );
};
