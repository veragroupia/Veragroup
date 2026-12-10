# Entrega: anúncio Reels SW Telecom

| Arquivo | O que é |
|---|---|
| `out/sw-telecom-reels.mp4` | Versão principal, gancho "travamento falso". 1080x1920, 30 fps, H.264 CRF 18, AAC. |
| `out/gancho-b.mp4` | Mesma peça com os primeiros 3,3 s trocados por "Salto e Itu: sua internet cai?". |
| `out/capa.jpg` | Capa: quadro do preço (Combo Up Cinema, R$ 119,99, por mês, letras miúdas). |
| `REFERENCIAS.md` | Referências pesquisadas e o que foi aproveitado de cada uma. |

## Conferência dos fatos

Página https://swtelecom.com.br/internet-residencial/ lida em 9 e quatro vezes em 10 de dezembro de 2026, a última logo antes do render desta versão (V3.1). Nada mudou:

- Combo Up Cinema: "A partir de R$ 119,99* mensais", "*no pacote com 350MB de internet – Consulte disponibilidade". Confere.
- Inclui 26 canais no App Watch, Telecine e Universal+. Confere.
- "Planos válidos para área urbana com rede de fibra óptica ativa." Confere.
- **Divergência:** na página, o selo "O mais pedido!" está no **Combo Power Cinema** (R$ 139,99), não no Up Cinema. O anúncio segue o briefing e a narração ("o combo mais pedido"). O selo é uma prop (`plano.mostrarSelo`); com `false`, o texto vira "MAIS PEDIDO" sem o selo, mas a narração continua dizendo "o combo mais pedido". Se a página estiver certa, o ideal é regravar essa frase.

## Esta versão (V3.1): mais calma, efeitos novos

Pedido: efeitos sonoros melhores e tudo mais lento, sem atropelo, sem acelerar nada.

- **Narração na velocidade natural.** Saiu a aceleração de 1,27x e voltaram os respiros entre as frases, maiores nas viradas de assunto (oferta, preço, chamada, marca). "Travou, né?" e a pergunta do gancho B também vão na velocidade original.
- **A animação anda no tempo da fala.** As cenas não foram redesenhadas: um relógio (`corpo.relogio` em `src/timing.json`, `paraVisual` em `src/lib/tempo.ts`) desacelera a animação para cerca de 0,79 da velocidade dentro das frases e um pouco mais nos respiros, com a curva suavizada para a câmera não dar tranco. Cada palavra continua entrando na tela junto com a voz (erro máximo de 1 quadro). O desfoque de movimento acompanha a velocidade nova.
- **Efeitos sonoros novos**, gerados no ElevenLabs (texto para efeito sonoro): whooshes, portais, pops, tiques, glitch, pancadas, ligar de fibra, moeda, marca-texto, clique, brilho, TV ligando, contador e desligar. Foram 15 tipos com 4 variações cada; escolhi 36 arquivos por medição (ataque, pico, cauda, timbre), guardados em `dados/sfx/`. Custou 451 créditos. Entram menos efeitos que antes, cada um preso a um acontecimento da imagem (um ícone que nasce, um check, o clique). Ficam cerca de 8 dB abaixo da voz e baixam um pouco quando ela fala.
- **Trilha mais calma**: 112,5 BPM (era 128,6), mesma harmonia.

## Corrente visual (desde a V3)

Pedido: animação contínua, sem telas trocando, "uma coisa que aparece faz a outra aparecer". Não há mais corte nem troca de tela depois do gancho. O anúncio é uma corrente de cinco mundos (claro, escuro, claro, escuro, claro), cada um com uma câmera que viaja por ele. O mundo seguinte nasce de dentro de um elemento do anterior, que cresce até cobrir a tela:

1. **Travou, né?** O arco do spinner se fecha num anel, o anel se abre num disco branco e o logo sai de dentro dele.
2. O logo solta uma **gota verde** que cai (a câmera cai junto), quica e estoura no **"não"**. O spinner é cortado ao meio por um risco, e o risco continua como um **cabo**.
3. A câmera mergulha na **ponta do cabo**: lá dentro, o núcleo de luz solta as **fibras**, que ondulam em "É fibra óptica", se enrolam no **anel** do "não para" (o selo nasce do núcleo e vira moeda: jogo, série, vídeo), desenrolam em velocidade no **"Ultra rápida"**, deitam no **contrato** como linhas de texto, e o check puxa a **rota** até os pinos de **Salto e Itu**. A rota vira a **régua dos anos**, que a câmera percorre até frear em **2003**.
4. O círculo desenhado em volta do ano se enche de luz e abre o mundo do **combo**: a seta desenhada puxa a câmera até o **350**; as casas giram e travam no ritmo da fala; o **zero** cresce e vira a **órbita** de Telecine, Universal+ e 26 canais; no centro nasce uma **TV**.
5. A TV cresce e vira o fundo do **preço**, que se monta palavra a palavra com a fala (119 no "cento", R$ no "reais", ,99 no "noventa"), com batidas de câmera. O **traço verde** embaixo do preço se solta, desce e vira o **botão**. O cursor clica no "já" e o **clique** abre o mundo final: logo, assinatura, cidades e o botão.

A câmera nunca para: balanço de mão sempre ligado, tremor e soco de zoom nas sílabas fortes, desfoque de movimento calculado da velocidade dela e partículas em paralaxe no fundo. Na V3.1 ela anda mais devagar (ver acima), mas não para nem nos respiros.

## O que diferiu do pedido

1. **Selo "O mais pedido!"**: ver acima.
2. **Duração acima do pedido: 37,1 s (gancho A) e 36,7 s (gancho B), contra 20–28 s.** É consequência direta de não acelerar nada: só a narração natural do corpo, com respiros, dá 33,4 s. Para voltar a 28 s sem acelerar, é preciso cortar frases. Candidatas, da menos para a mais importante: "desde 2003", "e sem pegadinha no contrato", "com Telecine e Universal+" (fica escrito na tela). A única fala acelerada é a do gancho A antes do congelamento (1,22x), porque o travamento precisa acontecer em 1,4 s, dentro de "interNEt".
3. **Gancho A corta a frase.** O travamento acontece dentro de "interNEt", e "pra quem mora em Salto e Itu" não é falado no gancho A (Salto e Itu aparece falado e escrito mais à frente, e no gancho B).
4. **Gancho B tem uma fala nova** ("Salto e Itu: sua internet cai?"), gerada no ElevenLabs com voz feminina. Custou 80 créditos.
5. **Trilha sintetizada em código** (`scripts/montar_audio.py`), sem biblioteca de áudio externa: sem risco de direitos, mas não é uma trilha de produtora. Os efeitos sonoros são gerados no ElevenLabs (ver acima); o engasgo do gancho continua sendo a própria mixagem repetida. Master em −14 LUFS, pico −1,2 dBTP.
6. **Áudio não foi ouvido por ouvido humano.** Foi checado por medição (LUFS, picos, nível de cada efeito contra a voz e a trilha) e por transcrição automática dos dois masters, que reconhece todas as palavras, na ordem, por cima da trilha e dos efeitos. Vale ouvir antes de subir.
7. **Faixas de segurança do Reels**: conferidas com as guias nos pontos de maior zoom e giro da câmera. Texto, preço, botão e logo ficam dentro quando estão parados para leitura. Passam pelas faixas só em movimento: quando a câmera viaja de um ponto do mundo a outro, na régua dos anos (os anos vizinhos de 2003) e no "cai?" do gancho B, em que o texto despenca para fora do quadro de propósito.
8. **Textos na tela além da narração**: "Cobrança fixa" e "Sem pegadinha" no cartão do contrato (frases autorizadas), "Combo Up Cinema · 350 mega" sobre o preço, "26 canais no App Watch" (fato da página), "Itu e Salto" no fim e "swtelecom.com.br" sob o botão.
9. **Último segundo**: a composição final (logo, assinatura, cidades, botão) fica completa no último segundo, mas não congela: a câmera segue derivando de leve e o botão pulsa.
10. **A versão anterior foi substituída**, como pedido: saíram as telas trocando com chicotes. O "travamento falso" do gancho continua igual (congela aos 1,4 s, engasga, corte seco aos 2,4 s para "Travou, né?"); é o único corte do anúncio, porque o gancho depende dele. O portal para o corpo abre aos 3,7 s (A) e 3,3 s (B).
11. **Render por software.** O travamento (rasgos e separação RGB) usa HTML-in-canvas e roda com `--gl=swangle`, sem GPU. O desfoque de movimento da câmera é feito com filtros SVG direcionais.
12. **Licença do Remotion**: uso comercial por empresa com mais de 3 pessoas exige a Company License (remotion.pro).
13. **Preço na tela**: o 119 entra aos 26,4 s (no "cento") e o preço completo, R$ 119,99*, aos 27,8 s (no "noventa"). Fica inteiro na tela por cerca de 4 s, até o clique cobrir (31,8 s). As letras miúdas entram junto com o preço e ficam até o clique, com pelo menos 30 px de altura de letra mesmo no recuo da câmera.

## Como renderizar de novo

```bash
npm install
npm run render     # out/sw-telecom-reels.mp4
npm run render:b   # out/gancho-b.mp4
npm run capa       # out/capa.jpg
```

Plano, preço, selo, botão e assinatura são props com schema Zod (`src/schema.ts`) e podem ser trocados no Remotion Studio (`npx remotion studio`). Todo o tempo vem de `src/timing.json`, gerado por `scripts/montar_audio.py` (precisa de Python com numpy, scipy, soundfile e pyloudnorm, e de ffmpeg) a partir do alinhamento da narração, dos efeitos em `dados/sfx/` e do roteiro visual congelado em `dados/roteiro-visual.json`.
