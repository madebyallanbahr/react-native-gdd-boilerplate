# Arte mobile

Descreva no GDD função, silhueta, câmera, tamanho em tela, paleta, estados e uso de transparência. Para cada referência registre autor, URL original, data, licença e prova de permissão. Separe inspiração de material incorporado. Prefira autoria própria. Para CC BY mantenha crédito, link da licença e alterações também nos créditos distribuídos em assets/CREDITS.md. Bloqueie direitos desconhecidos.

1. Guarde fontes editáveis fora do pacote. Para protótipos offline, `pnpm run assets:generate` recria apenas os exemplos beacon em assets/game com PNGJS e a API glTF Transform. O aplicativo não carrega esses exemplos automaticamente.
2. Opcionalmente, com Blender instalado execute `blender --background --factory-startup --python-exit-code 1 --python scripts/blender.py`. A API bpy cria uma esfera em build/orb.glb sem rede. Confira pivô, normais, escala em metros e orientação no visualizador. Copie o resultado aprovado para assets/game e acrescente a entrada no manifesto com `provenance.kind` generated, `tool` scripts/blender.py e direitos reais.
3. Para sprites, exporte PNG RGBA, recorte margens e teste em 1x e 3x. Para modelos, aplique transformações, simplifique malha e exporte GLB autônomo sem texturas neste perfil. Rode `pnpm run assets:check`. O limite por arquivo é 1 MiB, PNG até 1024 por eixo, GLB validado por Khronos e até 10 mil triângulos. Verifique manualmente leitura, transparência e custo de GPU. A lista de licenças não comprova titularidade.

## Manifesto

assets/game/manifest.json tem `scenes`, com orçamento por cena, e `assets`, com uma entrada por arquivo. O validador rejeita arquivo fora do manifesto, entrada sem arquivo e qualquer campo abaixo ausente ou com valor como desconhecido.

| Campo | Regra |
| --- | --- |
| file | kebab-case .png, .glb ou .wav |
| scene | chave existente em `scenes` |
| author | pessoa ou organização titular |
| license | MIT, CC0-1.0 ou CC-BY-4.0 |
| provenance.date | data ISO da criação ou obtenção |
| provenance.kind `generated` | `tool` aponta um gerador versionado, como scripts/generate.mjs |
| provenance.kind `original` | `source` aponta arquivo editável no repositório ou URL https privada do estúdio |
| provenance.kind `external` | `url` e `licenseUrl` https e `sha256` do arquivo obtido. Se o arquivo mudou, `changes` descreve a alteração |
| attribution e changes | obrigatórios em CC-BY-4.0. `attribution` contém o autor e é repetido em assets/CREDITS.md com o link da licença |

Licenças NC, ND, SA, GPL e desconhecidas ficam bloqueadas. Para adicionar outra licença altere `licenses` em scripts/assets.mjs na mesma mudança OpenSpec, com justificativa.

## Orçamento por cena

Cada cena declara `bytes`, a soma em disco, e `memory`, a memória estimada. O PNG conta largura × altura × 4 bytes RGBA decodificados, de modo que 1024² ocupa 4 MiB. O GLB conta os buffers de vértices e índices. O WAV conta as amostras e deve ser PCM de 16 bits com até 3 segundos. Para música use um formato comprimido e defina a regra em uma mudança própria. Mipmaps, atlas e cópias de GPU não entram e exigem perfil em aparelho conforme docs/QA.md. `node scripts/assets.mjs --markdown` gera a tabela publicada no resumo da CI.

## Ícones e splash

O validador lê app.json e aplica as regras do guia de ícones e splash do Expo 58. Todos os arquivos precisam ter assinatura PNG real.

- `icon`: quadrado, pelo menos 1024 px. Se iOS usar PNG em vez de diretório .icon, sem nenhum pixel transparente.
- `ios.icon` .icon: icon.json presente e todas as camadas em Assets.
- `android.adaptiveIcon`: foreground e monochrome quadrados com pelo menos 432 px (108 dp em xxxhdpi), com transparência e conteúdo dentro dos 72 dp centrais. O background opaco tem as dimensões do foreground.
- Splash do plugin expo-splash-screen, inclusive `dark`: fundo transparente e largura de pelo menos 3 × `imageWidth`.
- `web.favicon`: quadrado com pelo menos 48 px.

## Carregar e descartar modelos

O template não impõe engine 3D. src/lib/asset-cache.ts conta referências por chave. A cena chama `acquire` ao montar e `release` ao desmontar. A última liberação chama o `dispose` da engine escolhida. Cargas concorrentes compartilham a mesma promessa e falhas não ficam em cache. tests/assets.test.mjs carrega beacon.glb com glTF Transform e confirma o descarte dos buffers. Com three.js, por exemplo, o dispose percorre geometrias, materiais e texturas.
4. Para serviço externo futuro use somente um processo de build autorizado, com segredo do ambiente ou cofre de CI, escopo mínimo, teto de custo e timeout. Nunca use EXPO_PUBLIC_, app.json, logs ou chaves no cliente. Revise termos, retenção e autorização antes do upload. Sem chave use a geração local. Revogue credenciais expostas.
