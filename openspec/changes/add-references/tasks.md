## 1. REF-01
- [x] 1.1 Testar busca e exportação
- [x] 1.2 Revisar interação e acessibilidade web
- [ ] 1.3 Validar em dispositivo

Linux, Node 22.23.2, 2026-12-20. `pnpm run check` passou em lint, tipos, três testes, assets e dois contratos. `pnpm run test:web` passou em SIG-01 e REF-01 no Chromium 390×844. Seleção inspecionada com teclado, pontos e destaque visíveis. Toque offline cobriu erro, vitória, reinício e derrota. `pnpm run test:native` passou no aplicativo padrão com 2865988 bytes Android e 2490240 iOS. O HTML não integra os bundles. Faltam aparelho físico, leitores de tela, ampliação e perfil conforme docs/QA.md.
