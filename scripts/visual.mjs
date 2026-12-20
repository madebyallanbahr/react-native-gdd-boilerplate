import { createHash } from 'node:crypto';

export const types = [
  'visual',
  'ui',
  'gameplay',
  'asset-2d',
  'asset-3d',
  'technical',
];
export const screens = ['pause', 'settings', 'main', 'hud', 'inventory'];
export function intent(query, explicit) {
  if (explicit !== undefined && !types.includes(explicit))
    throw Error('Tipo inválido. Use ' + types.join(', '));
  const has = (t) => query.includes(t);
  const screen = screens.find(has) || (has('menu') ? 'main' : undefined);
  function infer() {
    if (has('technical')) return 'technical';
    if (has('3d') || has('asset-3d')) return 'asset-3d';
    if (has('2d') || has('asset-2d') || has('sprite') || has('icon'))
      return 'asset-2d';
    if (screen || has('ui')) return 'ui';
    if (has('gameplay')) return 'gameplay';
    if (has('visual')) return 'visual';
  }
  const type = explicit || infer();
  return {
    type,
    screen: type === 'ui' || type === 'visual' ? screen : undefined,
  };
}

export function matches(row, { type, screen }) {
  if (!type) return true;
  if (type === 'visual') {
    if (!row.type || row.type === 'technical') return false;
  } else if (row.type !== type) return false;
  return !screen || row.screen === screen;
}

const ghost = 'IanNorris/GhostChess';
const solitaire = 'TobiasBielefeld/Simple-Solitaire';
const folder = 'fastlane/metadata/en/phoneScreenshots';
const icons = 'yairm210/Unciv';
const iconFolder = 'android/Images.Icons/OtherIcons';
export const visualSources = new Map([
  [
    'ghostchess',
    'https://api.github.com/repos/' + ghost + '/contents/screenshots',
  ],
  [
    'solitaire',
    'https://api.github.com/repos/' + solitaire + '/contents/' + folder,
  ],
  [
    'unciv',
    'https://api.github.com/repos/' + icons + '/contents/' + iconFolder,
  ],
  ['polyhaven', 'https://api.polyhaven.com/assets?t=models'],
]);

// Only attach observations to the exact Git blobs inspected.
const ghostNotes = new Map([
  [
    '07-pause-menu.png:c2d3b97407e8e6ffdab6d5d3dfbb298b8d4b548e',
    'Modal cinza sobre tabuleiro escurecido. Duas caixas de som e música acima de Resume verde e Return to Menu cinza.',
  ],
  [
    '01-main-menu.png:f41a56496840d25b5cc7594129df2f2286ba3465',
    'Coluna central sobre cinza escuro. Seletores verdes de modo e cor, controles azuis de profundidade e Start Game verde no fim.',
  ],
]);
const reviewed = new Map([
  [
    '07a06fcb43aa60eefdec473545e79f47904857cc',
    [
      'main',
      'Main menu',
      'Barra azul sobre grade verde de miniaturas com nomes. A escolha de modalidade é a ação sugerida. Há uma legenda promocional acima da captura.',
    ],
  ],
  [
    'bd43560f5326d76b432d486c78e62a449cdfd28b',
    [
      'settings',
      'Settings',
      'Cabeçalho azul e lista branca. Títulos escuros agrupam valores cinza por variante. A caixa marcada indica ajuste binário. Há uma legenda promocional acima da captura.',
    ],
  ],
  [
    'f9d8d452c80e870b6317cadb77666f151646b0ae',
    [
      'play',
      'Gameplay',
      'Cartas brancas sobre mesa verde. A coluna de cartas ocupa o centro e a barra inferior oferece desfazer e ajustes. Legenda promocional no topo.',
    ],
  ],
]);

function candidate(source, title, tags, type, note, screen) {
  return {
    id: 'web-' + createHash('sha256').update(source).digest('hex').slice(0, 16),
    source,
    title,
    tags,
    type,
    screen,
    note,
    date: new Date().toISOString().slice(0, 10),
    assets: [],
    rights:
      type === 'asset-3d'
        ? 'Poly Haven · modelo CC0. Confira a ficha e os créditos.'
        : 'Somente consulta. Direitos da imagem não verificados para reprodução.',
  };
}
export function visualEntries(name, data) {
  const parsed = JSON.parse(data);
  if (name === 'polyhaven') {
    if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object')
      throw Error();
    return Object.entries(parsed).flatMap(([id, item]) => {
      if (
        !/^[a-zA-Z0-9_-]{1,90}$/.test(id) ||
        item?.type !== 2 ||
        typeof item.name !== 'string' ||
        !/^[a-zA-Z0-9 ()_-]{1,100}$/.test(item.name)
      )
        return [];
      const tags = [item.tags, item.categories].flatMap((a) =>
        Array.isArray(a)
          ? a
              .filter(
                (t) => typeof t === 'string' && /^[a-zA-Z0-9 -]{1,40}$/.test(t),
              )
              .slice(0, 20)
          : [],
      );
      return candidate(
        'https://polyhaven.com/a/' + id,
        item.name,
        ['3d', 'asset-3d', ...tags],
        'asset-3d',
        'Catálogo de modelos Poly Haven. Prévia não inspecionada.',
      );
    });
  }
  if (!Array.isArray(parsed) || parsed.length > 1000) throw Error();
  return parsed.flatMap((item) => {
    if (
      item?.type !== 'file' ||
      typeof item.name !== 'string' ||
      !/^[a-zA-Z0-9_-]{1,80}\.png$/.test(item.name) ||
      typeof item.sha !== 'string' ||
      !/^[0-9a-f]{40}$/.test(item.sha)
    )
      return [];
    if (name === 'ghostchess') {
      const screen = /^\d+-(main-menu|pause-menu|settings)\.png$/
        .exec(item.name)?.[1]
        ?.split('-')[0];
      if (!screen) return [];
      const observed = ghostNotes.get(item.name + ':' + item.sha);
      const revision = observed
        ? '5551995882633400600f06bfcd959056aa48eee3'
        : 'HEAD';
      const row = candidate(
        'https://github.com/' +
          ghost +
          '/blob/' +
          revision +
          '/screenshots/' +
          item.name,
        'GhostChess · ' + screen + ' menu',
        ['chess', 'game', 'menu', 'ui', screen],
        'ui',
        'Xadrez para web e Android. Captura do projeto, sem confirmação de aparelho. ' +
          (observed ||
            'Classificação pelo nome do arquivo. Imagem não inspecionada.'),
        screen,
      );
      if (observed && screen === 'pause') row.direction = { color: ['green'] };
      return row;
    }
    if (name === 'unciv') {
      const label = item.name.slice(0, -4).replace(/([a-z])([A-Z])/g, '$1 $2');
      return candidate(
        'https://github.com/' +
          icons +
          '/blob/master/' +
          iconFolder +
          '/' +
          item.name,
        'Unciv ' + label,
        ['icon', '2d', 'asset-2d', label],
        'asset-2d',
        'Ícone listado pelo projeto Unciv. Imagem não inspecionada.',
      );
    }
    const match = reviewed.get(item.sha);
    if (!match) return [];
    const [screen, label, note] = match;
    const play = screen === 'play';
    return candidate(
      'https://github.com/' +
        solitaire +
        '/blob/b421523616e192ad8304bc4ffafa53ce8a276908/' +
        folder +
        '/' +
        { main: 1, settings: 6, play: 2 }[screen] +
        '.png',
      'Simple Solitaire · ' + label,
      [
        'mobile',
        'android',
        'game',
        'cards',
        'solitaire',
        ...(play ? ['gameplay'] : ['menu', screen, 'ui']),
      ],
      play ? 'gameplay' : 'ui',
      'Fastlane Android · cartas. ' + note,
      play ? undefined : screen,
    );
  });
}
