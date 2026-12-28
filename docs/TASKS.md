# Execução

| ID | Mudança | Responsável | Evidência |
| --- | --- | --- | --- |
| SIG-01 | [add-signal](../openspec/changes/add-signal/tasks.md) | Engenharia e QA | [Replay](../tests/game.test.mjs), [web](../tests/signal.spec.ts), [smoke](../.maestro/signal.yaml) |
| EXP-01 a 05 | [add-experience-quality](../openspec/changes/add-experience-quality/tasks.md) | UX, Engenharia e QA | [Replay](../tests/game.test.mjs), [acessibilidade e sessão](../tests/experience.spec.ts), [viewports](../tests/layout.spec.ts), [retomada](../.maestro/resume.yaml) |
| ART-01 a 04 | [add-art-pipeline](../openspec/changes/add-art-pipeline/tasks.md) | Arte técnica e Engenharia | [validador](../scripts/assets.mjs), [testes](../tests/assets.test.mjs), [créditos](../assets/CREDITS.md) |
| DEV-01 a 03 | [add-device-validation](../openspec/changes/add-device-validation/tasks.md) | QA e dono do produto | [texto ampliado](../.maestro/ampliado/texto.yaml), [contraste](../tests/contrast.spec.ts), [roteiro](DEVICES.md) |
| ORB-01 a 05, ART-05 | [add-orbit](../openspec/changes/add-orbit/tasks.md) | Design, Engenharia e QA | [regras](../tests/orbit.test.mjs), [web](../tests/orbit.spec.ts), [nativo](../.maestro/orbita.yaml) |
| QUA-01 a 04 | [add-quality-gates](../openspec/changes/add-quality-gates/tasks.md) | Dono do produto, Arte técnica e Engenharia | [padrão](QUALITY.md), [validador](../scripts/games.mjs), [testes](../tests/games.test.mjs) |
| PRO-01 a 06 | [add-production-playbook](../openspec/changes/add-production-playbook/tasks.md) | Engenharia, Arte técnica e dono do produto | [skills](../.agents/skills), [testes](../tests/production.test.mjs), [níveis](../src/lib/graphics.ts) |
| PRO-07 e 08 | [add-casual-references](../openspec/changes/add-casual-references/tasks.md) | Design, Arte técnica e dono do produto | [skill](../.agents/skills/game-references/SKILL.md), [testes](../tests/visual.test.mjs) |
| PRO-09 | [add-runner-references](../openspec/changes/add-runner-references/tasks.md) | Design e dono do produto | [guia](../.agents/skills/game-level/correr.md), [testes](../tests/visual.test.mjs) |
| PRO-10 | [add-game-brief](../openspec/changes/add-game-brief/tasks.md) | Produto e dono do produto | [guia](BRIEF.md), [formulário](templates/BRIEF.md), [teste](../tests/production.test.mjs) |

O estado e as caixas de execução vivem exclusivamente no tasks.md vinculado. Registre execução real com SHA, alvo, comando, resultado, trace ou motivo de bloqueio.
