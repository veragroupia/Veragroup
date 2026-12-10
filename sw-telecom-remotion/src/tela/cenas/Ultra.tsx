import React from 'react';
import {pal as dita} from '../../lib/tempo';
import {acaso, prog} from '../../lib/util';
import {Pilha} from '../tipo';
import type {Paleta} from '../paleta';
import {R2} from '../regioes/geo';

/**
 * "Ultra rápida": a fibra desenrolada passa voando e puxa a câmera; em volta, riscos de
 * velocidade correm para trás. "rápida" entra inclinada.
 */
const U = R2.ULTRA;

export const Ultra: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  if (r < 196 || r > 246) return null;
  const op = prog(r, 201, 206) * (1 - prog(r, 228, 238));
  const riscos = Array.from({length: 22}, (_, i) => {
    const y = U.y - 640 + acaso(i * 3.1) * 1420;
    const v = 70 + 80 * acaso(i * 7.7);
    const comp = 220 + 480 * acaso(i * 1.3);
    const x = U.x + 1300 - ((r * v + acaso(i * 9.1) * 3000) % 3000);
    return {y, x, comp, esp: 3 + 8 * acaso(i * 4.4), verde: i % 3 !== 0};
  });
  return (
    <>
      {op > 0 ? (
        <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, opacity: op}}>
          {riscos.map((k, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: k.x,
                top: k.y,
                width: k.comp,
                height: k.esp,
                borderRadius: k.esp,
                background: k.verde ? `linear-gradient(to right, ${pal.destaque}00, ${pal.destaque})` : `linear-gradient(to right, #FFFFFF00, #FFFFFF55)`,
                opacity: k.verde ? 0.7 : 1,
              }}
            />
          ))}
        </div>
      ) : null}
      <Pilha
        r={r}
        cx={U.x + 65}
        cy={U.y - 20}
        pal={pal}
        maxLarg={720}
        linhas={[
          {p: [{t: 'Ultra', f: dita('ultra', 0), tam: 290, ent: 'dir'}], al: 'esq'},
          {p: [{t: 'rápida', f: dita('ultra', 1), tam: 290, cor: 'destaque', ent: 'dir', inclina: 10}], al: 'dir'},
        ]}
      />
    </>
  );
};
