import React from 'react';
import {ancora, pal as dita} from '../../lib/tempo';
import {entraForte, entraSai, saiForte} from '../../lib/util';
import type {Props} from '../../schema';
import {comVida, linear, trilha} from '../camera';
import {Combo} from '../cenas/Combo';
import {centroOrbita, Mega, ORBITA_PRONTA} from '../cenas/Mega';
import {Canais, raioTV, TV_ABRE, TV_FIM, TV_NASCE} from '../cenas/Canais';
import {R3} from './geo';
import type {MundoProps, Regiao} from './tipos';

/**
 * Região 3, clara. Nasce do círculo de luz em volta do ano: o nome do plano bate, a seta
 * desenhada puxa a câmera para baixo até o 350; o zero vira a órbita dos canais e no
 * centro dela nasce uma TV escura, que cresce e engole a tela (é o fundo do preço).
 */
const Mundo: React.FC<MundoProps> = ({r, pal}) => (
  <>
    <Combo r={r} pal={pal} />
    <Mega r={r} pal={pal} />
    <Canais r={r} pal={pal} />
  </>
);

const ENTRA = 336;

export const claro3 = (props: Props): Regiao => {
  const o = centroOrbita(props.plano.velocidade);
  const base = trilha([
    {f: ENTRA, x: 0, y: -20, z: 0.5},
    {f: 354, x: 0, y: 0, z: 1, ease: saiForte},
    {f: 368, z: 1.04, ease: linear},
    // a seta puxa para baixo
    {f: 384, x: 0, y: R3.ODO.y + 20, z: 1, ease: entraSai},
    {f: 420, z: 1.05, ease: linear},
    // o zero vira órbita: centra nela
    {f: ORBITA_PRONTA + 1, x: o.x, y: o.y - 100, z: 1, ease: entraSai},
    {f: TV_ABRE, z: 1.05, ease: linear},
    {f: TV_FIM, z: 1.15, ease: entraForte},
  ]);
  return {
    id: 'claro3',
    fundo: 'claro',
    ambiente: 'bolhas',
    de: ENTRA,
    cam: comVida(base, [
      [dita('combo', 2), 6],
      [dita('combo', 3), 8],
      [ancora('mega'), 16],
      [TV_NASCE, 8],
      [dita('canais', 1), 6],
      [dita('canais', 3), 6],
    ]),
    Mundo,
    saida: {de: TV_ABRE, ate: TV_FIM, circulo: (r) => ({x: o.x, y: o.y, R: raioTV(r)})},
  };
};
