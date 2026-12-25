## Why

PRD P3 pede um jogo que exercite tempo contínuo, som, vibração e progresso salvo, ausentes em SIG-01. GDD G3 registra as decisões tomadas com o dono: jogo de tempo, três vidas, modo assistido, segunda rota e gravação só de recordes e ajustes.

## What Changes

- Jogo Órbita em /orbita, com regra pura em passo fixo e replay por semente e toques.
- Modo assistido com aviso sonoro e tátil, jogável sem ver a tela.
- Recordes e ajustes gravados no aparelho, com continuidade se o armazenamento falhar.
- Efeitos WAV gerados por script e cobertos pelo manifesto de arte.
- Link na rota inicial, que continua com SIG-01.
- Exclusões: rede, conta, ranking, compras, música, fases e retomada de partida após encerrar o processo.

## Capabilities

### New Capabilities

- `orbit`: partida de tempo com modo assistido e recorde local.

### Modified Capabilities

- `art-pipeline`: acrescenta efeitos sonoros a direitos e orçamento.

## Impact

Dependências expo-audio, expo-haptics e async-storage, todas do conjunto Expo 58. Android passa a declarar MODIFY_AUDIO_SETTINGS. Microfone e áudio em segundo plano ficam desligados. O bundle Hermes Android cresce cerca de 73 KB, dentro de 3 MiB.
