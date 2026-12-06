# Vera Finances · projeto de identidade icônica

Pasta independente. **Nada aqui altera o aplicativo nem o site.** Nenhum isotipo está aprovado.

Abra `fase2-prancha/index.html` no navegador. É um arquivo único, com a Syne Bold original embutida.

## Onde está cada coisa

| Pasta | Conteúdo |
|---|---|
| `docs/01-pesquisa-marcas.md` | Pesquisa das 15 marcas com 34 fontes. Fatos com fonte, análise marcada, o que não foi verificado marcado como tal |
| `estudos/` | Fase 1: 50 estudos em 10 territórios (SVG) e a folha de contato `_folha.html` |
| `estudos-fase2/` | Fase 2: 30 estudos a partir de E39, E37 e E25 (SVG) e a folha `_folha.html` |
| `fase2-seis/` | Os seis refinados, isotipo em SVG |
| `fase2-prancha/` | Prancha de branding (`index.html`), todas as aplicações em SVG (`svg/`) e em PNG (`png/`) |
| `fonts/` | Syne Bold 700 instanciada do arquivo oficial (google/fonts, `ofl/syne`, versão 2.200) e a licença OFL |
| `tools/` | O código que gera tudo. Os símbolos são construídos por geometria, não desenhados à mão nem gerados por imagem |

## O que a investigação encontrou

Fontes lidas: repositórios `veragroupia/vera-finances` (todas as branches), `Davimpaulino/vera.finance` (com `docs/marca.md`) e este repositório.

1. **O ponto da Syne não é redondo.** No arquivo da fonte, o glifo `period` é um retângulo de 151 × 114 unidades. O logotipo "vera." escrito em Syne sempre teve um ponto quadrado. O favicon atual (`Frontend/public/favicon.svg`) usa um círculo e diverge do logotipo.
2. **A Syne do app é a oficial.** A fonte em `apps/web/src/app/fonts/syne-latin-wght-normal.woff2` é a versão 2.200, e os glifos `v` e `.` em peso 700 são idênticos aos do arquivo do google/fonts. Foi conferido por comparação dos contornos.
3. **Medidas do `v` da Syne Bold**, base de toda a geometria:
   - altura-x 497;
   - braço com 143 de largura horizontal;
   - inclinação de 25,2° (234/497);
   - pé chato de 123;
   - entalhe interno chato de 47.

### Divergências com o briefing

| Item do briefing | O que existe no código | Onde |
|---|---|---|
| Âmbar `#D96C2F` | Confirmado (`--ambar-500`, `--accent-dot`) | `vera.finance/Frontend/src/css/palette.css` |
| Âmbar escuro `#A84D14` | Confirmado (`--ambar-700`) | idem |
| Preto `#05060A` | **Não existe.** O código usa `#0C0E10` (tinta-800) e `#0A0C0E`. A branch `main` de `vera-finances` usa `#0B0E11` | `palette.css`, `packages/ui/src/tokens.ts` |
| Off-white `#F2EFE8` | **Não existe no app.** O app usa `#F5F2EE` (texto) e `#F0EDE8` (papel-200). `#F2EFE8` é o `--papel` do site da Vera Group | `vera.finance/palette.css`, `Veragroup/assets/css/site.css` |
| Nome "Vera Finances" | O guia de marca manda escrever **vera.finance**, em minúsculas e sem "s" | `vera.finance/docs/marca.md` |
| Identidade âmbar | A branch `main` de `vera-finances` usa **verde** `#2FE6A6`; o protótipo `nice-goldberg` usa a paleta "Brasa" (`#FF7A45`, `#C2410C`) | `tokens.ts`, `apps/web/public/vera-app/app.css` |

Este trabalho usa os valores do briefing (`#05060A` e `#F2EFE8`) e a assinatura "vera.finances". Antes de aplicar, é preciso decidir: preto e off-white do briefing ou do código; "finance" ou "finances"; âmbar ou verde.

## Processo

1. **Fase 1 · divergência.** 50 estudos em 10 territórios: vértice-destino, encaixe, trajetória contínua, monolitos, assimetria, derivados do ponto, alocação da renda, estabilidade × movimento, módulo e padrão, abstratos. Todos foram testados em 16, 24 e 32 px, com desfoque e em uma cor. Você escolheu E39, E37, E25, E20 e E01.
2. **Fase 2 · direção.** 30 estudos novos (P = passagem, I = impulso, R = redução, H = híbridos), com proporção áurea, a inclinação da Syne e um módulo de folga único (30 un.). O que foi eliminado e por quê:
   - **Quadrado no meio do vão** (P01, P03, P06, P07, I08): `\ ▪ /` lê como cabeça entre braços erguidos, a figura proibida pelo briefing.
   - **R03 e R06:** leem como "i" itálico.
   - **I01, I03, I06, I07:** leem como sinal de visto.
   - **Barra cruzando o v:** lembra símbolo de moeda (₩).
3. **Seis refinados e aplicados**, em ordem de nota:

| # | Candidato | Origem | Nota |
|---|---|---|---|
| 1 | Horizonte | R07 ← E25 | 82,2 |
| 2 | Vértice (e Passagem, seu estado em movimento) | P10 + P02 ← E39, E01 | 74,8 |
| 3 | Ponto final | R01 ← E25 | 72,3 |
| 4 | Impulso | I05 ← E37 | 71,8 |
| 5 | Cunha | H01 ← E20 | 68,9 |
| 6 | Portal | P05 ← E39 × E37 | 64,8 |

As notas usam os pesos do briefing. São avaliação criativa interna, não pesquisa com pessoas.

## O que foi testado e o que não foi

| Tipo | Teste | Status |
|---|---|---|
| Técnico | Renderização em 16, 24, 32, 48, 64 e 128 px a partir do SVG | Feito |
| Técnico | Desfoque leve em 24 px | Feito |
| Técnico | Uma cor e fundos claro e escuro | Feito |
| Técnico | Ícones iOS e Android | Feito |
| Subjetivo | Camiseta, fachada, interface, campanha e cartão | Feito, como ilustração vetorial (não são fotos) |
| Subjetivo | Auditoria do diretor criativo | Feita (fim da prancha) |
| Com pessoas | Reconhecimento da silhueta e se o v do Horizonte "fecha" | **Não feito** |
| Jurídico | Busca de anterioridade no INPI e na WIPO | **Não feita**: nenhum símbolo pode ser chamado de original ou registrável |

## Como gerar de novo

Requisitos: Python 3 com `fonttools`, `uharfbuzz`, `shapely` e `brotli`; Node com Playwright.

```bash
python3 tools/estudos.py      # fase 1
python3 tools/fase2.py        # fase 2
python3 tools/seis.py         # seis refinados
python3 tools/prancha.py      # prancha
node tools/png.mjs            # PNGs
```
