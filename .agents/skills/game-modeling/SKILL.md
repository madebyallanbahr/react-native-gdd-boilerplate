---
name: game-modeling
description: Use ao criar, importar ou corrigir modelo 3D, personagem, objeto, cenário ou textura (Blender, bpy, GLB, UV, PBR, Poly Haven, low poly, boneco palito ou stickman), ou quando a peça parece de brinquedo, chapada, manchada ou fora de escala.
---

# Modelagem e texturas

A câmera do jogo vem antes do modelo. Modele só o que ela vê, no tamanho real, e julgue pela tela do celular.

Leia docs/QUALITY.md e docs/ART.md. O preparo do Blender está em ART. Medidas, triângulos e divisão de peças por tipo de objeto estão em [medidas.md](medidas.md). Estilo de poucas faces: [low-poly.md](low-poly.md). Personagem liso e sem rosto: [palito.md](palito.md).

## Ordem

1. **Ficha.** Preencha a ficha de medidas.md: função, tamanho em metros, peças soltas, materiais e câmera. Sem ficha, não modele.
2. **Origem.** Procure antes um modelo ou textura CC0: `node scripts/art/fetch.mjs texture <id>` ou `model <id>`. O script confere o arquivo, guarda o tamanho real e a origem para o manifesto. Modele do zero o que é próprio do jogo.
3. **Volume.** Copie scripts/art/example.py e monte com kit.py: `box`, `lathe` para o que é redondo, `tube` para fio e alça, `prop` para acervo. Rode `preview` com a câmera do jogo. Acerte silhueta e proporção antes de detalhe.
4. **Material.** Um material por acabamento, com nome claro, porque o jogo escolhe o brilho pelo nome. Cor em escala real, rugosidade diferente entre vizinhos.
5. **Peças soltas.** Tudo que o dedo tira, gira ou abre é objeto próprio, com `pivot` no eixo do movimento. Modele o que fica por baixo: a tampa sai e o interior aparece.
6. **Gravação.** `lit` para o que nunca se move, `paint` para o que se move. A escolha está em game-rendering.
7. **Conferência.** `pack.py`, depois `node scripts/art/view.mjs modelo.glb textura.png saida.png luz.png`. Abra a imagem, confira os quatro lados, o tamanho pequeno, triângulos, chamadas e nomes das peças. Depois veja no jogo, ao lado das outras peças.

## Mapas de textura

| Mapa | Uso aqui | Erro comum |
| --- | --- | --- |
| Cor (`diff`) | Material sem sombra nem luz | Foto com sombra: a luz fica dobrada |
| Rugosidade (`rough`) | Onde o brilho espalha. Dado, não cor (`Non-Color`) | Igual em tudo: aparência de plástico |
| Relevo (`disp`) | Vira relevo no Blender e entra na gravação | Força alta: madeira parece casca |
| Metal | 0 ou 1. Meio termo só em peça suja | Metal gravado com cor preta |
| Oclusão | `paint` já multiplica na cor | Somar outra por cima |
| Normal | Só se o relevo precisa reagir à luz ao vivo. Custa uma textura | Usar para o que já foi gravado |

O GLB sai sem texturas. O jogo recebe um PNG por modelo, de até 1024 px, com cor e luz ou cor e oclusão.

## Sintoma e causa

| Na tela | Causa | Correção |
| --- | --- | --- |
| Parece brinquedo | Grão da textura grande demais ou canto vivo | Escala real do fetch.mjs e `bevel` |
| Mancha da cor da peça vizinha | Margem da gravação maior que o espaço entre ilhas | `paint` calcula a margem. Aumente `gap` |
| Interior preto | Peça gravada fechada | Afaste a tampa antes de `paint` e devolva depois |
| Buraco tampado | `lathe` com tampa automática | `caps=False` |
| Tudo com o mesmo brilho | Nome do material perdido no arquivo | Exporte com `export` do kit e confira os nomes |
| Vidro vira filme escuro | Vidro gravado sobre o que cobre | `prop` remove. Refaça como peça com transparência |
| Fresta quando a câmera mexe | `cull` sem as pontas do movimento | Inclua essas posições em `eyes` |
| Dobra preta em roupa e axila | Malha dobrada sobre si | Afaste a roupa do corpo e abra a pose |
| Acima do limite de triângulos | Detalhe que ninguém vê | `cull`, menos segmentos, só então `slim` |

## Pessoas

Parta de uma malha base com licença conferida e remodele até ter identidade própria. Vista por camadas. Separe a cabeça, para ela olhar em volta. Uma pose só atende conversa. Gesto com os braços pede esqueleto e entra no orçamento antes de começar. Confira o olhar na câmera da conversa: íris inteira à mostra dá susto.

## Pronto quando

A peça se reconhece no tamanho pequeno, tem a luz e a escala das vizinhas, passou em `pnpm run assets:check` e está no manifesto com origem e `stage`. Forma feita por script é `prototype`, e só o dono aprova arte. Guarde script e fonte no repositório, nunca só em pasta temporária.
