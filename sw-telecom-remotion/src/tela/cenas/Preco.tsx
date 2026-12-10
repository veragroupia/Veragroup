import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ancora, pal as dita, useAnuncio} from '../../lib/tempo';
import {css, completo, metricas} from '../../lib/medir';
import {prog} from '../../lib/util';
import {Pilha, PESADA, medirPilha, Palavra} from '../tipo';
import {Bolhas, Onda, RABISCOS, Rabisco, fora} from '../elementos';
import type {CenaProps} from './tipos';
import {saida} from '../transicoes';

/** O preço: bate na sílaba "cen-", fica mais de 2,5 s na tela, com as letras miúdas legíveis. */
export const SAI = saida('preco', 579);
export const Preco: React.FC<CenaProps> = ({r, pal}) => {
  const {props} = useAnuncio();
  const a = ancora('preco');
  const t = r - a;
  const u = fora(r, SAI);
  const pr = props.preco;
  // linha do preço: "R$" e ",99*" sobrescritos, o inteiro gigante
  const linha = medirPilha(
    [
      {
        p: [
          {t: pr.moeda, f: a, tam: 96, cor: 'apoio', ent: 'zoom'},
          {t: pr.inteiro, f: a, tam: 330, ent: 'zoom'},
          {t: pr.centavos + '*', f: a + 4, tam: 140, cor: 'destaque', ent: 'zoom'},
        ],
        esp: 0.3,
      },
    ],
    500,
    760,
  );
  // sobrescritos: alinha o topo de "R$" e ",99" ao topo do número
  const cap = metricas(completo(PESADA)).cap;
  const topoNumero = linha.palavras[1].base - cap * linha.palavras[1].pal.tam;
  const ajustados = linha.palavras.map((m, i) => (i === 1 ? m : {...m, base: topoNumero + cap * m.pal.tam, x: m.x + (i === 0 ? -6 : -4) * linha.fator}));
  const ti = completo({familia: 'Inter', peso: 500});
  const N = ajustados[1];
  return (
    <AbsoluteFill>
      <Bolhas f={r} cor={pal.bolha} op={0.22 + 0.25 * Math.exp(-Math.max(0, t) / 8) * (t >= 0 ? 1 : 0)} entra={a - 6} itens={[{x: 500, y: 820, r: 560}]} />
      <Pilha
        r={r}
        cy={290}
        pal={pal}
        sai={SAI}
        linhas={[{p: [{t: `${props.plano.nome} · ${props.plano.velocidade} ${props.plano.unidade.toLowerCase()}`, f: 479, tam: 50, cor: 'apoio', tipo: {...PESADA, peso: 600, esp: 0.01}}]}]}
      />
      <Pilha r={r} cy={470} pal={pal} sai={SAI} linhas={[{p: pr.prefixo.split(' ').map((w, k) => ({t: w, f: dita('preco', k), tam: 120}))}]} />
      {ajustados.map((m, i) => (
        <Palavra key={i} m={m} r={r} pal={pal} sai={SAI} atraso={i} />
      ))}
      <Onda x={500} y={710} t={t} cor={pal.destaque} R={460} />
      <Rabisco r={r} f={dita('preco', 6)} d={RABISCOS.sublinha(N.w * 0.96)} x={N.x + N.w * 0.02} y={N.base + 22} cor={pal.destaque} esp={12} dur={10} sai={SAI} />
      <Pilha
        r={r}
        cy={985}
        pal={pal}
        sai={SAI}
        linhas={[{p: pr.periodo.split(' ').map((w, k) => ({t: w, f: dita('preco', 11 + k), tam: 130, cor: k ? 'destaque' : 'tinta', ent: 'dir' as const}))}]}
      />
      <div
        style={{
          ...css(ti, 38),
          whiteSpace: 'normal',
          lineHeight: 1.3,
          position: 'absolute',
          left: 110,
          width: 780,
          top: 1110,
          textAlign: 'center',
          color: pal.apoio,
          opacity: prog(r, 484, 490) * (1 - u),
        }}
      >
        {props.letrasMiudas}
      </div>
    </AbsoluteFill>
  );
};
