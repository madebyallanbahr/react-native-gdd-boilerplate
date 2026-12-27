# Coletar, empilhar e construir

O personagem anda com um dedo, junta recurso, carrega à vista e entrega em uma área marcada. O lugar muda na hora. As lojas chamam de arcade idle. Muito anúncio usa esse ciclo para vender outro gênero.

Os números são ponto de partida para o bloco cinza, ainda sem medição em aparelho.

## O ciclo

```text
andar → coletar sozinho ao encostar → pilha cresce → entregar parado na área → o lugar muda → nova área aparece
```

1. **Um dedo.** Arrastar em qualquer ponto move. Parar ao lado do recurso coleta. Não há botão de ação.
2. **Pilha visível.** Cada item vai para as costas ou as mãos. Ao encher, mostre no personagem e com som, não só com MAX.
3. **Área no chão.** Contorno, ícone do que vai surgir e quanto falta. O valor diminui item a item enquanto a pessoa fica dentro.
4. **Mudança no lugar.** A entrega troca o cenário: toco, caminho, casa, luz na janela. Isso é a recompensa. Moeda é meio.
5. **Uma meta por vez.** No máximo três áreas abertas, e uma mais forte.

Meça o primeiro ciclo completo: deve caber em 30 segundos, sem texto.

## Mapa

- Recurso, entrega e próxima área cabem na mesma tela em 390×844.
- Caminho da coleta à entrega entre 3 e 6 segundos. Maior que isso cansa na décima volta.
- A área nova nasce na borda do que já está pronto e puxa a exploração.
- Recurso gasto deixa marca e volta aos poucos, longe do olhar.

## Contra a repetição

| Depois de | Mude |
| --- | --- |
| 3 ciclos | Recurso ou caminho novo |
| 5 minutos | Um gesto de perto: sacudir, serrar, acender |
| 10 minutos | Ajudante que faz a primeira tarefa sozinho |
| Um lugar pronto | Outro clima, com uma regra nova |

Se só o número sobe, o jogo acabou.

## Versão cozy

Sem inimigo, relógio, energia ou pilha que cai. Quem para encontra algo para olhar: fogueira, neve derretendo, vizinho que chega. Espera longa e anúncio no meio da ação não entram. Voltar depois de dias nunca custa nada.

## Regras e desempenho

- src/game guarda recurso, carga, áreas e entregas. A cena só mostra. Entrega repetida não paga duas vezes.
- Grave após cada entrega, não a cada passo.
- Árvore, tora e item da pilha usam `InstancedMesh`: uma chamada por tipo.
- O movimento tem alternativa: tocar no destino ou escolher a área em uma lista.
- Teste que sempre existe recurso para a próxima área.

## Referências

| Decisão | Ficha |
| --- | --- |
| Terreno que mostra o avanço | join-lumberjack |
| Gesto de perto entre coletas | farm-land |
| Produção ao lado da venda | mini-mart |
| Fila como medida da demanda | burger-please |
| Área tracejada e barra única | lumberjack |
| O mesmo ciclo usado só no anúncio | kingshot |
