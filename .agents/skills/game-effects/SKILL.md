---
name: game-effects
description: Use ao aplicar efeito em modelo ou textura, como contorno em objeto coletável ou interativo, sombreamento cartum (toon, cel shading), facetado low poly, luz de borda, brilho, dissolver, faísca, vinheta ou correção de cor, ou quando o jogador não percebe o que pode tocar, o contorno abre nas quinas ou o efeito pesa.
---

# Efeitos em modelos e texturas

Efeito responde a uma pergunta do jogador: o que eu toco, deu certo, de quem é a vez. Sem pergunta, tire. QUALITY reprova brilho sem função.

O celular paga caro por filtro de tela inteira. Prefira nesta ordem: gravado na textura, no material da peça, uma imagem por cima, e só então uma passada na tela, com medição.

## Escolha

O código está em [effects.ts](../game-rendering/code/effects.ts). Copie com o resto da pasta, como game-rendering explica.

| Pergunta do jogador | Efeito | Uso | Custo |
| --- | --- | --- | --- |
| O que eu pego ou toco? | `outline` | Só no próximo passo ou no que está ao alcance | Dobra as chamadas da peça |
| Que peça está selecionada? | `outline` mais 4% de escala | Uma por vez | O mesmo |
| Que mundo é este? Cartum | `toon`, com `outline` escuro e fino em tudo | Direção de arte do jogo todo | Dobra as chamadas da cena |
| Que mundo é este? Low poly | `facets` | Modelo já feito com poucas faces | Nenhum |
| Onde termina a peça no fundo escuro? | `rim` | Personagem e peça na mão | Mínimo |
| Para onde foi? | `dissolve` | Sujeira que sai, peça que chega | Mínimo, mas descarta pixels |
| Deu certo? | `burst` | Uma vez, no encaixe ou na coleta | Uma chamada |
| Está ligado? | `glow` de shade.ts | Lâmpada, brasa, tela | Uma camada transparente |

Um foco por vez. Se três objetos têm contorno, nenhum se destaca.

## O que viria do After Effects

| Efeito de vídeo | No jogo |
| --- | --- |
| Correção de cor | Na gravação, em `cycles(look, exposure)` do kit, ou no pack da textura |
| Vinheta e gradação | Uma imagem PNG com transparência sobre a cena, sem toque |
| Sombra projetada | `shade`, ou gravada |
| Brilho espalhado (bloom) | `glow` na fonte de luz |
| Desfoque de fundo | Fundo já desfocado na gravação. A câmera precisa estar parada |
| Grão e papel | Na textura, em escala real |
| Tremor | 2 a 4 pontos por 120 ms. Nada com movimento reduzido |
| Câmera lenta | Pausa de 60 a 90 ms no acerto. A regra do jogo não muda |

## Regras

1. **Nunca só a cor.** Contorno vem com mudança de forma, escala, mão do tutorial ou texto. Teste a captura em cinza.
2. **Tempo.** Entrada de 120 a 180 ms, saída de 200 a 300 ms, faísca de 400 a 600 ms. Contorno que pulsa: um ciclo de 1,6 s, entre 0,6 e 1.
3. **Movimento reduzido.** Contorno fixo, sem pulso. `dissolve` e `burst` viram troca direta. A informação continua.
4. **Nível gráfico.** `effects: false` em src/lib/graphics.ts tira faísca e luz de borda. Contorno de peça interativa fica em todos os níveis.
5. **Som e vibração** partem do mesmo evento do efeito. Veja game-audio.
6. **Sem estado React por quadro.** Anime o `value` devolvido ou `set` do contorno dentro do laço da cena.
7. Solte com `dispose` ao trocar de fase.

## Contorno que funciona

- Largura em pixels do desenho: 3 a 5 na peça interativa, 2 a 3 no cartum. Passe a altura real do desenho.
- Claro sobre fundo escuro e o contrário. Confira 3:1 com o vizinho.
- Junte a peça com `join` antes de exportar. Cada malha desenha a própria linha, e as internas poluem.
- `outward` já fecha as quinas. Malha plana, sem espessura, não ganha contorno: dê espessura.

## Conferir

`node scripts/art/view.mjs modelo.glb textura.png saida.png luz.png --effects` mostra cada efeito na peça e conta as chamadas. Depois veja no jogo, no tamanho do celular e em cinza.

## Sintoma e causa

| Na tela | Causa |
| --- | --- |
| Contorno aberto nas quinas | Outra casca, sem `outward`. Use `outline` |
| Linhas por dentro da peça | Várias malhas. Use `join`, ou contorno só no corpo |
| Contorno some de um lado | Peça encostada no cenário ou cortada pela tela |
| Contorno grosso no celular | Altura em pontos no lugar de pixels |
| `facets` não muda nada | Modelo com muitos segmentos, ou de faces que já são planas |
| `rim` ou `toon` não aparece | Material sem luz ao vivo (`MeshBasicMaterial`) |
| Todas as peças dissolvem juntas | Elas dividem o material. Clone antes |
| Trava no primeiro uso | Shader compilado na hora. Aplique com valor 0 ao carregar |
| Efeito não aparece depois de trocar o three | Trecho do shader mudou. `effects.ts` avisa qual |

## Pronto quando

O jogador aponta o próximo toque em até dois segundos na captura em cinza, o jogo se entende com movimento reduzido e no nível baixo, e o efeito aparece uma vez, no momento certo.
