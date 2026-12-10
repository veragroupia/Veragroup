import React from 'react';
import {AVANCO} from '../lib/tempo';
import {css, completo, largura} from '../lib/medir';
import {ICONES} from '../componentes/Icones';
import {entraForte, limitar, mola, prog, saiForte} from '../lib/util';
import {borrao, MEDIA, PESADA} from './tipo';
import type {Paleta} from './paleta';

/**
 * Caixa de desenho antiga (1000 x 1560, centro em 500, 780) posta no mundo com o centro em (x, y):
 * cenas compostas no quadro fixo entram no mundo sem mudar nenhuma coordenada.
 */
export const Em: React.FC<{x: number; y: number; children: React.ReactNode}> = ({x, y, children}) => (
  <div style={{position: 'absolute', left: x - 500, top: y - 780, width: 1000, height: 1560}}>{children}</div>
);

/** Quadros desde a entrada (já com o avanço de 2 quadros sobre o som). */
export const desde = (r: number, f: number) => r - (f - AVANCO);
/** Saída padrão de 6 quadros: 0 em cena, 1 fora. */
export const fora = (r: number, sai?: number) => (sai === undefined ? 0 : entraForte(prog(r, sai, sai + 6)));

// ---------------------------------------------------------------------------
// Bolhas: o trio de círculos do logo, gigante e fora de foco, flutuando na tela.

export type Bolha = {x: number; y: number; r: number; fase?: number};

export const Bolhas: React.FC<{f: number; itens: Bolha[]; cor: string; op?: number; entra?: number}> = ({f, itens, cor, op = 1, entra}) => (
  <>
    {itens.map((b, i) => {
      const fase = b.fase ?? i * 1.7;
      const e = entra === undefined ? 1 : saiForte(prog(f, entra + i * 2, entra + i * 2 + 12));
      const x = b.x + 18 * Math.sin(f * 0.035 + fase);
      const y = b.y + 14 * Math.cos(f * 0.03 + fase);
      const R = b.r * (0.55 + 0.45 * e) * (1 + 0.04 * Math.sin(f * 0.05 + fase));
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: x - R,
            top: y - R,
            width: 2 * R,
            height: 2 * R,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${cor} 0%, ${cor} 38%, ${cor}00 70%)`,
            opacity: op * e,
          }}
        />
      );
    })}
  </>
);

// ---------------------------------------------------------------------------
// Ícone em traço (reaproveita os desenhos genéricos de componentes/Icones).

export const Traco: React.FC<{
  nome: keyof typeof ICONES;
  cx: number;
  cy: number;
  larg: number;
  desenho: number;
  cor: string;
  esp?: number;
  opTracos?: number[];
  preencher?: string;
  /** desenha só os traços internos (sem o contorno do corpo) */
  semCorpo?: boolean;
}> = ({nome, cx, cy, larg, desenho, cor, esp = 9, opTracos, preencher, semCorpo}) => {
  const def = ICONES[nome];
  const [w, h] = def.vb;
  const alt = (larg * h) / w;
  const comCorpo = def.corpo && !semCorpo;
  const partes = [...(comCorpo ? [def.corpo as string] : []), ...def.tracos];
  const n = partes.length;
  return (
    <svg viewBox={`-12 -12 ${w + 24} ${h + 24}`} width={larg * (1 + 24 / w)} height={alt + (24 * larg) / w} style={{position: 'absolute', left: cx - (larg * (1 + 24 / w)) / 2, top: cy - (alt + (24 * larg) / w) / 2, overflow: 'visible'}}>
      {def.corpo && preencher ? <path d={def.corpo} fill={preencher} fillOpacity={limitar(desenho * 1.5, 0, 1)} /> : null}
      {partes.map((d, j) => {
        const p = limitar(desenho * n - j * 0.7, 0, 1);
        if (p <= 0) return null;
        return (
          <path
            key={j}
            d={d}
            pathLength={1}
            fill="none"
            stroke={cor}
            strokeWidth={esp}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="1 1"
            strokeDashoffset={1 - p}
            strokeOpacity={opTracos?.[j - (comCorpo ? 1 : 0)] ?? 1}
          />
        );
      })}
    </svg>
  );
};

// ---------------------------------------------------------------------------
// Selo: círculo cheio que salta, com ícone dentro; ao trocar, o anterior estoura e some.

export const Selo: React.FC<{
  r: number;
  f: number;
  cx: number;
  cy: number;
  R: number;
  icone: keyof typeof ICONES;
  cor: string;
  corIcone: string;
  sai?: number;
}> = ({r, f, cx, cy, R, icone, cor, corIcone, sai}) => {
  const t = desde(r, f);
  if (t < 0) return null;
  const u = fora(r, sai);
  if (u >= 1) return null;
  const m = mola(t, 13, 0.5);
  const s = m * (1 + 0.35 * u);
  const des = saiForte(prog(t, 3, 14));
  // anel que se expande no impacto
  const onda = prog(t, 0, 16);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: cx - R * (1 + 0.9 * onda),
          top: cy - R * (1 + 0.9 * onda),
          width: 2 * R * (1 + 0.9 * onda),
          height: 2 * R * (1 + 0.9 * onda),
          borderRadius: '50%',
          border: `${Math.max(1, 6 * (1 - onda))}px solid ${cor}`,
          opacity: (1 - onda) * 0.8 * (1 - u),
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: cx - R,
          top: cy - R,
          width: 2 * R,
          height: 2 * R,
          borderRadius: '50%',
          background: cor,
          transform: `scale(${s})`,
          opacity: 1 - u,
          filter: borrao('r', 10 * u + 6 * (1 - saiForte(prog(t, 0, 5)))),
          boxShadow: `0 ${R * 0.12}px ${R * 0.5}px rgba(0,0,0,0.25)`,
        }}
      />
      <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', transform: `translate(${cx}px, ${cy}px) scale(${s}) translate(${-cx}px, ${-cy}px)`, opacity: 1 - u}}>
        <Traco nome={icone} cx={cx} cy={cy} larg={R * 1.05} desenho={des} cor={corIcone} esp={10} />
      </div>
    </>
  );
};

// ---------------------------------------------------------------------------
// Etiqueta: bloco de cor com texto, que entra varrendo da esquerda (marca-texto).

export const Etiqueta: React.FC<{
  r: number;
  f: number;
  cx: number;
  cy: number;
  texto: string;
  tam: number;
  fundo: string;
  cor: string;
  rot?: number;
  sai?: number;
  larguraMin?: number;
  tipo?: typeof PESADA;
  maxLarg?: number;
}> = ({r, f, cx, cy, texto, tam: tamPedido, fundo, cor, rot = 0, sai, tipo = PESADA, maxLarg = 820}) => {
  const t = desde(r, f);
  if (t < 0) return null;
  const u = fora(r, sai);
  if (u >= 1) return null;
  const varre = saiForte(prog(t, 0, 7));
  const m = mola(t, 12, 0.55);
  const txt = saiForte(prog(t, 3, 9));
  const tp = completo(tipo);
  // encaixe: texto + respiro lateral (0,76 do corpo) nunca passa de maxLarg
  const bruto = largura(texto, tp, tamPedido) + tamPedido * 0.76;
  const tam = bruto > maxLarg ? tamPedido * (maxLarg / bruto) : tamPedido;
  return (
    <div
      style={{
        position: 'absolute',
        left: cx,
        top: cy,
        transform: `translate(-50%, -50%) rotate(${rot * m}deg) scale(${(0.9 + 0.1 * m) * (1 + 0.15 * u)})`,
        opacity: 1 - u,
        filter: borrao('r', 14 * u),
      }}
    >
      <div
        style={{
          ...css(tp, tam),
          position: 'relative',
          padding: `${tam * 0.2}px ${tam * 0.38}px ${tam * 0.24}px`,
          color: cor,
          clipPath: `inset(0 ${(1 - varre) * 100}% 0 0)`,
          background: fundo,
          borderRadius: tam * 0.1,
        }}
      >
        <span style={{opacity: txt, display: 'inline-block', transform: `translateX(${(1 - txt) * -20}px)`}}>{texto}</span>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Pílula (chip) com bolinha de cor, usada em órbitas e listas.

export const Pilula: React.FC<{r: number; f: number; cx: number; cy: number; texto: string; tam: number; pal: Paleta; sai?: number; cheia?: boolean}> = ({
  r,
  f,
  cx,
  cy,
  texto,
  tam,
  pal,
  sai,
  cheia,
}) => {
  const t = desde(r, f);
  if (t < 0) return null;
  const u = fora(r, sai);
  if (u >= 1) return null;
  const m = mola(t, 12, 0.5);
  const tp = completo(MEDIA);
  const fundo = cheia ? pal.destaque : pal.escuro ? '#1C2023' : '#FFFFFF';
  const cor = cheia ? (pal.escuro ? '#0B0D0F' : '#FFFFFF') : pal.tinta;
  return (
    <div
      style={{
        ...css(tp, tam),
        position: 'absolute',
        left: cx,
        top: cy,
        transform: `translate(-50%, -50%) scale(${m * (1 + 0.15 * u)})`,
        opacity: prog(t, 0, 3) * (1 - u),
        filter: borrao('r', 8 * (1 - saiForte(prog(t, 0, 6))) + 12 * u),
        padding: `${tam * 0.42}px ${tam * 0.62}px ${tam * 0.46}px ${tam * 0.5}px`,
        background: fundo,
        color: cor,
        borderRadius: tam,
        display: 'flex',
        alignItems: 'center',
        gap: tam * 0.4,
        boxShadow: pal.escuro ? `0 0 0 2px ${pal.destaque}55, 0 10px 40px rgba(0,0,0,0.5)` : '0 10px 34px rgba(30,40,20,0.18)',
      }}
    >
      {cheia ? null : <span style={{width: tam * 0.5, height: tam * 0.5, borderRadius: '50%', background: pal.destaque, display: 'inline-block'}} />}
      {texto}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Rabiscos feitos à mão: traço que se desenha.

export const RABISCOS = {
  sublinha: (w: number) => `M0,18 C${w * 0.2},4 ${w * 0.45},26 ${w * 0.65},12 S${w * 0.92},6 ${w},16`,
  circulo: (w: number, h: number) =>
    `M${w * 0.62},${h * 0.04} C${w * 0.2},${-h * 0.02} ${-w * 0.04},${h * 0.3} ${w * 0.04},${h * 0.62} C${w * 0.12},${h * 0.98} ${w * 0.7},${h * 1.04} ${w * 0.94},${h * 0.7} C${w * 1.08},${h * 0.42} ${w * 0.9},${h * 0.02} ${w * 0.42},${h * 0.08}`,
  seta: (w: number, h: number) => `M0,0 C${w * 0.1},${h * 0.7} ${w * 0.5},${h * 0.95} ${w},${h} M${w - 34},${h - 30} L${w},${h} L${w - 40},${h + 14}`,
};

export const Rabisco: React.FC<{r: number; f: number; d: string; x: number; y: number; cor: string; esp?: number; dur?: number; sai?: number; rot?: number}> = ({
  r,
  f,
  d,
  x,
  y,
  cor,
  esp = 9,
  dur = 9,
  sai,
  rot = 0,
}) => {
  const t = desde(r, f);
  if (t < 0) return null;
  const u = fora(r, sai);
  if (u >= 1) return null;
  const p = saiForte(prog(t, 0, dur));
  return (
    <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible', opacity: 1 - u, transform: `rotate(${rot}deg)`}} width={10} height={10}>
      <path d={d} pathLength={1} fill="none" stroke={cor} strokeWidth={esp} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - p} />
    </svg>
  );
};

// ---------------------------------------------------------------------------
// Cursor do mouse e botão.

export const Cursor: React.FC<{x: number; y: number; clique: number; op?: number; tam?: number}> = ({x, y, clique, op = 1, tam = 74}) => (
  <svg
    width={tam}
    height={tam * 1.3}
    viewBox="0 0 24 31"
    style={{position: 'absolute', left: x - tam * 0.08, top: y - tam * 0.05, opacity: op, transform: `scale(${1 - 0.14 * clique})`, transformOrigin: '10% 5%', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.45))', overflow: 'visible'}}
  >
    <path d="M2,1 L2,24 L8,18.5 L12.2,28.5 L16.4,26.7 L12.3,17 L20.5,17 Z" fill="#FFFFFF" stroke="#111315" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

export const Botao: React.FC<{
  cx: number;
  cy: number;
  texto: string;
  tam: number;
  fundo: string;
  cor: string;
  entra: number;
  aperto: number;
  pulso?: number;
  sombra?: string;
  sai?: number;
  r: number;
}> = ({cx, cy, texto, tam, fundo, cor, entra, aperto, pulso = 0, sombra, sai, r}) => {
  const t = desde(r, entra);
  if (t < 0) return null;
  const u = fora(r, sai);
  if (u >= 1) return null;
  const m = mola(t, 13, 0.5);
  const tp = completo({...PESADA, peso: 800});
  return (
    <div
      style={{
        ...css(tp, tam),
        position: 'absolute',
        left: cx,
        top: cy,
        transform: `translate(-50%, -50%) scale(${m * (1 - 0.07 * aperto) * (1 + 0.035 * pulso) * (1 + 0.15 * u)})`,
        opacity: prog(t, 0, 3) * (1 - u),
        filter: borrao('r', 8 * (1 - saiForte(prog(t, 0, 6))) + 12 * u),
        padding: `${tam * 0.55}px ${tam * 1.25}px ${tam * 0.6}px`,
        background: fundo,
        color: cor,
        borderRadius: tam * 2,
        boxShadow: sombra ?? `0 ${tam * 0.3}px ${tam}px rgba(0,0,0,0.3)`,
      }}
    >
      {texto}
    </div>
  );
};

/** Onda de clique (anel que abre e some). */
export const Onda: React.FC<{x: number; y: number; t: number; cor: string; R?: number}> = ({x, y, t, cor, R = 90}) => {
  if (t < 0 || t > 14) return null;
  const p = saiForte(t / 14);
  return (
    <div
      style={{
        position: 'absolute',
        left: x - R * p,
        top: y - R * p,
        width: 2 * R * p,
        height: 2 * R * p,
        borderRadius: '50%',
        border: `${6 * (1 - p) + 1}px solid ${cor}`,
        opacity: 1 - p,
      }}
    />
  );
};

/** Spinner de "carregando" da tela. */
export const Girando: React.FC<{f: number; cx: number; cy: number; R?: number; cor: string; op?: number}> = ({f, cx, cy, R = 54, cor, op = 1}) => (
  <svg width={2 * R + 20} height={2 * R + 20} style={{position: 'absolute', left: cx - R - 10, top: cy - R - 10, opacity: op, transform: `rotate(${f * 14}deg)`}}>
    <circle cx={R + 10} cy={R + 10} r={R} fill="none" stroke={cor} strokeOpacity={0.18} strokeWidth={10} />
    <circle cx={R + 10} cy={R + 10} r={R} fill="none" stroke={cor} strokeWidth={10} strokeLinecap="round" strokeDasharray={`${2 * Math.PI * R * 0.28} ${2 * Math.PI * R}`} />
  </svg>
);
