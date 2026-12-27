# Correr, juntar e escolher

O personagem avança sozinho por uma pista. O dedo só move para os lados. A pessoa junta carga, escolhe um lado e gasta o que juntou. As lojas chamam de runner.

Os números são ponto de partida para o bloco cinza, ainda sem medição em aparelho.

## O ciclo

```text
avançar → desviar ou juntar → escolher um lado → corpo ou pilha muda → gastar a carga → chegada mostra o resultado
```

1. **Um dedo.** Arrastar de lado em qualquer ponto. Solto, o personagem segue reto.
2. **O corpo é o placar.** Pilha, altura ou grupo crescem à vista. O número confirma, não substitui.
3. **A carga serve para algo.** Vira degrau, ponte ou apoio. Só somar não cria decisão.
4. **Erro tira uma parte.** Perder três tábuas ensina mais que voltar ao início.
5. **Chegada curta.** O que sobrou constrói ou muda algo visível em até 4 segundos.

A fase dura de 30 a 45 segundos, e a primeira escolha aparece antes dos 8.

## Portão que é escolha

Calcule os dois lados com a carga menor, média e maior possível naquele ponto. Se um lado ganha sempre, não é escolha.

| Carga ao chegar | +50 | ×12 | +50 | ×2 |
| --- | --- | --- | --- | --- |
| 10 | 60 | **120** | **60** | 20 |
| 59 | 109 | **708** | 109 | **118** |

O primeiro par quase nunca faz pensar. No segundo, a resposta depende de como a pessoa jogou. Outra saída é trocar conta por consequência: caminho curto com buraco, ou longo com mais carga.

## Pista

```text
E · · c c · | A: +carga | · · ~ ~ · | B: atalho ou volta | · · · O
E entrada   c carga   ~ vão que gasta carga   O chegada
```

- Mostre o próximo obstáculo pelo menos 1,5 segundo antes do contato.
- Coloque o prêmio em cima do obstáculo e o custo escrito nele. A pessoa vê o que ganha antes de decidir.
- Alterne: trecho de juntar, escolha, trecho de gastar, respiro.
- Fundo com poucos volumes e uma cor. Personagem, carga e perigo têm formas diferentes, não só cores.

## Engraçado sem texto

O riso vem de causa clara e corpo exagerado:

- Carga absurda para o tamanho de quem leva. Ela balança com atraso e se inclina na curva.
- Objeto com jeito próprio: sofá pesa, aquário espirra, balão puxa para cima.
- Tropeço curto, sem dor, e a pessoa volta a controlar em menos de 1 segundo.
- A chegada usa o que sobrou, mesmo que seja ridículo.

Não faça piada com pobreza, peso ou aparência. Com movimento reduzido, troque balanço e tremor por pose.

## Regras e desempenho

- src/game guarda distância, faixa, carga e escolhas, com passo fixo e semente gravada. Mesma semente e mesmas entradas dão o mesmo resultado.
- Teste que toda fase pode ser concluída com a menor carga possível.
- Teste que nenhum portão tem um lado melhor para todas as cargas.
- Itens repetidos usam `InstancedMesh`. Limite o que aparece e deixe a etiqueta mostrar o total.
- O arraste tem alternativa: dois botões grandes, esquerda e direita.

## Referências

| Decisão | Ficha |
| --- | --- |
| Pilha que vira escada | money-stack |
| Gastar carga para cortar caminho | shortcut-run |
| Carga que muda o tamanho do corpo | roof-rails |
| Corpo como placar | tall-man-run |
| Estado mostrado na roupa e no andar | run-rich |
| Multidão com um número só | count-masters |
| Prêmio em cima do obstáculo | last-war |
| O jogo do anúncio feito de verdade | real-war |
| Coleção de jogos de anúncio | not-fake-ad |
