import React from 'react';
import {Easing} from 'remotion';
import {entraForte, entraSai, prog, saiForte} from '../../lib/util';
import {pal as dita} from '../../lib/tempo';
import {comVida, linear, trilha} from '../camera';
import {FibraTexto, Fibras, Nucleo} from '../cenas/Fibra';
import {NaoPara} from '../cenas/NaoPara';
import {Ultra} from '../cenas/Ultra';
import {Cartao, CartaoFundo, PegadinhaTexto} from '../cenas/Pegadinha';
import {Cidades, NA_CIDADE, NA_OUTRA, Rota} from '../cenas/SaltoItu';
import {Desde, DesdeTela, POUSA} from '../cenas/Desde';
import {R2, xDoAno} from './geo';
import type {MundoProps, Regiao} from './tipos';

/**
 * Região 2, escura. Começa dentro da ponta do cabo: o núcleo de luz solta as fibras;
 * elas se enrolam no anel do "não para", desenrolam em velocidade no "ultra rápida",
 * deitam no contrato como linhas de texto; o check puxa a rota de Salto e Itu, que vira
 * a régua dos anos até 2003. O círculo em volta do ano se enche de luz e abre a região 3.
 */
const Mundo: React.FC<MundoProps> = ({r, pal, cam}) => (
  <>
    <FibraTexto r={r} pal={pal} />
    <Ultra r={r} pal={pal} />
    <PegadinhaTexto r={r} pal={pal} />
    <CartaoFundo r={r} pal={pal} />
    <Rota r={r} pal={pal} cam={cam} />
    <Fibras r={r} pal={pal} />
    <Nucleo r={r} pal={pal} cam={cam} />
    <NaoPara r={r} pal={pal} />
    <Cartao r={r} pal={pal} />
    <Cidades r={r} pal={pal} />
    <Desde r={r} pal={pal} cam={cam} />
  </>
);

const Tela: React.FC<MundoProps> = ({r, pal}) => <DesdeTela r={r} pal={pal} />;

const ENTRA = 68;
const ABRE = 336;
const FIM = 349;

/** `desde`: o ano (prop) em que a régua para */
export const escuro2 = (desde: number): Regiao => {
const xAlvo = () => xDoAno(desde);

const base = trilha([
  {f: ENTRA, x: 0, y: 0, z: 0.06},
  {f: 90, x: 0, y: -150, z: 1.0, ease: saiForte},
  {f: 96, x: 30, y: -140, z: 1.03, ease: linear},
  {f: 108, x: 0, y: R2.ANEL.y - 80, z: 1.0, ease: entraSai},
  // o selo vira moeda: a câmera balança para um lado e para o outro a cada troca
  {f: 150, x: -25, z: 1.04, rot: -1.6, ease: entraSai},
  {f: 186, x: 25, z: 1.06, rot: 1.6, ease: entraSai},
  {f: 196, x: 0, z: 1.07, rot: 0, ease: linear},
  {f: 201, z: 1.0, ease: entraSai},
  {f: 212, x: R2.ULTRA.x, y: R2.ULTRA.y, ease: entraSai},
  {f: 226, x: R2.ULTRA.x + 130, ease: linear},
  {f: 240, x: R2.CARTAO.x + R2.CARTAO.w / 2, y: 700, ease: entraSai},
  {f: 264, z: 1.04, ease: linear},
  {f: 278, x: R2.CIDADES.x, y: R2.CIDADES.y, z: 1.0, ease: entraSai},
  {f: 296, z: 1.03, ease: linear},
  {f: POUSA + 1, x: xAlvo(), y: R2.ANO_Y + 60, z: 1.0, ease: Easing.bezier(0.5, 0, 0.12, 1)},
  {f: ABRE, z: 1.08, ease: linear},
  {f: FIM, z: 2.6, ease: entraForte},
]);

return {
  id: 'escuro2',
  fundo: 'escuro',
  ambiente: 'poeira',
  de: ENTRA,
  cam: comVida(base, [
    [dita('jogo', 4), 7],
    [dita('jogo', 7), 10],
    [dita('serie', 0), 6],
    [dita('serie', 3), 10],
    [dita('video', 0), 6],
    [dita('video', 3), 10],
    [dita('ultra', 0), 6],
    [dita('ultra', 1), 8],
    [dita('pegadinha', 2), 8],
    [NA_CIDADE, 7],
    [NA_OUTRA, 7],
    [POUSA, 12],
  ]),
  Mundo,
  Tela,
  saida: {
    de: ABRE,
    ate: FIM,
    circulo: (r) => ({
      x: xAlvo(),
      y: R2.ANO_Y,
      R: r < ABRE + 5 ? 290 * saiForte(prog(r, ABRE, ABRE + 5)) : 290 + 1700 * entraForte(prog(r, ABRE + 5, FIM)),
    }),
  },
};
};
