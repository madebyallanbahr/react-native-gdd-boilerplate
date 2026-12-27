## Purpose

Orientar e apoiar com ferramentas a produção de jogos do template, do cenário ao teste no celular do dono.

## ADDED Requirements

### Requirement: PRO-01 Skills de produção
O template SHALL ter uma skill para cenário, modelagem, renderização, efeitos, som, interação e teste com o dono, e AGENTS.md SHALL dizer quando usar cada uma.

#### Scenario: Skill quebrada
- **WHEN** uma skill perde a descrição, o atalho em .claude/skills ou aponta para arquivo que não existe
- **THEN** `pnpm run check` falha citando a skill

### Requirement: PRO-02 Ferramentas de arte e som
O template SHALL trazer ferramentas versionadas que produzem modelo, textura, reflexo e som dentro dos limites de docs/ART.md, e SHALL registrar a origem do que baixam.

#### Scenario: Efeito baixo demais
- **WHEN** um WAV tem média abaixo de -26 dB
- **THEN** `pnpm run assets:check` falha com o valor medido

#### Scenario: Acervo externo
- **WHEN** um arquivo é baixado
- **THEN** o endereço é o do acervo, a soma confere e licença, autor e tamanho real ficam gravados ao lado

### Requirement: PRO-03 Captura e celular
O template SHALL capturar os estados declarados do jogo em vários tamanhos e SHALL abrir o QR somente depois de conferir que o endereço público entrega o código.

#### Scenario: Estado que não abre
- **WHEN** o elemento esperado não aparece ou a página tem erro
- **THEN** a captura falha citando estado e tamanho

#### Scenario: Porta de outro projeto
- **WHEN** o servidor da porta pertence a outra pasta
- **THEN** nenhum QR é gerado

### Requirement: PRO-04 Níveis gráficos
O template SHALL oferecer três níveis gráficos, SHALL sugerir um pelo aparelho e SHALL descer um nível quando muitos quadros passam do alvo, sem subir sozinho.

#### Scenario: Aparelho lento
- **WHEN** mais de um em cada dez quadros recentes passa de 1,6 vez o alvo
- **THEN** o nível desce uma vez e a contagem recomeça

#### Scenario: Volta do segundo plano
- **WHEN** um quadro demora mais de 250 ms
- **THEN** ele não conta como lento

### Requirement: PRO-05 Efeitos no modelo
O template SHALL oferecer contorno, cartum, facetado, luz de borda, dissolver e faísca aplicados à peça, sem filtro de tela inteira, e SHALL mostrar o custo de cada um em chamadas de desenho.

#### Scenario: Shader incompatível
- **WHEN** a versão do three muda o trecho que um efeito altera
- **THEN** o efeito falha citando o trecho ausente

#### Scenario: Nível baixo ou movimento reduzido
- **WHEN** o jogador usa nível gráfico baixo ou movimento reduzido
- **THEN** a skill orienta manter fixo o contorno da peça interativa e trocar o resto por mudança direta

### Requirement: PRO-06 Repertório low poly e cartum
O template SHALL trazer kit e guia low poly e fichas pesquisáveis em português e inglês, com observação feita na origem, direitos e hipótese separados.

#### Scenario: Busca por estilo
- **WHEN** alguém pede referência low poly, com contorno ou com névoa
- **THEN** o brief local devolve as mesmas fichas nos dois idiomas, sem rede

#### Scenario: Dado de negócio
- **WHEN** a ficha cita instalações, anúncios ou compras
- **THEN** ela informa data e origem e não afirma receita ou lucro
