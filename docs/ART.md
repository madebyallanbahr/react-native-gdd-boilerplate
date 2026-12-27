# Arte mobile

Este documento cobre formato, manifesto e custo. O que pode ser arte final e como ela é aprovada está em [QUALITY](QUALITY.md).

Descreva no GDD função, silhueta, câmera, tamanho em tela, paleta, estados e uso de transparência. Para cada referência registre autor, URL original, data, licença e prova de permissão. Separe inspiração de material incorporado. Para CC BY mantenha crédito, link da licença e alterações também nos créditos distribuídos em assets/CREDITS.md. Bloqueie direitos desconhecidos.

1. Guarde fontes editáveis fora do pacote. Para protótipos offline, `pnpm run assets:generate` recria apenas os exemplos beacon em assets/game com PNGJS e a API glTF Transform. O aplicativo não carrega esses exemplos automaticamente.
2. Opcionalmente, com Blender instalado execute `blender --background --factory-startup --python-exit-code 1 --python scripts/blender.py`. A API bpy cria uma esfera em build/orb.glb sem rede. Confira pivô, normais, escala em metros e orientação no visualizador. Copie o resultado aprovado para assets/game e acrescente a entrada no manifesto com `stage` prototype, `provenance.kind` generated, `tool` scripts/blender.py e direitos reais.
3. Para sprites, exporte PNG RGBA, recorte margens e teste em 1x e 3x. Para modelos, aplique transformações, simplifique malha e exporte GLB autônomo sem texturas neste perfil. Rode `pnpm run assets:check`. O limite por arquivo é 1 MiB, PNG até 1024 por eixo, GLB validado por Khronos e até 10 mil triângulos. Verifique manualmente leitura, transparência e custo de GPU. A lista de licenças não comprova titularidade.

## Ferramentas

| Comando | Faz |
| --- | --- |
| `node scripts/art/fetch.mjs texture <id>` | Baixa textura ou modelo CC0 do Poly Haven para build/sources, confere e guarda tamanho real e origem |
| `python scripts/art/example.py <passo> <saida>` | Cena de exemplo do início ao fim, feita com scripts/art/kit.py. Copie para começar um jogo |
| `python scripts/art/example_low.py <passo> <saida>` | O mesmo caminho em low poly, feito com scripts/art/low.py |
| `python scripts/art/pack.py <gravados> <destino>` | Traz cada textura para até 1 MiB |
| `node scripts/art/light.mjs <around.png> <luz.png>` | Transforma a foto do entorno em reflexos prontos |
| `node scripts/art/view.mjs <glb> <png> <saida> [luz]` | Mostra o modelo como o jogo desenha, com custo |
| `python scripts/art/example_sound.py <saida>` | Um som de cada tipo, feito com scripts/art/tone.py |

O Blender entra como módulo do Python, sem instalar o programa. Fora do repositório:

```sh
uv venv --python 3.13 ~/.venvs/art
uv pip install --python ~/.venvs/art/bin/python bpy==5.3.1 pillow numpy scipy lameenc \
  --extra-index-url https://download.blender.org/pypi/
```

São algumas centenas de MB, usados só na produção de arte. O aplicativo e a CI não precisam disso. build/ não é versionado: registre no script o id de cada fonte baixada, para que outra pessoa refaça tudo.

O que essas ferramentas produzem é `prototype`.

## Manifesto

assets/game/manifest.json tem `scenes`, com orçamento por cena, `assets`, com uma entrada por arquivo da pasta, e `app`, com uma entrada por imagem usada em app.json. Em `app`, `file` é o caminho desde a raiz e não há `scene`. O validador rejeita arquivo fora do manifesto, entrada sem arquivo e qualquer campo abaixo ausente ou com valor como desconhecido.

| Campo | Regra |
| --- | --- |
| file | kebab-case .png, .glb, .wav ou .mp3 |
| scene | chave existente em `scenes` |
| stage | `prototype` ou `final`. `generated` nunca é final |
| author | pessoa ou organização titular |
| license | MIT, CC0-1.0 ou CC-BY-4.0 |
| provenance.date | data ISO da criação ou obtenção |
| provenance.kind `generated` | `tool` aponta um gerador versionado, como scripts/generate.mjs |
| provenance.kind `original` | `source` aponta arquivo editável no repositório ou URL https privada do estúdio |
| provenance.kind `external` | `url` e `licenseUrl` https e `sha256` do arquivo obtido. Se o arquivo mudou, `changes` descreve a alteração. Para ser final, `checked` traz `by` e `date` de quem conferiu a licença da peça |
| provenance.kind `ai` | `tool` diz a ferramenta. Para ser final, `exception` traz `by`, `date` e `link` da aprovação do dono |
| attribution e changes | obrigatórios em CC-BY-4.0. `attribution` contém o autor e é repetido em assets/CREDITS.md com o link da licença |

Licenças NC, ND, SA, GPL e desconhecidas ficam bloqueadas. Para adicionar outra licença altere `licenses` em scripts/assets.mjs na mesma mudança OpenSpec, com justificativa.

## Orçamento por cena

Cada cena declara `bytes`, a soma em disco, e `memory`, a memória estimada. O PNG conta largura × altura × 4 bytes RGBA decodificados, de modo que 1024² ocupa 4 MiB. O GLB conta os buffers de vértices e índices. O WAV conta as amostras e deve ser PCM de 16 bits com até 3 segundos e média de -26 dB ou mais, porque abaixo disso o efeito some no celular. Trilha e som ambiente usam MP3 MPEG-1 Layer III sem etiquetas, de 10 a 90 segundos e até 1 MiB, e contam o próprio tamanho, porque são decodificados enquanto tocam. Mipmaps, atlas e cópias de GPU não entram e exigem perfil em aparelho conforme docs/QA.md. `node scripts/assets.mjs --markdown` gera a tabela publicada no resumo da CI.

## Ícones e splash

O validador lê app.json e aplica as regras do guia de ícones e splash do Expo 58. Todos os arquivos precisam ter assinatura PNG real.

- `icon`: quadrado, pelo menos 1024 px. Se iOS usar PNG em vez de diretório .icon, sem nenhum pixel transparente.
- `ios.icon` .icon: icon.json presente e todas as camadas em Assets.
- `android.adaptiveIcon`: foreground e monochrome quadrados com pelo menos 432 px (108 dp em xxxhdpi), com transparência e conteúdo dentro dos 72 dp centrais. O background opaco tem as dimensões do foreground.
- Splash do plugin expo-splash-screen, inclusive `dark`: fundo transparente e largura de pelo menos 3 × `imageWidth`.
- `web.favicon`: quadrado com pelo menos 48 px.

As imagens atuais são as do template padrão do Expo, sob MIT, e estão como `prototype`. O símbolo do Expo é marca de terceiro. Troque todas antes de marcar um jogo como produção.

## Carregar e descartar modelos

O template não impõe engine 3D. src/lib/asset-cache.ts conta referências por chave. A cena chama `acquire` ao montar e `release` ao desmontar. A última liberação chama o `dispose` da engine escolhida. Cargas concorrentes compartilham a mesma promessa e falhas não ficam em cache. tests/assets.test.mjs carrega beacon.glb com glTF Transform e confirma o descarte dos buffers. Com three.js, por exemplo, o dispose percorre geometrias, materiais e texturas.
4. Para serviço externo futuro use somente um processo de build autorizado, com segredo do ambiente ou cofre de CI, escopo mínimo, teto de custo e timeout. Nunca use EXPO_PUBLIC_, app.json, logs ou chaves no cliente. Revise termos, retenção e autorização antes do upload. Sem chave use a geração local. Revogue credenciais expostas.
