## Purpose

Garantir que nenhum jogo seja marcado como produção sem aprovação registrada do dono e sem arte final de origem conhecida, e definir os critérios da revisão visual humana.

## ADDED Requirements

### Requirement: QUA-01 Critérios visuais em um só lugar
docs/QUALITY.md SHALL ser a única fonte de critérios de aprovação, reprovação e sinais de slop, e a revisão visual SHALL usar capturas reais.

#### Scenario: Revisão com captura
- **WHEN** uma tela é revisada com captura
- **THEN** o parecer cita captura, região e resultado para cada critério Q1 a Q7

#### Scenario: Revisão sem captura
- **WHEN** só há descrição em texto
- **THEN** o item fica pendente e não é aprovado

### Requirement: QUA-02 Protótipo e final
Cada entrada do manifesto SHALL declarar `stage` prototype ou final, e cada imagem usada em app.json SHALL ter uma entrada. Uma entrada final SHALL NOT vir de script e SHALL ter licença conferida se for externa. Imagem de IA SHALL ser final somente com exceção registrada do dono.

#### Scenario: Script como final
- **WHEN** uma entrada `generated` tem `stage` final
- **THEN** `pnpm run assets:check` falha citando o arquivo

#### Scenario: IA sem exceção
- **WHEN** uma entrada `ai` final não tem aprovação do dono com data e link
- **THEN** a validação falha

#### Scenario: Estágio ausente
- **WHEN** uma entrada não declara `stage` ou uma imagem de app.json não está no manifesto
- **THEN** a validação falha

### Requirement: QUA-03 Portões do dono
Cada jogo SHALL registrar conceito, quadro de referências, direção de arte e fatia vertical nesta ordem, cada um com o dono, data válida e link próprio.

#### Scenario: Registro incompleto
- **WHEN** um portão tem outra pessoa, data inválida ou futura, link ausente ou repetido, ou ordem trocada
- **THEN** `pnpm run games:check` falha citando jogo e portão

### Requirement: QUA-04 Bloqueio de produção
Toda rota SHALL pertencer a um jogo registrado. Um jogo production SHALL ter os quatro portões e usar somente assets finais do manifesto, incluindo ícone e splash.

#### Scenario: Produção completa
- **WHEN** os quatro registros são válidos e todos os assets alcançados são finais
- **THEN** a validação passa

#### Scenario: Asset indevido
- **WHEN** uma rota de produção alcança asset de protótipo, fora do manifesto, remoto, embutido ou por carga dinâmica
- **THEN** a validação falha citando o arquivo

#### Scenario: Exemplo técnico
- **WHEN** Sinal e Órbita estão como example
- **THEN** a validação passa sem portões e com assets de protótipo
