import React from 'react';
import {pal as dita, useAnuncio} from '../../lib/tempo';
import {css, completo, largura, metricas} from '../../lib/medir';
import {limitar, prog} from '../../lib/util';
import {Pilha, PESADA} from '../tipo';
import {RABISCOS, Rabisco} from '../elementos';
import type {Cam} from '../camera';
import type {Paleta} from '../paleta';
import {R2, xDoAno} from '../regioes/geo';

/**
 * "Desde 2003": a rota vira uma régua e a câmera corre por ela, ano a ano, e freia
 * exatamente no ano certo na palavra "três". O ano é circulado à mão; de dentro do
 * círculo nasce a próxima parte (regioes/Escuro2 → Claro3).
 */
export const POUSA = dita('desde', 4);
const TAM = 220;

export const Desde: React.FC<{r: number; pal: Paleta; cam: Cam}> = ({r, pal, cam}) => {
  const {props} = useAnuncio();
  if (r < 290 || r > 352) return null;
  const alvo = props.desde;
  const tp = completo(PESADA);
  const m = metricas(tp);
  const assentou = prog(r, POUSA - 1, POUSA + 3);
  const anos = Array.from({length: alvo - R2.ANO0 + 3}, (_, i) => R2.ANO0 + i);
  const marcas: React.ReactNode[] = [];
  const passo = R2.PASSO / 5;
  for (let x = R2.X0; x <= R2.EIXO_FIM; x += passo) {
    if (Math.abs(x - cam.x) > 900) continue;
    const ano = Math.round((x - R2.X0) / passo) % 5 === 0;
    marcas.push(
      <div
        key={x}
        style={{position: 'absolute', left: x - 2, top: R2.EIXO_Y - (ano ? 22 : 10), width: 4, height: ano ? 44 : 20, borderRadius: 2, background: ano ? '#FFFFFF' : '#FFFFFF77'}}
      />,
    );
  }
  return (
    <>
      {marcas}
      {anos.map((ano) => {
        const x = xDoAno(ano);
        const d = Math.abs(x - cam.x);
        if (d > 1100) return null;
        const certo = ano === alvo;
        const atual = certo ? assentou : 0;
        const perto = limitar(1 - (d - 160) / 420, 0, 1);
        const w = largura(String(ano), tp, TAM);
        return (
          <div
            key={ano}
            style={{
              ...css(tp, TAM),
              position: 'absolute',
              left: x - w / 2,
              top: R2.ANO_Y - (m.topo + m.cap / 2) * TAM,
              color: atual > 0 ? pal.destaque : '#FFFFFF',
              opacity: 0.2 + 0.8 * Math.max(perto, atual),
              transform: `scale(${(0.82 + 0.18 * perto) * (1 + 0.1 * Math.sin(Math.PI * atual))})`,
              textShadow: atual > 0 ? `0 0 30px ${pal.destaque}99, 0 0 90px ${pal.destaque}44` : undefined,
            }}
          >
            {ano}
          </div>
        );
      })}
      <Rabisco r={r} f={POUSA + 3} d={RABISCOS.circulo(640, 270)} x={xDoAno(alvo) - 320} y={R2.ANO_Y - 145} cor={pal.destaque} esp={9} dur={10} />
    </>
  );
};

/** "Desde", preso à tela enquanto a régua corre por baixo. */
export const DesdeTela: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  if (r < 296 || r > 352) return null;
  return <Pilha r={r} cx={500} cy={420} pal={pal} linhas={[{p: [{t: 'Desde', f: dita('desde', 0), tam: 150}]}]} />;
};
