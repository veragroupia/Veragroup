import {cores} from '../theme';
import type {Fundo} from './quadro';

/**
 * Cores do que passa na tela. Tudo derivado do logo (carvão, verde, branco).
 * No fundo claro o verde da marca vira um verde mais fundo para ter contraste em texto grande.
 */
export type Paleta = {
  fundo: string;
  tinta: string;
  destaque: string;
  apoio: string;
  bolha: string;
  escuro: boolean;
};

export const PALETAS: Record<Fundo, Paleta> = {
  claro: {
    fundo: 'radial-gradient(ellipse 90% 70% at 45% 40%, #F1F4EE 0%, #E3E7E0 60%, #D3D8D0 100%)',
    tinta: '#1D2023',
    destaque: '#4F8C12',
    apoio: '#5F6469',
    bolha: cores.verde,
    escuro: false,
  },
  escuro: {
    fundo: 'radial-gradient(ellipse 90% 70% at 50% 40%, #15181B 0%, #0C0E10 60%, #08090A 100%)',
    tinta: '#FFFFFF',
    destaque: cores.verde,
    apoio: cores.cinza,
    bolha: cores.verde,
    escuro: true,
  },
  verde: {
    fundo: 'radial-gradient(ellipse 90% 70% at 50% 40%, #9ED24F 0%, #8CC63F 55%, #79B12F 100%)',
    tinta: '#15181A',
    destaque: '#FFFFFF',
    apoio: '#2C4710',
    bolha: cores.verdeLuz,
    escuro: false,
  },
};
