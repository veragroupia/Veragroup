import type React from 'react';
import type {Paleta} from '../paleta';
import type {Fundo} from '../quadro';

/** `r`: quadro da cena (no gancho, o quadro absoluto; no miolo, relativo ao T0). */
export type CenaProps = {r: number; pal: Paleta};

export type Cena = {
  id: string;
  /** quadros absolutos [de, ate) em que a cena está na tela */
  de: number;
  ate: number;
  fundo: Fundo;
  /** subtrai-se do quadro absoluto para obter `r` */
  base: number;
  C: React.FC<CenaProps>;
};
