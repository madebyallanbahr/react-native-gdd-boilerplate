# Boneco palito

Personagem liso, de uma cor, sem rosto. Barato de fazer e de repetir às dezenas. Como não há expressão, a silhueta e o movimento carregam tudo.

Serve a coleta, multidão e fila. Quando a história depende de um rosto, use personagem com cabeça detalhada (veja [medidas](medidas.md)). Não misture os dois na mesma cena.

As medidas são ponto de partida, sem teste em aparelho.

## Forma

1. **Proporção.** 3 a 4 cabeças de altura. Cabeça grande é o que se lê de cima.
2. **Membros grossos.** Braço e perna com pelo menos 1/8 da altura. Palito fino some em 390 px.
3. **Ponta arredondada.** Mão e pé são o fim do membro, sem dedo. O pé aponta para a frente e mostra a direção.
4. **Uma peça.** Tronco e membros se fundem, sem emenda no ombro e no quadril.
5. **Custo.** Até 600 triângulos no principal e 200 em quem aparece em grupo.

Boneco de cápsula, cor pura e corrida padrão é o lugar-comum do gênero. Dê ao seu uma marca que se veja em preto a 90 px: um cachecol, um chapéu torto, uma barriga, um jeito de inclinar.

## Papel

| Quem | Como se distingue |
| --- | --- |
| Jogador | Cor de chamada, acessório e anel no chão |
| Ajudante | Mesma família de cor, outro acessório |
| Cliente ou vizinho | Tom neutro, com um detalhe próprio |

Cor nunca vem sozinha: some acessório, postura ou lugar, para quem não distingue as cores.

## Movimento

Sem rosto, o corpo fala. Faça quatro ações: parado, andar, trabalhar e carregar.

- **Andar:** o tronco inclina para a frente e balança pouco. O pé não desliza no chão.
- **Trabalhar:** prepara devagar, bate rápido, volta. A peça atingida treme no contato.
- **Carregar:** o tronco inclina para trás, o passo encurta e a pilha atrasa um pouco.
- **Alegria:** um pulo curto ou braços para cima, uma vez. Repetido, vira ruído.

Exagere na pose, não na velocidade. Com movimento reduzido, troque de pose sem balanço.

## Grupo

- Acima de dez, use uma malha com `InstancedMesh`. Varie altura em até 8% e a fase do passo, ou parecem carimbo.
- Balance o corpo no shader com a fase de cada um. Esqueleto fica só para o principal.
- Sombra redonda e barata no chão. Sem ela, flutuam.
- Mantenha distância entre eles. Corpos atravessados denunciam o truque.

## Referências

| Decisão | Ficha |
| --- | --- |
| Uma cor por papel | farm-land |
| Acessório no lugar do rosto | mini-mart |
| Cliente neutro, jogador colorido | burger-please |
| Cem personagens com duas cores e um número | count-masters |

## Sintoma e causa

| Na tela | Causa |
| --- | --- |
| Parece jogo genérico | Cápsula sem marca própria |
| Não se acha o jogador | Todos com a mesma saturação |
| Parece flutuar | Falta sombra de contato, ou o pé desliza |
| Grupo parece carimbo | Mesma altura e mesma fase |
| Sem vida parado | Falta respiração e troca de peso |
