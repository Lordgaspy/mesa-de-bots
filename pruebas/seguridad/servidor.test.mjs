// SEGURIDAD DEL SERVIDOR LOCAL: no sale de la carpeta del juego ni se cae con peticiones raras.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import { arranca } from '../../herramientas/servidor.mjs';

let servidor;
before(async () => (servidor = await arranca(0)));
after(() => servidor.close());

// Petición en crudo: la ruta llega tal cual, sin que nadie la normalice antes
const pide = (ruta, metodo = 'GET') =>
  new Promise((listo, falla) => {
    const r = request(
      { host: '127.0.0.1', port: servidor.address().port, path: ruta, method: metodo },
      (res) => {
        let cuerpo = '';
        res.on('data', (d) => (cuerpo += d));
        res.on('end', () => listo({ codigo: res.statusCode, cabeceras: res.headers, cuerpo }));
      },
    );
    r.on('error', falla);
    r.end();
  });

test('sirve el juego con cabeceras de seguridad', async () => {
  const r = await pide('/index.html');
  assert.equal(r.codigo, 200);
  assert.match(r.cabeceras['content-security-policy'], /script-src 'self'/);
  assert.match(r.cabeceras['content-security-policy'], /object-src 'none'/);
  assert.equal(r.cabeceras['x-content-type-options'], 'nosniff');
  assert.equal(r.cabeceras['referrer-policy'], 'no-referrer');
});

test('no deja salir de la carpeta del juego', async () => {
  for (const ruta of [
    '/../../../../etc/passwd',
    '/%2e%2e/%2e%2e/%2e%2e/etc/passwd',
    '/..%2f..%2f..%2fetc%2fpasswd',
    '/Comun/../../../etc/passwd',
    '/%2e%2e%5c%2e%2e%5cetc%5cpasswd',
  ]) {
    const r = await pide(ruta);
    assert.ok([400, 403, 404].includes(r.codigo), `${ruta}: ${r.codigo}`);
    assert.doesNotMatch(r.cuerpo, /root:/, ruta);
  }
});

test('no enseña carpetas ocultas, dependencias ni archivos con bytes nulos', async () => {
  for (const ruta of [
    '/.git/config',
    '/.github/workflows/pruebas.yml',
    '/node_modules/playwright/package.json',
    '/.gitignore',
    '/index.html%00.js',
  ])
    assert.equal((await pide(ruta)).codigo, 403, ruta);
});

test('no se cae con direcciones mal formadas y solo acepta lecturas', async () => {
  assert.equal((await pide('/%E0%A4%A')).codigo, 400);
  assert.equal((await pide('/%')).codigo, 400);
  for (const metodo of ['POST', 'PUT', 'DELETE'])
    assert.equal((await pide('/index.html', metodo)).codigo, 405);
  assert.equal((await pide('/index.html', 'HEAD')).codigo, 200);
  assert.equal((await pide('/index.html')).codigo, 200, 'sigue vivo después de todo');
});

test('solo escucha en este ordenador', () => assert.equal(servidor.address().address, '127.0.0.1'));
