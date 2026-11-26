# O que falta para concluir o site

Atualizado em 26/11/2026. O site está pronto no PR e no link de prévia da Vercel. O que falta está dividido em três partes:

1. **O que eu faço sozinho.** Não depende de vocês.
2. **Vocês me passam a informação e eu faço.**
3. **O que só vocês podem fazer.** Contas, contratos e o domínio.

`[x]` = feito. `[ ]` = falta.

---

## 1. O que eu faço sozinho

### Feito nesta rodada

- [x] **Páginas de serviço reforçadas.** Antes, o topo parecia o fim da página. Agora:
  - cada serviço sem case tem uma ilustração própria no topo (site, mapa do Google, anúncio, Instagram, plaquinha);
  - logo abaixo do topo, os atalhos "Nesta página" mostram tudo o que vem embaixo;
  - nova seção "Na prática", com três passos de como o serviço aparece para o cliente final;
  - mais exemplos reais: Sistemas sob medida mostra Vó Neis, vera.finance e ERK; Sites mostra a vera.finance.
- [x] **Case vera.finance atualizado.**
  - Nome, cidade e funções reais, tirados do próprio produto.
  - Status "No ar", com link e as telas oficiais do app.
  - As telas da landing do produto são ilustrativas, com valores de exemplo. O case diz isso.
  - O endereço antigo `/portfolio/vera-finances` virou `/portfolio/vera-finance`.
- [x] **Cabeçalhos de segurança** (`vercel.json`):
  - CSP: só carrega script, fonte e imagem do próprio site;
  - HSTS: força HTTPS;
  - COOP e Permissions-Policy (câmera, microfone, localização, pagamento e USB bloqueados);
  - testado nas 16 páginas, com o 3D da ERK, o modo apresentação offline e as métricas: nenhum bloqueio.
- [x] **`/.well-known/security.txt`**: diz a quem achar uma falha como avisar vocês. O prazo é renovado a cada publicação.
- [x] **Dependências do site sem vulnerabilidade conhecida** (`npm audit --omit=dev`: 0). Astro atualizado para 7.4.13. Os alertas que sobram são de ferramentas de teste que não vão para o ar.
- [x] **GEO** (aparecer nas respostas do ChatGPT, Gemini, Perplexity e Claude):
  - `robots.txt` libera de forma explícita os robôs de busca e de IA;
  - `llms.txt` ganhou as perguntas frequentes e os sócios;
  - o schema da empresa ganhou a lista de serviços (`knowsAbout`) e as 4 cidades (`areaServed`).

### Já estava feito (fases 1 a 5)

- [x] **SEO técnico:**
  - title, description, canonical e hreflang em todas as páginas;
  - Open Graph com imagem própria por página;
  - JSON-LD de empresa, negócio local, serviços, cases, FAQ e trilha;
  - `sitemap-index.xml` sem as páginas internas (apresentação, design system e 404);
  - todo o conteúdo já vem no HTML.
- [x] **Desempenho:** Lighthouse mobile de 99 a 100 em todas as notas, LCP de 1,7 a 2,1 s, CLS 0.
- [x] **Acessibilidade:** axe-core sem violações, navegação por teclado, contraste AA.
- [x] **LGPD no site:**
  - banner de cookies com Aceitar e Recusar;
  - métricas só depois do "Aceitar";
  - política de privacidade;
  - o formulário avisa para onde os dados vão.
- [x] **Site antigo:** era uma página só, então não há endereço antigo para redirecionar.

### Ainda faço (não precisa de nada de vocês)

- [ ] **Teste final em produção**, logo depois da troca: cabeçalhos, HTTPS, sitemap, robots, links de WhatsApp, métricas e modo offline.
- [ ] **CSP mais rígida:** trocar `'unsafe-inline'` dos scripts por hashes. É uma melhoria, não um risco hoje: nenhum script de fora é aceito.
- [ ] **Barra de comentários da Vercel nos links de prévia:** a CSP bloqueia o script dela (só na prévia; o site não é afetado). Se vocês usam os comentários, eu libero `vercel.live`.
- [ ] **IndexNow** (avisar Bing e outros buscadores a cada publicação), se vocês quiserem.
- [ ] **Data de atualização no sitemap** (`lastmod`) por página, a partir do conteúdo.

---

## 2. Vocês me passam a informação e eu faço

| O que me passar | Onde eu uso |
|---|---|
| **Domínio** escolhido (ex.: `veragroup.com.br`) | Endereço do site, canonical, sitemap, robots, llms.txt, imagens de compartilhamento, security.txt |
| **E-mail comercial** | Rodapé, contato, schema, security.txt e o canal do titular na política (LGPD) |
| **CNPJ e razão social** | Rodapé e política de privacidade, onde a empresa aparece como controladora dos dados |
| **Cidade-base** (só a cidade) | Schema de negócio local |
| **Papel de cada sócio, fotos e o nome do fundador** | Página Sobre e schema |
| **Logo** (SVG) | Topo, favicon, ícone do celular, imagens de compartilhamento e schema |
| **Escopo dos 8 serviços** (entregas, dores, FAQ e os passos "Na prática") | Páginas de serviço. Hoje o texto é uma proposta minha, marcada com TODO |
| **Autorização por escrito** da ERK Pratas e da Vó Neis | Libera os cases. Se houver, números reais e depoimentos |
| **Se o link `cardapio-vo-neis.vercel.app` pode aparecer** | Botão "Ver o cardápio no ar" |
| **Endereço certo do site da vera.finance** | Botão "Ver o app no ar". Hoje `vera-finance.onrender.com` responde como API (`{"erro":"Rota não encontrada."}`) |
| **Foto e medidas da plaquinha NFC** | Página da plaquinha (hoje é ilustração) |
| **Premissas da calculadora** (5 em 100 clientes, 2 em 100 pedidos, 26 dias) | Diagnóstico gratuito |
| **Webhook do formulário** (ex.: n8n) | Variável `PUBLIC_FORM_WEBHOOK` na Vercel. Eu libero esse endereço na CSP: sem isso, o envio é bloqueado |
| **Link do Perfil da Empresa no Google da Vera Group** e de outras redes (LinkedIn, Facebook, TikTok) | `sameAs` do schema: ajuda o Google e as IAs a entender que é a mesma empresa |
| **Código de verificação do Search Console** (se preferir a tag em vez do DNS) | Meta tag no site |

---

## 3. O que só vocês podem fazer

### Domínio e publicação

- [ ] **Registrar o domínio** (registro.br para `.com.br`).
- [ ] **Apontar o DNS para a Vercel** e adicionar o domínio no projeto. Escolher entre `www` e sem `www`; o outro redireciona.
- [ ] **Aprovar a troca do site:** mesclar o PR no branch de produção. Se quiserem, é só me pedir que eu faço o merge.
- [ ] **Ligar o Web Analytics** no painel da Vercel. Sem isso, o banner aparece, mas nada é medido.

### Google, Bing e presença local (SEO e GEO)

- [ ] **Google Search Console:** criar a propriedade do domínio, verificar pelo DNS e enviar `sitemap-index.xml`.
- [ ] **Bing Webmaster Tools:** importar do Search Console. O Bing é uma das fontes do ChatGPT e do Copilot.
- [ ] **Perfil da Empresa no Google da própria Vera Group:**
  - como empresa que atende na região, sem endereço à mostra;
  - com as 4 cidades;
  - com o mesmo nome, telefone e site do rodapé.
- [ ] **Bio do Instagram** com o link do site e o mesmo nome e WhatsApp.
- [ ] **Pedir avaliações** no Perfil da Empresa aos clientes atuais (a plaquinha NFC serve para isso).

### LGPD

- [ ] **Revisão da política de privacidade por um advogado**, antes do domínio próprio.
- [ ] **Canal do titular:** um e-mail para pedidos sobre dados pessoais. Para empresa de pequeno porte, o encarregado (DPO) é opcional, mas o canal é obrigatório (Resolução CD/ANPD nº 2/2022).
- [ ] **Registro simples do que vocês fazem com dados:** contatos do WhatsApp, formulário, métricas e listas do Maestro.
- [ ] **Termo de autorização** dos clientes do portfólio para uso de marca, telas e fotos.

### Segurança das contas

- [ ] **Verificação em duas etapas** no GitHub, Vercel, registro.br, Google, Instagram e Render.
- [ ] **Proteger o branch de produção** no GitHub: nada vai ao ar sem PR aprovado.
- [ ] **E-mail no domínio** (Google Workspace ou Zoho) com SPF, DKIM e DMARC. Eu passo os registros de DNS.
- [ ] **HSTS preload** (opcional): só depois de o domínio estar estável e com HTTPS em todos os subdomínios.

### vera.finance (produto próprio)

- [ ] **Corrigir o Render:** hoje `vera-finance.onrender.com` abre a API, não o site. O README do produto pede um site estático com a pasta `Frontend/dist` e a regra `/*` → `/app.html`.
- [ ] **Plano do Render:** no plano grátis, o serviço "dorme" e leva cerca de 30 a 60 s para acordar. Quem clicar no case pode achar que está fora do ar.
- [ ] **Nome:** existe uma empresa de cripto chamada "Vera Finance" em `vera-finance.com`. Vale considerar ao escolher o domínio do produto.

---

## Como conferir

```bash
npm run build && npm run preview   # em um terminal
npm run verificar                  # em outro: links, metadados, axe, rolagem, schema
```
