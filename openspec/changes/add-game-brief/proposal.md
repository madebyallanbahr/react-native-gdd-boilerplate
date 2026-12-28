## Why

O dono pediu um guia e um checklist do que é obrigatório existir ou ser entregue à IA para desenvolver um jogo. Os modelos cobrem cada assunto, mas não dizem quem responde, o que basta para começar nem o que trava cada etapa. Serve P4 do PRD.

## What Changes

- docs/BRIEF.md com mínimo para começar, checklist por etapa e regras para a IA.
- Formulário por jogo em docs/templates/BRIEF.md.
- AGENTS.md, README, grill-me e game-change passam a consultar o brief.
- Exclusões: validação automática do preenchimento e brief para Sinal e Órbita.

## Capabilities

### New Capabilities

- `game-brief`: entradas obrigatórias de um jogo, por etapa e por responsável.

### Modified Capabilities

Nenhuma. Os portões de QUA-01 continuam iguais.

## Impact

docs, .agents, tests e README. Sem dependência nova. Para reverter, desfaça a mudança.
