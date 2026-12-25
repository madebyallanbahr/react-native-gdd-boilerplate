## Context

O template proíbe estado React por frame, exige passo fixo e limita o bytecode Hermes a 3 MiB.

## Goals / Non-Goals

Provar tempo contínuo sem engine e extrair só o que outro jogo usaria. Fora do escopo: física, colisão geral, música e balanceamento final, que depende de playtest.

## Decisions

- Ângulos inteiros, 36000 por volta, e gerador Mulberry32 mantêm o replay igual entre motores JavaScript.
- A partida vive em um ref. React recebe estado só em toque, pausa e fim.
- O ângulo usa Animated do React Native. Reanimated foi medido e levou o bytecode Android a 3,87 MB, acima do limite. Reavalie se D9 mostrar p95 acima de 16,7 ms.
- O botão age ao encostar. Leitores de tela enviam só o acionamento, tratado em separado para não contar duas vezes.
- O aviso assistido toca na entrada da abertura, não antes, para que a instrução seja simples: percebeu, libere.
- Som respeita o modo silencioso e se mistura a outros apps. Falha de áudio ou vibração não interrompe a partida.
- async-storage guarda um JSON versionado. Não há dado sensível.

## Risks / Trade-offs

- Latência de áudio varia, sobretudo com fone Bluetooth. A folga mínima de 600 ms reduz o risco. D11 confirma em aparelho.
- O leitor de tela pode falar por cima do aviso sonoro. A vibração serve de segundo canal.
- Emulador não reproduz vibração nem fluidez real.

## Migration Plan

Para remover Órbita, apague src/app/orbita.tsx, orbit-dial.tsx, release-button.tsx, src/game/orbit*.ts, os testes e o fluxo orbita, os WAV e a cena no manifesto, o trecho de sons em scripts/generate.mjs e o link em src/app/index.tsx. use-fixed-loop.ts importa drain de src/game/orbit.ts, então mova essa função se mantiver o relógio. Remova expo-audio, expo-haptics e async-storage se não usar os hooks. Regrave os snapshots da rota inicial.

## Open Questions

Os valores de velocidade e abertura são hipóteses até o playtest de P3.
