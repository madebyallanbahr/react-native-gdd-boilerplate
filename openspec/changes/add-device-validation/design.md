## Context

O smoke já compila e instala builds Release em emulador Android e simulador iOS. O runner não tem aparelho, leitor de tela real nem conta de loja.

## Goals / Non-Goals

Reduzir o roteiro manual ao que exige aparelho. Não simular leitura por voz nem medir desempenho em emulador, pois o resultado não representa um telefone.

## Decisions

- Reutilizar a build instalada e mudar só o tamanho do texto. Uma build extra dobraria o tempo da CI.
- Android usa font_scale 2.0 e iOS usa accessibility-large, cujo fator no React Native é próximo de 2.
- O fluxo ampliado fica em subpasta para não rodar com texto normal.
- Contraste usa cores computadas no navegador. Fundo translúcido interrompe o teste e pede revisão.
- O registro manual fica na PR ou ticket. Versioná-lo mudaria o SHA avaliado.

## Risks / Trade-offs

O smoke fica mais longo. Passar no fluxo não prova ausência de corte visual, por isso as capturas são artefatos e D7 continua no roteiro.
