import React from 'react';
import {pal as dita} from '../../lib/tempo';
import {css, completo} from '../../lib/medir';
import {mola, prog, saiForte} from '../../lib/util';
import {Pilha, MEDIA, PESADA} from '../tipo';
import {Traco} from '../elementos';
import type {Paleta} from '../paleta';
import {R2} from '../regioes/geo';

/**
 * "E sem pegadinha no contrato": as fibras chegam deitadas e viram as linhas do texto;
 * o papel do contrato se forma em volta delas e os itens recebem o check.
 * O corpo do cartão fica atrás das fibras (CartaoFundo) e o resto na frente (Cartao).
 */
const K = R2.CARTAO;
export const ITENS_CONTRATO = ['Cobrança fixa', 'Sem pegadinha'];
export const FORMA = 233;
/** quadro do check de cada item */
export const checkEm = (k: number) => dita('pegadinha', 4) + 1 + k * 5;
const visivel = (r: number) => r >= FORMA - 2 && r <= 352;

export const CartaoFundo: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  if (!visivel(r)) return null;
  const t = r - FORMA;
  const m = mola(t, 14, 0.6);
  return (
    <div
      style={{
        position: 'absolute',
        left: K.x,
        top: K.y,
        width: K.w,
        height: K.h,
        borderRadius: 26,
        background: '#F4F6F2',
        boxShadow: `0 30px 80px rgba(0,0,0,0.55), 0 0 0 2px ${pal.destaque}44`,
        transform: `scale(${0.9 + 0.1 * m})`,
        opacity: prog(t, 0, 5),
      }}
    />
  );
};

export const Cartao: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  if (!visivel(r)) return null;
  const tp = completo(PESADA);
  const ti = completo({familia: 'Inter', peso: 600});
  const cab = saiForte(prog(r, FORMA + 5, FORMA + 12));
  return (
    <>
      <div
        style={{
          ...css(tp, 58),
          position: 'absolute',
          left: K.x + 50,
          top: K.y + 40,
          height: 60,
          color: '#1D2023',
          display: 'flex',
          alignItems: 'center',
          gap: 22,
          opacity: cab,
          transform: `translateX(${(1 - cab) * -30}px)`,
        }}
      >
        <svg width={46} height={56} viewBox="0 0 46 56">
          <path d="M4,2 H30 L42,14 V54 H4 Z" fill="none" stroke="#1D2023" strokeWidth={4} strokeLinejoin="round" />
          <path d="M30,2 V14 H42" fill="none" stroke="#1D2023" strokeWidth={4} strokeLinejoin="round" />
        </svg>
        Contrato
      </div>
      {ITENS_CONTRATO.map((txt, k) => {
        const fk = checkEm(k);
        const c = saiForte(prog(r, fk - 2, fk + 6));
        const e = saiForte(prog(r, FORMA + 8 + k * 3, FORMA + 16 + k * 3));
        const y = R2.ITENS_Y[k];
        return (
          <div
            key={txt}
            style={{
              position: 'absolute',
              left: R2.CHECK_X - 29,
              top: y - 29,
              height: 58,
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              ...css(ti, 42),
              color: '#1D2023',
              opacity: e,
              transform: `translateX(${(1 - e) * -24}px)`,
            }}
          >
            <div style={{position: 'relative', width: 58, height: 58, borderRadius: 14, background: c > 0 ? pal.destaque : '#E2E6DF', transform: `scale(${1 + 0.3 * Math.sin(Math.PI * c)})`}}>
              <Traco nome="check" cx={29} cy={29} larg={64} desenho={c} cor="#0B0D0F" esp={12} semCorpo />
            </div>
            {txt}
          </div>
        );
      })}
    </>
  );
};

export const PegadinhaTexto: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  if (r < 226 || r > 300) return null;
  const cx = K.x + K.w / 2;
  return (
    <>
      <Pilha
        r={r}
        cx={cx}
        cy={270}
        pal={pal}
        linhas={[
          {p: [{t: 'E', f: dita('pegadinha', 0), tam: 110, cor: 'apoio'}, {t: 'sem', f: dita('pegadinha', 1), tam: 110, cor: 'apoio'}], al: 'esq', dx: 20},
          {p: [{t: 'pegadinha', f: dita('pegadinha', 2), tam: 190, cor: 'destaque', ent: 'zoom'}]},
        ]}
      />
      <Pilha
        r={r}
        cx={cx}
        cy={1190}
        pal={pal}
        linhas={[{p: [{t: 'no', f: dita('pegadinha', 3), tam: 110, tipo: MEDIA}, {t: 'contrato.', f: dita('pegadinha', 4), tam: 110, ent: 'dir'}]}]}
      />
    </>
  );
};
