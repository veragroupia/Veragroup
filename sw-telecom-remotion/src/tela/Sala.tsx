import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import type {Pose} from './camera';

/** Área da tela (onde o anúncio passa), em px "de tela". */
export const TW = 1000;
export const TH = 1560;
const BORDA = 22;

export type Fundo = 'claro' | 'escuro' | 'verde';

/** Luz que a tela joga na parede e no teclado, pela cor do que está passando. */
const derrame: Record<Fundo, string> = {
  claro: 'rgba(222,232,216,0.26)',
  verde: 'rgba(140,198,63,0.30)',
  escuro: 'rgba(140,198,63,0.05)',
};

/**
 * O quarto escuro: parede com luz de persiana, a tela em perspectiva com o teclado
 * à frente, câmera na mão, vinheta e granulação. `children` é o que passa na tela,
 * desenhado num espaço de TW x TH.
 */
export const Sala: React.FC<{f: number; pose: Pose; fundo: Fundo; children: React.ReactNode}> = ({f, pose, fundo, children}) => {
  const {mao} = pose;
  const ladoEsq = pose.rotY >= 0;
  const cx = 540 + pose.x;
  const cy = 900 + pose.y;
  const claro = fundo !== 'escuro';
  return (
    <AbsoluteFill style={{background: '#030405', overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transform: `translate(${mao.x}px, ${mao.y}px) rotate(${mao.r}deg) scale(1.04)`,
          filter: pose.foco > 0.02 ? `blur(${(pose.foco * 7).toFixed(2)}px)` : undefined,
        }}
      >
        {/* parede */}
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse 70% 55% at ${ladoEsq ? 25 : 75}% 42%, #15181b 0%, #0a0c0e 45%, #040506 100%)`,
          }}
        />
        {/* luz da persiana, sempre do lado de onde vemos a tela */}
        <Img
          src={staticFile('sala/persiana.png')}
          style={{
            position: 'absolute',
            width: 1500,
            height: 2400,
            left: ladoEsq ? -470 + mao.x * 0.5 : 1080 - 1500 + 470 + mao.x * 0.5,
            top: pose.persianaY + mao.y * 0.5,
            transform: `${ladoEsq ? '' : 'scaleX(-1)'} rotate(${ladoEsq ? -2 : 2}deg) skewY(${ladoEsq ? 7 : 7}deg)`,
            opacity: 0.62,
            // só um recorte de luz na parede, que some para cima, para baixo e atrás da tela
            maskImage: 'radial-gradient(ellipse 30% 27% at 37% 40%, #000 25%, rgba(0,0,0,0.35) 60%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 30% 27% at 37% 40%, #000 25%, rgba(0,0,0,0.35) 60%, transparent 100%)',
          }}
        />
        {/* a tela ilumina o quarto */}
        <div
          style={{
            position: 'absolute',
            left: cx - 900,
            top: cy - 1100,
            width: 1800,
            height: 2300,
            background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${derrame[fundo]} 0%, rgba(0,0,0,0) 70%)`,
            mixBlendMode: 'screen',
          }}
        />
        {/* tela + teclado em 3D */}
        <AbsoluteFill style={{perspective: 2300, perspectiveOrigin: `540px 820px`}}>
          <div
            style={{
              position: 'absolute',
              left: cx - (TW + 2 * BORDA) / 2,
              top: cy - (TH + 2 * BORDA) / 2,
              width: TW + 2 * BORDA,
              height: TH + 2 * BORDA,
              transformStyle: 'preserve-3d',
              transform: `rotateZ(${pose.rotZ}deg) rotateY(${pose.rotY + mao.guinada}deg) rotateX(${pose.rotX}deg) scale(${pose.escala})`,
            }}
          >
            {/* teclado preso na base da tela, vindo na direção da câmera */}
            <div
              style={{
                position: 'absolute',
                top: TH + 2 * BORDA - 4,
                left: (TW + 2 * BORDA - 1700) / 2,
                width: 1700,
                height: 640,
                transformOrigin: '50% 0%',
                transform: 'rotateX(80deg)',
                backgroundImage: `url(${staticFile('sala/teclado.png')})`,
                backgroundSize: '100% 100%',
                borderRadius: 24,
                boxShadow: claro ? `0 -40px 160px ${derrame[fundo]}` : undefined,
              }}
            />
            {/* moldura */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 34,
                background: 'linear-gradient(100deg, #1b1e21 0%, #0b0c0e 30%, #08090a 100%)',
                boxShadow: claro
                  ? `0 0 140px 30px ${fundo === 'verde' ? 'rgba(140,198,63,0.22)' : 'rgba(226,234,220,0.16)'}, inset 0 0 0 2px rgba(255,255,255,0.07)`
                  : 'inset 0 0 0 2px rgba(255,255,255,0.06)',
              }}
            />
            {/* o que passa na tela */}
            <div style={{position: 'absolute', left: BORDA, top: BORDA, width: TW, height: TH, overflow: 'hidden', borderRadius: 12}}>
              {children}
              {/* reflexo do vidro, que anda com a câmera */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: `linear-gradient(118deg, rgba(255,255,255,0) ${28 + mao.guinada * 6}%, rgba(255,255,255,${claro ? 0.05 : 0.06}) ${42 + mao.guinada * 6}%, rgba(255,255,255,0) ${58 + mao.guinada * 6}%)`,
                  pointerEvents: 'none',
                }}
              />
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      {/* vinheta de quarto escuro */}
      <AbsoluteFill
        style={{background: 'radial-gradient(ellipse 78% 62% at 50% 46%, rgba(0,0,0,0) 50%, rgba(0,0,0,0.55) 85%, rgba(0,0,0,0.8) 100%)'}}
      />
      {/* granulação */}
      <Img
        src={staticFile(`sala/grao-${Math.floor(f) % 8}.png`)}
        style={{position: 'absolute', inset: 0, width: 1080, height: 1920, mixBlendMode: 'overlay', opacity: 0.17}}
      />
    </AbsoluteFill>
  );
};
