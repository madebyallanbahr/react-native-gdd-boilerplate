## Context

O validador de arte já cobre direitos e orçamento só em assets/game. Ícone e splash vinham do template do Expo sem registro. A regra da branch main exige PR e uma aprovação, mas não exige checks verdes. Quem faz o merge precisa conferi-los.

## Goals / Non-Goals

Objetivos: tornar a regra do dono verificável e deixar claro o que é julgamento humano. Fora do escopo: medir beleza, provar autoria, bloquear lojas e mudar Sinal ou Órbita.

## Decisions

- Um só documento de critérios. Os outros arquivos apenas apontam, para não divergirem.
- Estado do jogo em docs/games.json. Toda rota precisa de um jogo, para que um jogo novo não escape da regra por falta de registro.
- Para produção, o validador segue os imports a partir das rotas e layouts, com o parser do TypeScript já instalado. Confiar em uma lista declarada deixaria passar um asset esquecido. Recurso remoto, embutido ou carregado de forma dinâmica falha, porque não dá para conferir.
- `generated` nunca é final. `ai` só é final com exceção do dono naquela peça.
- A CI não abre os links de aprovação. O check funciona sem rede, e a conta do autor não provaria a decisão, pois agentes podem usar a mesma conta.
- Os ícones atuais são idênticos aos de expo-template-default 58.0.41, conferidos por sha256. O arquivo LICENSE do pacote diz MIT e o package.json diz 0BSD. Registramos MIT, que é o texto distribuído e o mais exigente. Seguem como protótipo.

## Risks / Trade-offs

- Quem edita games.json pode registrar aprovação falsa ou trocar o estado. O diff mostra e a revisão humana decide.
- Desenho em código, emoji e recursos dentro de pacotes npm não são vistos. Estão listados em docs/QUALITY.md.
- ART-01 ainda está em uma mudança aberta. Ao arquivar, faça add-art-pipeline antes desta.

## Migration Plan

Adicione `stage` a cada entrada, liste em `app` as imagens de app.json e registre cada rota em docs/games.json. Rode `pnpm run check`. Em jogo derivado troque `owner`.

## Open Questions

Nenhuma.
