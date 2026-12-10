import React from 'react';
import {pal as dita, useAnuncio} from '../../lib/tempo';
import {entraSai, mistura, mola, prog} from '../../lib/util';
import {Pilha} from '../tipo';
import {Pilula, Traco, desde} from '../elementos';
import type {Cam} from '../camera';
import {caminho, trecho} from '../caminho';
import type {Paleta} from '../paleta';
import {R2} from '../regioes/geo';
import {checkEm} from './Pegadinha';

/**
 * "Em Salto e Itu": o check do contrato puxa uma rota de luz para fora do papel; ela desce,
 * passa pelos pinos das duas cidades (que caem nela) e segue reta: vira a linha do tempo.
 */
const PS = R2.PINO_SALTO;
const PI = R2.PINO_ITU;
const TRECHOS = [
  `M${R2.CHECK_X},${R2.ITENS_Y[1]} C3560,1180 3380,1300 3392,1600 C3402,1860 3470,1990 ${PS.x},${PS.y}`,
  `M${PS.x},${PS.y} C3660,2200 3930,2190 ${PI.x},${PI.y}`,
  `M${PI.x},${PI.y} C4160,2060 4300,${R2.EIXO_Y} ${R2.X0},${R2.EIXO_Y}`,
];
const ROTA = `${TRECHOS[0]} ${TRECHOS[1].replace(/^M[^C]*/, '')} ${TRECHOS[2].replace(/^M[^C]*/, '')} L${R2.EIXO_FIM},${R2.EIXO_Y}`;

export const PARTE = checkEm(1) + 1;
export const NA_CIDADE = dita('saltoItu', 1);
export const NA_OUTRA = dita('saltoItu', 3);

const fracoes = () => {
  const ls = TRECHOS.map((t) => caminho(t).L);
  const total = caminho(ROTA).L;
  return {salto: ls[0] / total, itu: (ls[0] + ls[1]) / total, eixo: (ls[0] + ls[1] + ls[2]) / total, total};
};

/** fração da rota já desenhada */
const cabeca = (r: number, cam: Cam) => {
  const fr = fracoes();
  if (r < NA_CIDADE) return fr.salto * entraSai(prog(r, PARTE, NA_CIDADE));
  if (r < NA_OUTRA) return mistura(fr.salto, fr.itu, entraSai(prog(r, NA_CIDADE + 2, NA_OUTRA)));
  if (r < 300) return mistura(fr.itu, fr.eixo, entraSai(prog(r, NA_OUTRA + 1, 300)));
  const x = Math.min(R2.EIXO_FIM, Math.max(R2.X0, cam.x + 640));
  return fr.eixo + (x - R2.X0) / fr.total;
};

export const Rota: React.FC<{r: number; pal: Paleta; cam: Cam}> = ({r, pal, cam}) => {
  if (r < PARTE - 1 || r > 352) return null;
  const c = caminho(ROTA);
  const b = cabeca(r, cam);
  const tr = trecho(0, b);
  const cab = c.ponto(b);
  const n = 26;
  return (
    <>
      <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={ROTA} pathLength={1} fill="none" stroke={pal.destaque} strokeOpacity={0.18} strokeWidth={26} strokeLinecap="round" {...tr} />
        <path d={ROTA} pathLength={1} fill="none" stroke={pal.destaque} strokeWidth={6} strokeLinecap="round" {...tr} />
      </svg>
      {/* pontos de luz correndo para a frente */}
      {Array.from({length: n}, (_, k) => {
        const s = ((k / n + r * 0.004) % 1) * b;
        const p = c.ponto(s);
        return <div key={k} style={{position: 'absolute', left: p.x - 5, top: p.y - 5, width: 10, height: 10, borderRadius: '50%', background: '#FFFFFF', boxShadow: `0 0 12px ${pal.destaque}`}} />;
      })}
      {b < 0.999 ? (
        <div style={{position: 'absolute', left: cab.x - 28, top: cab.y - 28, width: 56, height: 56, borderRadius: '50%', background: `radial-gradient(circle, #FFFFFF 0%, ${pal.destaque} 35%, ${pal.destaque}00 70%)`}} />
      ) : null}
    </>
  );
};

const Pino: React.FC<{r: number; f: number; x: number; y: number; nome: string; dx: number; pal: Paleta}> = ({r, f, x, y, nome, dx, pal}) => {
  const t = desde(r, f);
  if (t < 0) return null;
  const m = mola(t, 12, 0.45);
  return (
    <>
      {/* ondas de cobertura saindo do ponto */}
      {[0, 1, 2].map((k) => {
        const u = (((t - 6 - k * 9) % 27) + 27) % 27 / 27;
        if (t < 6 + k * 9) return null;
        const R = 30 + 190 * u;
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: x - R,
              top: y - R * 0.45,
              width: 2 * R,
              height: 0.9 * R,
              borderRadius: '50%',
              border: `3px solid ${pal.destaque}`,
              opacity: 0.7 * (1 - u),
            }}
          />
        );
      })}
      <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, transform: `translateY(${-(1 - m) * 240}px)`, opacity: prog(t, 0, 3)}}>
        <Traco nome="pino" cx={x} cy={y - 58} larg={92} desenho={1} cor="#FFFFFF" esp={7} preencher={pal.destaque} />
      </div>
      <Pilula r={r} f={f + 3} cx={x + dx} cy={y + 70} texto={nome} tam={50} pal={pal} />
    </>
  );
};

export const Cidades: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  const {props} = useAnuncio();
  const [c1, c2] = props.cidades;
  if (r < 266 || r > 352) return null;
  return (
    <>
      <Pino r={r} f={NA_CIDADE} x={PS.x} y={PS.y} nome={c1} dx={-10} pal={pal} />
      <Pino r={r} f={NA_OUTRA} x={PI.x} y={PI.y} nome={c2} dx={10} pal={pal} />
      <Pilha
        r={r}
        cx={R2.CIDADES.x}
        cy={R2.CIDADES.y - 450}
        pal={pal}
        maxLarg={760}
        linhas={[
          {
            p: [
              {t: 'Em', f: dita('saltoItu', 0), tam: 120, cor: 'apoio'},
              {t: c1, f: dita('saltoItu', 1), tam: 150, cor: 'destaque', ent: 'zoom'},
              {t: 'e', f: dita('saltoItu', 2), tam: 120, cor: 'apoio'},
              {t: c2, f: dita('saltoItu', 3), tam: 150, cor: 'destaque', ent: 'zoom'},
            ],
          },
        ]}
      />
    </>
  );
};
