import React from 'react';
import {ancora, pal as dita} from '../../lib/tempo';
import {entraForte, mola, prog, saiForte} from '../../lib/util';
import {Pilha} from '../tipo';
import {Etiqueta, Traco} from '../elementos';
import type {Paleta} from '../paleta';
import {R2} from '../regioes/geo';
import {DESENROLA, ENROLA} from './Fibra';

/**
 * "...que não para no jogo, não para na série, não para no vídeo."
 * O núcleo de luz chega ao centro do anel e cresce como um selo verde; a cada item
 * o selo gira como uma moeda e mostra o ícone seguinte. A cada "não para" o título dá um soco.
 */
const A = R2.ANEL;
const ITENS = [
  {seg: 'jogo', icone: 'jogo' as const, rotulo: 'no jogo', pal: 6},
  {seg: 'serie', icone: 'serie' as const, rotulo: 'na série', pal: 2},
  {seg: 'video', icone: 'video' as const, rotulo: 'no vídeo', pal: 2},
];
/** quadro em que o selo nasce do núcleo */
export const SELO = ancora('jogo') - 4;
const SOME = DESENROLA - 3;

export const NaoPara: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  if (r < ENROLA[0] - 2 || r > DESENROLA + 30) return null;
  const socos = [dita('jogo', 4), dita('serie', 0), dita('video', 0)];
  const soco = socos.reduce((a, s) => a + 0.08 * Math.sin(Math.PI * prog(r, s - 2, s + 6)), 0);
  // o selo: nasce do núcleo, vira moeda a cada item, é engolido quando o anel acelera
  const trocas = [ancora('serie') - 2, ancora('video') - 2];
  const idx = r < trocas[0] ? 0 : r < trocas[1] ? 1 : 2;
  const giro = trocas.reduce((a, t) => a + (r >= t - 4 && r < t + 4 ? Math.abs(Math.cos((Math.PI * (r - (t - 4))) / 8)) - 1 : 0), 0);
  const escX = 1 + giro;
  const some = entraForte(prog(r, SOME, SOME + 6));
  const Rs = (22 + 168 * mola(r - SELO, 14, 0.5)) * (1 - some);
  const desenho = saiForte(prog(r, SELO + 3, SELO + 12));
  const trocaRecente = trocas.filter((t) => r >= t).pop();
  const desenhoIcone = trocaRecente === undefined ? desenho : saiForte(prog(r, trocaRecente, trocaRecente + 8));
  const satelites = prog(r, ENROLA[1] - 2, ENROLA[1] + 6) * (1 - some);
  const angSat = r * 1.4 + 0.08 * Math.max(0, r - 186) ** 2;
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, transform: `translate(0px, ${A.y - 500}px) scale(${1 + soco}) translate(0px, ${-(A.y - 500)}px)`}}>
        <Pilha
          r={r}
          cx={0}
          cy={A.y - 500}
          pal={pal}
          maxLarg={740}
          linhas={[
            {p: [{t: 'que', f: dita('jogo', 3), tam: 100, cor: 'apoio'}], al: 'esq', dx: 20},
            {p: [{t: 'não', f: dita('jogo', 4), tam: 200}, {t: 'para', f: dita('jogo', 5), tam: 200, cor: 'destaque', ent: 'dir'}]},
          ]}
        />
      </div>
      {[0, 120, 240].map((g) => {
        const a = ((g + angSat) * Math.PI) / 180;
        return (
          <div
            key={g}
            style={{
              position: 'absolute',
              left: A.x + R2.RAIO_ANEL * Math.cos(a) - 12,
              top: A.y + R2.RAIO_ANEL * Math.sin(a) - 12,
              width: 24,
              height: 24,
              borderRadius: '50%',
              background: '#FFFFFF',
              boxShadow: `0 0 18px ${pal.destaque}`,
              opacity: satelites,
              transform: `scale(${satelites})`,
            }}
          />
        );
      })}
      {r >= SELO && Rs > 1 ? (
        <div style={{position: 'absolute', left: A.x, top: A.y, width: 0, height: 0, transform: `scaleX(${escX})`}}>
          <div
            style={{
              position: 'absolute',
              left: -Rs,
              top: -Rs,
              width: 2 * Rs,
              height: 2 * Rs,
              borderRadius: '50%',
              background: `radial-gradient(circle at 40% 35%, #A8DC5E 0%, ${pal.destaque} 60%, #6FA92E 100%)`,
              boxShadow: `0 0 60px ${pal.destaque}66, 0 20px 60px rgba(0,0,0,0.5)`,
            }}
          />
          <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, transform: `scale(${Rs / 190})`}}>
            <Traco nome={ITENS[idx].icone} cx={0} cy={0} larg={200} desenho={desenhoIcone} cor="#0B0D0F" esp={10} />
          </div>
        </div>
      ) : null}
      {ITENS.map((it, i) => {
        const prox = ITENS[i + 1];
        const rot = dita(it.seg, it.pal) - 1;
        return (
          <Etiqueta
            key={it.seg}
            r={r}
            f={Math.min(rot, ancora(it.seg))}
            cx={A.x}
            cy={A.y + 350}
            texto={it.rotulo}
            tam={96}
            fundo="#FFFFFF"
            cor="#0B0D0F"
            rot={i % 2 ? 2.5 : -2.5}
            sai={prox ? dita(prox.seg, 0) : SOME}
          />
        );
      })}
    </>
  );
};
