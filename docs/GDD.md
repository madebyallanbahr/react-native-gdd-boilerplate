# Design

G1 a G3 são exemplos técnicos. Não são jogos de produção nem referência visual, conforme [QUALITY](QUALITY.md).

## G1

Para [P1](PRD.md), o jogador transmite um sinal. A pista fica visível para reduzir a carga de memória. Um toque representa um turno. A barra e o contador mostram avanço sem depender só da cor. Cada toque devolve texto e símbolo de acerto, erro ou vitória, sem depender só da cor. O desafio é precisão, sem pressão de tempo. Não há recursos consumíveis. Ao voltar do segundo plano o estado em memória permanece enquanto o processo existir e a tela avisa a retomada. Repetir abre a partida seguinte com o número visível. Para regras exatas consulte [SIG-01](SPEC.md) e [EXP](SPEC.md).

## G2

Para P2, experimentar o salto do cavalo até f3 a partir de b1. Selecionar revela destinos, erro preserva posição, chegada encerra e reinício restaura. Sem adversário ou persistência em disco.

## G3

Para [P3](PRD.md), um sinal gira em um mostrador e o jogador o libera quando cruza a abertura. Acertar soma um ponto, move a abertura e acelera até um limite. Errar custa uma de três vidas e a partida segue. O terceiro erro encerra. Esperar não custa nada, então cada volta é uma nova chance.

O botão ocupa a largura e fica ao alcance do polegar. O toque vale ao encostar, não ao soltar. Um segundo toque em 250 ms é ignorado. Sair do aplicativo pausa e só o jogador retoma.

O modo assistido gira mais devagar, abre mais e avisa por som e vibração quando o sinal entra na abertura. Quem não vê a tela joga liberando ao perceber o aviso. O recorde é separado para que a comparação seja justa. Som e vibração desligam individualmente. O aparelho guarda recordes e ajustes, nunca uma partida em andamento.

O mostrador usa traços e dois marcos na abertura, sem depender de cor. O movimento do sinal é a própria mecânica e permanece com redução de movimento ativa. Não há outra animação. Regras exatas em [ORB](SPEC.md).
