---
name: game-audio
description: Use ao criar ou ajustar música, som ambiente, efeitos, voz ou vibração, ou quando o jogador diz que não ouve nada, o som está baixo, corta, repete demais, estala no laço ou continua em segundo plano.
---

# Som e vibração

Planeje quatro camadas desde a fatia vertical: lugar, música, toque e voz. Som deixado para o fim chega ralo e baixo, e o jogador percebe como falta.

Leia docs/QUALITY.md (Q6) e docs/ART.md. Agente não ouve: confere medida e hora de tocar, e o dono julga se é bom.

## Camadas

| Camada | Formato | Nível médio | Regra |
| --- | --- | --- | --- |
| Lugar | MP3 de 10 a 90 s em laço | −34 dB | Silêncio nas pontas, para o laço sumir |
| Música | MP3 de 10 a 90 s em laço | −21 a −23 dB | Uma por vez, troca gradual de 1,6 s, cai a 55% quando alguém fala |
| Toque | WAV de até 3 s | −19 a −21 dB | Um por material e gesto. Repetido no mesmo passo, varie ou espace |
| Voz | WAV de até 3 s | −20 dB | Murmúrio curto, longo e de pergunta por personagem, junto do texto |

Nivele pela média, nunca pelo pico. Dois sons com o mesmo pico podem ter 14 dB de diferença, e o mais fraco some no alto-falante. `pnpm run assets:check` reprova WAV abaixo de −26 dB.

## Ordem

1. **Tabela no GDD.** Uma linha por evento: o que se vê, o que se ouve, o que vibra. Evento sem linha fica mudo por escolha escrita.
2. **Origem.** Acervo com licença conferida ou scripts/art/tone.py, que calcula tudo: `piano`, `guitar`, `reed`, `bass`, `voice`, `ring` para vidro e metal, `scrape` para pano e escova. Copie example_sound.py.
3. **Ligação com a história.** Uma melodia que pertence a alguém ou a um objeto vale mais que três genéricas.
4. **Código.** Efeito sai do evento aceito pela regra, não do toque. Música em um hook próprio, com volume em `ref`. Falha de áudio nunca para o jogo.
5. **Ajustes.** Som, música e vibração em chaves separadas, gravadas. Gravação antiga começa ligada.
6. **Conferência.** Teste que a faixa certa toca em cada estado, que cada chave desliga só a sua parte e que tudo para em segundo plano.

## Vibração

Leve ao pegar, média ao encaixar ou apertar, sucesso só no fim. Som sem dedo, como campainha ou passos, não vibra. No aparelho em modo silencioso o jogo respeita o silêncio, então o primeiro relato de "sem som" começa por essa pergunta.

## Sintoma e causa

| Relato | Causa |
| --- | --- |
| "Não percebo som" | Só há efeitos avulsos, sem lugar nem música, ou nível baixo |
| Estalo a cada volta | Nota ou ruído cortado na ponta do arquivo |
| Mudo até tocar na tela (web) | O navegador exige um toque. Tente `play` de novo a cada toque |
| Música dobrada ao voltar | Outra tela continua montada. Pause ao perder o foco |
| Metralhadora ao arrastar | Um som por movimento. Some a distância e toque por trecho |

## Pronto quando

Cada linha da tabela tem som ou silêncio escolhido, os níveis passam na conferência, o jogo se entende mudo e o dono ouviu no aparelho. Até lá registre: "toca, mas ninguém ouviu".
