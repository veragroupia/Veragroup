import React from 'react';
import {cores} from '../theme';
import {pal} from '../lib/tempo';
import {css, largura} from '../lib/medir';
import {mola, prog, saiForte} from '../lib/util';
import {Apoio, Linha} from '../componentes/Texto';
import type {CenaProps} from './tipos';

/** Botão que pulsa na batida da trilha, com indicação de toque. */
export const Botao: React.FC<{rel: number; f: number; cx: number; cy: number; w: number; h: number; texto: string; toques: number[]; corTexto?: string}> = ({rel, f, cx, cy, w, h, texto, toques, corTexto = cores.preto}) => {
  const t = rel - f;
  if (t < 0) return null;
  const v = mola(t, 14, 0.5);
  const batida = Math.exp(-(((rel % 14) + 14) % 14) / 3.5);
  let aperto = 0;
  for (const q of toques) if (rel >= q) aperto += Math.exp(-(rel - q) / 3);
  const esc = (0.6 + 0.4 * v) * (1 + 0.035 * batida) * (1 - 0.07 * Math.min(1, aperto));
  const tipo = {peso: 900, wdth: 104, esp: 0.0};
  const tam = h * 0.42;
  const wt = largura(texto, tipo, tam);
  const ultimo = [...toques].reverse().find((q) => rel >= q - 6);
  const tt = ultimo === undefined ? -1 : rel - ultimo;
  const dedoX = cx + w / 2 - h * 0.5;
  const dedoY = cy + h * 0.12;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: cx - w / 2,
          top: cy - h / 2,
          width: w,
          height: h,
          borderRadius: h / 2,
          background: `linear-gradient(180deg, ${cores.verdeLuz} 0%, ${cores.verde} 45%, ${cores.verdeGlow} 100%)`,
          boxShadow: `0 0 ${40 + 40 * batida}px rgba(140,198,63,${0.45 + 0.25 * batida}), inset 0 -6px 0 rgba(0,0,0,0.18)`,
          opacity: prog(t, 0, 3),
          transform: `scale(${esc})`,
        }}
      >
        <div style={{...css(tipo, tam), position: 'absolute', left: (w - wt) / 2, top: (h - tam) / 2 - tam * 0.02, color: corTexto}}>{texto}</div>
      </div>
      {tt >= -6 ? (
        <>
          {tt >= 0 ? (
            <div
              style={{
                position: 'absolute',
                left: dedoX - 150,
                top: dedoY - 150,
                width: 300,
                height: 300,
                borderRadius: '50%',
                border: '5px solid rgba(255,255,255,0.9)',
                opacity: 1 - prog(tt, 0, 16),
                transform: `scale(${0.2 + 0.8 * saiForte(prog(tt, 0, 16))})`,
              }}
            />
          ) : null}
          <div
            style={{
              position: 'absolute',
              left: dedoX - 44,
              top: dedoY - 44,
              width: 88,
              height: 88,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.5)',
              border: '4px solid rgba(255,255,255,0.95)',
              boxShadow: '0 6px 24px rgba(0,0,0,0.35)',
              opacity: prog(tt, -6, -2) * (1 - prog(tt, 10, 16)),
              transform: `scale(${tt < 0 ? 1.25 - 0.25 * prog(tt, -6, 0) : 0.82 + 0.18 * prog(tt, 0, 6)})`,
            }}
          />
        </>
      ) : null}
    </>
  );
};

/** "Toca no link e assina já." */
export const Cta: React.FC<CenaProps> = ({rel, props}) => {
  const toques = [pal('toca', 0), pal('toca', 5)];
  return (
    <>
      <Linha rel={rel} y={400} max={150} palavras={[{t: 'TOCA', f: pal('toca', 0)}, {t: 'NO', f: pal('toca', 1)}, {t: 'LINK', f: pal('toca', 2), cor: cores.verde, brilho: true}]} />
      <Linha rel={rel} y={575} max={150} palavras={[{t: 'E', f: pal('toca', 3)}, {t: 'ASSINA', f: pal('toca', 4)}, {t: 'JÁ', f: pal('toca', 5), cor: cores.verde, brilho: true}]} />
      <Botao rel={rel} f={pal('toca', 0) - 2} cx={540} cy={860} w={680} h={160} texto={props.botao} toques={toques} />
      <Apoio texto="swtelecom.com.br" rel={rel} f={pal('toca', 2) + 4} y={1010} tam={40} peso={600} esp={0.02} />
    </>
  );
};
