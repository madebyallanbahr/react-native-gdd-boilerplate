## Purpose

Impedir que arte sem direitos comprovados, sem crédito exigido, fora das regras de loja ou acima do orçamento entre em um jogo derivado do template.

## ADDED Requirements

### Requirement: ART-01 Direitos e procedência
Cada arquivo em assets/game SHALL ter uma entrada no manifesto com autor, cena, licença MIT, CC0-1.0 ou CC-BY-4.0 e procedência datada do tipo generated com gerador versionado, original com fonte editável localizável ou external com URL, prova de licença e sha256. CC-BY-4.0 SHALL incluir atribuição com o autor, alterações e o mesmo crédito em assets/CREDITS.md.

#### Scenario: Asset sem procedência
- **WHEN** uma entrada não tem procedência, tem autor desconhecido ou aponta um gerador inexistente
- **THEN** `pnpm run assets:check` falha citando o arquivo

#### Scenario: CC BY sem crédito
- **WHEN** um asset CC-BY-4.0 não tem atribuição ou ela não aparece em assets/CREDITS.md
- **THEN** a validação falha

#### Scenario: Arquivo externo alterado
- **WHEN** o sha256 de um asset externo diverge e `changes` está vazio
- **THEN** a validação falha

### Requirement: ART-02 Ícones e splash
Ícone, camadas adaptativas, ícone .icon do iOS, splash e favicon referenciados em app.json SHALL ser PNG reais com dimensões, proporção e transparência conforme o guia do Expo 58 e a zona segura de 72 de 108 dp no Android.

#### Scenario: Ícone inválido
- **WHEN** o ícone não é quadrado, tem menos de 1024 px, não é PNG ou tem transparência usada no iOS
- **THEN** a validação falha com o campo de app.json

#### Scenario: Splash pequeno
- **WHEN** a imagem do splash tem largura menor que três vezes `imageWidth` ou fundo opaco
- **THEN** a validação falha

### Requirement: ART-03 Orçamento por cena
Cada cena SHALL declarar limites positivos de bytes em disco e memória estimada, e a soma dos assets da cena SHALL respeitá-los.

#### Scenario: Cena acima do orçamento
- **WHEN** a soma de PNG decodificado e buffers GLB passa do limite de memória
- **THEN** a validação falha e a CI publica a tabela da cena

### Requirement: ART-04 Carga e descarte
O template SHALL oferecer um cache de referência sem engine em que cargas concorrentes compartilham o resultado, a última liberação descarta e falhas não ficam em cache.

#### Scenario: Descarte após a última cena
- **WHEN** duas cenas adquirem beacon.glb e ambas liberam
- **THEN** o modelo é carregado uma vez e descartado uma vez

#### Scenario: Falha de carga
- **WHEN** a carga falha
- **THEN** a promessa rejeita e a próxima aquisição tenta de novo
