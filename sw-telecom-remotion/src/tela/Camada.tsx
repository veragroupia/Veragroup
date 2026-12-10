import React from 'react';
import {AbsoluteFill} from 'remotion';
import {acaso} from '../lib/util';
import {borraoCam, MIRA, transformaMundo, type Cam} from './camera';
import {PALETAS, type Paleta} from './paleta';
import {ESCALA, TH_TOTAL, TW} from './quadro';
import type {Regiao} from './regioes/tipos';

const mod = (a: number, b: number) => ((a % b) + b) % b;

/**
 * Fundo vivo, em paralaxe com a câmera: bolhas verdes desfocadas no claro,
 * poeira de luz no escuro. Repete em ladrilhos para nunca acabar, por mais que a câmera ande.
 */
const BOLHAS = [
  {x: 120, y: 180, r: 230, p: 0.42},
  {x: 1080, y: 760, r: 300, p: 0.5},
  {x: 260, y: 1500, r: 160, p: 0.36},
  {x: 900, y: 2050, r: 210, p: 0.46},
  {x: 640, y: 1120, r: 90, p: 0.3},
];
const POEIRA = Array.from({length: 46}, (_, i) => ({
  x: acaso(i * 3.7) * 1200,
  y: acaso(i * 9.1 + 2) * 2000,
  r: 1.5 + 4.5 * acaso(i * 1.9) ** 2,
  p: 0.25 + 0.7 * acaso(i * 5.3),
  op: 0.1 + 0.32 * acaso(i * 7.7),
  sobe: 0.3 + 0.9 * acaso(i * 2.2),
}));
const BRILHOS = [
  {x: 80, y: 300, r: 280, p: 0.3},
  {x: 1000, y: 1500, r: 340, p: 0.38},
];

export const Ambiente: React.FC<{tipo: Regiao['ambiente']; cam: Cam; pal: Paleta; r: number}> = ({tipo, cam, pal, r}) => {
  if (tipo === 'nenhum') return null;
  const giro = `rotate(${cam.rot * 0.6}deg)`;
  if (tipo === 'bolhas') {
    return (
      <AbsoluteFill style={{transform: giro, transformOrigin: `${MIRA.x}px ${MIRA.y}px`}}>
        {BOLHAS.map((b, i) => {
          const zz = cam.z ** b.p;
          const x = mod(b.x - cam.x * b.p + 18 * Math.sin(r * 0.035 + i * 1.7), 1400) - 200;
          const y = mod(b.y - cam.y * b.p + 14 * Math.cos(r * 0.03 + i), 2400) - 300;
          const R = b.r * zz * (1 + 0.04 * Math.sin(r * 0.05 + i));
          const sx = MIRA.x + (x - MIRA.x) * zz;
          const sy = MIRA.y + (y - MIRA.y) * zz;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: sx - R,
                top: sy - R,
                width: 2 * R,
                height: 2 * R,
                borderRadius: '50%',
                background: `radial-gradient(circle, ${pal.bolha} 0%, ${pal.bolha} 36%, ${pal.bolha}00 70%)`,
                opacity: 0.38,
              }}
            />
          );
        })}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{transform: giro, transformOrigin: `${MIRA.x}px ${MIRA.y}px`}}>
      {BRILHOS.map((b, i) => {
        const zz = cam.z ** b.p;
        const x = mod(b.x - cam.x * b.p, 1300) - 150;
        const y = mod(b.y - cam.y * b.p, 2200) - 200;
        const R = b.r * zz;
        return (
          <div
            key={`b${i}`}
            style={{
              position: 'absolute',
              left: MIRA.x + (x - MIRA.x) * zz - R,
              top: MIRA.y + (y - MIRA.y) * zz - R,
              width: 2 * R,
              height: 2 * R,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${pal.destaque}33 0%, ${pal.destaque}00 70%)`,
            }}
          />
        );
      })}
      {POEIRA.map((p, i) => {
        const zz = cam.z ** p.p;
        const x = mod(p.x - cam.x * p.p, 1200) - 100;
        const y = mod(p.y - cam.y * p.p - r * p.sobe, 2000) - 110;
        const R = p.r * zz;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: MIRA.x + (x - MIRA.x) * zz - R,
              top: MIRA.y + (y - MIRA.y) * zz - R,
              width: 2 * R,
              height: 2 * R,
              borderRadius: '50%',
              background: i % 5 === 0 ? pal.destaque : '#FFFFFF',
              opacity: p.op * (0.75 + 0.25 * Math.sin(r * 0.11 + i)),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * Desenha uma região: fundo, ambiente, o mundo sob a câmera (com desfoque de movimento)
 * e os elementos presos à tela. `recorte` é o círculo (unidades de desenho) por onde ela
 * aparece de dentro da anterior; `desvio` empurra a região inteira para o centro do círculo.
 */
export const Camada: React.FC<{reg: Regiao; r: number; vel?: number; recorte?: {x: number; y: number; R: number}; desvio?: {x: number; y: number}}> = ({reg, r, vel = 1, recorte, desvio}) => {
  const pal = PALETAS[reg.fundo];
  const cam = reg.cam(r);
  const filtro = borraoCam(reg.cam, r, vel);
  const clip = recorte ? `circle(${(recorte.R * ESCALA).toFixed(1)}px at ${(recorte.x * ESCALA).toFixed(1)}px ${(recorte.y * ESCALA).toFixed(1)}px)` : undefined;
  const desloca = desvio ? `translate(${desvio.x}px, ${desvio.y}px) ` : '';
  const caixa: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: TW, height: TH_TOTAL, transform: `scale(${ESCALA})`, transformOrigin: '0 0'};
  return (
    <AbsoluteFill style={{clipPath: clip, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: pal.fundo}} />
      <AbsoluteFill style={{filter: filtro}}>
        <AbsoluteFill style={{overflow: 'hidden'}}>
          <div style={caixa}>
            <div style={{position: 'absolute', inset: 0, transform: desloca || undefined}}>
              <Ambiente tipo={reg.ambiente} cam={cam} pal={pal} r={r} />
              <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformOrigin: '0 0', transform: transformaMundo(cam)}}>
                <reg.Mundo r={r} pal={pal} cam={cam} />
              </div>
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
      {reg.Tela ? (
        <div style={caixa}>
          <div style={{position: 'absolute', inset: 0, transform: desloca || undefined}}>
            <reg.Tela r={r} pal={pal} cam={cam} />
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
