import React from 'react';
import {pal as dita} from '../../lib/tempo';
import {entraSai, saiForte} from '../../lib/util';
import {comVida, linear, trilha} from '../camera';
import {CLIQUE_FINAL, Final, FIM_FALA} from '../cenas/Final';
import type {MundoProps, Regiao} from './tipos';

/** Região 5, clara: nasce do clique. Logo, assinatura e o botão. */
const Mundo: React.FC<MundoProps> = ({r, pal}) => <Final r={r} pal={pal} />;

const ENTRA = 627;

const base = trilha([
  {f: ENTRA, x: 0, y: -330, z: 0.6},
  // "esse é a SW Telecom": o logo grande no centro
  {f: 650, x: 0, y: -300, z: 1.15, ease: saiForte},
  {f: 668, x: 0, y: -290, z: 1.2, rot: -0.6, ease: linear},
  // a assinatura chega: desce até ela
  {f: 690, x: 0, y: 0, z: 1.0, rot: 0.3, ease: entraSai},
  {f: 737, x: 0, y: 12, z: 1.04, rot: -0.5, ease: linear},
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
