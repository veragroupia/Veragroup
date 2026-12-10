/**
 * Onde as coisas ficam em cada mundo (unidades de desenho). Fica separado para as cenas
 * e as regiões lerem as mesmas posições sem depender umas das outras.
 */

// Região 1 (clara): logo, "Isso não acontece", o cabo.
export const R1 = {
  /** centro da pilha "Isso não acontece." */
  NAO: {x: 0, y: 860},
  /** spinner que leva o risco */
  GIRA: {x: 0, y: 1430},
  /** risco: de A a B */
  RISCO_A: {x: -85, y: 1355},
  RISCO_B: {x: 85, y: 1505},
  /** ponta do cabo, por onde a câmera entra */
  PONTA: {x: 330, y: 1700},
  RAIO_PONTA: 64,
  CABO: 'M85,1505 C150,1563 292,1532 318,1606 C330,1640 331,1672 330,1700',
};

// Região 2 (escura): fibra, anel "não para", "Ultra rápida", contrato, Salto e Itu, 2003.
export const R2 = {
  /** centro do anel em que a fibra se enrola */
  ANEL: {x: 0, y: 700},
  RAIO_ANEL: 300,
  /** câmera no "Ultra rápida" */
  ULTRA: {x: 2200, y: 620},
  /** contrato */
  CARTAO: {x: 3500, y: 560, w: 600, h: 480},
  LINHAS_Y: [712, 746, 780],
  LINHAS_X0: 3550,
  LINHAS_W: [440, 380, 410],
  ITENS_Y: [856, 936],
  CHECK_X: 3579,
  /** Salto e Itu */
  CIDADES: {x: 3800, y: 2000},
  PINO_SALTO: {x: 3560, y: 2060},
  PINO_ITU: {x: 4040, y: 1990},
  /** linha do tempo */
  EIXO_Y: 2350,
  ANO_Y: 2180,
  ANO0: 1994,
  X0: 4600,
  PASSO: 680,
  EIXO_FIM: 12400,
};
export const xDoAno = (ano: number) => R2.X0 + (ano - R2.ANO0) * R2.PASSO;

/** as três fibras: deslocamento no anel e na linha, espessura, opacidade */
export const FIBRAS = [
  {d: 0, esp: 10, op: 1, linha: 1},
  {d: -18, esp: 5, op: 0.6, linha: 0},
  {d: 16, esp: 4, op: 0.45, linha: 2},
];

// Região 3 (clara): combo, 350 mega, órbita dos canais.
export const R3 = {
  /** centro do odômetro */
  ODO: {x: 0, y: 1000},
  ODO_TAM: 360,
  RAIO_ORBITA: 310,
  RAIO_TV: 175,
};

// Região 4 (escura): preço e chamada.
export const R4 = {
  BOTAO: {x: 0, y: 925},
};
