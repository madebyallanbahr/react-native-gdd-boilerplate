## ADDED Requirements

### Requirement: ART-05 Efeitos sonoros
Arquivos WAV em assets/game SHALL seguir os mesmos direitos, procedência e orçamento por cena dos demais assets, em PCM de 16 bits mono ou estéreo com até 3 segundos.

#### Scenario: Áudio fora do perfil
- **WHEN** um arquivo .wav é outro formato renomeado, está truncado ou passa de 3 segundos
- **THEN** `pnpm run assets:check` falha citando o arquivo
