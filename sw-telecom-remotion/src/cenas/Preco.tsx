import React from 'react';
import {cores} from '../theme';
import {ancora, pal} from '../lib/tempo';
import {css, largura, metricas, TITULO} from '../lib/medir';
import {mola, prog} from '../lib/util';
import {Apoio, Linha, brilhoCss} from '../componentes/Texto';
import type {CenaProps} from './tipos';

/** "A partir de R$ 119,99 por mês." O preço entra com impacto e fica na tela até o CTA. */
export const Preco: React.FC<CenaProps> = ({rel, props}) => {
  const {preco, plano} = props;
  const f = ancora('preco');
  const t = rel - (f - 2);
  const Y = 680;
  // proporções relativas ao tamanho do número inteiro
  const partes = [
    {txt: preco.moeda, k: 0.3, cor: cores.cinza},
    {txt: preco.inteiro, k: 1, cor: cores.branco},
    {txt: preco.centavos, k: 0.44, cor: cores.branco},
    {txt: '*', k: 0.3, cor: cores.verde},
  ];
  const folga = 0.035;
  const base = partes.reduce((a, p) => a + largura(p.txt, TITULO, p.k), 0) + folga * 3;
  const T = Math.min(330, 850 / base);
  const m = metricas(TITULO);
  const capTopo = Y - (m.cap * T) / 2;
  let x = 540 - (base * T) / 2;
  const v = mola(t, 11, 0.42);
  const esc = 1 + 1.0 * (1 - v);
  const batida = t >= 0 ? Math.exp(-(((rel % 14) + 14) % 14) / 4) : 0;
  const varre = ((rel - f) % 56) / 56;
  return (
    <>
      <Apoio texto={`${plano.nome} · ${plano.velocidade} ${plano.unidade}`} rel={rel} f={pal('preco', 0) - 2} y={314} tam={34} peso={700} esp={0.14} maiusculas />
      <Linha
        rel={rel}
        y={470}
        max={84}
        tipo={{peso: 800, wdth: 108, esp: 0.03}}
        palavras={preco.prefixo
          .toUpperCase()
          .split(' ')
          .map((w, i) => ({t: w, f: pal('preco', Math.min(i, 2))}))}
      />
      {t >= 0 ? (
        <>
          <div
            style={{
              position: 'absolute',
              left: 540 - 600,
              top: Y - 600,
              width: 1200,
              height: 1200,
              borderRadius: '50%',
              background: `radial-gradient(circle, rgba(210,245,140,${0.55 * Math.exp(-t / 4)}) 0%, rgba(140,198,63,${0.12 + 0.5 * Math.exp(-t / 6)}) 25%, rgba(140,198,63,0) 60%)`,
            }}
          />
          <div style={{position: 'absolute', inset: 0, opacity: prog(t, 0, 1.5), transform: `scale(${esc})`, transformOrigin: `540px ${Y}px`}}>
            {partes.map((p, i) => {
              const tam = p.k * T;
              const left = x;
              x += largura(p.txt, TITULO, tam) + folga * T;
              const topo = capTopo - m.topo * tam;
              return (
                <div key={i} style={{...css(TITULO, tam), position: 'absolute', left, top: topo, color: p.cor, textShadow: i === 1 || i === 2 ? brilhoCss(tam * (0.7 + 0.5 * batida), cores.verde) : undefined}}>
                  {p.txt}
                  {i === 1 || i === 2 ? (
                    <span
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        color: 'transparent',
                        backgroundImage: `linear-gradient(105deg, rgba(255,255,255,0) ${varre * 260 - 60}%, rgba(210,245,140,0.95) ${varre * 260 - 40}%, rgba(255,255,255,0) ${varre * 260 - 20}%)`,
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                        textShadow: 'none',
                      }}
                    >
                      {p.txt}
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>
        </>
      ) : null}
      <Linha rel={rel} y={905} max={96} tipo={{peso: 800, wdth: 108, esp: 0.03}} palavras={preco.periodo.toUpperCase().split(' ').map((w, i) => ({t: w, f: pal('preco', 12 + Math.min(i, 1))}))} />
      <Apoio texto={props.letrasMiudas} rel={rel} f={f + 4} y={1330} tam={29} peso={500} cor={cores.cinza} />
    </>
  );
};
