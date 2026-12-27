---
name: game-interaction
description: Use ao criar gesto, arraste, tutorial, menu, pausa, ajustes, abertura, diálogo, efeito ou gravação de um jogo, ou quando o jogador diz que não sabe o que fazer, o toque não responde ou o progresso se perde.
---

# Interação, menus e efeitos

Quem abre o jogo pela primeira vez precisa saber onde tocar sem ler. Mostre o gesto em cima da peça.

Leia docs/QUALITY.md (Q3, Q5 a Q7) e docs/SPEC.md.

## Gesto

1. **Regra primeiro.** src/game guarda passos e só aceita o gesto do passo atual. Gesto errado devolve o mesmo estado e nunca pune.
2. **Cena traduz.** Ela segue o dedo e envia um evento só quando o gesto termina. O que é passageiro fica na cena, sem estado do React.
3. **Tolerância.** Alvo de 48 pontos ou mais, medido a partir do centro da peça. Um gesto quase completo termina sozinho ao soltar. Peça segurada flutua perto do olho e não some sob o dedo.
4. **Resposta em três tempos.** Ao encostar, a peça reage. Durante, som e movimento acompanham o avanço. Ao concluir, encaixe, som e vibração.
5. **Toque em peça errada mas plausível** recebe uma frase curta e gentil, como "esta está firme".
6. **Outro caminho.** Todo gesto tem um botão que faz o passo, para leitor de tela, motor reduzido e cena sem GL.

## Tutorial

- Uma mão repete o gesto no lugar certo da peça. No primeiro passo aparece logo, depois só após alguns segundos parado ou pelo botão de ajuda.
- Instrução de até seis palavras, com verbo e objeto: "Arraste a cúpula para cima".
- Quando a graça é descobrir, espere mais antes de mostrar.
- Objeto novo traz gesto novo: a mão volta rápida na primeira vez de cada um.

## Telas

| Tela | Contém | Cuidado |
| --- | --- | --- |
| Abertura | Imagem do jogo e avanço real da carga | Mesma imagem e cor na tela nativa. O Expo Go não mostra a nativa |
| Início | O próprio mundo, uma ação principal, dois acessos | Continuar no lugar de abrir quando há partida salva |
| Pausa | Continuar, como jogar, ajustes, início | Abre pelo voltar do Android. Preserva o passo |
| Ajustes | Som, música, vibração, tutorial, gráficos | Uma chave por linha, vale na hora |
| Jogo | Pausa, avanço e uma instrução | Sem barra de abas. Controle nunca sobre o assunto |

Use uma pilha de telas: fechar volta para a anterior, não para o jogo. Tire da árvore o que está coberto, ou o leitor de tela e o toque chegam nele. Encerre arraste em andamento ao mudar de passo.

## Diálogo

Frase de até 62 caracteres, uma por toque. Até três antes de jogar. Escolha entre duas perguntas, sem resposta errada, e faça o personagem lembrar na visita seguinte. Comentário durante a ação some sozinho em cinco segundos e não bloqueia o dedo. O cartão não cobre o rosto em 320×568.

## Efeitos

Partícula, luz e tremor respondem a um evento e acabam. Entrada rápida e saída lenta, entre 0,2 e 0,9 s. Movimento parado do personagem é pequeno e lento. Com movimento reduzido, mostre o estado final na hora e mantenha a informação.

## Gravação

Grave após cada evento aceito. Campo estragado volta ao padrão sozinho, sem apagar o resto. Campo novo precisa de valor para gravação antiga, com teste. Fechar no meio retoma no mesmo passo. Recompensa entra uma vez, e nenhum estado fica sem saída.

## Pronto quando

O jogo inteiro se joga seguindo só a mão, inteiro só com botões e inteiro sem som. Testes cobrem retomar, repetir e gesto fora de hora. Alguém que nunca viu jogou sem ajuda, ou isso está escrito como lacuna.
