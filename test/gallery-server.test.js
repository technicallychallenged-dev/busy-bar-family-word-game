import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import net from 'node:net';
import http from 'node:http';
test('gallery serves only dedicated public files and rejects traversal', async () => {
  const reservation = net.createServer();
  await new Promise((r) => reservation.listen(0, '127.0.0.1', r));
  const port = reservation.address().port;
  await new Promise((r) => reservation.close(r));
  const child = spawn(process.execPath, ['gallery/server.mjs'], {
    env: { ...process.env, HOST: '127.0.0.1', PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(Error('server startup timeout')), 5000);
      child.stdout.once('data', () => {
        clearTimeout(timer);
        resolve();
      });
      child.once('error', reject);
      child.once('exit', (code) => {
        clearTimeout(timer);
        reject(Error('early exit ' + code));
      });
    });
    const request = (path, method = 'GET') =>
      new Promise((resolve, reject) => {
        const req = http.request({ hostname: '127.0.0.1', port, path, method }, (res) => {
          res.resume();
          res.on('end', () => resolve(res.statusCode));
        });
        req.on('error', reject);
        req.end();
      });
    for (const path of ['/', '/app.js', '/style.css']) assert.equal(await request(path), 200, path);
    for (const path of [
      '/src/words.js',
      '/%2e%2e/README.md',
      '/server.mjs',
      '/.env',
      '/%00',
      '/%5c..%5cREADME.md',
    ])
      assert.equal(await request(path), 404, path);
    assert.equal(await request('/', 'POST'), 405);
  } finally {
    child.kill();
    await new Promise((r) => (child.exitCode !== null ? r() : child.once('exit', r)));
  }
});
