import React from 'react';
import {pal as dita, useAnuncio} from '../../lib/tempo';
import {entraForte, entraSai, mistura, mola, prog, saiForte} from '../../lib/util';
import {Pilha} from '../tipo';
import {Pilula, Traco} from '../elementos';
import type {Paleta} from '../paleta';
import {R3} from '../regioes/geo';
import {centroOrbita, colunas, ORBITA_PRONTA, VIRA_ORBITA} from './Mega';

/**
 * "Com Telecine e Universal+": o zero do 350 vira a órbita; no centro nasce a TV e o que
 * vem junto entra girando em volta. No fim a TV cresce e vira o fundo escuro do preço.
 */
export const TV_NASCE = dita('canais', 0) + 2;
export const TV_ABRE = 472;
export const TV_FIM = 484;

/** raio do disco da TV: depois de TV_ABRE ele é a porta para a região 4 */
export const raioTV = (r: number) => {
  if (r < TV_NASCE) return 0;
  if (r < TV_ABRE) return R3.RAIO_TV * mola(r - TV_NASCE, 13, 0.5);
  return R3.RAIO_TV + 2100 * entraForte(prog(r, TV_ABRE, TV_FIM));
};

export const Canais: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  const {props} = useAnuncio();
  if (r < VIRA_ORBITA - 1 || r >= TV_FIM) return null;
  const o = centroOrbita(props.plano.velocidade);
  const {col, cap} = colunas(String(props.plano.velocidade).length);
  // o zero (contorno grosso, oval) cresce até o círculo da órbita e afina
  const k = entraSai(prog(r, VIRA_ORBITA, ORBITA_PRONTA));
  const rx = mistura(col * 0.36, R3.RAIO_ORBITA, k);
  const ry = mistura(cap * 0.5, R3.RAIO_ORBITA, k);
  const esp = mistura(R3.ODO_TAM * 0.135, 6, k);
  const opAnel = mistura(1, 0.5, k);
  const giro = (r - VIRA_ORBITA) * 0.5;
  const Rtv = raioTV(r);
  const abre = prog(r, TV_ABRE, TV_FIM);
  const icone = 1 - entraForte(prog(r, TV_ABRE - 4, TV_ABRE + 1));
  const inc = props.plano.inclusos;
  const posicoes = [
    {ang: -134, f: dita('canais', 1)},
    {ang: -55, f: dita('canais', 3)},
    {ang: 92, f: dita('canais', 3) + 8},
  ];
  return (
    <>
      <Pilha r={r} cx={o.x} cy={o.y - 550} pal={pal} linhas={[{p: [{t: 'Com', f: dita('canais', 0), tam: 140, cor: 'apoio'}]}]} />
      <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <ellipse cx={o.x} cy={o.y} rx={rx} ry={ry} fill="none" stroke={pal.tinta} strokeOpacity={opAnel} strokeWidth={esp} />
        {k > 0.6
          ? [20, 140, 260].map((g) => {
              const a = ((g + giro) * Math.PI) / 180;
              return <circle key={g} cx={o.x + rx * Math.cos(a)} cy={o.y + ry * Math.sin(a)} r={13 * prog(k, 0.6, 1)} fill={pal.destaque} />;
            })
          : null}
      </svg>
      {r >= TV_NASCE && Rtv > 1 ? (
        <div style={{position: 'absolute', left: o.x - Rtv, top: o.y - Rtv, width: 2 * Rtv, height: 2 * Rtv, borderRadius: '50%', background: pal.tinta, boxShadow: abre > 0 ? undefined : `0 ${Rtv * 0.12}px ${Rtv * 0.5}px rgba(0,0,0,0.25)`}} />
      ) : null}
      {r >= TV_NASCE && icone > 0 ? (
        <div style={{position: 'absolute', left: o.x, top: o.y, width: 0, height: 0, transform: `scale(${Math.min(1, Rtv / R3.RAIO_TV) * icone})`}}>
          <Traco nome="serie" cx={0} cy={0} larg={R3.RAIO_TV * 1.05} desenho={saiForte(prog(r, TV_NASCE + 3, TV_NASCE + 14))} cor={pal.bolha} esp={10} />
        </div>
      ) : null}
      {inc.map((txt, i) => {
        const p = posicoes[i];
        if (!p) return null;
        // giram devagar na órbita; quando a TV cresce, são empurradas para fora
        const a = ((p.ang + (r - 430) * 0.2) * Math.PI) / 180;
        const R = Math.max(R3.RAIO_ORBITA, Rtv + 90);
        return (
          <div key={txt} style={{opacity: 1 - prog(abre, 0.4, 0.8)}}>
            <Pilula r={r} f={p.f} cx={o.x + R * Math.cos(a)} cy={o.y + R * Math.sin(a)} texto={txt} tam={i === 2 ? 50 : 58} pal={pal} cheia={i < 2} />
          </div>
        );
      })}
    </>
  );
};
