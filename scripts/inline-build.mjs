import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const project = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const output = join(project, 'dist', 'index.html');
let html = await readFile(output, 'utf8');

async function inlineAsset(match, url, kind) {
  const asset = resolve(project, 'dist', url.replace(/^\.\//, ''));
  if (!asset.startsWith(resolve(project, 'dist') + sep)) {
    throw new Error(`Unexpected asset path: ${url}`);
  }
  let contents = await readFile(asset, 'utf8');
  if (kind === 'style') {
    for (const match of contents.matchAll(/url\((?:['"])?(\.\/[^)'" ]+\.(?:woff2?|ttf))(?:['"])?\)/g)) {
      const font = await readFile(resolve(dirname(asset), match[1]));
      const type = match[1].endsWith('.woff2') ? 'font/woff2' : match[1].endsWith('.woff') ? 'font/woff' : 'font/ttf';
      contents = contents.replace(match[0], () => `url(data:${type};base64,${font.toString('base64')})`);
    }
  }
  return kind === 'script'
    ? `<script type="module">${contents.replaceAll(/<\/script/gi, '<' + String.fromCharCode(92) + '/script')}</script>`
    : `<style>${contents.replaceAll(/<\/style/gi, '<' + String.fromCharCode(92) + '/style')}</style>`;
}

const scriptTag = html.match(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/);
const styleTag = html.match(/<link\b[^>]*\brel="stylesheet"[^>]*\bhref="([^"]+)"[^>]*>/);
if (!scriptTag || !styleTag) throw new Error('Could not find Vite output assets to inline.');
const inlinedScript = await inlineAsset(scriptTag[0], scriptTag[1], 'script');
const inlinedStyle = await inlineAsset(styleTag[0], styleTag[1], 'style');
html = html.replace(scriptTag[0], () => inlinedScript);
html = html.replace(styleTag[0], () => inlinedStyle);
const closingScripts = (html.match(/<\/script>/g) || []).length;
if (closingScripts !== 1) {
  throw new Error(`Standalone HTML contains ${closingScripts} closing script tags.`);
}
await writeFile(output, html, 'utf8');
console.log('Created standalone dist/index.html — open it directly, no server needed.');
