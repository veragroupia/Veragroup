import React from 'react';
import {ancora, pal as dita} from '../../lib/tempo';
import {entraForte, entraSai, prog, saiForte} from '../../lib/util';
import {comVida, linear, trilha} from '../camera';
import {Preco} from '../cenas/Preco';
import {CLIQUE, Cta, pontoDoClique} from '../cenas/Cta';
import type {MundoProps, Regiao} from './tipos';

/**
 * Região 4, escura: o lado de dentro da TV. O preço bate, o traço verde embaixo dele
 * desce e vira o botão; a câmera recua para caber o preço, as letras miúdas e a chamada.
 * O clique no "já" abre a região final.
 */
const Mundo: React.FC<MundoProps> = ({r, pal}) => (
  <>
    <Preco r={r} pal={pal} />
    <Cta r={r} pal={pal} />
  </>
);

const ENTRA = 472;
const ABRE = 627;
const FIM = 639;

const base = trilha([
  {f: ENTRA, x: 0, y: 0, z: 0.72},
  {f: 492, x: 0, y: -20, z: 1, ease: saiForte},
  {f: 497, z: 1.0, ease: linear},
  // "cento e dezenove": empurra para dentro do 119, girando
  {f: 510, x: 30, y: -30, z: 1.12, rot: -1.6, ease: saiForte},
  // "reais": recua e vira para o outro lado quando o R$ chega
  {f: 520, x: -15, y: -15, z: 1.0, rot: 1.2, ease: entraSai},
  {f: 531, x: -25, y: -5, z: 1.02, rot: 1.4, ease: linear},
  // "e noventa e nove"
  {f: 541, x: 15, y: 15, z: 1.03, rot: -0.9, ease: saiForte},
  {f: 553, x: 20, y: 25, z: 1.0, rot: -1.1, ease: linear},
  // "centavos", "por mês"
  {f: 563, x: 0, y: 40, z: 1.03, rot: 0.6, ease: saiForte},
  {f: 582, x: 0, y: 55, z: 1.04, rot: 0, ease: linear},
  // recua e desce: o traço vira botão embaixo do preço
  {f: 596, x: 0, y: 358, z: 0.79, ease: entraSai},
  {f: ABRE, z: 0.81, ease: linear},
  {f: FIM + 1, x: pontoDoClique().x, y: pontoDoClique().y, z: 1, ease: entraForte},
]);

export const ESCURO4: Regiao = {
  id: 'escuro4',
  fundo: 'escuro',
  ambiente: 'poeira',
  de: ENTRA,
  cam: comVida(base, [
    [ancora('preco'), 18],
    [dita('preco', 5), 5],
    [dita('preco', 6), 8],
    [dita('preco', 8), 8],
    [dita('preco', 10), 5],
    [dita('preco', 11), 5],
    [dita('preco', 13), 6],
    [CLIQUE, 10],
  ]),
  Mundo,
  saida: {
    de: ABRE,
    ate: FIM,
    circulo: (r) => ({...pontoDoClique(), R: 2600 * entraSai(prog(r, ABRE, FIM))}),
  },
};
