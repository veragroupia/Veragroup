import React from 'react';
import {pal as dita} from '../../lib/tempo';
import {saiForte} from '../../lib/util';
import {comVida, linear, trilha} from '../camera';
import {CLIQUE_FINAL, Final, FIM_FALA} from '../cenas/Final';
import type {MundoProps, Regiao} from './tipos';

/** Região 5, clara: nasce do clique. Logo, assinatura e o botão. */
const Mundo: React.FC<MundoProps> = ({r, pal}) => <Final r={r} pal={pal} />;

const ENTRA = 627;

const base = trilha([
  {f: ENTRA, x: 0, y: -40, z: 0.6},
  {f: 650, x: 0, y: 0, z: 1, ease: saiForte},
  {f: 700, x: 8, y: 10, z: 1.03, rot: -0.5, ease: linear},
  {f: 737, x: 0, y: 18, z: 1.04, rot: -0.7, ease: linear},
]);

export const CLARO5: Regiao = {
  id: 'claro5',
  fundo: 'claro',
  ambiente: 'bolhas',
  de: ENTRA,
  cam: comVida(base, [
    [dita('marca', 2), 8],
    [FIM_FALA, 8],
    [CLIQUE_FINAL, 6],
  ]),
  Mundo,
};
