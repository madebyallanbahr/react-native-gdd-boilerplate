## Purpose

Orientar a pesquisa de referências e oferecer repertório de jogos casuais de coleta com boneco palito.

## ADDED Requirements

### Requirement: PRO-07 Pesquisa de referência e anúncio
O template SHALL orientar a pesquisa de jogos e anúncios separando observado, relatado e hipótese, e SHALL registrar o que o anúncio promete e o que o jogo entrega.

#### Scenario: Busca nos dois idiomas
- **WHEN** alguém procura palito, coleta ou anúncio em português ou inglês
- **THEN** o brief local devolve as mesmas fichas, sem rede

#### Scenario: Anúncio não assistido
- **WHEN** a fonte é só texto
- **THEN** a ficha marca o conteúdo como relatado e não descreve imagem como observada

### Requirement: PRO-08 Coleta com boneco palito
O template SHALL trazer guia do ciclo de coletar, empilhar e construir e guia de personagem sem rosto, e SHALL marcar como hipótese as medidas não testadas.

#### Scenario: Ficha citada
- **WHEN** um guia aponta para uma ficha de referência
- **THEN** a ficha existe em references e `pnpm run check` falha se ela sumir
