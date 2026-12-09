# Referências

Pesquisa feita em 9 de dezembro de 2026 para o anúncio vertical da SW Telecom.

**Como ler:** nenhum dos vídeos foi assistido. O ambiente de pesquisa só lê o texto das páginas, então tudo abaixo vem da descrição publicada por quem fez ou analisou cada peça. Onde a página não fala de ritmo, transição ou tipografia, está dito. O que aproveito é a ideia, nunca o layout, a cor ou o texto.

## Remotion: showcase e galeria de prompts

| Peça | O que a página descreve | O que aproveito |
|---|---|---|
| [The Kinetic Marketing](https://www.remotion.dev/prompts/the-kinetic-marketing) (galeria de prompts) | Tipografia cinética editada em 140 BPM. A palavra nova "bate" e empurra o texto que já estava na tela. Saída girando perto de -15° e encolhendo. | **Tipografia:** a palavra que entra desloca a anterior, em vez de aparecer no vazio. Uso em "NÃO PARA" + jogo, série, vídeo. **Ritmo:** corte preso à batida; aqui a batida é a sílaba tônica da narração. |
| [Launch Video on X](https://www.remotion.dev/prompts/launch-video-on-x) (galeria de prompts) | Vídeo de lançamento em 8 cenas, tema escuro com uma cor de acento, entradas escalonadas com spring, reveal palavra a palavra, CTA pulsando no fim. | **Estrutura:** 8 cenas, uma cor de acento só. **Transição:** entrada com spring e stagger por palavra. A diferença é o tempo: as cenas dele duram de 4 a 6 s, as minhas de 0,8 a 1,5 s por troca. |
| [Transparent Call-To-Action overlay](https://www.remotion.dev/prompts/transparent-call-to-action-overlay) (galeria de prompts) | Botão que é pressionado com ease-out e solto com spring e leve bounce. | **CTA:** a mesma física de pressionar e soltar no "Assinar já!", com o toque do dedo indicado por um anel. |
| [Glitch effect (HTML-in-canvas)](https://www.remotion.dev/prompts/glitch-effect-html-in-canvas) (galeria de prompts) | Prompt de uma linha: glitch aplicado a uma composição via HTML-in-canvas. Não descreve cenas nem tempo. | **Técnica:** tearing e RGB split do travamento como pós-processamento do quadro inteiro, e não como camadas de CSS empilhadas. |
| [Submagic, Viral shorts](https://www.remotion.dev/showcase#CjBZygWogZoMptDHSOgYFZ9019oQMIkQqliQlgpWpyP4) (showcase) | Shorts com legendas, zooms e efeitos sonoros. A descrição tem uma linha. | **Ritmo:** zoom de impacto junto com SFX em cada palavra-chave. É a gramática que o público do Reels já lê sem som. |
| [SuperMotion, Product Videos](https://www.remotion.dev/showcase#g1G2V4b7QEqzSJSUywGaq6cDZfvAtEo500Bt9ltkOrTg) (showcase) | Promos de produto com zooms, anotações e transições. | **Câmera:** zoom contínuo como fio entre as cenas, que aqui vira o push-in lento da câmera virtual única. |
| [Remotion 2.0 trailer](https://www.remotion.dev/showcase#g00CHkGQm1J0101dma3TBPvwufeAKZ8yOZk9p0048soVjW00) (showcase, [código aberto](https://github.com/JonnyBurger/remotion-2-0-trailer)) | Trailer de lançamento. A página não descreve ritmo nem tipografia. | **Implementação:** referência de como organizar um trailer em cenas no Remotion. Não copio nada visual dele. |

O showcase é montado por JavaScript; as entradas foram conferidas na [fonte de dados da página](https://github.com/remotion-dev/remotion/blob/main/packages/docs/src/data/showcase-videos.tsx) no repositório oficial.

## Telecom e lançamento de produto

| Peça | O que a página descreve | O que aproveito |
|---|---|---|
| [Verizon 5G Launch](https://brandnewschool.com/project/5), Brand New School + [DIA Studio](https://dia.tv/project/verizon5g), 2020 | Spots de 30 s com "non-stop energy", sistema modular de "kinetic type", lema "visualizing power and speed through typography". Não descreve transições. | **Tipografia:** a letra é quem mostra a velocidade. Em "ULTRA RÁPIDA" o próprio texto ganha rastro e inclinação; não há velocímetro nem número de velocidade medido. |
| [Verizon 5G "Early Adopters"](https://www.sarofsky.com/work/verizon-5g-early-adopters/), Sarofsky para McCann | Tipo legível mesmo ficando frações de segundo na tela. O movimento começa numa palavra e termina depois do corte, já na seguinte. Palavra em contorno que se preenche. | **Transição:** o movimento atravessa o corte. O whip pan começa numa cena e freia na outra. **Tipografia:** contorno que se preenche em "350 MEGA". **Ritmo:** achar o ponto de leitura, o que aqui virou a regra de nada parado por mais de 20 frames e preço na tela por 2,5 s ou mais. |
| [Verizon 5G, Anthem Film](https://trollback.com/projects/verizon/), Trollbäck+Company | "Dynamic type animations" com mensagens "bold" e metáforas visuais. Não fala de ritmo nem de transição. | **Tipografia:** uma ideia por quadro, em peso máximo. |
| [Apple "Don't Blink"](https://motionographer.com/2016/09/14/4-ways-dont-blink-is-a-masterclass-of-type-and-rhythm/), 2016 (análise de Justin Cone no Motionographer) | Uma palavra por vez, de 5 a 7 frames cada, quase só palavras de uma ou duas sílabas, trilha percussiva. A animação encena o sentido da palavra. Um crescendo corta seco para um lockup mínimo. | **Ritmo:** crescendo que corta seco para um quadro quase vazio. É a estrutura do meu gancho: movimento, congela, preto com "TRAVOU, NÉ?". **Tipografia:** a palavra faz o que diz. "Travou" trava; "não para" não para. Não vou a 5 frames por palavra: num anúncio de oferta local a leitura precisa ser mais folgada. |
| [Vivo Fibra "Destrave"](https://marcaspelomundo.com.br/anunciantes/vivo-estreia-novos-filmes-que-convidam-consumidores-a-destravar-internet/), Africa, 2021 | Live action com humor: o vídeo trava no momento crucial, a partida online cai. A matéria não descreve ritmo, transição nem tipografia. | **Conceito:** prova de que o público brasileiro reconhece "travou" como a dor número um da internet de casa. Não é referência de tipografia. |

## Gancho de travamento falso

| Peça | O que a página descreve | O que aproveito |
|---|---|---|
| [KFON "Enough Buffering, Enough Suffering"](https://www.adsoftheworld.com/campaigns/enough-buffering-enough-suffering), Adrex Creative, 2026 | Abre como um reel comum. O vídeo engasga, perde frames e congela no círculo de buffering por tempo suficiente para irritar. Fecha com letreiros curtos. | **Gancho:** o travamento precisa parecer do aparelho de quem assiste, e não do anúncio. Por isso o congelamento é total (imagem, feixe e voz) antes de aparecer qualquer marca. A diferença é o tempo: seguro 1 segundo, porque depois disso a pessoa rola a tela. |
| [VOO "Buffer Rage"](https://shots.net/news/view/96821-voo-fcb-turn-wheel-of-death-into-new-ad-medium), Happiness Brussels, 2018 | A rodinha de buffering de sites reais virou o espaço do anúncio. | **Fio condutor:** a rodinha é o símbolo do problema. No meu match cut ela se abre e vira o feixe de fibra, ou seja, o problema se transforma na solução. |

## O que não consegui conferir

- **Verizon 5G no Vimeo (Trollbäck+Company)**, `vimeo.com/396839926`: bloqueado. O resumo da busca fala num "red stream that seamlessly connects from scene to scene", que seria o paralelo mais próximo do meu feixe contínuo. Fica só como pista.
- **Ziply Fiber (Vucko)** no Behance e **One Fibre** no Vimeo: bloqueados.
- **Operadoras brasileiras com tipografia cinética** (Claro, TIM, Oi Fibra, Brisanet, Desktop, Algar): nenhuma matéria encontrada descreve esse tipo de acabamento gráfico. As campanhas documentadas são live action.
- **Segundo filme de lançamento de produto:** só encontrei um com fonte sólida (o da Apple).

## O que é meu, e não de referência

- O feixe de fibra como personagem: ele atravessa todas as cenas, é a única coisa que nunca para e só congela no travamento.
- A voz que engasga junto com a imagem (loop da última sílaba), para o gancho funcionar também de ouvido.
- A virada de fundo escuro para claro no CTA, que é onde o logo oficial aparece sem nenhuma alteração.
