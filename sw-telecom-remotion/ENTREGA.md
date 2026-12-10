# Entrega: anúncio Reels SW Telecom

| Arquivo | O que é |
|---|---|
| `out/sw-telecom-reels.mp4` | Versão principal, gancho "travamento falso". 1080x1920, 30 fps, H.264 CRF 18, AAC. |
| `out/gancho-b.mp4` | Mesma peça com os primeiros 3 s trocados por "Salto e Itu: sua internet cai?". |
| `out/capa.jpg` | Capa: quadro do preço (Combo Up Cinema, R$ 119,99, por mês, letras miúdas). |
| `REFERENCIAS.md` | Referências pesquisadas e o que foi aproveitado de cada uma. |

## Conferência dos fatos

Página https://swtelecom.com.br/internet-residencial/ lida em 9 e três vezes em 10 de dezembro de 2026, a última logo antes do render desta versão:

- Combo Up Cinema: "A partir de R$ 119,99* mensais", "*no pacote com 350MB de internet – Consulte disponibilidade". Confere.
- Inclui 26 canais no App Watch, Telecine e Universal+. Confere.
- "Planos válidos para área urbana com rede de fibra óptica ativa." Confere.
- **Divergência:** na página, o selo "O mais pedido!" está no **Combo Power Cinema** (R$ 139,99), não no Up Cinema. O anúncio segue o briefing e a narração ("o combo mais pedido"). O selo é uma prop (`plano.mostrarSelo`); com `false`, o texto vira "MAIS PEDIDO" sem o selo, mas a narração continua dizendo "o combo mais pedido". Se a página estiver certa, o ideal é regravar essa frase.

## Esta versão (V3)

Pedido: animação contínua, sem telas trocando, "uma coisa que aparece faz a outra aparecer". Não há mais corte nem troca de tela depois do gancho. O anúncio é uma corrente de cinco mundos (claro, escuro, claro, escuro, claro), cada um com uma câmera que viaja por ele. O mundo seguinte nasce de dentro de um elemento do anterior, que cresce até cobrir a tela:

1. **Travou, né?** O arco do spinner se fecha num anel, o anel se abre num disco branco e o logo sai de dentro dele.
2. O logo solta uma **gota verde** que cai (a câmera cai junto), quica e estoura no **"não"**. O spinner é cortado ao meio por um risco, e o risco continua como um **cabo**.
3. A câmera mergulha na **ponta do cabo**: lá dentro, o núcleo de luz solta as **fibras**, que ondulam em "É fibra óptica", se enrolam no **anel** do "não para" (o selo nasce do núcleo e vira moeda: jogo, série, vídeo), desenrolam em velocidade no **"Ultra rápida"**, deitam no **contrato** como linhas de texto, e o check puxa a **rota** até os pinos de **Salto e Itu**. A rota vira a **régua dos anos**, que a câmera percorre até frear em **2003**.
4. O círculo desenhado em volta do ano se enche de luz e abre o mundo do **combo**: a seta desenhada puxa a câmera até o **350**; as casas giram e travam no ritmo da fala; o **zero** cresce e vira a **órbita** de Telecine, Universal+ e 26 canais; no centro nasce uma **TV**.
5. A TV cresce e vira o fundo do **preço**, que se monta palavra a palavra com a fala (119 no "cento", R$ no "reais", ,99 no "noventa"), com batidas de câmera. O **traço verde** embaixo do preço se solta, desce e vira o **botão**. O cursor clica no "já" e o **clique** abre o mundo final: logo, assinatura, cidades e o botão.

A câmera nunca para: balanço de mão sempre ligado, tremor e soco de zoom nas sílabas fortes, desfoque de movimento calculado da velocidade dela e partículas em paralaxe no fundo. Narração, trilha, efeitos e `timing.json` são os mesmos das versões anteriores; só a imagem mudou.

## O que diferiu do pedido

1. **Selo "O mais pedido!"**: ver acima.
2. **Narração acelerada.** O áudio enviado tinha cerca de 35 s. Para caber em 20–28 s, o corpo foi acelerado 1,27x (sem mudar o tom) e as pausas foram encurtadas. Transcrição automática dos masters confirma todas as palavras inteligíveis e na ordem.
3. **Gancho A corta a frase.** O travamento acontece dentro de "interNEt", e "pra quem mora em Salto e Itu" não é falado no gancho A (Salto e Itu aparece falado e escrito mais à frente, e no gancho B).
4. **Gancho B tem uma fala nova** ("Salto e Itu: sua internet cai?"), gerada no ElevenLabs com voz feminina. Custou 80 créditos.
5. **Trilha e efeitos sonoros sintetizados em código** (`scripts/montar_audio.py`), sem biblioteca de áudio externa: sem risco de direitos, mas não é uma trilha de produtora. Master em −14 LUFS.
6. **Áudio não foi ouvido por ouvido humano.** Foi checado por medição (LUFS, picos) e transcrição automática. Vale ouvir antes de subir.
7. **Faixas de segurança do Reels**: conferidas com as guias nos pontos de maior zoom e giro da câmera. Texto, preço, botão e logo ficam dentro quando estão parados para leitura. Passam pelas faixas só em movimento: quando a câmera viaja de um ponto do mundo a outro, na régua dos anos (os anos vizinhos de 2003) e no "cai?" do gancho B, em que o texto despenca para fora do quadro de propósito.
8. **Textos na tela além da narração**: "Cobrança fixa" e "Sem pegadinha" no cartão do contrato (frases autorizadas), "Combo Up Cinema · 350 mega" sobre o preço, "26 canais no App Watch" (fato da página), "Itu e Salto" no fim e "swtelecom.com.br" sob o botão.
9. **Último segundo**: a composição final (logo, assinatura, cidades, botão) fica completa no último segundo, mas não congela: a câmera segue derivando de leve e o botão pulsa.
10. **A versão anterior foi substituída**, como pedido: saíram as telas trocando com chicotes. O "travamento falso" do gancho continua igual (congela, engasga, corte seco para "Travou, né?"); é o único corte do anúncio, porque o gancho depende dele.
11. **Render por software.** O travamento (rasgos e separação RGB) usa HTML-in-canvas e roda com `--gl=swangle`, sem GPU. O desfoque de movimento da câmera é feito com filtros SVG direcionais.
12. **Licença do Remotion**: uso comercial por empresa com mais de 3 pessoas exige a Company License (remotion.pro).
13. **Preço na tela**: o 119 entra aos 19,8 s (no "cento") e o preço completo, R$ 119,99*, aos 21,0 s (no "noventa"). Fica inteiro na tela por mais de 3 s, até o clique cobrir. As letras miúdas entram junto com o preço e ficam até o clique, com pelo menos 30 px de altura de letra mesmo no recuo da câmera.

## Como renderizar de novo

```bash
npm install
npm run render     # out/sw-telecom-reels.mp4
npm run render:b   # out/gancho-b.mp4
npm run capa       # out/capa.jpg
```

Plano, preço, selo, botão e assinatura são props com schema Zod (`src/schema.ts`) e podem ser trocados no Remotion Studio (`npx remotion studio`). Todo o tempo vem de `src/timing.json`, gerado por `scripts/montar_audio.py` a partir do alinhamento da narração.
