## Why

O dono pediu, para todos os jogos atuais e futuros, assets refinados e level design limpo, moderno e conciso, sem cara de AI slop. Hoje o repositório confere licença e tamanho, mas nada diz o que reprova uma tela, separa protótipo de arte final ou exige aprovação do dono. Serve P4 do PRD. No GDD, G1 a G3 passam a constar como exemplos técnicos, sem mudança de regra.

## What Changes

- docs/QUALITY.md vira a única fonte de critérios, sinais de slop, origem e portões. AGENTS.md, skills, agentes e modelos apontam para ele.
- **BREAKING** assets/game/manifest.json exige `stage` por entrada e ganha `app`, com as imagens de app.json. Nova procedência `ai`.
- docs/games.json registra dono, rotas, estado e quatro aprovações por jogo.
- scripts/games.mjs entra em `pnpm run check` e falha para produção sem aprovação ou com asset de protótipo ou sem origem.
- Exclusões: nenhum jogo muda, nenhuma arte é criada, nenhum julgamento estético automático.

## Capabilities

### New Capabilities

- `quality-gates`: critérios visuais, origem de arte final, portões do dono e bloqueio de produção.

### Modified Capabilities

Nenhuma. ART-01 continua valendo e QUA-02 acrescenta o estágio.

## Impact

scripts/assets.mjs, scripts/games.mjs, tests, manifesto, package.json, resumo da CI, documentos, skills e agentes. O app não muda. Para reverter, desfaça o commit.
