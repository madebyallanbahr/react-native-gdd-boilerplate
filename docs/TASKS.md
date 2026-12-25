# Execução

| ID | Mudança | Responsável | Evidência |
| --- | --- | --- | --- |
| SIG-01 | [add-signal](../openspec/changes/add-signal/tasks.md) | Engenharia e QA | [Replay](../tests/game.test.mjs), [web](../tests/signal.spec.ts), [smoke](../.maestro/signal.yaml) |
| EXP-01 a 05 | [add-experience-quality](../openspec/changes/add-experience-quality/tasks.md) | UX, Engenharia e QA | [Replay](../tests/game.test.mjs), [acessibilidade e sessão](../tests/experience.spec.ts), [viewports](../tests/layout.spec.ts), [retomada](../.maestro/resume.yaml) |
| ART-01 a 04 | [add-art-pipeline](../openspec/changes/add-art-pipeline/tasks.md) | Arte técnica e Engenharia | [validador](../scripts/assets.mjs), [testes](../tests/assets.test.mjs), [créditos](../assets/CREDITS.md) |
| DEV-01 a 03 | [add-device-validation](../openspec/changes/add-device-validation/tasks.md) | QA e dono do produto | [texto ampliado](../.maestro/ampliado/texto.yaml), [contraste](../tests/contrast.spec.ts), [roteiro](DEVICES.md) |
| ORB-01 a 05, ART-05 | [add-orbit](../openspec/changes/add-orbit/tasks.md) | Design, Engenharia e QA | [regras](../tests/orbit.test.mjs), [web](../tests/orbit.spec.ts), [nativo](../.maestro/orbita.yaml) |
| CAI-01 a 10, fora de produção | [add-music-box](../openspec/changes/add-music-box/tasks.md) | Design, Engenharia e dono do produto | [regras](../tests/box.test.mjs), [web](../tests/box.spec.ts), [nativo](../.maestro/caixa.yaml) |

O estado e as caixas de execução vivem exclusivamente no tasks.md vinculado. Registre execução real com SHA, alvo, comando, resultado, trace ou motivo de bloqueio.
