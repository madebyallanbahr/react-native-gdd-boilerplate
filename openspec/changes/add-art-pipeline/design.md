## Context

O validador anterior conferia nomes, tamanho e GLB, sem tipar a procedência. O template não carrega os exemplos beacon e não adota engine 3D.

## Goals / Non-Goals

Objetivos: rejeitar direitos não verificáveis, falhar cedo em ícone e splash e expor custo por cena. Fora do escopo: provar titularidade jurídica, medir GPU real, comprimir texturas e escolher engine.

## Decisions

- Procedência em três tipos. generated e original apontam algo localizável. external exige URL, prova de licença e hash, pois a página pode mudar.
- CC BY exige `changes` porque a licença pede indicar modificações. O crédito precisa existir em assets/CREDITS.md, que o jogo distribui.
- Memória estimada é RGBA decodificado para PNG e soma de accessors para GLB. É conservadora, determinística e não depende de aparelho.
- Regras de ícone vêm do guia Expo 58: PNG quadrado de 1024, sem transparência no iOS, splash PNG transparente. O mínimo de 432 px e a zona segura de 72 dp vêm das diretrizes de ícone adaptativo do Android.
- O cache recebe `load` e `dispose` para servir glTF Transform, three.js ou outra engine sem dependência nova.

## Risks / Trade-offs

- A zona segura por caixa delimitadora pode rejeitar arte com brilho sutil nas bordas. Corte a camada ou documente a exceção em uma mudança nova.
- O hash de origem não prova licença. A revisão humana da página de licença continua obrigatória.

## Migration Plan

Converta a lista antiga em `{ scenes, assets }`, atribua uma cena e preencha `provenance`. Rode `pnpm run assets:check` e copie créditos CC BY para assets/CREDITS.md.

## Open Questions

Se o jogo final exibir créditos, decidir no GDD se a tela lê assets/CREDITS.md ou um JSON gerado.
