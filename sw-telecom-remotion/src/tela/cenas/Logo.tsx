import React from 'react';
import {Img, staticFile} from 'remotion';
import {pal as palavra, seg} from '../../lib/tempo';
import {mola, prog, saiForte} from '../../lib/util';
import {Pilha} from '../tipo';
import {desde} from '../elementos';
import type {Paleta} from '../paleta';

/**
 * "Com a SW Telecom": o logo oficial, inteiro e sem alteração, sai de dentro do disco
 * que o spinner abriu. No "telecom" dá um soco; quando solta a gota verde, encolhe de leve.
 * Coordenadas do mundo: o logo fica em (0, 0).
 */
const S = seg('swTelecom');
export const LOGO_LARG = 800;
export const LOGO_ALT = (LOGO_LARG * 240.02) / 452.89;
/** quadro em que a gota se solta do logo */
export const SOLTA = 28;

export const Logo: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  if (r > 75) return null;
  const t = desde(r, palavra('swTelecom', 2));
  const m = mola(t, 14, 0.55);
  const nitido = saiForte(prog(t, 0, 7));
  const soco = 1 + 0.05 * Math.sin(Math.PI * prog(r, palavra('swTelecom', 4) - 2, palavra('swTelecom', 4) + 6));
  // a gota se desprende: o logo sobe um pouco e volta
  const solta = Math.sin(Math.PI * prog(r, SOLTA - 2, SOLTA + 8));
  return (
    <>
      <Pilha r={r} cx={0} cy={-330} pal={pal} linhas={[{p: [{t: 'Com a', f: S.ini - 3, tam: 130, cor: 'apoio'}]}]} />
      {t >= 0 ? (
        <Img
          src={staticFile('logo.svg')}
          style={{
            position: 'absolute',
            left: -LOGO_LARG / 2,
            top: -LOGO_ALT / 2,
            width: LOGO_LARG,
            transform: `translateY(${-14 * solta}px) scale(${(0.6 + 0.4 * m) * soco * (1 + 0.0022 * Math.max(0, t))}) scaleY(${1 - 0.03 * solta})`,
            opacity: prog(t, 0, 3),
            filter: nitido < 1 ? `blur(${(10 * (1 - nitido)).toFixed(1)}px)` : undefined,
          }}
        />
      ) : null}
    </>
  );
};
