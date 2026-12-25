## Context

A direção aprovada pede toque em qualquer lugar, som imediato e interface só com palco, disco e pausa. O projeto roda no Expo Go, que não inclui motores de áudio de baixa latência. expo-audio é a opção disponível.

## Goals / Non-Goals

Entregar as três fases com a identidade aprovada, sem mudar o ajuste do protótipo. Fora do escopo: balanceamento final e publicação.

## Decisions

- src/game/box-tuning.ts concentra velocidade, alvo, corda e pausas. Mudar um valor ali muda o jogo e os testes acompanham.
- O alvo é uma distância no disco, não um ângulo. Assim o trilho interno perdoa o mesmo que o externo e o acerto coincide com o anel encostado no furo.
- A nota soa no toque, mesmo adiantada. Se o toque vem antes do centro do furo, a nota não repete naquela passagem.
- Tocar junto de uma nota já encaixada não faz nada. Punir quem acompanha o ritmo contraria a ideia do jogo.
- Cada volta gasta uma volta de corda e cada erro gasta mais uma. As marcas na borda do disco mostram o que resta.
- A fase 3 troca de trilho em 344°, o único ponto livre de alvos nos dois trilhos, também no modo assistido.
- Ao completar, a última nota ressoa, o braço rebobina em silêncio e a melodia toca do início.
- Cada som tem dois tocadores já posicionados em zero, com arquivo local e sessão de áudio ativa. play() não espera busca nem rede, e uma nota não corta a anterior.
- O som toca com a chave de silencioso ativada, ao contrário de Órbita, porque a melodia é o próprio jogo.
- O gesto de voltar da borda fica desligado, pois tocar na borda é tocar uma nota. A saída está na pausa.
- Redução de movimento remove o salto do pino, o deslize do anel, a dança, o balanço, o voo do chapéu e a troca de cena. Restam as mudanças de cor. O giro do braço é a mecânica e permanece.
- Som: um laço de silêncio mantém a saída de áudio acordada entre as notas no aparelho. O efeito no iPhone ainda não foi medido.

### Arte

- Uma só tradição: gravuras de Utagawa Hiroshige, da série Tokaido, e a raposa de Ohara Koson. Todas com licença CC0 no manifesto, então a lista de licenças não muda.
- Tinta chapada por região sob a linha original. Cada peça tem duas imagens, sem cor e colorida, e a nota troca uma pela outra. Laranja só na raposa, vermelho só no chapéu do viajante e nos pinos.
- Desenhados em código: disco, céu, lua, chão, moldura e sombras. Nada foi ilustrado nem gerado por IA.
- Notas e peças, na ordem dos furos:
  - Fase 1: céu, lua, rua, janela.
  - Fase 2: céu, lua, casas da esquerda, loja, casa ao fundo, hospedaria com a janela, chão, raposa.
  - Fase 3: céu, lua, casa, salgueiro, viajante, chão, capim, raposa, chapéu.
- Receita reproduzível em art/caixa, fora do pacote do app. Os originais ficam fora do Git, com endereço e sha256 em fontes.json.
- Orçamento da cena: 3 MiB em disco e 42 MiB decodificados, contra 2,8 MB e 40 MB usados. O total soma as três fases. Montadas, a fase 1 usa cerca de 18 MB, a 2 cerca de 23 MB e a 3 cerca de 25 MB, com duas cenas por 760 ms na troca.
- Fonte Besley, OFL 1.1, uma Clarendon como as de 1845. Está em assets/fonts com a licença.

## Risks / Trade-offs

- As obras JP506 e JP1475 do Met têm domínio público na API oficial, mas a página da ficha recusou o acesso. Não leve a produção antes de abrir as duas, listadas em art/caixa/fontes.json.
- AVPlayer não garante latência baixa. Em desenvolvimento o console mostra o tempo entre toque e início de cada nota. Se passar de 80 ms no iPhone, avalie uma build própria com react-native-audio-api.
- As notas em laço saem na granularidade do quadro, até 16,7 ms em 60 Hz.
- O leitor de tela pode falar por cima da música. Acertos não são anunciados, só erros, fim da corda e troca de fase.

## Migration Plan

Para remover, apague src/app/caixa.tsx, src/components/box-*, src/components/tap-surface.tsx, src/game/box*.ts, src/hooks/use-voices.ts, scripts/kalimba.mjs, a linha caixa-silencio em scripts/generate.mjs, art/caixa, assets/fonts, assets/game/kalimba-*, assets/game/caixa-*, a nota da Besley em assets/CREDITS.md, a cena caixa no manifesto, os testes box, .maestro/caixa.yaml e o link em src/app/index.tsx. Regrave os snapshots da rota inicial.

## Open Questions

Velocidade, alvo, corda e melodias seguem como no protótipo até o playtest.
