## Purpose
Validar decisões de G2 offline.
## ADDED Requirements
### Requirement: REF-01 Evidência local e interação
A ferramenta SHALL explicar a seleção limitada com direitos e o exemplo SHALL testar o salto.
#### Scenario: Consulta
- **WHEN** há correspondência
- **THEN** exporta motivos e fontes em Markdown ou JSON
#### Scenario: Lacuna
- **WHEN** nenhuma referência combina
- **THEN** informa a lacuna sem inventar fontes
#### Scenario: Retomada
- **WHEN** ocorre salto inválido ou a aba fica oculta
- **THEN** conserva posição em memória até reiniciar ou recarregar
