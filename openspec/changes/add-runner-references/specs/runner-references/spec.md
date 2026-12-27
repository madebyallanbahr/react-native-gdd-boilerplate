## Purpose

Oferecer repertório e guia para jogos de corrida com portão, pilha e multidão.

## ADDED Requirements

### Requirement: PRO-09 Corrida com escolha
O template SHALL trazer fichas e guia de corrida em que a carga tem uso e o portão é uma escolha, e SHALL marcar como hipótese as medidas não testadas.

#### Scenario: Busca nos dois idiomas
- **WHEN** alguém procura correr com portão, pilha ou humor em português ou inglês
- **THEN** o brief local devolve as mesmas fichas, sem rede

#### Scenario: Imagem sem origem
- **WHEN** a imagem enviada não corresponde a um jogo encontrado
- **THEN** a ficha diz que a origem não foi identificada e cita o mais próximo como outro jogo
