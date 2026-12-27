---
name: game-references
description: Use ao procurar referência, concorrente, tendência ou inspiração de jogo, ao estudar anúncio que não mostra o jogo real, ao avaliar se uma ideia já existe, ou ao planejar loja, trailer e anúncio do próprio jogo.
---

# Referências, concorrentes e anúncios

Uma referência responde uma pergunta de design. Sem pergunta, vira pasta de imagens.

Comece pelo que já existe: `pnpm run refs brief --offline "palito coletar"`. O formato das fichas está em docs/REFERENCES.md e os limites de uso em docs/VISUAL-SOURCES.md.

## Ordem

1. **Pergunta.** Escreva em uma frase: "como outros jogos mostram ___ sem texto?".
2. **Lista larga.** Junte de 10 a 20 nomes por busca na loja e na web. Marque quais existem de verdade.
3. **Ver na origem.** Abra as imagens antes de descrever. Resumo de busca, catálogo e texto da loja não provam o que aparece na tela.
4. **Separar.** Agrupe pelo que o jogador faz, não pela aparência. O mesmo boneco pode estar em coleta calma e em guerra.
5. **Fichar de 3 a 10.** Só entra a que muda uma decisão.
6. **Fechar com escolha.** Diga o que aproveitar, o que evitar e o espaço que ninguém ocupa entre os vistos.

A busca pública da App Store devolve data, nota, descrição e capturas. Não envie nome do projeto nem dado do dono:

```sh
curl -sG https://itunes.apple.com/search --data-urlencode "term=stickman idle" -d entity=software -d country=us -d limit=12
```

Baixe imagens só para olhar, em pasta temporária. O repositório guarda link e análise.

## O que o jogo é, e o que o anúncio vende

| Caso | Sinal | O que guardar |
| --- | --- | --- |
| Igual | A captura mostra o anúncio jogável | A mecânica |
| Exagerado | Mesma ação, arte muito mais rica | A diferença entre os dois |
| Outro jogo | Anúncio de resgate ou coleta, ficha de combinar peças ou estratégia | A promessa que ficou sem jogo |
| Só um pedaço | A cena existe em um modo raro | Quanto do jogo é aquilo |
| Não existe | Vídeo ou loja sem jogo, muitas vezes gerado por IA | O desejo, com a fonte que desmentiu |

Promessa não cumprida mostra curiosidade, não demanda por um jogo inteiro. Teste a ideia com o dono antes de produzir.

## A ficha

- **Observado:** o que está na imagem, com quantas foram vistas e a data.
- **Relatado:** o que veio de texto de outra pessoa. Diga que a imagem não foi vista.
- **Hipótese:** o porquê, com um teste barato.
- **Dados públicos:** data, loja e país. Instalação, nota e anúncio ativo não provam receita nem lucro.
- **Aproveitar e evitar:** a decisão para o nosso jogo, sem copiar personagem, tela, nome ou combinação que identifica o outro.

Cite avaliação de jogador como relato. Três comentários visíveis não são amostra.

## Nosso anúncio

Mostre captura do jogo atual e a ação que ocupa a maior parte dele. Aviso de "não é o jogo real" não conserta: a ASA britânica [reprovou um anúncio com esse aviso](https://www.asa.org.uk/rulings/king-com-ltd.html) em 04/11/2026. Imagem de loja também promete, então compare com a saída de `pnpm run capture`.

## Pronto quando

A pergunta tem resposta, cada ficha separa observado, relatado e hipótese, `pnpm run refs` acha as novas em português e inglês, e o dono recebeu uma recomendação em vez de uma lista.
