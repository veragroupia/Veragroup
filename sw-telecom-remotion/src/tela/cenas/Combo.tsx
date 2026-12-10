import React from 'react';
import {AbsoluteFill} from 'remotion';
import {pal as dita, useAnuncio} from '../../lib/tempo';
import {Pilha} from '../tipo';
import {Bolhas, Etiqueta, RABISCOS, Rabisco} from '../elementos';
import type {CenaProps} from './tipos';

/** "E o combo mais pedido": etiquetas empilhadas, como marca-texto, e uma seta à mão. */
export const SAI = 375;
export const Combo: React.FC<CenaProps> = ({r, pal}) => {
  const {props} = useAnuncio();
  return (
    <AbsoluteFill>
      <Bolhas f={r} cor={pal.bolha} entra={340} itens={[{x: 940, y: 1380, r: 300}, {x: 760, y: 1530, r: 120}, {x: 60, y: 160, r: 210}]} />
      <Pilha
        r={r}
        cy={470}
        pal={pal}
        sai={SAI}
        linhas={[{p: [{t: 'E', f: dita('combo', 0), tam: 120, cor: 'apoio'}, {t: 'o', f: dita('combo', 1), tam: 120, cor: 'apoio'}]}]}
      />
      <Etiqueta r={r} f={dita('combo', 2)} cx={500} cy={700} texto={props.plano.nome} tam={118} fundo={pal.destaque} cor="#FFFFFF" rot={-3} sai={SAI} />
      {props.plano.mostrarSelo ? (
        <Etiqueta r={r} f={dita('combo', 3)} cx={545} cy={880} texto={props.plano.selo} tam={104} fundo={pal.tinta} cor="#8CC63F" rot={2.5} sai={SAI + 1} />
      ) : null}
      <Rabisco r={r} f={dita('combo', 4)} d={RABISCOS.seta(180, 150)} x={740} y={1190} cor={pal.tinta} esp={8} dur={9} sai={SAI} rot={-160} />
    </AbsoluteFill>
  );
};
