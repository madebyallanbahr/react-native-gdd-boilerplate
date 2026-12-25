## Why

Protótipo. O dono aprovou em 2026-12-25 a direção e as três fases de Caixa de Música e quer jogar no iPhone para responder se a mecânica diverte. A resposta decide se a arte final será contratada.

## What Changes

- Jogo Caixa de Música em /caixa, com três fases, regra pura em passo fixo e replay por toques.
- Doze sons de kalimba da VCSL, CC0, com três melodias originais.
- Palco de blocos cinza que mudam de tom com cada nota.
- Pausa com escolha de fase, modo assistido, som e vibração.
- Link na rota inicial. Órbita e SIG-01 não mudam.
- Exclusões: arte final, ilustração, cor, recorde, progresso salvo entre sessões e novas fases.

## Capabilities

### New Capabilities

- `music-box`: montar uma melodia em laço tocando na hora em que o braço passa pelos furos.

### Modified Capabilities

Nenhuma.

## Impact

Nenhuma dependência nova. Cerca de 1 MB de WAV. tsconfig passa a aceitar imports com extensão .ts, para que os testes Node leiam módulos de src/game que dependem uns dos outros. Os snapshots da rota inicial mudam por causa do link.
