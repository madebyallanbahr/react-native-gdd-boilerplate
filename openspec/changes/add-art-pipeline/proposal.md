## Why

docs/ART.md exige autor, origem, licença e crédito, mas o validador só confirma campos de texto livres. Um asset copiado sem permissão ou um CC BY sem crédito passa na CI, e ícone ou splash fora das regras do Expo só falham na build da loja. A Fase 4 torna esses requisitos verificáveis antes de jogos derivados importarem arte de terceiros. Serve PRD P1, que exige um template utilizável offline sem dependências de produto, e não altera G1 nem G2.

## What Changes

- **BREAKING** assets/game/manifest.json passa de lista para `{ scenes, assets }`, com cena, procedência tipada, atribuição e alterações.
- scripts/assets.mjs rejeita procedência não verificável, licenças fora da lista, CC BY sem atribuição, sem alterações declaradas ou sem crédito em assets/CREDITS.md.
- Validação automática de ícone, ícone adaptativo, ícone .icon do iOS, splash e favicon por dimensão, formato e transparência.
- Orçamento de disco e memória estimada por cena, com tabela no resumo da CI.
- Cache de referência engine-agnóstico em src/lib/asset-cache.ts com testes de carga e descarte de GLB.
- Exclusões: nenhuma engine 3D, nenhuma dependência nova, nenhum perfil de GPU real, nenhuma tela de créditos no exemplo.

## Capabilities

### New Capabilities

- `art-pipeline`: direitos, procedência, imagens de loja e orçamento dos assets do template.

### Modified Capabilities

Nenhuma.

## Impact

scripts/assets.mjs exporta funções testáveis e mantém `pnpm run assets:check`. Novo tests/assets.test.mjs. assets/game/manifest.json migrado, novo assets/CREDITS.md e docs/ART.md atualizado. A CI publica o orçamento no job quality. Para reverter, restaure o manifesto em lista e a versão anterior de scripts/assets.mjs.
