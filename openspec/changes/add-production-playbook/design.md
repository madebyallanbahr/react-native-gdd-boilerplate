## Context

O template não impõe engine 3D, e isso continua. A experiência com luz gravada, three.js e expo-gl veio de um jogo real, ainda sem medição em aparelho.

## Goals / Non-Goals

Encurtar o caminho da ideia até o dono jogar, com menos retrabalho. Não garantir beleza nem desempenho por script.

## Decisions

- **Uma skill por assunto.** O agente lê só o que precisa. Uma skill única passaria de quatro mil palavras.
- **Sintoma e causa.** Cada tabela vem de erro que aconteceu. Regra que uma ferramenta confere foi para a ferramenta.
- **Código da cena dentro da skill.** Fica fora do aplicativo de quem não usa 3D. scripts/art/view.mjs executa esse mesmo código, então ele não envelhece sem ninguém notar.
- **three só no desenvolvimento.** Serve a reflexos e visualização. O jogo que escolher three o promove a dependência.
- **Nível gráfico só desce.** Subir e descer durante a partida muda a imagem à vista do jogador.
- **Média, não pico, para o som.** Efeitos com o mesmo pico tinham 14 dB de diferença.

## Risks / Trade-offs

- Limites dos níveis gráficos são hipóteses até haver medição (docs/DEVICES.md).
- O Blender não roda na CI. O kit foi exercitado localmente.
- O custo dos efeitos foi contado em chamadas, não medido em aparelho.
- As skills não foram testadas com agentes independentes, só pela execução das ferramentas e dos links.

## Migration Plan

Jogo existente copia .agents/skills, .claude/skills, scripts e tests/production.test.mjs, e corrige WAV reprovado.

## Open Questions

- Quais valores dos níveis gráficos se confirmam em aparelho?
