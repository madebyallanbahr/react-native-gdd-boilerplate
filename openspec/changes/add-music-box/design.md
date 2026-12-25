## Context

A direção aprovada pede toque em qualquer lugar, som imediato e interface só com palco, disco e pausa. O projeto roda no Expo Go, que não inclui motores de áudio de baixa latência. expo-audio é a opção disponível.

## Goals / Non-Goals

Descobrir se a mecânica diverte. Fora do escopo: arte, balanceamento final e publicação.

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
- Redução de movimento remove o salto do pino, o deslize do anel e o esmaecer dos tons. O giro do braço é a mecânica e permanece.

## Risks / Trade-offs

- AVPlayer não garante latência baixa. Em desenvolvimento o console mostra o tempo entre toque e início de cada nota. Se passar de 80 ms no iPhone, avalie uma build própria com react-native-audio-api.
- As notas em laço saem na granularidade do quadro, até 16,7 ms em 60 Hz.
- O leitor de tela pode falar por cima da música. Acertos não são anunciados, só erros, fim da corda e troca de fase.

## Migration Plan

Para remover, apague src/app/caixa.tsx, src/components/box-*, src/components/tap-surface.tsx, src/game/box*.ts, src/hooks/use-voices.ts, scripts/kalimba.mjs, assets/game/kalimba-*, a cena caixa no manifesto, os testes box, .maestro/caixa.yaml e o link em src/app/index.tsx. Regrave os snapshots da rota inicial.

## Open Questions

Velocidade, alvo, corda e melodias são hipóteses até o dono jogar.
