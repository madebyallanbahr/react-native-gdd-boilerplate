## Purpose

Montar uma melodia curta em laço, com um toque, e dar cor a uma cena de papel a cada nota.

## ADDED Requirements

### Requirement: CAI-01 Encaixar notas
Um toque em qualquer lugar da tela, no instante em que encosta, SHALL encaixar uma nota quando o anel cobre um furo vazio do trilho atual, em qualquer ordem.

#### Scenario: Ordem livre
- **WHEN** o jogador toca com o anel sobre qualquer furo vazio
- **THEN** o pino entra naquele furo e a nota soa

### Requirement: CAI-02 Melodia em laço
Cada nota encaixada SHALL soar uma vez por passagem do braço, sem repetir na passagem em que foi tocada.

#### Scenario: Toque adiantado
- **WHEN** o toque vale antes de o anel chegar ao centro do furo
- **THEN** a nota soa no toque e volta a soar só na passagem seguinte

#### Scenario: Som antecipado
- **WHEN** o aparelho demora para começar a tocar uma nota já encaixada
- **THEN** o pedido sai antes, até 200 ms, e cada passagem soa uma vez

### Requirement: CAI-03 Erro
Tocar fora de um furo SHALL soar abafado, soltar o último pino e gastar uma volta de corda. Tocar sobre uma nota já encaixada SHALL não ter efeito.

#### Scenario: Fora do furo
- **WHEN** o jogador toca entre dois furos com notas encaixadas
- **THEN** o último pino salta e a corda perde uma volta

### Requirement: CAI-04 Corda
Cada volta do braço SHALL gastar uma volta de corda. Sem corda a fase SHALL recomeçar na hora. A fase 1 e o modo assistido SHALL não ter limite.

#### Scenario: Corda acaba
- **WHEN** a última volta termina com furos vazios
- **THEN** a mesma fase recomeça vazia, sem tela intermediária

### Requirement: CAI-05 Dois trilhos
Na fase 3 o braço SHALL alternar entre o trilho externo e o interno a cada volta.

#### Scenario: Troca
- **WHEN** o braço completa uma volta na fase 3
- **THEN** o anel passa ao outro trilho e só os furos dele valem

### Requirement: CAI-06 Disco completo
Com todos os furos preenchidos o disco SHALL tocar a melodia inteira do início e seguir para a próxima fase.

#### Scenario: Última nota
- **WHEN** o jogador encaixa a última nota da fase 1 ou 2
- **THEN** a melodia toca uma vez, sem aceitar toques, e a fase seguinte começa

### Requirement: CAI-07 Tempo e pausa
A simulação SHALL usar o relógio de passo fixo do projeto e reproduzir a mesma partida para os mesmos toques. Sair do primeiro plano SHALL pausar até o jogador continuar.

#### Scenario: Segundo plano
- **WHEN** o app sai do primeiro plano e volta
- **THEN** nada tocou, a pausa está aberta e Continuar retoma de onde parou

### Requirement: CAI-08 Modo assistido
O modo assistido SHALL girar mais devagar, ter alvo maior, corda sem fim e avisar por som e vibração quando o anel entra em um furo vazio, com pelo menos 550 ms para reagir.

#### Scenario: Jogar pelo aviso
- **WHEN** o jogador toca 400 ms após o aviso
- **THEN** a nota é encaixada

### Requirement: CAI-09 Tela
Durante a música a tela SHALL mostrar só o palco, o disco e a pausa, sem cortes de 320×568 a 768×1024 e em 844×390. O botão de toque SHALL informar fase, notas e corda ao leitor de tela.

#### Scenario: Leitor de tela
- **WHEN** o leitor foca a área de toque
- **THEN** ele fala a fase, as notas encaixadas e as voltas de corda restantes

### Requirement: CAI-10 Cena de papel
Cada nota encaixada SHALL colorir uma peça da cena e soltar o pino SHALL tirar a cor. Na fase 1 a janela acende, na 2 a raposa dança e na 3 o vento leva o chapéu. Nenhuma peça de chão SHALL ter a base acima do chão, parada ou em movimento. Com redução de movimento as peças SHALL mudar só de cor.

#### Scenario: Troca de cena
- **WHEN** a melodia da fase 1 termina com movimento permitido
- **THEN** a íris fecha sobre a cena antiga, abre na nova e só a nova permanece

#### Scenario: Redução de movimento
- **WHEN** a melodia da fase 1 termina com redução de movimento
- **THEN** a cena nova aparece direto, sem íris
