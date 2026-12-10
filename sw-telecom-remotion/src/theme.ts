/**
 * Paleta da SW Telecom.
 *
 * As três cores de `logo` foram lidas direto do arquivo oficial
 * (public/logo.svg, classes .cls-1, .cls-2 e .cls-3). Todo o resto é
 * derivado delas: mesma matiz, só mudando luminosidade e saturação.
 * Nenhuma cor de fora do logo entra no anúncio.
 */
export const logo = {
  /** .cls-3: contorno do símbolo e a linha "Internet Fibra Óptica" */
  carvao: '#434547',
  /** .cls-2: os três pontos de luz do símbolo */
  verde: '#8CC63F',
  /** .cls-1: as letras "SW" */
  branco: '#FFFFFF',
} as const;

export const cores = {
  ...logo,

  // Derivadas do carvão (matiz 210°, quase neutra)
  /** Fundo das cenas escuras */
  preto: '#0A0C0D',
  /** Segunda camada de profundidade, painéis */
  grafite: '#16191B',
  /** Linhas de grade e contornos discretos */
  chumbo: '#2A2D2F',
  /** Texto de apoio sobre fundo escuro (8,6:1 sobre o preto) */
  cinza: '#A7ACB0',

  // Derivadas do verde (matiz 86°)
  /** Núcleo do feixe de fibra e brilho das palavras em destaque */
  verdeLuz: '#D2F58C',
  /** Halo externo do feixe */
  verdeGlow: '#6FA82A',
  /** Verde para texto sobre fundo claro (4,7:1 sobre o off-white) */
  verdeEscuro: '#4C7A12',

  // Derivada do branco
  /** Fundo da cena final, onde o logo oficial aparece sem alteração */
  offWhite: '#F4F7F2',
} as const;

/**
 * No máximo duas famílias.
 * Archivo: títulos, números e toda a tipografia cinética.
 * Inter: apoio, interface falsa do travamento e letras miúdas.
 */
export const fontes = {
  titulo: 'Archivo',
  texto: 'Inter',
} as const;

/** Zonas seguras do Reels, em px, num quadro de 1080x1920. */
export const seguro = {
  topo: 260,
  base: 400,
  lado: 70,
} as const;

export const quadro = {
  largura: 1080,
  altura: 1920,
  fps: 30,
} as const;

/** Área útil que sobra depois das zonas seguras. */
export const util = {
  x: seguro.lado,
  y: seguro.topo,
  largura: quadro.largura - seguro.lado * 2,
  altura: quadro.altura - seguro.topo - seguro.base,
} as const;
