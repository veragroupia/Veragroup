import type React from 'react';
import type {Cam} from '../camera';
import type {Paleta} from '../paleta';
import type {Fundo} from '../quadro';

/** `r`: quadro relativo ao T0 (no gancho, negativo). */
export type MundoProps = {r: number; pal: Paleta; cam: Cam};

/**
 * Uma região é um mundo contínuo com um fundo só e uma câmera que anda por ele.
 * A região seguinte nasce de dentro de um elemento desta (`saida`): um círculo no mundo
 * desta região que cresce até cobrir a tela, com a próxima visível lá dentro.
 */
export type Regiao = {
  id: string;
  fundo: Fundo;
  ambiente: 'bolhas' | 'poeira' | 'nenhum';
  /** quadro (rel) em que a região começa a existir; a anterior a revela a partir daí */
  de: number;
  cam: (r: number) => Cam;
  Mundo: React.FC<MundoProps>;
  /** elementos presos à tela (não seguem a câmera nem desfocam com ela) */
  Tela?: React.FC<MundoProps>;
  saida?: {de: number; ate: number; circulo: (r: number) => {x: number; y: number; R: number}};
};
