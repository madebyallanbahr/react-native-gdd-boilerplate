---
name: game-playtest
description: Use ao mostrar o jogo ao dono, abrir no celular, gerar QR code, tirar capturas, comparar versões, receber relato de quem jogou ou medir desempenho em aparelho.
---

# Teste no celular e ciclo com o dono

O retorno que muda o jogo vem de quem joga no próprio aparelho. Encurte o caminho até ele e entregue uma pergunta por vez.

## Ciclo

1. **Fatia pequena.** Uma pessoa, um objeto ou uma tela completa vale mais que várias pela metade.
2. **Capturas.** Descreva estados em tests/captures.json e rode `pnpm run capture`. A gravação em `storage` abre qualquer estado na hora. Abra build/captures/sheet.png e aplique design-critique. `node scripts/capture.mjs <nome>` refaz só um, sem novo build.
3. **Testes.** `pnpm run check`, depois `pnpm run test:web` e `pnpm run test:native`, um após o outro. Juntos disputam a máquina e os testes longos passam do tempo.
4. **Celular.** `pnpm start` em um terminal e `pnpm run phone` em outro. Ele confere que o endereço público entrega o código e abre o QR. Porta diferente: `pnpm run phone 8084`. Só mostre o QR depois dessa conferência.
5. **Pergunta.** Diga o que mudou, o que olhar e no máximo três perguntas concretas. Diga o que não foi medido.

O túnel serve a pasta ao vivo. Se o dono está jogando, código pela metade aparece na tela dele: termine rápido ou avise.

## Comparar ideias

Mude uma coisa em um lugar só e deixe o antigo no outro, para o dono sentir a diferença. Espere a resposta antes de espalhar. Vale para câmera, traço, música e controle.

## Relato em causa

| O dono diz | Investigue |
| --- | --- |
| "Não entendi como funciona" | Falta de gesto mostrado, não de texto |
| "Só consigo arrastar" | Passo sem dica ou alvo pequeno |
| "Não vejo muito som" | Camadas, nível e modo silencioso, nessa ordem |
| "Podia ser mais real" | Luz, escala e rugosidade antes de mais polígonos |
| "Deu erro" | Peça a foto da tela e leia a mensagem |

Relato vira tarefa com a frase original. Elogio não é aprovação de portão.

## Medir no aparelho

Siga docs/DEVICES.md e docs/QA.md. Registre modelo, sistema, nível gráfico, FPS no p95, memória, calor após cinco minutos e tempo de abertura. Navegador não mede telefone. Sem aparelho, escreva a lacuna.

## O que fica

Script de captura, arte ou medição usado duas vezes entra em scripts/. Pasta temporária some ao reiniciar, com fontes e resultados junto. Ao fechar uma entrega, passe para a skill do assunto o erro que custou tempo e pode voltar.
