# REF-03 · Fontes e limites em 20/12/2026

## Consultas automáticas

Usamos [Contents do GitHub](https://docs.github.com/en/rest/repos/contents) em diretórios públicos dos próprios projetos. O catálogo é limitado. A CLI não faz busca global nem envia palavras do pedido.

- [solitaire](https://github.com/TobiasBielefeld/Simple-Solitaire/tree/b421523616e192ad8304bc4ffafa53ce8a276908/fastlane/metadata/en/phoneScreenshots) consulta a pasta de divulgação Android. Como os arquivos são numerados, só admite blobs inspecionados de início, partida e ajustes. Os links apontam para a revisão examinada. Ignora imagens desconhecidas.
- [ghostchess](https://github.com/IanNorris/GhostChess/tree/5551995882633400600f06bfcd959056aa48eee3/screenshots) reconhece nomes numerados de início, pausa e ajustes. As observações dependem do nome e do SHA do arquivo. Uma nova imagem com nome reconhecido recebe aviso de inspeção pendente. O projeto oferece Android e web. A captura não comprova Android.
- [unciv](https://github.com/yairm210/Unciv/tree/master/android/Images.Icons/OtherIcons) pesquisa nomes de ícones PNG. Links acompanham master e podem mudar. Confirme a licença de cada arquivo e a procedência de contribuições.
- [polyhaven](https://polyhaven.com/our-api) consulta modelos por nome, tags e categorias e aponta para a ficha. A API permite uso comercial com identificação da origem. [CC0 dos modelos](https://polyhaven.com/license) não implica licença para todo o site. Prévia e geometria requerem inspeção separada.

Por padrão, UI usa Solitaire e GhostChess, com seleção por tela e plataforma. Gameplay usa Solitaire, 2D usa Unciv e 3D usa Poly Haven. Visual geral consulta os quatro. Use --sources para restringir as consultas externas. O índice local continua disponível. Cada destino fixo recebe no máximo um GET por execução, sem credenciais ou redirecionamentos, com limite de cinco segundos e 2 MB. O servidor vê IP, identificação HTTP e diretório, o que pode revelar a categoria. Não enviamos prompt, arquivos nem token. A CLI grava metadados e notas, sem mídia. Falhas, inclusive [cota anônima](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api), mantêm as fichas locais. Use --offline para eliminar rede.

## Avaliação de alternativas

A ausência de uma API confirmada aqui indica apenas o limite desta avaliação. Nenhuma das fontes abaixo integra o coletor.

| Fonte oficial | Decisão |
| --- | --- |
| [Game UI Database](https://www.gameuidatabase.com/robots.txt) | Sinais de indexação não licenciam capturas. O site retornou desafio de acesso. Consulta manual, sem contorno. |
| [Interface In Game](https://interfaceingame.com/terms-and-conditions/) | Termos proíbem crawling e scraping e reservam propriedade intelectual. Guardamos links individuais e observações próprias, sem cópia das imagens. |
| [Mobbin](https://mobbin.com/terms) | Acesso licenciado e limites a bots. Não integrar sessões de assinante. |
| [Screenlane](https://screenlane.com/terms/) | Redireciona a [Page Flows](https://pageflows.com/terms/), que reconhece direitos de terceiros nas telas. Sem API pública de redistribuição confirmada. |
| [ArtStation](https://www.artstation.com/tos) | Restrições para conteúdo NoAI. Sem coleta de portfólios ou transferência para modelos. |
| [Behance](https://help.behance.net/hc/en-us/articles/204483894-What-is-Behance) | Portfólios sujeitos a [termos Adobe](https://www.adobe.com/legal/terms.html) e direitos dos criadores. Não confirmamos API aberta adequada. |
| [Dribbble](https://developer.dribbble.com/terms/) | API sujeita a condições próprias e autorização. Uma proposta de portfólio não comprova tela de jogo publicado. |
| [Kenney](https://live.kenney.nl/) | O acervo Live declara CC0. O catálogo geral bloqueou a consulta. Verificar licença do pacote individual. |
| [OpenGameArt](https://opengameart.org/content/faq) | Licenças variadas, incluindo requisitos de atribuição e compartilhamento. Conferir por item. |
| [itch.io](https://itch.io/docs/api/overview) | API de conta com chave ou OAuth. Licença definida pelo criador de cada pacote. |
| [Sketchfab](https://sketchfab.com/developers/download-api) | Download exige integração autenticada e avaliação da licença Creative Commons de cada modelo. |
| [GDC Vault](https://gdcvault.com/terms) e [Game Developer](https://www.gamedeveloper.com/keyword/sponsor-resource-center) | Palestras e artigos contextualizam decisões. Sem autorização ampla de republicação identificada nos [termos Informa](https://www.informa.com/generic-content/terms--conditions/). |
| [App Store](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/) | Search API documentada em arquivo, com finalidade promocional e consulta remota. Imagens podem conter montagem publicitária. |
| [Google Play](https://developers.google.com/android-publisher) e [Steam](https://partner.steamgames.com/doc/webapi_overview) | APIs de publicação ou serviços com escopos e autenticação específicos. Não confirmamos permissão geral de republicação de screenshots. |

## REF-04 · Amostra de partidas em 20/12/2026

Inspeção das miniaturas oficiais de 600 × 338 da galeria Steam para PC. Cada meta.json contém a URL direta examinada e os limites de uso. Apenas links e análise própria no repositório. A Steam não foi adicionada ao coletor. Nenhuma captura confirma o dispositivo, toque ou acessibilidade.

| Galeria | Ficha e indício usado na classificação |
| --- | --- |
| [Chess Ultra](https://store.steampowered.com/app/518060/) | [Minimalista premium](../references/chess-ultra/note.md) pelo centro livre e filetes dourados |
| [Battle vs Chess](https://store.steampowered.com/app/211050/) | [Medieval fantástico e dark fantasy](../references/battle-chess/note.md) pelas armaduras e pedra em brasa |
| [Fall Guys](https://store.steampowered.com/app/1097150/) | [Cartoon casual](../references/fall-course/note.md) pelos volumes arredondados em cores vivas |
| [Stardew Valley](https://store.steampowered.com/app/413150/) | [Pixel art retrô](../references/valley-farm/note.md) pelas bordas em degraus |
| [No Man’s Sky](https://store.steampowered.com/app/275850/) | [Sci-fi futurista](../references/space-flight/note.md) pela nave e estrutura luminosa |
| [Townscaper](https://store.steampowered.com/app/1291340/) | [Cozy relaxante](../references/island-town/note.md) pelo agrupamento de casas sobre água calma |

A [pausa do GhostChess](https://github.com/IanNorris/GhostChess/blob/5551995882633400600f06bfcd959056aa48eee3/screenshots/07-pause-menu.png) mostra Resume verde. O coletor só associa essa cor ao nome e blob inspecionados. Outro conteúdo exige nova análise.

## PRO-06 · Low poly, cartum e contorno em 26/12/2026

Inspeção das galerias oficiais em 600 × 338 na Steam, das oito capturas do Lumberjack no Google Play e das prévias dos pacotes 3D. Somente links e análise própria no repositório.

| Galeria | Indício usado |
| --- | --- |
| [A Short Hike](https://store.steampowered.com/app/1055540/) | [Low poly com bordas em pixel e paleta de outono](../references/short-hike/note.md) |
| [Dorfromantik](https://store.steampowered.com/app/1455840/) | [Peças facetadas sobre fundo liso e vazios que mostram onde jogar](../references/dorfromantik/note.md) |
| [ISLANDERS](https://store.steampowered.com/app/1046030/) | [Ilha facetada, poucas matizes e margem clara](../references/islanders/note.md) |
| [Alba](https://store.steampowered.com/app/1337010/) | [Cor chapada e um vermelho só para a personagem](../references/alba/note.md) |
| [Lonely Mountains: Downhill](https://store.steampowered.com/app/711540/) | [Faces grandes e desfoque de fundo](../references/lonely-mountains/note.md) |
| [Grow Home](https://store.steampowered.com/app/323320/) | [Névoa que separa os planos](../references/grow-home/note.md) |
| [SUPERHOT](https://store.steampowered.com/app/322500/) | [Três cores com função](../references/superhot/note.md) |
| [Monument Valley](https://store.steampowered.com/app/1927720/) | [Três tons por matiz e degradê](../references/monument-valley/note.md) |
| [Sable](https://store.steampowered.com/app/757310/) | [Linha fina e cor chapada](../references/sable/note.md) |
| [Okami HD](https://store.steampowered.com/app/587620/) | [Contorno de pincel](../references/okami/note.md) |
| [Return of the Obra Dinn](https://store.steampowered.com/app/653530/) | [Dois tons e arestas claras](../references/obra-dinn/note.md) |
| [Tiny Glade](https://store.steampowered.com/app/2198150/) | [Alças no próprio cenário](../references/tiny-glade/note.md) |
| [Overcooked! 2](https://store.steampowered.com/app/728880/) | [Volumes arredondados e faísca em estrela](../references/overcooked/note.md) |
| [Lumberjack - Chop Wood](https://play.google.com/store/apps/details?id=com.dobrogames.lumberjack) | [Boneco no anel, área tracejada e barra única](../references/lumberjack/note.md) |

Pacotes com CC0 declarado na página: Kenney [Nature](https://kenney.nl/assets/nature-kit), [Furniture](https://kenney.nl/assets/furniture-kit), [City Suburban](https://kenney.nl/assets/city-kit-suburban) e [Mini Dungeon](https://kenney.nl/assets/mini-dungeon); Quaternius [Ultimate Nature](https://quaternius.com/packs/ultimatenature.html) e [Animated Animals](https://quaternius.com/packs/ultimateanimatedanimals.html). Só a prévia foi vista. Geometria, escala e animação não foram conferidas.

## PRO-07 · Boneco palito, coleta e anúncio em 27/12/2026

Capturas das lojas e quadros de trailer vistos na origem, fora do repositório. Kingshot e Merge Mansion vêm de texto, sem anúncio assistido. A biblioteca de anúncios da Meta não foi aberta. Só links e análise própria aqui.

| Fonte | Indício usado |
| --- | --- |
| [Join Lumberjack: Craft & Build](https://apps.apple.com/us/app/join-lumberjack-craft-build/id1612417093) | [Floresta que vira tocos e casa](../references/join-lumberjack/note.md) |
| [Farm Land: Farming Life Game](https://apps.apple.com/us/app/farm-land-farming-life-game/id1563700162) | [Uma cor por papel e gesto de perto](../references/farm-land/note.md) |
| [My Mini Mart](https://apps.apple.com/us/app/my-mini-mart/id1592004814) | [Acessório no lugar do rosto e pilha visível](../references/mini-mart/note.md) |
| [Burger Please!](https://apps.apple.com/us/app/burger-please/id1668713081) | [Cliente neutro, jogador colorido e fila](../references/burger-please/note.md) |
| [Count Masters: Crowd Runner 3D](https://apps.apple.com/us/app/count-masters-crowd-runner-3d/id1568245971) | [Multidão legível com duas cores e um número](../references/count-masters/note.md) |
| [Real War: Not Fake](https://apps.apple.com/us/app/real-war-not-fake/id6753818799) | [O jogo do anúncio feito de propósito](../references/real-war/note.md) |
| [Kingshot](https://www.asa.org.uk/rulings/century-games-pte-ltd.html) | [Coleta anunciada, estratégia entregue](../references/kingshot/note.md) |
| [Design Show e Makeover Time](https://play.google.com/store/apps/details?id=com.zbs.designshow.android) | [Limpeza anunciada, combinar peças entregue](../references/design-show/note.md) |
| [Merge Mansion](https://fakeadgames.com/archive/merge-mansion) | [Segredo anunciado, juntar itens entregue](../references/merge-mansion/note.md) |
| [Cozy Repair](https://play.google.com/store/apps/details?id=com.fc.electronic.repair.shop.simulator) | [Antes e depois, com arte de loja mais rica que o jogo](../references/cozy-repair/note.md) |

## PRO-09 · Corrida, portão e pilha em 27/12/2026

Partiu de três imagens enviadas pelo dono, que não entram no repositório. A da multidão é a primeira captura de [Count Masters](../references/count-masters/note.md). A do barril tem o mesmo tipo de soldado de Last War, com origem do anúncio não confirmada. A da escada de dinheiro não foi identificada, e Money Stack Run é só o jogo mais parecido encontrado. As demais capturas foram abertas na App Store. Nenhum jogo foi jogado.

| Fonte | Indício usado |
| --- | --- |
| [Last War: Survival](https://apps.apple.com/us/app/last-war-survival/id6448786147) | [Prêmio em cima do obstáculo, com o custo escrito](../references/last-war/note.md) |
| [Money Stack Run: Cash Rush](https://apps.apple.com/us/app/money-stack-run-cash-rush/id6783236377) | [Pilha que vira escada](../references/money-stack/note.md) |
| [Run Rich 3D](https://apps.apple.com/us/app/run-rich-3d/id1568102990) | [Estado na roupa e no andar](../references/run-rich/note.md) |
| [Shortcut Run](https://apps.apple.com/us/app/shortcut-run/id1533397036) | [Carga gasta para cortar caminho](../references/shortcut-run/note.md) |
| [Roof Rails](https://apps.apple.com/us/app/roof-rails/id1524760095) | [Carga que muda o tamanho do corpo](../references/roof-rails/note.md) |
| [Tall Man Run](https://apps.apple.com/us/app/tall-man-run/id1599121822) | [Corpo como placar](../references/tall-man-run/note.md) |
| [Not a Fake Ad](https://apps.apple.com/us/app/not-a-fake-ad/id6828212029) | [Coleção de jogos de anúncio](../references/not-fake-ad/note.md) |
