# Medidas e fichas de modelos 3D

Pontos de partida para objetos comuns, em metros. Meça o objeto real ou a ficha do fabricante quando ele for o centro do jogo. Eixos no Blender: jogador em −y, cima em +z. No jogo: jogador em +z, cima em +y.

## Ficha

Copie para o GDD, uma por modelo:

```text
Nome e função no jogo:
Tamanho real (largura × profundidade × altura):
Câmera e tamanho na tela (pontos em 390×844):
Silhueta em uma frase:
Peças soltas, eixo e destino de cada uma:
Interior visível:
Materiais (nome, cor, rugosidade, metal):
Estados (sujo, quebrado, pronto, aceso):
Luz gravada ou ao vivo:
Triângulos e textura:
Origem e licença:
```

## Objetos

O limite por arquivo é 10 mil triângulos. A coluna mostra quanto costuma bastar em um celular em pé.

| Tipo | Tamanho real | Triângulos | Peças soltas comuns |
| --- | --- | --- | --- |
| Caneca, pote | 0,08 × 0,08 × 0,10 | 800 a 1.500 | tampa |
| Livro | 0,14 × 0,02 × 0,21 | 100 a 300 | capa |
| Rádio de mesa | 0,30 × 0,15 × 0,20 | 5.000 a 9.000 | tampa, botões, ponteiro, parafusos |
| Luminária de mesa | 0,28 × 0,28 × 0,45 | 5.000 a 9.000 | cúpula, lâmpada, corrente |
| Relógio de parede | 0,30 × 0,05 × 0,30 | 1.500 a 3.000 | ponteiros, vidro, tampa |
| Parafuso visto de perto | 0,008 × 0,008 × 0,02 | 200 a 300 | uma malha, várias cópias |
| Ferramenta de mão | 0,03 × 0,03 × 0,20 | 400 a 1.100 | nenhuma |
| Vaso com planta | 0,25 × 0,25 × 0,40 | 1.500 a 2.500 | nenhuma |

## Lugares

| Elemento | Medida |
| --- | --- |
| Mesa, bancada | 0,75 e 0,90 de altura |
| Balcão de atendimento | 1,05 a 1,10 de altura |
| Cadeira, assento | 0,45 de altura |
| Porta | 0,80 a 0,90 × 2,10 |
| Pé-direito de casa | 2,50 a 2,70 |
| Corredor confortável | 1,20 de largura |
| Degrau | 0,17 de altura × 0,28 de fundo |
| Olhos de quem está em pé | 1,55 a 1,65 |

## Pessoas

| Estilo | Altura em cabeças | Uso |
| --- | --- | --- |
| Realista | 7 a 7,5 | Rosto pequeno na tela em pé |
| Levemente estilizado | 5,5 a 6,5 | Conversa de meio corpo, expressão legível |
| Cartum | 3 a 4 | Personagem inteiro em cenário pequeno |

Corpo e cabeça em arquivos separados, até 9.800 triângulos cada, textura de 1024 px cada.

## Conjuntos que se repetem

Paredes, pisos e móveis de encaixe usam uma grade única, por exemplo 0,5 m, com o ponto de origem no canto e a face para o mesmo lado. Faça reta, canto, fim e abertura antes de variar. Textura no tamanho real garante que o desenho continue de uma peça para outra.

## Acervos

Confira a licença na página de cada peça e registre no manifesto. Bons pontos de partida: [Poly Haven](https://polyhaven.com/license) (modelos, texturas e luz), [ambientCG](https://docs.ambientcg.com/license/) (texturas) e [Kenney](https://kenney.nl/support) (peças simples e sons), que declaram CC0. Peças de acervos diferentes só combinam depois de passar pela mesma luz e pela mesma gravação. Modelo gerado por IA segue a exceção de docs/QUALITY.md.
