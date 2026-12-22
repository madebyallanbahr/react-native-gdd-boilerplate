## Purpose

Garantir que o jogo de exemplo seja jogável com toque, teclado e leitores de tela, comunique resultados sem depender da cor, caiba em telas comuns e sobreviva a segundo plano e ausência de rede.

## ADDED Requirements

### Requirement: EXP-01 Acessibilidade
Cada controle SHALL expor papel de botão, nome igual ao texto visível e dica. A sequência SHALL ter um rótulo com a pista e o progresso. Alvos SHALL medir pelo menos 48 dp. A ordem de foco SHALL seguir a ordem visual. Ao vencer o foco SHALL ir para Repetir, e ao reiniciar para o primeiro botão. Com redução de movimento ativa nenhuma animação SHALL ser executada.

#### Scenario: Leitura e foco
- **WHEN** o jogador navega por teclado ou leitor de tela a partir do início
- **THEN** encontra o título, a sequência rotulada e os botões 1, 2 e 3 nessa ordem

#### Scenario: Foco ao vencer
- **WHEN** a sequência é concluída
- **THEN** o foco vai para Repetir e, ao ativá-lo, para o botão 1

#### Scenario: Movimento reduzido
- **WHEN** a preferência de redução de movimento está ativa e o jogador erra
- **THEN** o aviso de erro aparece sem deslocamento ou escala

### Requirement: EXP-02 Feedback de acerto e erro
Cada entrada SHALL produzir feedback derivado da mesma transição de SIG-01, com texto, símbolo e borda distintos para pronto, acerto, erro, vitória e retomada. O feedback SHALL ser anunciado em região viva ou anúncio de acessibilidade.

#### Scenario: Erro explicado
- **WHEN** o jogador toca 2 e depois 3
- **THEN** o progresso volta a zero e a tela informa que a sequência recomeçou

#### Scenario: Entrada após vitória
- **WHEN** chega uma entrada com a sequência completa
- **THEN** estado e feedback permanecem iguais

### Requirement: EXP-03 Responsividade
Início, erro e vitória SHALL caber sem rolagem horizontal e sem controles cortados de 320×568 a 768×1024, incluindo paisagem 844×390, com regressão visual por viewport.

#### Scenario: Tela pequena
- **WHEN** a tela mede 320×568
- **THEN** todos os botões ficam dentro da largura com pelo menos 48 px

#### Scenario: Regressão visual
- **WHEN** um estilo altera a composição em qualquer viewport
- **THEN** a comparação de snapshot falha até a revisão da nova referência

### Requirement: EXP-04 Retomada
Ao voltar do segundo plano com o processo vivo o progresso SHALL permanecer e, com partida em andamento, o feedback SHALL avisar a retomada. Sem salvamento em disco, um novo processo ou recarga SHALL iniciar a partida 1 do zero.

#### Scenario: Retomar no meio
- **WHEN** o jogador acerta 2, vai para o segundo plano e volta
- **THEN** vê 1 de 3, o aviso de retomada e pode concluir com 1 e 3

#### Scenario: Retomar após vencer
- **WHEN** o app volta do segundo plano com a vitória na tela
- **THEN** a vitória e Repetir continuam visíveis sem aviso de retomada

#### Scenario: Processo novo
- **WHEN** o app é recarregado ou reaberto do zero
- **THEN** a partida 1 começa em 0 de 3

### Requirement: EXP-05 Sessão offline e várias partidas
O jogo SHALL funcionar sem rede após carregado e SHALL suportar partidas consecutivas, cada uma começando em zero e incrementando o número da partida. O replay das entradas ordenadas SHALL reproduzir o mesmo estado.

#### Scenario: Três partidas offline
- **WHEN** a rede cai e o jogador erra, vence e repete três vezes
- **THEN** não há requisição externa nem erro e a partida 4 começa em 0 de 3

#### Scenario: Replay
- **WHEN** a mesma lista de entradas, reinícios e retomadas é reproduzida
- **THEN** o estado final é idêntico
