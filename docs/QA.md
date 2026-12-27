# Evidência por mudança

- `pnpm run check` verifica lint, tipos, replay, arquivos e contratos. Teste também entradas consecutivas, transições inválidas e estado terminal ao expandir o jogo.
- `pnpm run test:web` exporta o site e compara início, erro e vitória em Chromium Linux 390×844 e em seis viewports de 320×568 a 768×1024, incluindo paisagem. Também verifica papéis, rótulos, ordem e movimento de foco, alvos de 48 px, redução de movimento, retomada por visibilitychange, três partidas offline e ausência de requisições externas. O padrão é reducedMotion reduce; um teste cobre o caminho com animação. Inspecione diferenças em test-results. Para uma mudança intencional, use Ubuntu 24.04, `pnpm run web:build` e `pnpm exec playwright test --update-snapshots`. Revise PNGs, execute de novo sem atualização e versione a alteração.
- `pnpm run test:native` exporta bytecode Hermes e limita a soma a 3 MiB por plataforma. É um indicador de tamanho. Não mede FPS, memória nem instalação.

## Smoke nativo SIG-01 e EXP

Defina expo.android.package e expo.ios.bundleIdentifier únicos no app.json do jogo. Em ambiente com Android SDK ou macOS com Xcode, instale uma build local com `pnpm exec expo run:android --variant release` ou `pnpm exec expo run:ios --configuration Release`. Com um único alvo conectado e Maestro disponível, use `maestro test -e APP_ID=com.exemplo.jogo .maestro` substituindo o ID. A pasta roda signal.yaml, com feedback e três partidas, resume.yaml, com segundo plano no meio e após a vitória e reabertura do zero, e orbita.yaml, com ajuste salvo, pausa ao sair e partida até o fim. Alternativamente exporte APP_ID e use `pnpm run smoke`. Guarde signal-win.png e resumed.png por alvo. Na CI o Android roda sem rede e, nos dois sistemas, uma segunda execução joga .maestro/ampliado com texto a cerca de 200%. Revise as capturas large-*.png no artefato do smoke. Antes do smoke Android, scripts/emulator.sh instala e valida emulador e imagem, com cache e até três tentativas só nessa instalação. O teste do app roda uma única vez. O aceite em telefone segue [DEVICES](DEVICES.md).

Repita sem rede, mande para segundo plano após o primeiro toque e retome. Confira contador, retorno, nova partida, safe areas, texto a 200%, foco e leitura por TalkBack e VoiceOver. Verifique alvos de pelo menos 48 dp, contraste de texto normal de 4,5:1, feedback além da cor e redução de movimento quando aplicável.

Em hardware de entrada, rode cinco minutos de partidas em release com Android Studio Profiler ou Instruments. Registre modelo, SO, SHA, p95 do tempo de quadro, memória inicial e final após repouso e temperatura. Para 60 Hz investigue p95 acima de 16,7 ms, crescimento persistente ou queda térmica antes do aceite. Anexe perfil, reprodução e comparação com a base. Sem dispositivo, deixe a tarefa aberta.

## REF-02

Linux, Node 22.23.2, 2026-12-20. Passaram `pnpm run check`, `pnpm run test:web` e `pnpm run test:native`. Smoke em pastas temporárias com `research canvas`, `research haptics` e `research accessibility` encontrou títulos de MDN, Expo e React Native. A CI simula as respostas sem rede. Não houve teste em aparelho nem validação manual de todas as páginas externas. A CLI não altera o app.

## REF-03

Linux, Node 22.23.2, 20/12/2026. Base 589b643 com REF-02 presente. Instalação congelada, check, test:web (2 testes) e test:native (exports Android e iOS) passaram. Não houve teste em dispositivo. A CI usa fetch simulado em tests/visual.test.mjs. O smoke real usou uma cópia nova de references em REFS_DIR para cada execução de node scripts/refs.mjs com --json e sem --type. Nas colunas, os números indicam fichas locais / novas externas / imagens inspecionadas manualmente. A linha de base informada era zero visuais nos 12 casos.

| Pedido | brief --offline | brief | research | Evidência local e externa |
| --- | --- | --- | --- | --- |
| menu de jogo mobile | 1 / 0 / 1 | 1 / 0 / 1 | 1 / 1 / 2 | [Brawl Stars](https://interfaceingame.com/screenshots/brawl-stars-main-menu/) e [Simple Solitaire](https://github.com/TobiasBielefeld/Simple-Solitaire/blob/b421523616e192ad8304bc4ffafa53ce8a276908/fastlane/metadata/en/phoneScreenshots/1.png), ação principal e escolha de modalidade |
| mobile game main menu | 1 / 0 / 1 | 1 / 0 / 1 | 1 / 1 / 2 | Mesmas imagens de início acima |
| pause menu | 1 / 0 / 1 | 1 / 0 / 1 | 1 / 1 / 2 | [Asphalt 9](https://interfaceingame.com/screenshots/asphalt-9-legends-race-pause-menu/) e [GhostChess](https://github.com/IanNorris/GhostChess/blob/5551995882633400600f06bfcd959056aa48eee3/screenshots/07-pause-menu.png), retomar e sair com o jogo escurecido |
| game settings menu | 1 / 0 / 1 | 1 / 0 / 1 | 1 / 1 / 2 | [Brawl Stars](https://interfaceingame.com/screenshots/brawl-stars-settings/) e [Simple Solitaire](https://github.com/TobiasBielefeld/Simple-Solitaire/blob/b421523616e192ad8304bc4ffafa53ce8a276908/fastlane/metadata/en/phoneScreenshots/6.png), seletores binários e agrupamento por variante |

São 12 ocorrências locais e 4 importações via API, com 6 imagens distintas inspecionadas (3 locais e 3 externas). As importações dependem de uma listagem real e incluem análises previamente curadas por SHA. Não representam descoberta automática de conteúdo inédito. O brief híbrido teve cobertura local nos quatro casos. Em quatro consultas extras com raiz vazia, as duas buscas de início e a pausa retornaram imagens externas. A última, de ajustes, encontrou a cota anônima esgotada e retornou lacuna. A matriz principal já havia terminado. Nenhuma página de busca, documentação técnica ou hipótese entrou nos números.

Filtros explícitos verificados offline e com fixtures para visual, ui, gameplay, asset-2d e asset-3d. Smoke externo adicional encontrou gameplay de Simple Solitaire, ícones de seta do Unciv e modelos de cadeira do Poly Haven. Esses itens estão fora da contagem de menus. Limites e fontes em [VISUAL-SOURCES](VISUAL-SOURCES.md).

## REF-04

Linux, Node 22.23.2, 20/12/2026. Passaram check (12 testes), test:web (2 cenários) e test:native (Android 2.866.001 bytes e iOS 2.490.259 bytes Hermes). A matriz em tests/visual.test.mjs cobre equivalência PT/EN, troca de estilo, lacunas, filtros, importação, menus e descoberta simulada por SHA. Conferimos as seis imagens de origem e a pausa do GhostChess. A CLI não altera o jogo. As hipóteses de interação das fichas continuam sem protótipo, medição de contraste ou teste em aparelho.

A tentativa ao vivo de research com GhostChess recebeu HTTP 403 por limite anônimo do GitHub. A imagem original foi acessada diretamente e o blob conferido. A importação foi validada com resposta simulada.

## Tempo da CI

Compilar o código nativo era a maior parte da espera, e quase nenhum PR muda código nativo. O smoke agora decide assim:

| Situação | O que roda |
| --- | --- |
| PR só com docs, referências, skills, specs ou testes sem aparelho | quality, web e bundles. O smoke nativo é dispensado por [changes.mjs](../scripts/changes.mjs) |
| PR que muda o jogo, com nativo igual | Reaproveita a casca nativa, troca o JavaScript com `@expo/repack-app` e roda todo o Maestro |
| PR que muda o nativo | Compila tudo e guarda a casca para o próximo push |
| `main` | Compila tudo, sempre. É a evidência exigida por scripts/candidate.mjs |

A casca é achada pelo [fingerprint do Expo](https://docs.expo.dev/versions/v58.0.0/sdk/fingerprint/) no modo strict, pela versão das ferramentas e pelo próprio [native.sh](../scripts/native.sh). Ela é guardada sem JavaScript, então código antigo não pode ser testado por engano. O arquivo `native` no artefato do smoke diz se a execução usou `compile` ou `repack`. Arquivo que changes.mjs não conhece conta como mudança no app. Um push novo no PR cancela a execução anterior.

Antes de compilar no Android, [ndk.sh](../scripts/ndk.sh) instala e confere NDK e CMake, com até três tentativas só nesse download.

No iOS, [simulator.sh](../scripts/simulator.sh) desliga o Spotlight da máquina e espera 40% de CPU livre duas vezes seguidas antes de testar, por no máximo quatro minutos. Depois `.maestro/aquecer.yaml` abre o jogo uma vez, porque o primeiro fluxo do Maestro é o mais lento. Se o jogo não abrir, ele falha. As medidas ficam em `settle` no artefato. Um simulador recém-ligado sobrecarrega a máquina e [atrasa toques](https://github.com/actions/runner-images/issues/15553). Nenhum teste é repetido.

O repack não serve para build de loja. Para forçar uma compilação em um PR, apague o cache `native-*` em Actions.

## Revisão visual

`pnpm run capture` abre os estados de tests/captures.json em cada tamanho e monta build/captures/sheet.png, em cor e em cinza a cerca de um terço. Use `gone` para esperar a abertura sair da frente. `pnpm run phone` confere o túnel do `pnpm start` e abre o QR.

Em 26/12/2026, PRO-05 e PRO-06: os seis efeitos foram vistos em um pote e em uma caixa de correio low poly, no Chromium com SwiftShader. Contorno dobra as chamadas da peça (2 para 4 e 3 para 6), faísca soma uma e os demais não somam. O cenário low poly gravado tem 1.010 triângulos e uma chamada. Falta ver em aparelho e medir quadro, memória e calor.

Em 27/12/2026, PRO-07 e PRO-08: fichas conferidas nas imagens das lojas, exceto Kingshot e Merge Mansion, que vêm de texto. As medidas de coleta e de boneco palito não passaram por bloco cinza nem aparelho.

Em 27/12/2026, PRO-09: sete fichas novas conferidas nas capturas da App Store. Uma das três imagens do dono segue sem jogo identificado. As medidas de corrida não passaram por bloco cinza nem aparelho, e o guia não foi usado por agente independente.

CI verde não aprova arte. Guarde capturas reais por estado e plataforma, aplique design-critique e registre o parecer Q1 a Q7 de [QUALITY](QUALITY.md) na mudança do jogo.
