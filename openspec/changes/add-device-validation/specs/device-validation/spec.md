## Purpose

Definir a evidência necessária para aceitar uma build em telefones, separando o que a CI prova do que exige uma pessoa.

## ADDED Requirements

### Requirement: DEV-01 Texto ampliado
O jogo SHALL permitir errar, vencer e repetir com o texto do sistema a cerca de 200% em Android e iOS, com todos os controles alcançáveis por rolagem vertical.

#### Scenario: Partida ampliada
- **WHEN** o smoke abre a build com texto ampliado e joga 3, 2, 1 e 3 a partir do início
- **THEN** erro e vitória são alcançados e Repetir inicia a partida 2

#### Scenario: Ajuste não aplicado
- **WHEN** o sistema não confirma o tamanho de texto pedido
- **THEN** o smoke falha antes de jogar

### Requirement: DEV-02 Contraste
Todo texto visível SHALL ter contraste de pelo menos 4,5:1, ou 3:1 a partir de 24 px ou de 18,66 px em negrito, em início, acerto, erro e vitória.

#### Scenario: Texto ilegível
- **WHEN** uma cor de texto fica abaixo do mínimo em qualquer estado
- **THEN** o teste web falha citando texto e razão

### Requirement: DEV-03 Aceite em aparelho
Uma build SHALL ser aceita somente com um registro por plataforma no mesmo SHA e todos os itens de docs/DEVICES.md como passou.

#### Scenario: Item não executado
- **WHEN** um item está sem execução ou falhou
- **THEN** a build não é aceita e a tarefa permanece aberta
