/**
 * Geometria do quadro do Reels (1080x1920).
 * As cenas são desenhadas numa caixa de TW x TH ("área de desenho"), ampliada ESCALA vezes
 * e centrada no quadro. A caixa ampliada ocupa a largura inteira; acima e abaixo sobra
 * DY (em unidades de desenho), que é preenchido pelo fundo da cena.
 */
export const LARGURA = 1080;
export const ALTURA = 1920;
export const TW = 1000;
export const TH = 1560;
export const ESCALA = LARGURA / TW;
/** altura do quadro inteiro em unidades de desenho */
export const TH_TOTAL = ALTURA / ESCALA;
/** quanto o quadro passa acima (e abaixo) da área de desenho, em unidades de desenho */
export const DY = (TH_TOTAL - TH) / 2;
/**
 * A área de desenho fica um pouco acima do centro: o Reels cobre mais embaixo (400 px)
 * do que em cima (260 px). Em unidades de desenho.
 */
export const SOBE = 70;
/** quanto o quadro passa acima e abaixo da área de desenho, em unidades de desenho */
export const ACIMA = DY - SOBE;
export const ABAIXO = DY + SOBE;

export type Fundo = 'claro' | 'escuro' | 'verde';
