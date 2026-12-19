import { createServer } from 'node:http';
import { readFile, realpath, stat } from 'node:fs/promises';
import { extname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)));
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
  '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.gif': 'image/gif',
  '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf',
};

// Only these two entry files and visible files below src are public.
function allowed(path) {
  if (path === 'index.html' || path === 'style.css') return true;
  return path.startsWith('src/') && path.split('/').every(part =>
    part && !part.startsWith('.') && !/[.: ]$|[\\:\x00-\x1f]/.test(part)
  );
}

async function locate(url) {
  const path = decodeURIComponent(url.split('?')[0]);
  if (!path.startsWith('/')) return null;
  const name = path === '/' ? 'index.html' : path.slice(1);
  if (!allowed(name)) return null;
  const file = await realpath(resolve(root, name));
  // Check again after resolving symlinks/junctions, including on Windows.
  if (!allowed(relative(root, file).split(sep).join('/'))) return null;
  return (await stat(file)).isFile() ? file : null;
}

const server = createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  try {
    const file = await locate(req.url);
    if (!file) return res.writeHead(404).end('Not found');
    const body = await readFile(file);
    res.writeHead(200, {
      'Content-Type': types[extname(file).toLowerCase()] || 'application/octet-stream',
      'Content-Length': body.length,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  } catch (error) {
    if (error instanceof URIError) return res.writeHead(400).end('Invalid URL');
    if (['ENOENT', 'ENOTDIR', 'EACCES'].includes(error.code)) return res.writeHead(404).end('Not found');
    console.error(error);
    res.writeHead(500).end('Could not load file');
  }
});

server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? '4173 端口已被占用，请检查游戏服务是否已经启动。' : error);
  process.exitCode = 1;
});
server.listen(4173, '127.0.0.1', () => {
  console.log('游戏地址 http://localhost:4173/   按 Ctrl+C 停止');
});
