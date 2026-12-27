# Low poly

Poucas faces grandes, poucas cores e uma luz que desenha. Low poly não é modelo pobre: cada face é escolhida. Sem isso, parece protótipo.

O dono escolhe este estilo na direção de arte. Não misture com textura realista na mesma cena.

## Receita

1. **Cinco cores.** Chão, folhagem, terra, pedra e uma cor de chamada. A chamada só aparece no que se toca.
2. **Silhueta.** Recorte em preto a 90 px. Cada tipo de objeto precisa ser reconhecido sem cor.
3. **Faces grandes.** 5 a 8 lados em tronco e copa, 7 a 12 em ilha. Pedra com 15 a 40 faces. Se a face some no celular, junte.
4. **Irregular com medida.** `rough` move os cantos até 10% do raio. Repita com outra `seed` e outra altura, nunca a mesma cópia ao lado.
5. **Cor em rampa.** `ramp` clareia do pé ao topo. Dá volume sem textura.
6. **Um sol.** Baixo, quente, a 30 a 45 graus, com sombra nítida. Céu frio e fraco preenche.
7. **Fim de propósito.** O chão termina em `island`, sobre fundo liso ou em degradê. Não há horizonte para preencher.
8. **Vazio.** Metade do chão livre. O caminho aponta a peça principal.

## Ferramentas

scripts/art/low.py completa o kit: `ramp`, `rough`, `rock`, `pine`, `bushy` e `island`. scripts/art/example_low.py mostra um lugar inteiro:

```sh
python scripts/art/example_low.py preview build/low   # câmera do jogo
python scripts/art/example_low.py place build/low     # cenário com luz gravada
python scripts/art/example_low.py box build/low       # peça que se toca
```

O exemplo tem cerca de mil triângulos no cenário e 68 na peça. Cenário inteiro sai em uma chamada de desenho.

O exemplo ensina o método. Não reutilize a ilha nem a caixa de correio como arte de um jogo.

## Acervos CC0

Prévias inspecionadas e licença lida na página de cada pacote. Confira de novo ao baixar e registre no manifesto.

| Acervo | Serve para | Ficha |
| --- | --- | --- |
| Kenney Nature Kit | Terreno, água, árvores e pedras modulares | kenney-nature |
| Kenney Furniture Kit | Interiores e móveis | kenney-furniture |
| Kenney City Kit Suburban | Casas, ruas e cercas | kenney-suburb |
| Kenney Mini Dungeon | Masmorra em peças de encaixe | kenney-dungeon |
| Quaternius Ultimate Nature | Árvores em quatro estações | quaternius-nature |
| Quaternius Animated Animals | Animais com esqueleto | quaternius-animals |

Pacote comum é reconhecido. Troque paleta, proporção e luz, e faça à mão o objeto principal. Dois pacotes de autores diferentes só convivem com a mesma paleta, a mesma densidade de faces e a mesma luz.

## Referências de jogos

`pnpm run refs brief --offline --type gameplay "low poly floresta"`. Observe uma decisão por jogo, sem copiar cena nem personagem:

| Decisão | Ficha |
| --- | --- |
| Uma cor de fundo lisa sustenta o tabuleiro | dorfromantik |
| Poucas matizes por fase, com moldura clara na borda | islanders |
| Personagem pequeno que se acha pelo contraste | lonely-mountains |
| Três cores, cada uma com função | superhot |
| Tom diferente por face, sem textura | monument-valley |
| Fundo enevoado separa o plano do jogo | grow-home |
| Um dedo, área marcada no chão e barra de progresso | lumberjack |

## Sintoma e causa

| Na tela | Causa |
| --- | --- |
| Parece protótipo | Cor pura do seletor, sol branco e chão infinito |
| Fendas nas copas | Cantos separados antes de `rough`. A função já os solda |
| Tudo do mesmo tamanho | Falta contraste de escala. Use 3:2:1 |
| Faces piscando | Duas superfícies no mesmo plano. Afaste 1 cm |
| Peça some no cenário | Cor de chamada usada também em enfeite |
| Cor lavada na gravação | `AgX` com sol forte. Baixe o sol antes de saturar |
| Sombreado liso nas faces | `smooth` ligado. Use `flat`, ou `facets` na peça ao vivo |
