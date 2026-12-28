## Purpose

Definir o que o dono fornece, o que a IA propõe e o que precisa existir em cada etapa de um jogo.

## ADDED Requirements

### Requirement: PRO-10 Brief e checklist por etapa
O template SHALL listar as respostas mínimas para começar um jogo e os itens de cada etapa com responsável, e SHALL orientar a IA a não inventar resposta que cabe ao dono.

#### Scenario: Jogo novo sem respostas
- **WHEN** alguém pede um jogo novo e falta uma resposta do mínimo
- **THEN** a IA pergunta uma por vez e não escreve código nem arte antes de resolver

#### Scenario: Guia desatualizado
- **WHEN** um item do checklist perde o responsável, o formulário perde uma pergunta ou um arquivo citado some
- **THEN** `pnpm run check` falha
