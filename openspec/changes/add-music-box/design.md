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
- Redução de movimento remove o salto do pino, o deslize do anel, a dança, o balanço, o voo do chapéu, a poeira, as folhas, o vento e a íris. Restam as mudanças de cor, com névoa e vagalumes parados. O giro do braço é a mecânica e permanece.
- Som: um laço de silêncio mantém a saída de áudio acordada entre as notas no aparelho. No iPhone do dono, com 51 toques, a nota começou 176 ms depois do toque na mediana e 205 ms no p95. Cerca de 160 ms são do AVPlayer, depois do play(). O laço não mostrou ganho.
- Notas já encaixadas são previsíveis. No iPhone o play() delas sai 160 ms antes, para soarem quando o braço passa. O valor e o limite de 200 ms estão em src/game/box-tuning.ts. Android e web ficam em zero até haver medida. O toque do jogador não ganha com isso: nele a cor e a vibração saem antes do som, sem esperar o tocador.

### Arte

- Uma só tradição: gravuras de Utagawa Hiroshige, da série Tokaido, e a raposa de Ohara Koson. Todas com licença CC0 no manifesto, então a lista de licenças não muda.
- As três fases mostram o mesmo vilarejo: a janela de perto, a rua inteira e a saída para os campos. As casas são todas de Goyu, a única vista encontrada com casas dos dois lados da rua.
- Tinta chapada por região sob a linha original. Cada peça tem duas imagens, sem cor e colorida, e a nota troca uma pela outra. A imagem sem cor já traz a sombra do papel e a de contato com o chão. Laranja só na raposa, vermelho só nos pinos do disco.
- Desenhados em código: disco, lua, forma da estrada, fundos chapados, vagalumes, riscos de vento, íris e moldura. O grão do céu e do chão é o da tinta impressa. Estrelas são flocos de neve de Seki. Nada foi ilustrado nem gerado por IA.
- Notas e peças, na ordem dos furos:
  - Fase 1: céu, lua com estrelas, rua com a hospedaria de perto, janela com a mulher.
  - Fase 2: céu, lua com estrelas, casas da esquerda, casa do meio, telhados ao fundo, hospedaria, estrada, raposa.
  - Fase 3: céu, lua com estrelas, casa, salgueiro, viajante, estrada e campo, capim, raposa, chapéu.
- Bonecos e efeitos andam a 12 desenhos por segundo. O disco e o braço continuam lisos, porque são o ritmo. A raposa são nove poses, cada uma deformada da mesma gravura, com um leve tremor da tinta. Ela pousa na nota, estica, agacha e salta para pousar na próxima nota já conhecida.
- Um efeito de ambiente e um de reação por fase, sempre com causa na cena: vagalumes e a mulher que acompanha; névoa e poeira do pouso; folhas e o vento que leva o chapéu. Chapados, sem brilho, desfoque ou degradê, e fora do disco e da raposa.
- Na troca de fase uma íris de tinta fecha a cena velha e abre a nova em dez desenhos. A nova carrega embaixo enquanto a velha some.
- Só entram técnicas gerais da animação dos anos 1930. Nenhum personagem, traço, letreiro ou efeito vem de outro jogo. Riscos de filme e sépia ficaram fora, porque o material aqui é papel.
- src/components/box-scenes.ts guarda posições, tamanhos e a linha de base de cada peça. tests/box-stage.test.mjs lê os PNGs e falha se uma base subir acima do chão, em seis tamanhos de palco, parada ou em movimento.
- Receita reproduzível em art/caixa, fora do pacote do app. Os originais ficam fora do Git, com endereço e sha256 em fontes.json.
- Orçamento da cena sem mudança: 3,5 MiB em disco e 50 MiB decodificados. O uso caiu de 3,1 para 2,7 MiB e de 46,3 para 42,6 MiB. O total soma as três fases.
- Fonte Besley, OFL 1.1, uma Clarendon como as de 1845. Está em assets/fonts com a licença.

## Risks / Trade-offs

- A obra JP506 do Met está em domínio público. A página recusou o acesso automático, então o dono conferiu a ficha oficial em 2026-12-25: https://www.metmuseum.org/art/collection/search/36957. A JP1475 também foi conferida, mas saiu do jogo.
- AVPlayer não garante latência baixa. A mediana de 176 ms no iPhone passa dos 80 ms desejados. Reduzir isso pede uma build própria com react-native-audio-api, decisão do dono.
- As notas em laço saem na granularidade do quadro, até 16,7 ms em 60 Hz.
- O leitor de tela pode falar por cima da música. Acertos não são anunciados, só erros, fim da corda e troca de fase.

## Migration Plan

Para remover, apague src/app/caixa.tsx, src/components/box-*, src/components/tap-surface.tsx, src/game/box*.ts, src/hooks/use-voices.ts, scripts/kalimba.mjs, a linha caixa-silencio em scripts/generate.mjs, art/caixa, assets/fonts, assets/game/kalimba-*, assets/game/caixa-*, a nota da Besley em assets/CREDITS.md, a cena caixa no manifesto, os testes box, .maestro/caixa.yaml e o link em src/app/index.tsx. Regrave os snapshots da rota inicial.

## Open Questions

Velocidade, alvo, corda e melodias seguem como no protótipo até o playtest.
