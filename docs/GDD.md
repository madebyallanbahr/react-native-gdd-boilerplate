# Design

## G1

Para [P1](PRD.md), o jogador transmite um sinal. A pista fica visível para reduzir a carga de memória. Um toque representa um turno. A barra e o contador mostram avanço sem depender só da cor. O desafio é precisão, sem pressão de tempo. Não há recursos consumíveis. Ao voltar do segundo plano o estado em memória permanece enquanto o processo existir. Para regras exatas consulte [SIG-01](SPEC.md).

## G2

Para P2, experimentar o salto do cavalo até f3 a partir de b1. Selecionar revela destinos, erro preserva posição, chegada encerra e reinício restaura. Sem adversário ou persistência em disco.
