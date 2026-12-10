import React from 'react';
import {ancora, pal as dita, useAnuncio} from '../../lib/tempo';
import {css, completo, metricas} from '../../lib/medir';
import {prog} from '../../lib/util';
import type {Props} from '../../schema';
import {Pilha, PESADA, medirPilha, Palavra} from '../tipo';
import {Onda} from '../elementos';
import type {Paleta} from '../paleta';

/**
 * O preço, dentro da TV que engoliu a tela: o 119 bate na sílaba "cen-", o R$ no "reais" e o
 * ",99" no "noventa"; o preço inteiro fica na tela até o clique (mais de 3 s). As letras miúdas entram junto e não saem mais.
 * Mundo da região 4: o número fica em (0, -20).
 */
export const PRECO_Y = -20;
/** o cabeçalho com o nome do plano sai quando a chamada começa */
export const CABECALHO_SAI = 584;

/** linha do preço: "R$" e ",99*" sobrescritos, o inteiro gigante */
export const medirPreco = (pr: Props['preco']) => {
  const a = ancora('preco');
  const linha = medirPilha(
    [
      {
        p: [
          // cada pedaço bate na palavra que o diz: "cento e dezenove", "reais", "e noventa e nove"
          {t: pr.moeda, f: dita('preco', 6), tam: 96, cor: 'apoio', ent: 'zoom'},
          {t: pr.inteiro, f: a, tam: 330, ent: 'zoom'},
          {t: pr.centavos + '*', f: dita('preco', 8), tam: 140, cor: 'destaque', ent: 'zoom'},
        ],
        esp: 0.3,
      },
    ],
    0,
    PRECO_Y,
    undefined,
    800,
  );
  const cap = metricas(completo(PESADA)).cap;
  const topoNumero = linha.palavras[1].base - cap * linha.palavras[1].pal.tam;
  const ajustados = linha.palavras.map((m, i) => (i === 1 ? m : {...m, base: topoNumero + cap * m.pal.tam, x: m.x + (i === 0 ? -6 : -4) * linha.fator}));
  return {palavras: ajustados, numero: ajustados[1]};
};

/** o traço verde embaixo do número (é ele que depois vira o botão) */
export const sublinhado = (pr: Props['preco']) => {
  const N = medirPreco(pr).numero;
  return {x: N.x + N.w * 0.02, w: N.w * 0.96, y: N.base + 34};
};

export const Preco: React.FC<{r: number; pal: Paleta}> = ({r, pal}) => {
  const {props} = useAnuncio();
  if (r < 470 || r > 645) return null;
  const a = ancora('preco');
  const pr = props.preco;
  const {palavras} = medirPreco(pr);
  const ti = completo({familia: 'Inter', peso: 500});
  return (
    <>
      <Pilha
        r={r}
        cx={0}
        cy={-490}
        pal={pal}
        sai={CABECALHO_SAI}
        linhas={[{p: [{t: `${props.plano.nome} · ${props.plano.velocidade} ${props.plano.unidade.toLowerCase()}`, f: 479, tam: 50, cor: 'apoio', tipo: {...PESADA, peso: 600, esp: 0.01}}]}]}
      />
      <Pilha r={r} cx={0} cy={-310} pal={pal} linhas={[{p: pr.prefixo.split(' ').map((w, k) => ({t: w, f: dita('preco', k), tam: 120}))}]} />
      {palavras.map((m, i) => (
        <Palavra key={i} m={m} r={r} pal={pal} />
      ))}
      <Onda x={0} y={PRECO_Y - 50} t={r - a} cor={pal.destaque} R={460} />
      <Pilha
        r={r}
        cx={0}
        cy={205}
        pal={pal}
        linhas={[{p: pr.periodo.split(' ').map((w, k) => ({t: w, f: dita('preco', 12 + k), tam: 130, cor: k ? 'destaque' : 'tinta', ent: 'dir' as const}))}]}
      />
      <div
        style={{
          ...css(ti, 38),
          whiteSpace: 'normal',
          lineHeight: 1.3,
          position: 'absolute',
          left: -390,
          width: 780,
          top: 330,
          textAlign: 'center',
          color: pal.apoio,
          opacity: prog(r, 484, 490),
        }}
      >
        {props.letrasMiudas}
      </div>
    </>
  );
};
