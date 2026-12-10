import React from 'react';
import {ancora, pal as dita} from '../../lib/tempo';
import {prog, saiForte} from '../../lib/util';
import {Pilha, type LinhaDef} from '../tipo';
import {Girando, Rabisco} from '../elementos';
import type {Paleta} from '../paleta';
import {R1} from '../regioes/geo';

/**
 * "Isso não acontece." O "não" nasce do estouro da gota, a tela treme, e um risco verde
 * corta o spinner, que se parte em dois. O fim do risco segue como o cabo (regioes/Claro1).
 */
export const LINHAS_NAO: LinhaDef[] = [
  {p: [{t: 'Isso', f: dita('naoAcontece', 0), tam: 120, cor: 'apoio'}], al: 'esq', dx: 30},
  {p: [{t: 'não', f: ancora('naoAcontece'), tam: 360, cor: 'destaque', ent: 'zoom'}]},
  {p: [{t: 'acontece.', f: dita('naoAcontece', 2), tam: 130, ent: 'dir'}], al: 'dir', dx: -20},
];
/** quadro do risco */
export const RISCA = ancora('naoAcontece') + 2;
const PARTE = RISCA + 5;

/** Metade do spinner, recortada pelo risco (lado +1 ou -1). */
const Metade: React.FC<{r: number; lado: 1 | -1; pal: Paleta}> = ({r, lado, pal}) => {
  const p = prog(r, PARTE, PARTE + 12);
  if (p >= 1) return null;
  const e = saiForte(p);
  // direção perpendicular ao risco (que desce para a direita)
  const nx = 0.66 * lado;
  const ny = -0.75 * lado;
  const L = 160;
  const poligono = lado === 1 ? `polygon(0 0, ${L}px 0, ${L}px ${L}px)` : `polygon(0 0, 0 ${L}px, ${L}px ${L}px)`;
  return (
    <div
      style={{
        position: 'absolute',
        left: R1.GIRA.x - L / 2,
        top: R1.GIRA.y - L / 2,
        width: L,
        height: L,
        clipPath: poligono,
        transform: `translate(${nx * 150 * e}px, ${ny * 150 * e + 320 * p * p}px) rotate(${lado * 50 * e}deg)`,
        opacity: 1 - p,
      }}
    >
      <Girando f={PARTE} cx={L / 2} cy={L / 2} R={62} cor={pal.apoio} op={0.8} />
    </div>
  );
};

export const NaoAcontece: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  if (r < 34 || r > 80) return null;
  const a = ancora('naoAcontece');
  return (
    <>
      <Pilha r={r} cx={R1.NAO.x} cy={R1.NAO.y} pal={pal} linhas={LINHAS_NAO} />
      {r < PARTE ? (
        <div style={{opacity: prog(r, 40, 44)}}>
          {/* treme no "não" */}
          <div style={{transform: `translate(${r >= a ? 10 * Math.exp(-(r - a) / 3) * Math.sin((r - a) * 3) : 0}px, 0px)`}}>
            <Girando f={r} cx={R1.GIRA.x} cy={R1.GIRA.y} R={62} cor={pal.apoio} op={0.8} />
          </div>
        </div>
      ) : (
        <>
          <Metade r={r} lado={1} pal={pal} />
          <Metade r={r} lado={-1} pal={pal} />
        </>
      )}
      <Rabisco
        r={r}
        f={RISCA}
        d={`M0,0 L${R1.RISCO_B.x - R1.RISCO_A.x},${R1.RISCO_B.y - R1.RISCO_A.y}`}
        x={R1.RISCO_A.x}
        y={R1.RISCO_A.y}
        cor={pal.destaque}
        esp={14}
        dur={5}
      />
      {/* faísca onde o risco corta */}
      {r >= RISCA + 1 && r < RISCA + 10 ? (
        <div
          style={{
            position: 'absolute',
            left: R1.GIRA.x - 90,
            top: R1.GIRA.y - 90,
            width: 180,
            height: 180,
            borderRadius: '50%',
            background: `radial-gradient(circle, #FFFFFF 0%, ${pal.bolha}AA 30%, ${pal.bolha}00 70%)`,
            opacity: 1 - saiForte(prog(r, RISCA + 1, RISCA + 10)),
            transform: `scale(${0.5 + 1.2 * saiForte(prog(r, RISCA + 1, RISCA + 10))})`,
          }}
        />
      ) : null}
    </>
  );
};
