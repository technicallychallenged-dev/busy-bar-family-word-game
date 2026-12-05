import http from 'node:http';
import { realpath, stat, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = await realpath(fileURLToPath(new URL('.', import.meta.url)));
const host = process.env.HOST || '127.0.0.1';
const port = Number(process.env.PORT || 4173);
if (!Number.isInteger(port) || port < 1024 || port > 65535)
  throw new Error('PORT must be 1024–65535');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
};
http
  .createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'none'; frame-ancestors 'none'",
    );
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' });
      res.end();
      return;
    }
    try {
      const pathname = decodeURIComponent((req.url || '/').split('?')[0]);
      if (
        pathname.includes(String.fromCharCode(0)) ||
        pathname.includes(String.fromCharCode(92)) ||
        pathname.split('/').includes('..')
      )
        throw new Error('Invalid path');
      const target = await realpath(
        path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname)),
      );
      if (!target.startsWith(root + path.sep) || !(await stat(target)).isFile())
        throw new Error('Not public');
      const type = types[path.extname(target)];
      if (!type) throw new Error('Not public');
      const body = await readFile(target);
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': body.length });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
    }
  })
  .listen(port, host, () => console.log('Gallery: http://' + host + ':' + port));
