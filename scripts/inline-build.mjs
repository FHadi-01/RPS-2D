import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = join(project, 'dist', 'index.html');
let html = await readFile(output, 'utf8');

async function inlineAsset(match, url, kind) {
  const asset = resolve(project, 'dist', url.replace(/^\.\//, ''));
  if (!asset.startsWith(resolve(project, 'dist') + '\\')) {
    throw new Error(`Unexpected asset path: ${url}`);
  }
  const contents = await readFile(asset, 'utf8');
  return kind === 'script'
    ? `<script type="module">${contents.replaceAll('</script', '<\\/script')}</script>`
    : `<style>${contents.replaceAll('</style', '<\\/style')}</style>`;
}

const scriptTag = html.match(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/);
const styleTag = html.match(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>/);
if (!scriptTag || !styleTag) throw new Error('Could not find Vite output assets to inline.');
html = html.replace(scriptTag[0], await inlineAsset(scriptTag[0], scriptTag[1], 'script'));
html = html.replace(styleTag[0], await inlineAsset(styleTag[0], styleTag[1], 'style'));
await writeFile(output, html, 'utf8');
console.log('Created standalone dist/index.html — open it directly, no server needed.');
