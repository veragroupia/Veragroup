import React from 'react';
import {seguro} from '../theme';

/** Zonas seguras do Reels, só para conferência (prop `guias`). */
export const Guias: React.FC = () => {
  const faixa = 'rgba(255,0,80,0.28)';
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: seguro.topo, background: faixa}} />
      <div style={{position: 'absolute', left: 0, bottom: 0, width: 1080, height: seguro.base, background: faixa}} />
      <div style={{position: 'absolute', left: 0, top: seguro.topo, width: seguro.lado, bottom: seguro.base, background: faixa}} />
      <div style={{position: 'absolute', right: 0, top: seguro.topo, width: seguro.lado, bottom: seguro.base, background: faixa}} />
    </>
  );
};
