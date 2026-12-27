// Each concept is atomic. A dark background and a wooden piece do not prove dark wood.
const vocabulary = {
  style: [
    'premium minimalist|minimalist premium|minimalista premium|premium minimalista|luxury minimalist',
    'cartoon casual|casual cartoon|cartum casual',
    'medieval fantasy|fantasy medieval|medieval fantastico|fantasia medieval',
    'pixel art retro|retro pixel art|pixel art|pixelado retro',
    'dark fantasy|fantasia sombria|fantasia obscura',
    'sci fi futuristic|futuristic sci fi|sci fi futurista|ficcao cientifica futurista|sci fi',
    'cozy relaxing|relaxing cozy|cozy relaxante|aconchegante relaxante|cozy|aconchegante',
    'minimalist|minimalista',
    'premium',
    'cartoon|cartum',
    'low poly|lowpoly|poligonal|baixo poligono|poucos poligonos',
    'cel shading|cel shaded|toon|sombreado cartum|sombreamento cartum',
    'monochrome|monocromatico|monocromatica',
    'futuristic|futurista',
    'retro',
    'relaxing|relaxante',
  ],
  color: [
    'gold|dourado|dourada|ouro',
    'black|preto|preta',
    'white|branco|branca',
    'blue|azul',
    'red|vermelho|vermelha',
    'green|verde',
    'pink|rosa',
    'orange|laranja',
    'brown|marrom',
    'ivory|marfim',
    'purple|roxo',
    'pastel|pasteis',
    'cyan|ciano',
    'yellow|amarelo|amarela',
    'teal|turquesa|turquoise',
  ],
  material: [
    'dark wood|madeira escura',
    'wood|madeira',
    'stone|pedra',
    'metal|metalico',
    'glass|vidro',
    'marble|marmore',
  ],
  detail: [
    'gold accents|golden accents|gold details|detalhes dourados|acentos dourados|detalhes em ouro|detalhes em dourado|toques dourados',
    'neon|neon glow',
    'glow|brilho',
    'outline|contorno',
    'chains|correntes',
    'flat shading|facetado|facetada|faceted',
    'fog|nevoa|neblina',
    'depth of field|desfoque de fundo',
    'rounded shapes|formas arredondadas',
  ],
};
export const fields = Object.keys(vocabulary);
const normalize = (s) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[-_\s]+/g, ' ')
    .trim();
const phrases = fields
  .flatMap((field) =>
    vocabulary[field].flatMap((group) => {
      const names = group.split('|');
      return names.map((name) => ({ field, name, value: names[0] }));
    }),
  )
  .sort((a, b) => b.name.length - a.name.length);

export function validateDirection(data) {
  if (data === undefined) return;
  if (!data || typeof data !== 'object' || !Object.keys(data).length)
    throw Error('Direção inválida.');
  const result = {};
  for (const [field, list] of Object.entries(data)) {
    if (!fields.includes(field) || !Array.isArray(list) || !list.length)
      throw Error('Campo visual inválido.');
    result[field] = [
      ...new Set(
        list.map((raw) => {
          const hit =
            typeof raw === 'string' &&
            phrases.find((p) => p.field === field && p.name === normalize(raw));
          if (!hit)
            throw Error(
              'Valor inválido para --' +
                field +
                '. Consulte scripts/direction.mjs.',
            );
          return hit.value;
        }),
      ),
    ];
  }
  return result;
}

export function extract(prompt, values) {
  const flags = fields.filter((f) => values[f]);
  const required = flags.length
    ? validateDirection(
        Object.fromEntries(
          flags.map((f) => [f, values[f].flatMap((s) => s.split(','))]),
        ),
      )
    : {};
  const direction = structuredClone(required);
  let rest = prompt.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  if (values.type !== 'technical') {
    for (const { name, field, value } of phrases) {
      const pattern = new RegExp(
        '\\b' + name.replaceAll(' ', '[-_\\s]+') + '\\b',
        'g',
      );
      rest = rest.replace(pattern, () => {
        const list = (direction[field] ??= []);
        if (!list.includes(value)) list.push(value);
        return ' ';
      });
    }
  }
  return { direction, required, rest };
}

export function compare(row, direction) {
  const matched = [],
    missing = [];
  for (const [field, list] of Object.entries(direction)) {
    for (const value of list) {
      (row.direction?.[field]?.includes(value) ? matched : missing).push(
        field + '=' + value,
      );
    }
  }
  return { matched, missing };
}
