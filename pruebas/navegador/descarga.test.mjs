// LA DESCARGA: el paquete de dist/ se juega abriendo index.html, sin servidor (file://).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const RAIZ = join(import.meta.dirname, '../..');
const CHROME = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(
  existsSync,
);

let navegador;
before(async () => {
  execFileSync(process.execPath, [join(RAIZ, 'herramientas/empaqueta.mjs')]);
  navegador = await chromium.launch({
    executablePath: CHROME,
    args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  });
});
after(async () => {
  await navegador?.close();
});

test('el paquete trae lo justo para jugar', () => {
  for (const f of ['index.html', 'LEEME.txt', 'Comun/lib/three.min.js', 'Fase5/torre/js/escena.js'])
    assert.ok(existsSync(join(RAIZ, 'dist', f)), f);
  for (const f of ['pruebas', 'node_modules', 'herramientas', 'Fase1/habitacion/pruebas', '.git'])
    assert.ok(!existsSync(join(RAIZ, 'dist', f)), f);
});

test(
  'se juega abriendo el archivo: carga, salta de fase y recuerda dónde estabas',
  { timeout: 60000 },
  async () => {
    const contexto = await navegador.newContext({ viewport: { width: 390, height: 844 } });
    const pagina = await contexto.newPage();
    const errores = [];
    pagina.on('pageerror', (e) => errores.push(e.message));
    await pagina.goto(pathToFileURL(join(RAIZ, 'dist/index.html')).href);
    const juego = pagina.frameLocator('#fase');
    await juego.locator('#menu').waitFor({ state: 'visible', timeout: 20000 });
    const fase = () =>
      pagina
        .frames()[1]
        .url()
        .match(/Fase(\d)/)?.[1];
    assert.equal(fase(), '1');

    // Un mensaje que no viene del marco no mueve nada
    await pagina.evaluate(() => postMessage({ juego: 'mesa-de-bots', fase: 5 }, '*'));
    await pagina.waitForTimeout(800);
    assert.equal(fase(), '1');

    await pagina.frames()[1].evaluate('Guardado.irA(2)');
    await juego.locator('#menu').waitFor({ state: 'visible', timeout: 20000 });
    for (let i = 0; i < 40 && fase() !== '2'; i++) await pagina.waitForTimeout(250);
    assert.equal(fase(), '2', 'salta al garaje');
    await pagina.reload();
    await juego.locator('#menu').waitFor({ state: 'visible', timeout: 20000 });
    assert.equal(fase(), '2', 'al volver a abrir, sigue en el garaje');
    // Pasados 10 segundos no debe salir el aviso de «no se ha podido abrir»
    await pagina.waitForTimeout(10500);
    assert.ok(await pagina.locator('#aviso').isHidden());
    assert.deepEqual(errores, []);
    await contexto.close();
  },
);
