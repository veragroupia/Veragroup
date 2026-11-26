import type { APIRoute } from 'astro';
import { site } from '@/config/site';

/**
 * security.txt (RFC 9116): diz a quem achar uma falha como avisar a Vera Group.
 * O prazo (Expires) é renovado a cada build; publique ao menos uma vez por ano.
 */
export const GET: APIRoute = () => {
  const expira = new Date();
  expira.setFullYear(expira.getFullYear() + 1);
  const linhas = [
    ...(site.email ? [`Contact: mailto:${site.email}`] : []),
    `Contact: https://wa.me/${site.whatsapp.numero}`,
    `Expires: ${expira.toISOString().replace(/\.\d{3}Z$/, 'Z')}`,
    'Preferred-Languages: pt, en',
    `Canonical: ${site.url}/.well-known/security.txt`,
    `Policy: ${site.url}/politica-de-privacidade`,
    '',
  ];
  return new Response(linhas.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
