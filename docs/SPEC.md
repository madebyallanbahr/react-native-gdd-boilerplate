# Especificação e fluxo

A cadeia P1 → G1 → SIG-01 → [execução](TASKS.md) separa objetivo, experiência, contrato e evidências. A fonte normativa publicada fica em `openspec/specs/<capacidade>/spec.md`. Até o primeiro arquivo, SIG-01 está no [delta signal](../openspec/changes/add-signal/specs/signal/spec.md). Este documento indexa decisões, sem repetir cenários.

1. Leia PRD, GDD, [fontes](SOURCES.md), `pnpm exec openspec list` e `pnpm exec openspec list --specs`. Resolva decisões novas com grill-me. Registre somente o resultado no documento responsável.
2. Execute `pnpm exec openspec new change add-combo` para uma nova feature. Use `pnpm exec openspec instructions proposal --change add-combo` e repita para specs, design e tasks conforme `pnpm exec openspec status --change add-combo`. Vincule IDs e defina riscos, exclusões e reversão. Em capacidades novas inclua ## Purpose no delta para evitar um placeholder no arquivo. Em MODIFIED copie o requisito completo com seus cenários. Remoções precisam de motivo e migração.
3. Valide com `pnpm run spec`. Revise produto e design antes da implementação. Execute `pnpm exec openspec instructions apply --change add-combo`, implemente por ID, revise o diff e registre evidências em tasks.md da mudança. Quatro artefatos completos indicam planejamento concluído. Confira as caixas de execução separadamente.
4. Após aceite e testes, execute `pnpm exec openspec archive add-combo`. Revise a fusão em specs, atualize os links daqui e de TASKS para o contrato consolidado e o histórico datado em changes/archive. Execute `pnpm run spec` novamente. Corrija regressões por uma nova mudança, preservando o histórico.

[REF-01](../openspec/changes/add-references/specs/references/spec.md) liga P2 e G2 ao laboratório opcional.

[REF-02](../openspec/changes/add-reference-research/specs/reference-research/spec.md) amplia a pesquisa de P2 sem alterar a interação de G2.

[EXP-01 a EXP-05](../openspec/changes/add-experience-quality/specs/experience/spec.md) definem acessibilidade, feedback, responsividade, retomada e sessão offline de G1 sem alterar a regra de SIG-01.

[ART-01 a ART-04](../openspec/changes/add-art-pipeline/specs/art-pipeline/spec.md) definem direitos, imagens de loja, orçamento e descarte de assets sem alterar G1 ou G2.

[DEV-01 a DEV-03](../openspec/changes/add-device-validation/specs/device-validation/spec.md) definem a evidência para aceitar uma build em aparelho. A ordem das fases está em [ROADMAP](ROADMAP.md).

[ORB-01 a ORB-05](../openspec/changes/add-orbit/specs/orbit/spec.md) definem Órbita para P3 e G3. [ART-05](../openspec/changes/add-orbit/specs/art-pipeline/spec.md) estende direitos e orçamento a efeitos sonoros.

[PRO-01 a PRO-06](../openspec/changes/add-production-playbook/specs/production-playbook/spec.md) definem skills de produção, ferramentas de arte e som, captura, níveis gráficos, efeitos e repertório low poly para P4.

[PRO-07 e PRO-08](../openspec/changes/add-casual-references/specs/casual-references/spec.md) definem pesquisa de referência e anúncio e os guias de coleta e boneco palito para P4.

[PRO-09](../openspec/changes/add-runner-references/specs/runner-references/spec.md) define o repertório e o guia de corrida com portão e pilha para P4.

[QUA-01 a QUA-04](../openspec/changes/add-quality-gates/specs/quality-gates/spec.md) definem critérios visuais, origem, portões e bloqueio de produção para P4.
