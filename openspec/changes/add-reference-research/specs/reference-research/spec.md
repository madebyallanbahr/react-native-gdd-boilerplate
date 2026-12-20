## Purpose
Complementar REF-01 sem divulgar o pedido.
## ADDED Requirements
### Requirement: REF-02 Consulta híbrida
A CLI SHALL preservar curadoria e pesquisar índices oficiais sem transmitir dados locais.
#### Scenario: Cobertura insuficiente
- **WHEN** faltam termos fortes no brief online
- **THEN** incorpora links relevantes inéditos com origem, data e limites de uso e recalcula o ranking
#### Scenario: Falha e retomada
- **WHEN** a rede falha ou o modo offline está ativo
- **THEN** mantém os resultados locais incluindo cadastros anteriores e indica ausência de evidência quando necessário
