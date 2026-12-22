## Why

PRD P1 depende de uma primeira sessão sem ajuda em telefone real. As fases 3 e 4 deixaram abertas revisões de texto ampliado, contraste, leitor de tela, ícone, splash e desempenho. Parte delas pode ser automatizada, e o restante precisa de um roteiro com critério de aceite.

## What Changes

- Partida completa com texto do sistema a cerca de 200% no smoke Android e iOS.
- Contraste medido em todos os estados da tela na web.
- Roteiro e modelo de registro em docs/DEVICES.md e fases em docs/ROADMAP.md.
- Exclusões: criar contas, assinar, gastar cota EAS, publicar beta ou alterar a experiência de GDD G1.

## Capabilities

### New Capabilities

- `device-validation`: evidência automatizada e manual exigida antes de aceitar uma build em aparelho.

### Modified Capabilities

Nenhuma.

## Impact

scripts/smoke.sh ganha uma segunda execução Maestro em .maestro/ampliado. Novo tests/contrast.spec.ts. Nenhuma dependência nova.
