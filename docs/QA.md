# Evidência por mudança

- `pnpm run check` verifica lint, tipos, replay, arquivos e contratos. Teste também entradas consecutivas, transições inválidas e estado terminal ao expandir o jogo.
- `pnpm run test:web` exporta o site e compara início e vitória em Chromium Linux 390×844. Inspecione diferenças em test-results. Para uma mudança intencional, use Ubuntu 24.04, `pnpm run web:build` e `pnpm exec playwright test --update-snapshots`. Revise PNGs, execute de novo sem atualização e versione a alteração.
- `pnpm run test:native` exporta bytecode Hermes e limita a soma a 3 MiB por plataforma. É um indicador de tamanho. Não mede FPS, memória nem instalação.

## Smoke nativo SIG-01

Defina expo.android.package e expo.ios.bundleIdentifier únicos no app.json do jogo. Em ambiente com Android SDK ou macOS com Xcode, instale uma build local com `pnpm exec expo run:android --variant release` ou `pnpm exec expo run:ios --configuration Release`. Com um único alvo conectado e Maestro disponível, use `maestro test -e APP_ID=com.exemplo.jogo .maestro/signal.yaml` substituindo o ID. Alternativamente exporte APP_ID e use `pnpm run smoke`. Guarde signal-win.png por alvo.

Repita sem rede, mande para segundo plano após o primeiro toque e retome. Confira contador, retorno, nova partida, safe areas, texto a 200%, foco e leitura por TalkBack e VoiceOver. Verifique alvos de pelo menos 48 dp, contraste de texto normal de 4,5:1, feedback além da cor e redução de movimento quando aplicável.

Em hardware de entrada, rode cinco minutos de partidas em release com Android Studio Profiler ou Instruments. Registre modelo, SO, SHA, p95 do tempo de quadro, memória inicial e final após repouso e temperatura. Para 60 Hz investigue p95 acima de 16,7 ms, crescimento persistente ou queda térmica antes do aceite. Anexe perfil, reprodução e comparação com a base. Sem dispositivo, deixe a tarefa aberta.

## REF-02

Linux, Node 22.23.2, 2026-12-20. Passaram `pnpm run check`, `pnpm run test:web` e `pnpm run test:native`. Smoke em pastas temporárias com `research canvas`, `research haptics` e `research accessibility` encontrou títulos de MDN, Expo e React Native. A CI simula as respostas sem rede. Não houve teste em aparelho nem validação manual de todas as páginas externas. A CLI não altera o app.
