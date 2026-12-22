## 1. EXP-01 Acessibilidade

- [x] 1.1 Rótulos, papéis, dicas e alvos de 48 dp em src/components/pad.tsx e src/app/index.tsx
- [x] 1.2 Foco ao vencer e reiniciar, testado em tests/experience.spec.ts
- [x] 1.3 Redução de movimento pura em src/components/motion.ts, testada em tests/game.test.mjs e tests/experience.spec.ts
- [ ] 1.4 Revisar com TalkBack, VoiceOver e texto a 200% em aparelho conforme docs/QA.md

## 2. EXP-02 Feedback

- [x] 2.1 Feedback derivado da transição em src/game/track.ts com replay em tests/game.test.mjs
- [x] 2.2 Texto, símbolo e borda em src/components/feedback.tsx, verificado em tests/signal.spec.ts e .maestro/signal.yaml

## 3. EXP-03 Responsividade

- [x] 3.1 Seis viewports com snapshots e limites em tests/layout.spec.ts

## 4. EXP-04 Retomada

- [x] 4.1 AppState em src/hooks/use-app-resume.ts, testado por visibilitychange em tests/experience.spec.ts
- [x] 4.2 Fluxo nativo .maestro/resume.yaml no smoke Android e iOS

## 5. EXP-05 Offline e várias partidas

- [x] 5.1 Três partidas offline sem requisição externa em tests/experience.spec.ts
- [x] 5.2 Várias partidas no smoke nativo sem rede em .maestro/signal.yaml
