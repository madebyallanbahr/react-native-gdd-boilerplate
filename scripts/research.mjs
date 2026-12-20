import { visualSources, visualEntries } from './visual.mjs';
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';

const catalogs = new Map([
  ['expo', 'https://docs.expo.dev/llms.txt'],
  ['rn', 'https://reactnative.dev/llms.txt'],
  ['mdn', 'https://developer.mozilla.org/en-US/search-index.json'],
]);

async function download(endpoint) {
  const response = await fetch(endpoint, {
    ...(endpoint.startsWith('https://api.')
      ? {
          headers: {
            'User-Agent':
              'GDD-References/1.0 (https://github.com/madebyallanbahr/react-native-gdd-boilerplate)',
          },
        }
      : {}),
    signal: AbortSignal.timeout(5000),
    redirect: 'error',
    credentials: 'omit',
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw Error();
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    if (size > 2_000_000) throw Error();
    chunks.push(chunk);
  }
  return new TextDecoder('utf8', { fatal: true }).decode(Buffer.concat(chunks));
}

function entries(name, data) {
  if (name === 'mdn') return JSON.parse(data);
  return Array.from(
    data.matchAll(/^- \[([^\]\r\n]{1,120})\]\(([^)\s]{1,250})\)/gm),
    ([, title, url]) => ({ title, url }),
  );
}

function qualify(item, endpoint, query, terms) {
  const { title, url } = item ?? {};
  if (
    typeof title !== 'string' ||
    !/^[\p{L}\p{N} .,:+()_/-]{1,120}$/u.test(title) ||
    typeof url !== 'string' ||
    url.length > 250 ||
    !/^(?:https:\/\/[a-z.]+)?\/[a-zA-Z0-9_./-]+$/.test(url) ||
    url.includes('..')
  )
    return;
  let link;
  try {
    link = new URL(url, endpoint);
  } catch {
    return;
  }
  if (
    link.origin !== new URL(endpoint).origin ||
    link.username ||
    link.password ||
    link.pathname.includes('//') ||
    !/^\/(?:versions|docs|en-US\/docs|guides|sdk|workflow|router|develop|build|submit|distribution|deploy|eas|tutorial)\//.test(
      link.pathname,
    )
  )
    return;
  const tags = terms(title);
  if (!tags.length || !query.every((t) => tags.includes(t))) return;
  const source = link.href;
  return {
    id: 'web-' + createHash('sha256').update(source).digest('hex').slice(0, 16),
    title,
    type: 'technical',
    tags,
    source,
    date: new Date().toISOString().slice(0, 10),
    rights:
      'Licença não verificada. Apenas consulta, sem autorização de reprodução.',
    assets: [],
    note:
      'Título listado em ' +
      endpoint +
      '. Verifique versão e conteúdo na fonte antes de usar.',
  };
}

function defaults({ type, screen }, query) {
  if (!type || type === 'technical') return 'expo,rn,mdn';
  if (type === 'asset-3d') return 'polyhaven';
  if (type === 'asset-2d') return 'unciv';
  if (type === 'visual' && !screen)
    return 'solitaire,ghostchess,unciv,polyhaven';
  if (screen === 'pause') return 'ghostchess';
  if (type === 'gameplay' || screen === 'settings' || query.includes('mobile'))
    return 'solitaire';
  return 'solitaire,ghostchess';
}
export async function research(query, terms, selection, wanted) {
  selection ??= defaults(wanted, query);
  const names = new Set(selection.split(','));
  if (
    [...names].some((name) => !catalogs.has(name) && !visualSources.has(name))
  )
    throw Error(
      'Fonte inválida. Use expo,rn,mdn,solitaire,ghostchess,unciv,polyhaven.',
    );
  const found = [];
  for (const name of names) {
    const endpoint = catalogs.get(name);
    try {
      if (visualSources.has(name)) {
        found.push(
          ...visualEntries(name, await download(visualSources.get(name))),
        );
        continue;
      }
      const items = entries(name, await download(endpoint));
      if (!Array.isArray(items) || !items.length || items.length > 30000)
        throw Error();
      for (const item of items) {
        const row = qualify(item, endpoint, query, terms);
        if (row) found.push(row);
      }
    } catch {
      console.error('Índice indisponível ou inválido:', name);
    }
  }
  for (const row of found) row.tags = row.tags.filter((t) => terms(t).length);
  return found.sort(
    (a, b) =>
      a.tags.length - b.tags.length || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
}
