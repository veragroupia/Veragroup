# Entrega: anúncio Reels SW Telecom

| Arquivo | O que é |
|---|---|
| `out/sw-telecom-reels.mp4` | Versão principal, gancho "travamento falso". 1080x1920, 30 fps, H.264 CRF 18, AAC. |
| `out/gancho-b.mp4` | Mesma peça com os primeiros 3 s trocados por "Salto e Itu: sua internet cai?". |
| `out/capa.jpg` | Capa: quadro do preço (Combo Up Cinema, R$ 119,99, por mês, letras miúdas). |
| `REFERENCIAS.md` | Referências pesquisadas e o que foi aproveitado de cada uma. |

## Conferência dos fatos

Página https://swtelecom.com.br/internet-residencial/ lida em 9 e duas vezes em 10 de dezembro de 2026, a última antes do render desta versão:

- Combo Up Cinema: "A partir de R$ 119,99* mensais", "*no pacote com 350MB de internet – Consulte disponibilidade". Confere.
- Inclui 26 canais no App Watch, Telecine e Universal+. Confere.
- "Planos válidos para área urbana com rede de fibra óptica ativa." Confere.
- **Divergência:** na página, o selo "O mais pedido!" está no **Combo Power Cinema** (R$ 139,99), não no Up Cinema. O anúncio segue o briefing e a narração ("o combo mais pedido"). O selo é uma prop (`plano.mostrarSelo`); com `false`, o texto vira "MAIS PEDIDO" sem o selo, mas a narração continua dizendo "o combo mais pedido". Se a página estiver certa, o ideal é regravar essa frase.

## Esta versão

Refeita no estilo de movimento do vídeo de referência enviado, em tela cheia para o Reels (sem a tela em perspectiva): telas que trocam a cada 1 ou 2 s, alternando fundo claro, escuro e verde, ligadas por chicotes para cima, para baixo e para os lados com desfoque de movimento, zooms atravessando a cena e o quadro sempre em movimento. Narração, trilha, efeitos e `timing.json` são os mesmos da versão anterior; só a imagem mudou. Detalhes do que veio da referência em `REFERENCIAS.md`.

## O que diferiu do pedido

1. **Selo "O mais pedido!"**: ver acima.
2. **Narração acelerada.** O áudio enviado tinha cerca de 35 s. Para caber em 20–28 s, o corpo foi acelerado 1,27x (sem mudar o tom) e as pausas foram encurtadas. Transcrição automática dos masters confirma todas as palavras inteligíveis e na ordem.
3. **Gancho A corta a frase.** O travamento acontece dentro de "interNEt", e "pra quem mora em Salto e Itu" não é falado no gancho A (Salto e Itu aparece falado e escrito mais à frente, e no gancho B).
4. **Gancho B tem uma fala nova** ("Salto e Itu: sua internet cai?"), gerada no ElevenLabs com voz feminina. Custou 80 créditos.
5. **Trilha e efeitos sonoros sintetizados em código** (`scripts/montar_audio.py`), sem biblioteca de áudio externa: sem risco de direitos, mas não é uma trilha de produtora. Master em −14 LUFS.
6. **Áudio não foi ouvido por ouvido humano.** Foi checado por medição (LUFS, picos) e transcrição automática. Vale ouvir antes de subir.
7. **Faixas de segurança do Reels**: só fundo e manchas de cor passam por elas. Nenhum texto, preço, botão ou logo passa (conferido com as guias, inclusive no ponto máximo do movimento de câmera). Durante os chicotes, que duram 7 quadros, o conteúdo atravessa as faixas de propósito.
8. **Textos na tela além da narração**: "Cobrança fixa" e "Sem pegadinha" no cartão do contrato (frases autorizadas), "Combo Up Cinema · 350 mega" sobre o preço, "26 canais no App Watch" (fato da página), "Itu e Salto" no fim e "swtelecom.com.br" sob o botão.
9. **Último segundo**: a última imagem fica 1 s na tela, mas o botão continua pulsando de leve.
10. **A versão anterior foi substituída**, como pedido: saíram o feixe de luz contínuo e a tela filmada em perspectiva. O "travamento falso" do gancho continua: a imagem congela e engasga, mas o quadro segue derivando, e o corte para "Travou, né?" continua seco.
11. **Render por software.** O travamento (rasgos e separação RGB) usa HTML-in-canvas e roda com `--gl=swangle`, sem GPU. O desfoque de movimento dos chicotes é feito com filtros SVG direcionais.
12. **Licença do Remotion**: uso comercial por empresa com mais de 3 pessoas exige a Company License (remotion.pro).

## Como renderizar de novo

```bash
npm install
npm run render     # out/sw-telecom-reels.mp4
npm run render:b   # out/gancho-b.mp4
npm run capa       # out/capa.jpg
```

Plano, preço, selo, botão e assinatura são props com schema Zod (`src/schema.ts`) e podem ser trocados no Remotion Studio (`npx remotion studio`). Todo o tempo vem de `src/timing.json`, gerado por `scripts/montar_audio.py` a partir do alinhamento da narração.
