import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {pal as palavra, seg} from '../../lib/tempo';
import {mola, prog, saiForte} from '../../lib/util';
import {Pilha} from '../tipo';
import {Bolhas, desde, fora} from '../elementos';
import type {CenaProps} from './tipos';
import {saida} from '../transicoes';

/** "Com a SW Telecom": o logo oficial entra inteiro, sem alteração, sobre a tela clara. */
const S = seg('swTelecom');
export const SAI_LOGO = saida('logo', 34);

export const Logo: React.FC<CenaProps> = ({r, pal}) => {
  const t = desde(r, palavra('swTelecom', 2));
  const m = mola(t, 14, 0.55);
  const u = fora(r, SAI_LOGO);
  const nitido = saiForte(prog(t, 0, 7));
  // no "telecom" o logo dá um leve soco
  const soco = 1 + 0.05 * Math.sin(Math.PI * prog(r, palavra('swTelecom', 4) - 2, palavra('swTelecom', 4) + 6));
  return (
    <AbsoluteFill style={{background: pal.fundo}}>
      <Bolhas
        f={r + 40}
        entra={S.ini - 4}
        cor={pal.bolha}
        itens={[
          {x: 830, y: 1290, r: 300},
          {x: 980, y: 1080, r: 120},
          {x: 120, y: 160, r: 200},
        ]}
      />
      <Pilha r={r} cy={450} pal={pal} sai={SAI_LOGO - 2} linhas={[{p: [{t: 'Com a', f: S.ini - 3, tam: 130, cor: 'apoio'}]}]} />
      {t >= 0 && u < 1 ? (
        <Img
          src={staticFile('logo.svg')}
          style={{
            position: 'absolute',
            left: 500 - 400,
            top: 780 - 212,
            width: 800,
            // empurra devagar enquanto fica na tela, para nada ficar parado
            transform: `scale(${(0.6 + 0.4 * m) * soco * (1 + 0.2 * u) * (1 + 0.0022 * Math.max(0, t))})`,
            opacity: prog(t, 0, 3) * (1 - u),
            filter: `blur(${(10 * (1 - nitido) + 14 * u).toFixed(1)}px)`,
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};
