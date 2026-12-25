## Purpose

Oferecer uma partida curta de tempo, com uma mão, justa em qualquer taxa de quadros e jogável sem visão.

## ADDED Requirements

### Requirement: ORB-01 Partida
Liberar com o sinal dentro da abertura SHALL somar um ponto, mover a abertura para pelo menos um quarto de volta à frente e aumentar a velocidade até um limite. Liberar fora SHALL custar uma de três vidas, e a terceira perda SHALL encerrar. Esperar SHALL não custar vida.

#### Scenario: Acerto
- **WHEN** o jogador libera dentro da abertura
- **THEN** o total sobe em um e a nova abertura não está sob o sinal

#### Scenario: Terceiro erro
- **WHEN** o jogador erra pela terceira vez
- **THEN** a partida encerra com o total e a opção de jogar de novo

#### Scenario: Toque duplo
- **WHEN** um segundo toque chega em menos de 250 ms
- **THEN** ele é ignorado

### Requirement: ORB-02 Tempo e pausa
A simulação SHALL avançar em passos fixos de 1/120 s, recuperar no máximo 100 ms por quadro e reproduzir o mesmo resultado para semente, modo e toques iguais. Sair do primeiro plano SHALL pausar até o jogador continuar.

#### Scenario: Taxas diferentes
- **WHEN** o mesmo tempo passa a 30, 60, 90 ou 120 quadros por segundo
- **THEN** a quantidade de passos difere em no máximo um

#### Scenario: Segundo plano
- **WHEN** o app sai do primeiro plano durante a partida e volta
- **THEN** o sinal está onde parou, a tela mostra Continuar e nenhuma vida foi perdida

### Requirement: ORB-03 Modo assistido
O modo assistido SHALL ser mais lento, ter abertura maior e emitir um aviso por entrada na abertura, com pelo menos 600 ms para liberar na velocidade máxima. O aviso SHALL usar som e vibração, cada um conforme seu ajuste.

#### Scenario: Jogar pelo aviso
- **WHEN** o jogador libera 400 ms após o aviso
- **THEN** o ponto é contado

#### Scenario: Avisos desligados
- **WHEN** o modo assistido está ligado com som e vibração desligados
- **THEN** o menu orienta a ligar um deles

### Requirement: ORB-04 Recordes e ajustes
O aparelho SHALL guardar um recorde por modo, som, vibração e modo assistido. Dados inválidos SHALL voltar ao padrão e falha de gravação SHALL avisar sem impedir a partida.

#### Scenario: Reabrir
- **WHEN** o jogador muda um ajuste, encerra o app e abre de novo
- **THEN** ajustes e recordes permanecem

#### Scenario: Armazenamento indisponível
- **WHEN** ler e gravar falham
- **THEN** a partida termina normalmente e a tela informa que não salvou

### Requirement: ORB-05 Tela
Mostrador e botão Liberar SHALL caber sem rolagem de 320×568 a 768×1024 e em 844×390 com texto no tamanho padrão. O botão SHALL permanecer no lugar durante a partida. Vidas e resultado SHALL ter texto acessível.

#### Scenario: Mensagem longa
- **WHEN** a mensagem passa de uma linha para duas
- **THEN** o botão Liberar não se move
