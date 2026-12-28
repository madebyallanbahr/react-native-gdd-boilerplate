# Jogos mobile com Expo 58

Template React Native 0.88, Expo Router e TypeScript. A rota inicial demonstra uma partida offline por turnos. A rota /orbita é um jogo de tempo com som, vibração e recorde salvo. Para trocar o exemplo, substitua a regra em `src/game`, componha a tela em `src/app` e atualize os testes e documentos do exemplo na mesma mudança. Os helpers de tema continuam disponíveis.

Use Node 22.23.2 e pnpm 12.9.1 (via Corepack ou instalação local). Após clonar, execute na raiz:

```sh
pnpm install --frozen-lockfile
pnpm start
```

O `pnpm start` abre um túnel do Expo. Com o celular conectado à internet, leia o QR code no Expo Go (Android) ou na Câmera (iOS). O endereço do túnel é público. Compartilhe o link apenas com pessoas de confiança e encerre o servidor com Ctrl+C ao terminar. Se o celular e o computador estiverem na mesma rede, use `pnpm run start:lan` para conectar sem túnel.

Use `pnpm run web`, `pnpm run android` ou `pnpm run ios` para abrir o alvo configurado. Para validar:

```sh
pnpm run check
pnpm exec playwright install --with-deps chromium --only-shell
pnpm run test:web
pnpm run test:native
```

Comece por [produto](docs/PRD.md), [design](docs/GDD.md), [fluxo OpenSpec](docs/SPEC.md), [tarefas](docs/TASKS.md) e [fases](docs/ROADMAP.md). Consulte [agentes](AGENTS.md), [padrão de qualidade](docs/QUALITY.md), [arte e licenças](docs/ART.md), [QA e smoke real](docs/QA.md) e [fontes](docs/SOURCES.md). Use [modelos](docs/templates) ao iniciar outro jogo.

## Produzir um jogo

As skills em [.agents/skills](.agents/skills) cobrem o caminho inteiro. Antes, responda as oito perguntas do [brief](docs/BRIEF.md), que também traz o checklist de cada etapa. Peça pelo assunto ou siga a ordem:

1. game-references, grill-me e [GDD](docs/templates/GDD.md): o que já existe, ideia, câmera, tabela de gestos e tabela de som.
2. game-level: planta e bloco cinza jogável.
3. game-modeling, game-rendering e game-effects: uma peça e um cenário finais, com luz gravada, contorno no que se toca e níveis gráficos.
4. game-interaction e game-audio: gesto, tutorial, menu, música e efeito na mesma fatia.
5. game-playtest: `pnpm run capture`, `pnpm start` e `pnpm run phone`. O dono joga e responde uma pergunta.

As ferramentas de arte e som estão em [ART](docs/ART.md).

## Entrega

Consulte o [bootstrap e a auditoria de entrega](docs/DELIVERY.md).

A CI Mobile quality verifica PRs para main e pushes em main. Exija quality, web, bundles e os dois jobs smoke na proteção da branch. Em PRs, commitlint verifica os commits. Para testar localmente use `pnpm exec commitlint --from origin/main --to HEAD`. Preserve o formato também no squash.

Use `fix(game): corrigir reinício` para patch, `feat(game): incluir combo` para minor e `feat(api)!: alterar formato de replay` com rodapé `BREAKING CHANGE: ...` para major. Mantenha a versão inicial do manifesto coerente com o aplicativo ao reutilizar o template.

Com autorização de publicação, execute Release Please manualmente em main após CI verde e smoke aprovado. A primeira execução pode abrir uma PR de versão com CHANGELOG, package.json e expo.version. Permita criação de PRs pelo Actions nas configurações do repositório. Eventos criados com GITHUB_TOKEN podem não iniciar a CI. Confirme os checks e, se necessário, faça um push humano de revisão na PR antes do merge. Confira os três números de versão, notas e migração. Após merge, uma nova execução pode criar tag e GitHub Release. O fluxo Store beta exige uma GitHub Release do mesmo SHA. Siga o runbook de entrega antes de habilitar os ambientes.

## Referências de jogos

[Busca offline, briefs portáteis e laboratório de xadrez](docs/REFERENCES.md) com Node 22, fora das rotas do aplicativo.
