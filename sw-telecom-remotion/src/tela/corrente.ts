import {entraSai, prog} from '../lib/util';
import type {Variante} from '../lib/tempo';
import type {Props} from '../schema';
import {MIRA, paraTela} from './camera';
import type {Regiao} from './regioes/tipos';
import {regiaoGancho} from './regioes/Gancho';
import {CLARO1} from './regioes/Claro1';
import {escuro2} from './regioes/Escuro2';
import {claro3} from './regioes/Claro3';
import {ESCURO4} from './regioes/Escuro4';
import {CLARO5} from './regioes/Claro5';

/**
 * A corrente: o anúncio inteiro é uma sequência de mundos, e cada um nasce de dentro
 * de um elemento do anterior (o spinner, a ponta do cabo, o círculo do ano, a TV, o clique).
 */
export const corrente = (v: Variante, props: Props): Regiao[] => [regiaoGancho(v), CLARO1, escuro2(props.desde), claro3(props), ESCURO4, CLARO5];

export type Ativa = {reg: Regiao; recorte?: {x: number; y: number; R: number}; desvio?: {x: number; y: number}};

/** Regiões na tela no quadro r (rel), de trás para frente. */
export const ativasEm = (regs: Regiao[], r: number): Ativa[] => {
  const out: Ativa[] = [];
  regs.forEach((reg, i) => {
    // some quando a saída já cobriu a tela
    if (reg.saida && r >= reg.saida.ate) return;
    if (r < reg.de) return;
    const ant = regs[i - 1];
    if (ant?.saida && r < ant.saida.ate) {
      const c = ant.saida.circulo(r);
      const camAnt = ant.cam(r);
      const centro = paraTela(camAnt, c.x, c.y);
      const k = entraSai(prog(r, ant.saida.de, ant.saida.ate));
      out.push({
        reg,
        recorte: {x: centro.x, y: centro.y, R: c.R * camAnt.z},
        desvio: {x: (centro.x - MIRA.x) * (1 - k), y: (centro.y - MIRA.y) * (1 - k)},
      });
    } else {
      out.push({reg});
    }
  });
  return out;
};
