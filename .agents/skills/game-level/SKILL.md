---
name: game-level
description: Use ao desenhar fase, mapa, cenário, câmera, enquadramento ou progressão, ao criar ciclo de coletar, empilhar e construir (arcade idle) ou corrida com portões, pilha e multidão (runner), ou quando a tela está confusa, vazia, repetitiva ou o jogador não acha o próximo toque.
---

# Cenário e level design

Uma fase ensina, varia ou tensiona uma coisa. Um cenário guia o olho até o próximo toque. O resto sai.

Leia docs/QUALITY.md (Q1, Q3 e Q4) e o GDD. Resolva decisões abertas com grill-me.

## Ordem

1. **Frase da fase.** Escreva: "aqui o jogador aprende, usa de outro jeito ou é cobrado em ___". Duas coisas na frase são duas fases.
2. **Planta.** Desenhe o mapa antes da arte, em uma grade de texto ou papel, com medida. Marque entrada, objetivo, caminho, o que bloqueia e onde a câmera fica.
3. **Bloco cinza.** Monte com caixas no tamanho real, usando `box`, e jogue. Se não é bom cinza, arte não salva.
4. **Câmeras.** Defina todas em um arquivo de regras, com posição, alvo, largura que precisa caber e parte coberta pelos controles.
5. **Olhar.** O contraste mais forte da imagem fica no próximo toque. Confira a 25% e sem cor.
6. **Arte por camadas.** Fundo, meio e primeiro plano. Cada objeto tem função dita em uma frase: jogo, leitura ou clima.
7. **Medir.** Compare 320×568, 390×844 e 768×1024 com `pnpm run capture`.

## Câmera em celular em pé

- A largura manda. Calcule a abertura para o assunto caber de lado e deixe a altura sobrar.
- Desloque a imagem pela parte coberta pelos botões, em vez de encolher o assunto.
- Para mexer em algo sobre a mesa, 60° a 70° de cima mostra as peças sem perder a forma. A 90° uma luminária vira um círculo.
- De frente para conversar, de cima para trabalhar, de perto para detalhe pequeno. Troca de câmera em cerca de 0,9 s, ou imediata com movimento reduzido.
- Vista nova esconde coisas. Repasse cada passo e veja se a peça do gesto aparece. Se não, use outra câmera só naquele passo.

## Planta

```text
F2 · varia: a ponte agora some depois de pisar        grade 1 m
. . . M . .      E entrada     O objetivo
E - - b - O      - caminho     b ponte
. . . ~ . .      M mirante, mostra O antes     ~ queda, volta em E
```

Mostre o objetivo antes de cobrar o caminho. Dê um lugar seguro para testar a regra nova. Falhar volta para perto e nunca prende: verifique por teste que sempre existe jogada possível.

## Progressão

Apresente uma regra sozinha, combine com uma conhecida, depois vire a expectativa. Suba uma dificuldade por vez: tempo, espaço ou escolha. A cada três ou quatro fases, uma respira. Em jogo relaxante, a variação vem de objeto, pessoa e lugar, e não de punição.

## Coletar e construir

Personagem que junta recurso, carrega e ergue o lugar segue [coletar](coletar.md): ciclo, mapa, variação e versão sem pressão.

## Correr e escolher

Personagem que avança sozinho, junta carga e escolhe um lado segue [correr](correr.md): ciclo, portão que é escolha, pista e humor.

## Clima

Uma hora do dia por cenário e uma fonte principal de luz. Quente onde se joga, frio e escuro longe. Repita três materiais em vez de usar dez. Objetos contam quem mora ali: gasto de uso, coisa fora do lugar, um relógio parado. Deixe vazio em volta da ação.

## Pronto quando

A frase, a planta e a função de cada objeto estão no GDD, o bloco cinza foi jogado antes da arte, a leitura a 25% funciona nos três tamanhos e um teste prova que nenhuma fase prende o jogador.
