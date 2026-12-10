import React from 'react';
import {AbsoluteFill} from 'remotion';
import {pal as dita, useAnuncio} from '../../lib/tempo';
import {css, completo} from '../../lib/medir';
import {entraSai, prog} from '../../lib/util';
import {Pilha} from '../tipo';
import {Bolhas, Botao, Cursor, Onda, fora} from '../elementos';
import type {CenaProps} from './tipos';
import {saida} from '../transicoes';

/** "Toca no link e assina já": tela verde, o cursor vai até o botão e clica no "já". */
export const SAI = saida('cta', 631);
export const Cta: React.FC<CenaProps> = ({r, pal}) => {
  const {props} = useAnuncio();
  const ja = dita('toca', 5);
  const btn = {x: 500, y: 980};
  const ida = entraSai(prog(r, 600, ja - 3));
  const cx = 900 + (btn.x + 120 - 900) * ida + 60 * Math.sin(Math.PI * ida);
  const cy = 1480 + (btn.y + 10 - 1480) * ida;
  const clique = Math.sin(Math.PI * prog(r, ja - 2, ja + 4));
  const u = fora(r, SAI);
  const ti = completo({familia: 'Inter', peso: 600});
  return (
    <AbsoluteFill>
      <Bolhas f={r} cor={pal.bolha} op={0.5} entra={584} itens={[{x: 960, y: 140, r: 260}, {x: 40, y: 1480, r: 260}]} />
      <Pilha
        r={r}
        cy={500}
        pal={pal}
        sai={SAI}
        linhas={[
          {p: [{t: 'Toca', f: dita('toca', 0), tam: 140}, {t: 'no', f: dita('toca', 1), tam: 140}, {t: 'link', f: dita('toca', 2), tam: 140, cor: 'destaque', ent: 'dir'}]},
          {p: [{t: 'e', f: dita('toca', 3), tam: 140}, {t: 'assina', f: dita('toca', 4), tam: 140}, {t: 'já!', f: ja, tam: 180, cor: 'destaque', ent: 'zoom'}]},
        ]}
      />
      <Botao r={r} cx={btn.x} cy={btn.y} texto={props.botao} tam={76} fundo="#15181A" cor="#FFFFFF" entra={600} aperto={clique} sai={SAI} sombra="0 24px 60px rgba(20,40,0,0.35)" />
      <Onda x={btn.x + 120} y={btn.y + 10} t={r - ja} cor="#FFFFFF" R={150} />
      <div style={{...css(ti, 42), position: 'absolute', width: 1000, top: 1110, textAlign: 'center', color: pal.apoio, opacity: prog(r, 606, 612) * (1 - u)}}>swtelecom.com.br</div>
      {r >= 600 && u < 1 ? <Cursor x={cx} y={cy} clique={clique} op={prog(r, 600, 603) * (1 - u)} tam={84} /> : null}
    </AbsoluteFill>
  );
};
