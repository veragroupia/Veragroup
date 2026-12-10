import {z} from 'zod';

/**
 * Tudo que é oferta entra por props. A narração é fixa (áudio gravado),
 * então mudar preço ou velocidade aqui muda só o que aparece escrito.
 */
export const esquema = z.object({
  variante: z.enum(['A', 'B']),
  plano: z.object({
    nome: z.string(),
    /** Selo do plano. Na página (09/12/2026) ele está no Combo Power Cinema, não no Up Cinema. */
    selo: z.string(),
    mostrarSelo: z.boolean(),
    velocidade: z.number().int().positive(),
    unidade: z.string(),
    inclusos: z.array(z.string()).min(1).max(3),
  }),
  preco: z.object({
    prefixo: z.string(),
    moeda: z.string(),
    inteiro: z.string(),
    centavos: z.string(),
    periodo: z.string(),
  }),
  letrasMiudas: z.string(),
  botao: z.string(),
  assinatura: z.object({antes: z.string(), destaque: z.string()}),
  cidades: z.tuple([z.string(), z.string()]),
  desde: z.number().int(),
  /** Liga as guias de zona segura do Reels (só para conferência). */
  guias: z.boolean(),
});

export type Props = z.infer<typeof esquema>;

export const padrao: Props = {
  variante: 'A',
  plano: {
    nome: 'Combo Up Cinema',
    selo: 'O mais pedido!',
    mostrarSelo: true,
    velocidade: 350,
    unidade: 'MEGA',
    inclusos: ['Telecine', 'Universal+', '26 canais no App Watch'],
  },
  preco: {prefixo: 'A partir de', moeda: 'R$', inteiro: '119', centavos: ',99', periodo: 'por mês'},
  letrasMiudas:
    '*No pacote com 350MB de internet. Consulte disponibilidade. Planos válidos para área urbana com rede de fibra óptica ativa.',
  botao: 'Assinar já!',
  assinatura: {antes: 'A internet', destaque: 'que não para.'},
  cidades: ['Salto', 'Itu'],
  desde: 2003,
  guias: false,
};
