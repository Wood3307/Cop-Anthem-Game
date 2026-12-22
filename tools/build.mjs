import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = new URL('../', import.meta.url);
const [template, css, bundle] = await Promise.all([
  readFile(new URL('index.html', root), 'utf8'),
  readFile(new URL('style.css', root), 'utf8'),
  build({
    absWorkingDir: fileURLToPath(root),
    entryPoints: ['src/main.js'],
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: 'es2020',
    charset: 'utf8',
    legalComments: 'inline',
  }),
]);

const slots = new Map([
  ['<link rel="stylesheet" href="./style.css">', '<style>\n' + css.replace(/<\/style/gi, s => '<\\' + s.slice(1)) + '\n</style>'],
  ['<script type="module" src="./src/main.js"></script>', '<script>\n' + bundle.outputFiles[0].text + '\n</script>'],
]);
// Carry every local sprite used by the game into the one-file edition.
const sheets = new Set(bundle.outputFiles[0].text.match(/\.\/src\/[\w/-]+\.png/g));
for (const path of sheets) {
  const image = await readFile(new URL(path, root), 'base64');
  slots.set(path, 'data:image/png;base64,' + image);
}
let html = template;
for (const [tag, source] of slots) {
  if (html.split(tag).length !== 2) throw new Error('离线版需要一处资源入口：' + tag);
  // A callback preserves JavaScript dollar signs (including $&, $1 and $$).
  html = html.replace(tag, () => source);
}
await mkdir(new URL('dist/', root), { recursive: true });
await writeFile(new URL('dist/index.html', root), html, 'utf8');
console.log('已生成离线版 dist/index.html，可双击打开。');
