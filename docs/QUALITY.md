# Padrão de qualidade

Vale para todo jogo, atual e futuro. O alvo é arte refinada, level design limpo, moderno e conciso, e nada com cara de AI slop. Na dúvida, reprova.

Três decisões distintas:

- A CI confere registros, origem e uso de assets. Ela não julga beleza.
- A revisão visual aplica os critérios abaixo a capturas reais do jogo rodando.
- O dono aprova cada portão.

CI verde não quer dizer arte aprovada.

## Critérios

Todo achado cita captura, região e critério. Sem captura, o item fica pendente e não passa.

| Critério | Aprova | Reprova |
| --- | --- | --- |
| Q1 Ideia e mundo | Sem o título, ainda se reconhecem o jogo, o lugar e a ação. Uma frase explica por que as formas são essas | Trocar o texto faz a tela servir a outro jogo ou aplicativo |
| Q2 Coerência | Lado a lado, as peças têm a mesma luz, traço, perspectiva, escala, paleta, textura e raio de canto | Uma peça parece vir de outro pacote, ou o estilo muda entre telas sem motivo |
| Q3 Leitura | A 25% do tamanho e em cinza, ainda se acham o jogador, o objetivo e o próximo toque. O jogo domina o placar | O fundo compete com a ação, ou algo essencial só aparece por cor ou em tela grande |
| Q4 Level design | Cada elemento tem função dita em uma frase. Cada fase ensina, varia ou tensiona uma coisa, e isso está anotado | Obstáculo ou enfeite que pode sair sem mudar jogo, leitura ou clima. Fase que só repete a anterior |
| Q5 Tipografia | Fonte escolhida para este mundo, poucos tamanhos, texto curto. Acentos e números conferidos | Fonte padrão sem decisão registrada, texto cortado, parágrafo onde cabia uma palavra |
| Q6 Movimento e som | Cada animação e som responde a uma ação ou estado, com ritmo próprio do jogo. Funciona com redução de movimento e sem som | Tudo pulsa ou flutua, a mesma curva serve a tudo, som genérico ou fora do tempo |
| Q7 Acabamento | Bordas limpas em 1x e 3x, sem halo nem recorte torto. Alinhamento medido. Todos os estados desenhados: normal, toque, foco, inativo, erro, vitória, pausa e vazio | Serrilhado, sobra de fundo, peça esticada, desalinho, estado que faltou |

Contraste, alvos de toque e texto ampliado seguem [QA](QA.md).

## Sinais de slop

Um só sinal reprova a tela até ser corrigido ou justificado por função no jogo:

- gradiente roxo ou azul genérico;
- brilho, desfoque ou vidro sem função;
- cards, botões e ícones padrão de aplicativo no lugar do mundo do jogo;
- emoji como ícone;
- mistura de estilos ou de pacotes;
- anatomia, objeto ou perspectiva deformados;
- texto deformado ou ilegível dentro da imagem;
- detalhe que não se explica de perto, como engrenagem que não encaixa;
- simetria, partículas ou textura para encher espaço vazio;
- texto inflado, slogan ou explicação do óbvio;
- placeholder, forma provisória ou texto de teste na entrega.

## Origem dos assets

Ordem de preferência:

1. Arte feita por artista para o jogo, com fonte editável e direito registrado.
2. Acervo reconhecido, com autor identificado. Confira a licença de cada peça na página dela, não só a do site. Ajuste as peças para cumprir Q2.

Forma gerada por script serve só a protótipo. Imagem gerada por IA não entra como arte final, mesmo retocada ou vinda de acervo. A exceção exige aprovação explícita do dono para aquela peça. Registre toda peça com parte feita por IA como `ai`.

Campos e licenças aceitas ficam em [ART](ART.md).

## Portões

Cada jogo passa por quatro portões, nesta ordem. O próximo só começa depois da aprovação do anterior.

| Portão | O que o dono vê | O que decide |
| --- | --- | --- |
| `concept` conceito | Ideia, mundo, ação principal e o que torna o jogo próprio, em uma página | Q1 |
| `references` quadro de referências | Imagens inspecionadas na origem, com link, direitos, o que aproveitar e o que evitar | Q1 e Q2 |
| `artDirection` direção de arte | Regras de luz, traço, paleta, tipo, movimento e som, mais uma tela-alvo no tamanho real | Q1 a Q3, Q5 e Q6 |
| `verticalSlice` fatia vertical | Um trecho jogável com assets finais, todos os estados e capturas em aparelho ou simulador | Q1 a Q7 |

Produza o restante das fases só depois da fatia vertical. Use o [modelo](templates/GATES.md).

### Registro

O dono aprova por escrito, de preferência em um comentário na issue ou PR do jogo. Depois registre em [games.json](games.json) quem, data e link:

```json
"concept": { "by": "madebyallanbahr", "date": "2026-12-25", "link": "https://github.com/..." }
```

Cada portão tem o próprio link. Agente não aprova, não presume e não registra aprovação sem o texto do dono. Se a arte mudar de direção, apague os registros afetados e peça nova aprovação.

### Estado do jogo

- `example`: demonstra a técnica do template. Sinal e Órbita estão aqui e não servem de referência visual.
- `prototype`: jogo em construção.
- `production`: jogo pronto para o público. Exige tudo desta página. Marque antes de distribuir ao público.

## O que a CI bloqueia

`pnpm run games:check` falha quando:

- uma rota de src/app não pertence a nenhum jogo em games.json;
- o estado é desconhecido, ou um portão foi registrado fora de ordem, sem o dono, sem data válida ou sem link;
- um jogo `production` não tem os quatro registros;
- um jogo `production` usa asset de protótipo ou fora do manifesto. Conta o que as rotas importam, em todas as plataformas, e também ícone e splash;
- um jogo `production` usa imagem, som ou fonte por URL ou embutido no código, ou carga dinâmica que impede a conferência.

`pnpm run assets:check` falha quando um asset não diz se é protótipo ou final, quando um final veio de script, quando um final de IA não tem exceção do dono e quando um final externo não tem a licença conferida.

## O que a CI não vê

Confira na revisão:

- se a arte é boa e se cumpre Q1 a Q7;
- se o link prova mesmo a aprovação do dono, já que a CI não abre links;
- se a origem declarada é verdadeira, inclusive IA não declarada;
- se o estado está certo: a CI não sabe que um `example` foi publicado, nem impede trocar `production` por outro estado;
- desenho feito em código, emoji, URL montada em partes, animação em JSON fora de assets e recurso vindo de dentro de um pacote npm.
