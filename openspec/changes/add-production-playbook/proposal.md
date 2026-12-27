## Why

O primeiro jogo 3D feito com este template mostrou o que faltava. O jogador não sabia o que fazer, quase não havia som, a luz e a escala pediram várias voltas, e as ferramentas de captura, arte e QR foram refeitas a cada sessão e perdidas com a pasta temporária. Serve P4 do PRD. O dono pediu para transformar isso em skills e acrescentar modelagem, mapas, texturas, level design, reflexo, renderização, desempenho e gráficos por aparelho.

## What Changes

- Sete skills: game-level, game-modeling, game-rendering, game-effects, game-audio, game-interaction e game-playtest. AGENTS.md diz quando ler cada uma.
- scripts/art: kit de Blender, kit de som, acervo CC0, reflexos, compactação e visualização. Exemplos completos para copiar.
- `pnpm run capture` e `pnpm run phone`.
- src/lib/graphics.ts: três níveis gráficos, escolha pelo aparelho e queda por quadros lentos.
- Efeitos de contorno, cartum, facetado, borda, dissolver e faísca, sem passada de tela inteira.
- Kit low poly com exemplo completo e vinte fichas de referência, entre elas um jogo casual de celular e seis acervos CC0.
- Trilha MP3 aceita pelo validador. **BREAKING** WAV com média abaixo de -26 dB passa a falhar.
- Modelo de GDD com câmera, fases, modelos, interação, som, telas e aparelhos.
- Exclusões: nenhum jogo muda, nenhuma arte é aprovada e nenhuma engine entra no aplicativo.

## Capabilities

### New Capabilities

- `production-playbook`: orientação e ferramentas para produzir cenário, modelo, luz, som, interação e teste com o dono.

### Modified Capabilities

Nenhuma. O nível de WAV e a regra de MP3 estendem ART-05 e ficam em PRO-02 até o arquivo.

## Impact

.agents, .claude/skills, scripts, src/lib, tests, docs e package.json. Entram `three` e `toqr` só para desenvolvimento. Para reverter, desfaça a mudança.
