import React from 'react';
import {pal as dita, useAnuncio} from '../../lib/tempo';
import {entraForte, prog} from '../../lib/util';
import {Pilha} from '../tipo';
import {Etiqueta, Rabisco} from '../elementos';
import type {Paleta} from '../paleta';

/**
 * "E o combo mais pedido": o marca-texto verde varre o nome do plano, o selo bate embaixo
 * e uma seta desenhada à mão aponta para baixo, puxando a câmera até o 350.
 * Mundo da região 3: o nome do plano fica em (0, 0).
 */
export const SETA = {x: 330, y: 280, d: 'M0,0 C70,150 40,320 -120,440', fim: {x: -120, y: 440}};
export const SETA_F = dita('combo', 4);

const ponta = () => {
  // direção do fim da curva (do último controle até o fim)
  const dx = -160;
  const dy = 120;
  const n = Math.hypot(dx, dy);
  const ux = dx / n;
  const uy = dy / n;
  // as asas: a direção de volta (-u) girada 28° para cada lado
  const asa = (s: number) => {
    const a = (s * 28 * Math.PI) / 180;
    const rx = -ux * Math.cos(a) + uy * Math.sin(a);
    const ry = -ux * Math.sin(a) - uy * Math.cos(a);
    return {x: SETA.fim.x + 46 * rx, y: SETA.fim.y + 46 * ry};
  };
  const a = asa(1);
  const b = asa(-1);
  return `M${a.x.toFixed(1)},${a.y.toFixed(1)} L${SETA.fim.x},${SETA.fim.y} L${b.x.toFixed(1)},${b.y.toFixed(1)}`;
};

export const Combo: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  const {props} = useAnuncio();
  if (r < 336 || r > 432) return null;
  // quando o zero vira órbita, tudo aqui em cima é empurrado para fora pelo alto
  const e = entraForte(prog(r, 420, 430));
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, transform: `translate(${-120 * e}px, ${-800 * e}px) rotate(${-8 * e}deg)`, opacity: 1 - prog(r, 424, 430), filter: e > 0.03 ? `blur(${(16 * e).toFixed(1)}px)` : undefined}}>
      <Pilha r={r} cx={0} cy={-240} pal={pal} linhas={[{p: [{t: 'E', f: dita('combo', 0), tam: 140, cor: 'apoio'}, {t: 'o', f: dita('combo', 1), tam: 140, cor: 'apoio'}]}]} />
      <Etiqueta r={r} f={dita('combo', 2)} cx={0} cy={0} texto={props.plano.nome} tam={118} fundo={pal.destaque} cor="#FFFFFF" rot={-3} />
      {props.plano.mostrarSelo ? <Etiqueta r={r} f={dita('combo', 3)} cx={45} cy={180} texto={props.plano.selo} tam={104} fundo={pal.tinta} cor="#8CC63F" rot={2.5} /> : null}
      <Rabisco r={r} f={SETA_F} d={`${SETA.d} ${ponta()}`} x={SETA.x} y={SETA.y} cor={pal.tinta} esp={9} dur={10} />
    </div>
  );
};
