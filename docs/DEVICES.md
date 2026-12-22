# Roteiro em aparelho

Execute uma vez no Android e uma no iPhone, com a mesma build e SHA. Prefira um Android de entrada. Reserve o roteiro para o que a CI não prova. Uma falha não encerra a sessão: anote e continue.

## Preparar

1. Preencha mobile.json e as contas conforme [DELIVERY](DELIVERY.md). Gere a build com `APP_VARIANT=staging eas build --profile preview --platform all`. Ela usa a cota da conta Expo. No iPhone o aparelho precisa estar registrado com `eas device:create`.
2. Instale pelo link do EAS. Expo Go não serve para conferir ícone e splash.
3. Copie o registro ao final deste arquivo para a PR ou ticket. Não inclua nome, e-mail ou número de série.

## Conferir

| ID | Ação | Esperado |
| --- | --- | --- |
| D1 | Instale e olhe a tela inicial. No Android ative ícones temáticos | Ícone inteiro, sem corte nem borda branca |
| D2 | Abra do zero em modo claro e escuro | Splash nítida e centralizada, sem clarão antes do jogo |
| D3 | Ative modo avião e desligue Wi-Fi. Feche e reabra | Jogo abre e três partidas terminam |
| D4 | Toque em 2, saia para outro app por um minuto e volte | 1 de 3 e aviso de retomada |
| D5 | Com TalkBack ou VoiceOver, percorra a tela deslizando | Título, sequência, progresso, feedback e botões 1, 2, 3, nessa ordem |
| D6 | Ainda com o leitor, erre e depois vença | Erro e vitória são falados uma vez. O foco vai para Repetir |
| D7 | Ative texto no tamanho máximo do sistema | Nada cortado. Todos os botões alcançáveis por rolagem |
| D8 | Ative redução de movimento e erre | O aviso aparece parado |
| D9 | Jogue cinco minutos com Android Studio Profiler ou Instruments | p95 do quadro até 16,7 ms em 60 Hz, memória estável, aparelho sem aquecer |
| D10 | Em Órbita, jogue cinco partidas no modo normal | O movimento é fluido e o toque vale no instante em que encosta |
| D11 | Ligue o modo assistido e o leitor de tela, desligue o brilho ou feche os olhos e jogue | O aviso chega a tempo e é possível pontuar sem ver |
| D12 | Durante uma partida receba uma ligação ou abra a central de controle | A partida pausa e espera Continuar |
| D13 | Ative o modo silencioso e jogue com música de outro app | Efeitos mudos no iPhone, vibração mantida e música sem interrupção |
| D14 | Feche o app à força e reabra Órbita | Recordes e ajustes mantidos |

D9 vale também para Órbita. D9 exige build perfilável. Se a de preview não permitir, use uma build local de release do mesmo SHA e anote.

## Registro

```md
Plataforma, modelo e SO:
SHA e ID da build:
Data:

| ID | Resultado (passou, falhou, não executado) | Evidência ou observação |
| --- | --- | --- |
| D1 | | |
| D2 | | |
| D3 | | |
| D4 | | |
| D5 | | |
| D6 | | |
| D7 | | |
| D8 | | |
| D9 | | p95, memória inicial e final |
| D10 | | |
| D11 | | |
| D12 | | |
| D13 | | |
| D14 | | |

Decisão (aprovado, reprovado):
```

Aprovado exige D1 a D14 como passou. Item não executado mantém a tarefa aberta. Uma correção de código gera novo SHA e pede repetir os itens afetados.
