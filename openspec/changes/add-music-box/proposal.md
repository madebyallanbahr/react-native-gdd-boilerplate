## Why

O dono aprovou em 2026-12-25 a direção e as três fases de Caixa de Música, jogou o protótipo cinza no iPhone e pediu o jogo completo com a identidade visual escolhida: gravura japonesa colorida. Continua fora de produção até a aprovação dele.

## What Changes

- Jogo Caixa de Música em /caixa, com três fases, regra pura em passo fixo e replay por toques.
- Doze sons de kalimba da VCSL, CC0, com três melodias originais.
- Palco em camadas de papel, com recortes de gravuras de Hiroshige e Koson. Cada nota colore uma peça com função.
- Movimento de boneco articulado, troca de cena curta e fonte Besley.
- Pausa com escolha de fase, modo assistido, som e vibração.
- Link na rota inicial. Órbita e SIG-01 não mudam.
- Exclusões: ilustração nova ou gerada por IA, recorde, progresso salvo entre sessões e novas fases.

## Capabilities

### New Capabilities

- `music-box`: montar uma melodia em laço tocando na hora em que o braço passa pelos furos.

### Modified Capabilities

Nenhuma.

## Impact

Nenhuma dependência nova. Cerca de 1 MB de WAV, 1,7 MB de PNG e 120 KB de fonte. tsconfig passa a aceitar imports com extensão .ts, para que os testes Node leiam módulos de src/game que dependem uns dos outros. Os snapshots da rota inicial mudam por causa do link.
