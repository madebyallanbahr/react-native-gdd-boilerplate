## Context

SIG-01 tem um estado inteiro e uma regra pura. O feedback, a rodada e a retomada precisam continuar fora do relógio para manter o replay. Nenhuma dependência nova cabe no orçamento Hermes de 3 MiB.

## Goals / Non-Goals

Objetivos: feedback multimodal, foco previsível, redução de movimento, retomada visível e testes automatizados em web e nativo. Fora do escopo: salvamento em disco, ajuste de fonte do sistema no navegador, perfil de memória e leitura real por VoiceOver e TalkBack, que continuam manuais em docs/QA.md.

## Decisions

- `play`, `restart`, `resume` e `replay` em src/game/track.ts produzem `Turn` com passo, rodada e feedback. A UI só renderiza.
- O texto do feedback vem de `describe`. O símbolo é oculto do leitor para evitar leitura dupla.
- `motion` é puro e retorna lista vazia com redução ativa. A animação usa Animated do React Native, já presente no bundle, em vez de Reanimated.
- AppState ativa `resume` uma vez por transição para ativo. Na web o AppState segue visibilitychange, o que permite testar em Playwright.
- O foco usa `focus()` na web e `sendAccessibilityEvent(..., 'focus')` no nativo. iOS recebe `announceForAccessibility`. Android e web usam região viva.
- Playwright usa reducedMotion reduce por padrão para snapshots estáveis. Um teste dedicado cobre o caminho com movimento.
- Seis viewports em tests/layout.spec.ts, um teste por viewport, PNGs gerados em Ubuntu 24.04.

## Risks / Trade-offs

- Snapshots dependem de fontes do Ubuntu 24.04. Atualize somente nesse ambiente.
- Maestro corresponde texto por regex. Rótulos de acessibilidade em nativo podem diferir do web. Os fluxos usam trechos curtos.
- O aviso de retomada pode repetir após várias idas ao segundo plano. O texto é curto e idempotente.

## Migration Plan

Jogos derivados substituem `route` e textos de `describe`, mantendo `Turn`. Para reverter, volte para `advance` em src/app/index.tsx e remova os specs EXP.

## Open Questions

Validar com usuários reais de TalkBack e VoiceOver se o anúncio do feedback deve incluir o progresso.
