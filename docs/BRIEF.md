# O que um jogo precisa ter

Guia do que o dono fornece, do que a IA propõe e do que precisa existir em cada etapa. Este arquivo diz o que falta. O conteúdo fica no documento indicado em cada linha.

Para começar, copie o [formulário](templates/BRIEF.md) para `docs/briefs/<id>.md` e responda o mínimo. Pode ser em frases soltas ou áudio transcrito: a IA organiza.

## Quem faz o quê

| Marca | Significado |
| --- | --- |
| **Dono** | Só você sabe ou pode decidir. A IA pergunta e espera |
| **IA** | A IA propõe pronto. Você aprova ou corrige |
| **Prova** | Precisa existir como arquivo, teste, captura ou link |

Uma resposta aceita é um texto, "a IA propõe" ou "não se aplica, porque...". Campo vazio é decisão em aberto.

## Mínimo para começar

Sem estas oito respostas a IA não escreve código nem arte.

| # | Pergunta | Resposta fraca | Resposta útil |
| --- | --- | --- | --- |
| 1 | O que o jogador faz com o dedo, em uma frase? | "Um jogo de fazenda" | "Arrasta o regador e vê cada planta levantar" |
| 2 | O que ele deve sentir? | "Diversão" | "Calma, como arrumar uma gaveta" |
| 3 | Quem joga, onde e por quanto tempo? | "Todo mundo" | "Adulto cansado, no sofá, uma mão, cinco minutos" |
| 4 | Quais três jogos ou imagens lembram isso, e o que você gosta em cada? | Só os nomes | "Deste, a câmera. Deste, o som. Deste, só a cor" |
| 5 | O que não pode ter? | "Nada ruim" | "Sem derrota, sem anúncio, sem texto longo" |
| 6 | Dá para perder? O que acontece? | "Talvez" | "Não. A planta murcha e volta com água" |
| 7 | Ganha dinheiro como? | "Depois vejo" | "Grátis por enquanto, sem compra" |
| 8 | Qual é a menor versão que você jogaria e mostraria a alguém? | "O jogo completo" | "Um canteiro, três plantas, um dia" |

A resposta 7 pode mudar depois, mas anúncio, compra, conta e público infantil mudam a arquitetura e as exigências da loja. Avise cedo.

## Checklist por etapa

Uma etapa começa quando a anterior está completa. As etapas 1 a 4 são os portões de [QUALITY](QUALITY.md).

### 0. Início

- [ ] **Dono** Oito respostas do mínimo
- [ ] **Dono** Aparelho em que vai testar, com modelo
- [ ] **Dono** Quem aprova os portões e onde escreve a aprovação
- [ ] **Prova** Jogo em [games.json](games.json) como `prototype`, com rota

### 1. Conceito

- [ ] **IA** Uma página com mundo, ação principal, o que só existe aqui e o que fica de fora, no [modelo de portões](templates/GATES.md)
- [ ] **IA** Objetivo, público, hipótese e como medir, no [PRD](templates/PRD.md)
- [ ] **IA** Concorrentes vistos na origem e o espaço que ninguém ocupa entre eles
- [ ] **Dono** Aprovação escrita, com link

### 2. Referências

- [ ] **Dono** Imagens de que gosta e de que não gosta, com o motivo
- [ ] **IA** Quadro com link, direitos, aproveitar e evitar
- [ ] **Dono** Aprovação escrita, com link

### 3. Direção de arte e desenho do jogo

- [ ] **IA** [GDD](templates/GDD.md) com câmera, gestos, som, telas e estados
- [ ] **IA** Paleta, luz, traço, letra, movimento e som, com uma tela-alvo no tamanho real
- [ ] **IA** Origem de cada asset e licença, conforme [ART](ART.md)
- [ ] **Prova** Bloco cinza jogável da ação principal, tocado no aparelho do dono
- [ ] **Dono** A ação é boa mesmo sem arte?
- [ ] **Dono** Aprovação escrita, com link

### 4. Fatia vertical

- [ ] **IA** Mudança no OpenSpec com requisito, cenários, erro e retomada, conforme [SPEC](SPEC.md)
- [ ] **Prova** Um trecho completo com arte final, música, efeito, vibração, tutorial, pausa e ajustes
- [ ] **Prova** Fecha e reabre sem perder progresso. Funciona sem rede, sem som e com movimento reduzido
- [ ] **Prova** `pnpm run check`, `pnpm run test:web` e `pnpm run test:native`
- [ ] **Prova** Capturas de todos os estados, revisadas de Q1 a Q7
- [ ] **Prova** Medição no aparelho pelo [roteiro](DEVICES.md)
- [ ] **Dono** Alguém que nunca viu o jogo conseguiu jogar sem ajuda?
- [ ] **Dono** Aprovação escrita, com link

### 5. Produção

- [ ] **IA** Lista de fases, personagens e itens, com o que cada um ensina, varia ou tensiona
- [ ] **IA** Tabela de números: preços, tempos, recompensas e limites
- [ ] **Dono** Quanto conteúdo é suficiente para lançar
- [ ] **Prova** Todo asset como `final` no manifesto e jogo como `production`

### 6. Loja

Conferido nas páginas oficiais em 27/12/2026. As regras mudam: abra os links antes de enviar.

- [ ] **Dono** Contas Apple Developer e Google Play, contratos aceitos e chaves no cofre, conforme [DELIVERY](DELIVERY.md)
- [ ] **Dono** Nome definitivo com até 30 caracteres, livre nas lojas e sem conflito de marca
- [ ] **Dono** Identificador do pacote. No Google Play ele não muda depois de usado
- [ ] **Dono** Página pública de suporte com contato e página pública de [privacidade](https://support.google.com/googleplay/android-developer/answer/9859455). No Google, a privacidade também precisa abrir dentro do jogo e não pode ser PDF
- [ ] **Dono** Idade do público e questionários de classificação. Público infantil tem [regras próprias](https://developer.apple.com/app-store/review/guidelines/)
- [ ] **Dono** Direito de uso de tudo que aparece ou toca
- [ ] **IA** Dados coletados, contando cada SDK, para [App Privacy](https://developer.apple.com/app-store/app-privacy-details/) e [Data safety](https://support.google.com/googleplay/android-developer/answer/10787469). O formulário do Google vale mesmo sem coleta
- [ ] **IA** Descrição, palavras-chave e texto curto
- [ ] **Prova** Capturas do jogo em uso, nos [tamanhos da Apple](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) e do [Google](https://support.google.com/googleplay/android-developer/answer/9866151), que também pede ícone de 512×512 e imagem de 1024×500
- [ ] **Prova** [API alvo do Android](https://support.google.com/googleplay/android-developer/answer/11926878) aceita na data do envio
- [ ] **Prova** Conta Google pessoal criada depois de 13/11/2023: [teste fechado](https://support.google.com/googleplay/android-developer/answer/14151465) com 12 pessoas por 14 dias seguidos. Comece antes do fim da produção
- [ ] **Prova** Com caixa surpresa paga: chances de cada tipo de item mostradas antes da compra

## Como entregar para a IA

| Você tem | Entregue assim |
| --- | --- |
| Imagem | O que gostou nela, e de onde veio. Sem a origem, serve de inspiração e não entra no jogo |
| Vídeo ou anúncio | Link e o segundo que importa |
| Música ou som | Arquivo e licença. Música conhecida serve só para descrever o clima |
| Modelo 3D | Arquivo editável, autor, link e licença |
| Problema | Foto da tela, aparelho e o que você fez antes |
| Opinião | "Está exagerado", "não entendi onde tocar". Não precisa saber a solução |
| Mudança de ideia | O que muda e o que continua valendo |

Senhas, chaves e certificados nunca vão na conversa nem no repositório.

## Regras para a IA

1. Leia `docs/briefs/<id>.md` antes de propor. Se não existir, crie com o que a conversa já respondeu.
2. Mostre só o que falta na etapa atual e pergunte uma coisa por vez, com grill-me. Não apresente a lista inteira.
3. Não invente resposta de **Dono**. Nos itens **IA**, traga uma recomendação pronta e marque como proposta.
4. Não pule etapa para adiantar. Teste descartável pode vir antes, marcado como protótipo.
5. Se o dono pedir para seguir sem um item, registre a decisão e o risco em uma linha. Aprovação de portão não pode ser dispensada pela IA.
6. Marque **Prova** só com arquivo, comando, captura ou link.
