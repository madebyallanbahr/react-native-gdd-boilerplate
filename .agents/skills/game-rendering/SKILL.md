---
name: game-rendering
description: Use ao configurar luz, sombra, reflexo, brilho, materiais, three.js, expo-gl, resolução ou qualidade gráfica por aparelho, ou quando a cena fica lenta, esquenta, serrilha, aparece preta ou o metal parece plástico.
---

# Renderização e desempenho

No celular, a luz bonita é calculada antes, no Blender. O aparelho só desenha. Luz ao vivo fica para o que o dedo move.

O template não impõe engine. Se o jogo usa three.js, copie code/ para src/scene e metro.config.js para a raiz, instale `three` como dependência, `expo-gl`, `expo-asset` e `expo-file-system` pela versão do Expo, e registre a decisão no design da mudança.

## Luz de cada coisa

| O que é | Luz | Material |
| --- | --- | --- |
| Cenário, móveis, pessoas em pose fixa | Toda gravada com `lit` | `MeshBasicMaterial` |
| Peça que gira, sai ou abre | Cor e oclusão com `paint`, luz ao vivo | `MeshStandardMaterial` por nome |
| Tela de câmera imóvel com muito detalhe | Foto do Cycles como fundo, só o móvel em 3D | Imagem |
| Sombra sob peça móvel | `shade`, um plano com degradê | Transparente, sem escrever profundidade |
| Luz que acende | `glow` somado ao fundo, mais a cor da própria peça | Aditivo |

A luz gravada vale para as câmeras previstas. Defina todas antes de gravar. Câmera nova que mostre outra face pede nova gravação.

Duas luzes direcionais bastam ao vivo: uma do lado da janela do cenário, mais forte e quente, e uma fraca do lado do jogador. Se a peça parece colada na foto, a direção das duas não bate com a sombra gravada.

## Reflexo e brilho

- Metal sem ambiente para refletir fica preto ou cinza. Grave o entorno com `panorama` no lugar da peça e passe por scripts/art/light.mjs. O atlas chega pronto e o aparelho não calcula nada ao abrir. Use `Stage.reflect`.
- O que faz parecer latão, verniz ou vidro é a diferença entre vizinhos. Comece em: verniz 0,3 de rugosidade; latão 0,3 e metal 1; aço 0,35 e metal 1; cerâmica 0,4; papel e tecido 0,95; vidro 0,05 com transparência.
- Realce forte só onde a luz da cena bate. Se tudo brilha, nada brilha. Baixe `environmentIntensity` antes de mexer em cada material.
- Bloom, desfoque e reflexo em tela inteira custam uma passada na resolução toda. Troque por `glow` na fonte de luz. QUALITY reprova brilho sem função.

Contorno, cartum, dissolver e faísca estão em game-effects.

## Níveis gráficos

src/lib/graphics.ts traz baixo, médio e alto, com resolução, suavização, nitidez, reflexo e efeitos. Os valores são ponto de partida até haver medição.

1. Ao abrir: `guess` com `Device.totalMemory` e `Device.deviceYearClass`. Na web os dois são nulos e o resultado é médio.
2. Tamanho da `GLView`: tamanho em pontos × `shrink(nivel, PixelRatio.get())`, com `scale` inverso. `samples` vai em `msaaSamples`, que só o iOS lê.
3. Durante o jogo: `frame` recebe o tempo de cada quadro. Muitos lentos descem um nível, e ele nunca sobe sozinho. Guarde o acumulado fora do estado do React.
4. Em ajustes: Automático, Baixo, Médio e Alto, gravado com o resto. Efeitos mudam na hora. Resolução muda ao reabrir a cena.
5. Todo nível mostra a mesma informação. Nenhuma pista do jogo depende de reflexo ou efeito.

Alta resolução tem teto útil. Com luz gravada, dois pixels por ponto costumam bastar, e três custam 2,25 vezes mais área. Compare em aparelho antes de subir.

## Orçamento por cena

| Item | Referência | Onde ver |
| --- | --- | --- |
| Textura | 1024 px = 4 MiB na memória, mais um terço com mipmaps | `node scripts/assets.mjs` |
| Triângulos | 10 mil por arquivo, dezenas de milhares por cena | view.mjs |
| Chamadas de desenho | Uma por material e malha. Junte com `join` o que não se move | view.mjs |
| Quadro | 16,7 ms, no p95, em aparelho | docs/QA.md |

Corte nesta ordem: resolução da tela, texturas que ninguém vê de perto, transparências sobrepostas, chamadas e por último triângulos. PNG menor em disco não ocupa menos memória. Reduza largura e altura. `pack.py` tira só bits invisíveis. Paleta de 256 cores mancha degradê.

## Regras do ciclo de vida

- Desenhe quando algo muda. Cena parada não gasta quadro.
- Pare em segundo plano e quando outra tela cobre a cena. A rota continua montada por baixo.
- Solte uma pessoa ou fase antes de carregar a próxima, com `drop`, e confira que o número de texturas não cresce em três trocas.
- Nada de `setState` por quadro.
- Sem GL, ou com arquivo ausente, o jogo segue em texto e botões.

## Sintoma e causa

| Na tela | Causa |
| --- | --- |
| Cenário grande some ou aparece cortado ao fundo | `far` da câmera em stage.ts é 12 m. Ajuste ao tamanho da fase, com `near` maior junto |
| Testes de navegador estouram o tempo, e passam sozinhos | Cada navegador desenha por software. Limite `workers` a um quarto dos núcleos em playwright.config.ts |
| Tudo preto no aparelho e certo na web | Textura sem `localUri` baixado, ou luz ao vivo em modelo gravado |
| Textura de cabeça para baixo | `flipY` ligado |
| Cor lavada ou escura | `colorSpace` ausente, ou tom aplicado duas vezes |
| Trava ao abrir | Leitura de log de shader, ou reflexo calculado no aparelho |
| Metal muda de brilho em faixas | Mipmap ligado no atlas de reflexo |
| Áudio, GL ou `window` não existe ao exportar a web | A tela monta na geração estática. Monte só no cliente |

## Pronto quando

Os três níveis têm captura lado a lado, a cena para em segundo plano, as trocas não acumulam textura e FPS, memória e calor têm medida em aparelho ou lacuna escrita. Navegador e simulador não medem telefone.
