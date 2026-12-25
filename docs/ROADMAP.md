# Fases

Este arquivo guarda ordem e critério de saída. O estado de cada tarefa vive no tasks.md da mudança, conforme [TASKS](TASKS.md).

| Fase | Resultado | Estado |
| --- | --- | --- |
| 1 | Identidade, ambientes e auditoria de permissões | Integrada em #11 |
| 2 | Builds nativas na CI e distribuição ligada ao SHA | Integrada em #13 |
| 3 | Acessibilidade, feedback, retomada e regressão visual | Integrada em #14, falta aparelho |
| 4 | Direitos, ícones, splash e orçamento de arte | Integrada em #15, falta build de preview |
| 5 | Validação em aparelho e primeiro beta | Em andamento em [add-device-validation](../openspec/changes/add-device-validation/tasks.md) |
| 6 | Um jogo original pequeno feito com o template | Em andamento em [add-orbit](../openspec/changes/add-orbit/tasks.md) |

Todo jogo novo passa pelos portões de [QUALITY](QUALITY.md). Sinal e Órbita são exemplos técnicos.

## Fase 5

A CI cobre texto a cerca de 200% nos dois sistemas e contraste na web. Uma pessoa com aparelhos cobre o restante pelo [roteiro](DEVICES.md). Contas, assinatura e ambientes seguem [DELIVERY](DELIVERY.md) e pertencem ao dono do produto.

Sai da fase quando um registro aprovado por plataforma, no mesmo SHA, cobrir todos os itens do roteiro e o beta estiver instalado por Play Internal e TestFlight. Depois disso arquive as mudanças aceitas em openspec/specs.

## Fase 6

O primeiro exemplo tem três botões e não exercita tempo contínuo, som, vibração nem progresso salvo. Órbita cobre essas lacunas em uma segunda rota, conforme G3 do [GDD](GDD.md).

O que ficou reutilizável: relógio de passo fixo, pausa por AppState, avisos sonoros e táteis, gravação local tolerante a falhas, interruptor acessível e validação de efeitos WAV.

Para começar um produto sem Órbita, siga a seção de reversão em [design](../openspec/changes/add-orbit/design.md).

Sai da fase quando os itens de Órbita do [roteiro](DEVICES.md) passarem nos dois sistemas e o playtest de P3 no [PRD](PRD.md) tiver resultado.
