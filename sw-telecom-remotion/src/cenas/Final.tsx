import React from 'react';
import {Img, staticFile} from 'remotion';
import {cores} from '../theme';
import {pal} from '../lib/tempo';
import {CORTE_FINAL} from '../lib/camera';
import {mola, prog} from '../lib/util';
import {Linha} from '../componentes/Texto';
import {Icone} from '../componentes/Icones';
import {Botao} from './Cta';
import type {CenaProps} from './tipos';

/**
 * Cartão final sobre fundo claro: é aqui que o logo oficial aparece, sem nenhuma alteração
 * (no escuro a linha "Internet Fibra Óptica", em carvão, some). Assinatura, cidades e botão.
 */
export const Final: React.FC<CenaProps> = ({rel, props}) => {
  const t = rel - CORTE_FINAL;
  if (t < 0) return null;
  const v = mola(t, 16, 0.6);
  const ant = props.assinatura.antes.toUpperCase().split(' ');
  const dest = props.assinatura.destaque.toUpperCase().split(' ');
  const [c1, c2] = props.cidades;
  const tCid = rel - 712;
  return (
    <>
      <Img src={staticFile('logo.svg')} style={{position: 'absolute', left: 540 - 330, top: 470 - 175, width: 660, opacity: prog(t, 0, 4), transform: `scale(${0.72 + 0.28 * v})`}} />
      <Linha rel={rel} y={790} max={120} cor={cores.carvao} palavras={ant.map((w, i) => ({t: w, f: pal('assinatura', Math.min(i, 1))}))} />
      <Linha
        rel={rel}
        y={920}
        max={170}
        cor={cores.verdeEscuro}
        palavras={dest.map((w, i) => ({t: w, f: pal('assinatura', Math.min(2 + i, 4)), cor: i === 0 ? cores.carvao : cores.verdeEscuro}))}
      />
      {tCid >= 0 ? (
        <div style={{position: 'absolute', left: 0, width: 1080, top: 1080, height: 60, opacity: prog(tCid, 0, 5), transform: `translateY(${(1 - mola(tCid, 12, 0.7)) * 20}px)`}}>
          <div style={{position: 'absolute', left: 0, width: 1080, top: 8, textAlign: 'center', fontFamily: 'Inter, sans-serif', fontWeight: 700, fontSize: 40, letterSpacing: '0.12em', color: cores.carvao}}>
            {`${c2} e ${c1}`.toUpperCase()}
          </div>
          <Icone nome="pino" cx={300} cy={32} larg={36} desenho={1} cor={cores.verdeEscuro} fundo={cores.offWhite} espessura={10} />
          <Icone nome="pino" cx={780} cy={32} larg={36} desenho={1} cor={cores.verdeEscuro} fundo={cores.offWhite} espessura={10} />
        </div>
      ) : null}
      <Botao rel={rel} f={714} cx={540} cy={1290} w={560} h={130} texto={props.botao} toques={[724]} />
    </>
  );
};
