import React from 'react';
import {Solid} from 'remotion';
import {lightLeak} from '@remotion/effects/light-leak';
import {noise} from '@remotion/effects/noise';
import {CLARAO, CORTE_FINAL, TROCAS} from '../lib/camera';
import {prog} from '../lib/util';

/**
 * Pós-produção por cima de tudo: vazamento de luz nas trocas, vinheta e granulação.
 * hueShift 300 deixa o vazamento no verde-limão da marca.
 */
export const Pos: React.FC<{rel: number; frame: number}> = ({rel, frame}) => {
  const vaz: {a: number; b: number; forca: number; semente: number}[] = [
    // só nas viradas de capítulo: entrada da marca, oferta e cartão final
    {a: TROCAS[0][0] - 1, b: TROCAS[0][1] + 6, forca: 0.22, semente: 2},
    {a: TROCAS[5][0] - 1, b: TROCAS[5][1] + 6, forca: 0.28, semente: 7},
    {a: CLARAO[0], b: CORTE_FINAL + 8, forca: 0.25, semente: 13},
    {a: -2, b: 10, forca: 0.2, semente: 1},
  ];
  const ativo = vaz.find((v) => rel >= v.a && rel <= v.b);
  const claro = rel >= CORTE_FINAL + 6;
  return (
    <>
      {ativo ? (
        <Solid
          width={1080}
          height={1920}
          style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: ativo.forca * Math.sin(Math.PI * prog(rel, ativo.a, ativo.b)) * (claro ? 0.4 : 1)}}
          effects={[lightLeak({seed: ativo.semente, hueShift: 300, progress: prog(rel, ativo.a, ativo.b)})]}
        />
      ) : null}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 85% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,${claro ? 0.16 : 0.62}) 100%)`,
        }}
      />
      <Solid width={1080} height={1920} color="#808080" style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: claro ? 0.22 : 0.4}} effects={[noise({amount: 0.55, seed: frame})]} />
    </>
  );
};
