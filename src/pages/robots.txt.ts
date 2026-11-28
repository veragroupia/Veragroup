import type { APIRoute } from 'astro';
import { site } from '@/config/site';

// /apresentacao e /design-system não são bloqueadas aqui de propósito:
// elas usam noindex, e o Google só enxerga o noindex se puder abrir a página.
// Robôs de busca e de assistentes de IA liberados de forma explícita (GEO).
const robosDeIa = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Google-Extended',
  'Applebot-Extended',
  'Bingbot',
];

const texto = [
  'User-agent: *',
  'Allow: /',
  '',
  '# Busca e assistentes de IA: mesmas regras, liberados de propósito.',
  ...robosDeIa.map((r) => `User-agent: ${r}`),
  'Allow: /',
  '',
  `Sitemap: ${site.url}/sitemap-index.xml`,
  '',
].join('\n');

export const GET: APIRoute = () =>
  new Response(texto, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
