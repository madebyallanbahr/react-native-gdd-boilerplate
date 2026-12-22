## Why

PRD P1 exige que iniciantes concluam e reiniciem sem ajuda, mas SIG-01 reinicia em silêncio após um erro, não move o foco ao fim da partida e não tem evidência automatizada de leitor de tela, redução de movimento, tamanhos de tela, retomada ou uso offline. A Fase 3 transforma esses critérios de docs/QA.md em contrato testável antes que jogos derivados herdem as lacunas.

## What Changes

- Feedback textual, simbólico e anunciado para acerto, erro, vitória e retomada, derivado da transição pura de SIG-01.
- Rótulos, papéis, dicas, ordem e movimento de foco, alvos de pelo menos 48 dp e respeito à redução de movimento.
- Retomada após segundo plano por AppState com aviso, preservando o estado em memória como define GDD G1.
- Testes Playwright de acessibilidade, retomada, offline e múltiplas partidas, além de regressão visual em seis viewports.
- Fluxos Maestro de feedback, várias partidas e retomada no smoke nativo existente.
- Exclusões mantidas de P1: salvamento em disco, rede, conta, ranking e cronômetro. Recarregar ou encerrar o processo inicia uma nova partida.

## Capabilities

### New Capabilities

- `experience`: qualidade da experiência do jogo de exemplo, com acessibilidade, feedback, responsividade, retomada e sessão offline.

### Modified Capabilities

Nenhuma. A regra de SIG-01 permanece igual. O delta `signal` ainda não foi arquivado.

## Impact

src/game/track.ts ganha um redutor puro com feedback e rodada. Novos src/components/feedback.tsx, motion.ts e focus.ts, hooks use-app-resume e use-reduced-motion, Pad com dica e ref. Playwright com reducedMotion reduce por padrão e novos snapshots. scripts/smoke.sh e `pnpm run smoke` executam a pasta .maestro inteira. Nenhuma dependência nova.
