// SEGURIDAD EN EL NAVEGADOR: partidas manipuladas con código dentro, y la política que bloquea scripts ajenos.
import { test, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
import { arranca } from '../../herramientas/servidor.mjs';

const CHROME = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(
  existsSync,
);
const ATAQUE = '<img src=x onerror="top.atacado=(top.atacado||0)+1"><script>top.atacado=1</script>';
const RUTAS = {
  1: 'Fase1/habitacion',
  2: 'Fase2/garaje',
  3: 'Fase3/oficina',
  4: 'Fase4/planta',
  5: 'Fase5/torre',
};

let servidor;
let navegador;
before(async () => {
  servidor = await arranca(0);
  navegador = await chromium.launch({
    executablePath: CHROME,
    args: [
      '--no-sandbox',
      '--no-proxy-server',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
    ],
  });
});
const abiertos = [];
afterEach(async () => {
  for (const c of abiertos.splice(0)) await c.close().catch(() => {});
});
after(async () => {
  await navegador?.close();
  servidor?.close();
});
const url = (r) => `http://localhost:${servidor.address().port}/${r}`;

// Abre una fase, deja que guarde su partida, la manipula con `cambia` y vuelve a abrirla
async function manipula(fase, cambia) {
  const contexto = await navegador.newContext({ viewport: { width: 390, height: 844 } });
  abiertos.push(contexto);
  const pagina = await contexto.newPage();
  const errores = [];
  pagina.on('pageerror', (e) => errores.push(e.message));
  if (fase > 1)
    await pagina.addInitScript(
      (f) =>
        !localStorage.getItem('mesa-de-bots') &&
        localStorage.setItem(
          'mesa-de-bots',
          JSON.stringify({ version: 2, fase: f, alcanzada: f, empresa: 'ejemplo' }),
        ),
      fase,
    );
  await pagina.goto(url(`${RUTAS[fase]}/index.html`));
  await pagina.waitForFunction(
    () => document.querySelector('#menu') && !document.querySelector('#menu').hidden,
  );
  await pagina.evaluate(
    ([codigo, ataque]) => {
      const g = JSON.parse(localStorage.getItem('mesa-de-bots'));
      new Function('g', 'ataque', codigo)(g, ataque);
      localStorage.setItem('mesa-de-bots', JSON.stringify(g));
      // La página guardaría su propia versión al cerrarse: se le impide
      Storage.prototype.setItem = () => {};
    },
    [cambia, ATAQUE],
  );
  await pagina.goto(url(`${RUTAS[fase]}/index.html`));
  await pagina.waitForFunction(
    () => document.querySelector('#menu') && !document.querySelector('#menu').hidden,
  );
  const entra = pagina.locator('#mgo:visible, #mnew:visible').first();
  await entra.click();
  if (await pagina.locator('#iskip').isVisible()) await pagina.locator('#iskip').click();
  await pagina.waitForTimeout(800);
  for (const t of ['#t-diario', '#t-equipo', '#t-control', '#t5'])
    if (await pagina.locator(t).count()) await pagina.locator(t).click();
  await pagina.waitForTimeout(400);
  const resultado = await pagina.evaluate(() => ({
    atacado: window.atacado,
    danada: localStorage.getItem('mesa-de-bots-danada'),
    html: document.body.innerHTML,
    // Elementos que el juego nunca crea: si aparecen, alguien ha colado HTML
    peligrosos: document.querySelectorAll('[onerror], [onload], script:not([src]), img[src="x"]').length,
  }));
  await contexto.close();
  return { ...resultado, errores };
}

test('un texto con código en el diario de la empresa se muestra como texto', async () => {
  const r = await manipula(3, "g.empresa.diario = [ataque, 'Día 1: ' + ataque];");
  assert.equal(r.atacado, undefined);
  assert.deepEqual(r.errores, []);
  assert.ok(r.html.includes('&lt;img src=x'), 'se ve el texto, escapado');
  assert.equal(r.peligrosos, 0);
});

test('un bot con código en el nombre se limpia antes de pintarlo', async () => {
  const r = await manipula(
    4,
    "g.empresa.taller = [{ nombre: ataque, cuando: 'baja', cuanto: 1, ventana: 60, gana: 2, pierde: 1, horas: 4 }];",
  );
  assert.equal(r.atacado, undefined);
  assert.deepEqual(r.errores, []);
  assert.equal(r.peligrosos, 0);
  assert.match(r.html, /imgsrc=x|img src=x/, 'el nombre se ve, ya limpio');
});

test('una empresa con datos imposibles se aparta y se empieza de nuevo', async () => {
  for (const cambio of [
    'g.empresa.cuentas[0].id = ataque;',
    "g.empresa.caja = 'muchísimo';",
    "g.empresa.cola = [{ tipo: 'dilema', evento: 'constructor' }];",
    'g.empresa.equipo = 7;',
  ]) {
    const r = await manipula(3, cambio);
    assert.equal(r.atacado, undefined, cambio);
    assert.deepEqual(r.errores, [], cambio);
    assert.ok(r.danada, `${cambio}: se guarda aparte`);
    assert.ok(r.html.includes('estaba dañada'), cambio);
  }
});

test('una habitación manipulada no rompe la fase 1', async () => {
  for (const cambio of [
    "g.habitacion = { ...g.habitacion, log: [ataque, 5, null], why: [[1, ataque], 'x'], nl: [{}] };",
    "g.habitacion = { ...g.habitacion, cash: 'infinito' };",
    'g.habitacion = [1, 2, 3];',
    "g.fase = '../../../etc'; g.alcanzada = -1;",
  ]) {
    const r = await manipula(1, cambio);
    assert.equal(r.atacado, undefined, cambio);
    assert.deepEqual(r.errores, [], cambio);
  }
});

test('la política de seguridad bloquea cualquier script que no sea del juego', async () => {
  const contexto = await navegador.newContext();
  abiertos.push(contexto);
  const pagina = await contexto.newPage();
  const bloqueos = [];
  pagina.on('console', (m) => /Content Security Policy/.test(m.text()) && bloqueos.push(m.text()));
  await pagina.goto(url('Fase3/oficina/index.html'));
  await pagina.waitForTimeout(500);
  const intento = await pagina.evaluate(async () => {
    const s = document.createElement('script');
    s.textContent = 'window.inyectado = 1';
    document.head.append(s);
    const fuera = document.createElement('script');
    fuera.src = 'https://ejemplo.invalid/malo.js';
    document.head.append(fuera);
    const img = new Image();
    img.src = 'https://ejemplo.invalid/espia.png';
    await new Promise((r) => setTimeout(r, 300));
    return window.inyectado;
  });
  assert.equal(intento, undefined);
  assert.ok(bloqueos.length >= 3, `bloqueos: ${bloqueos.length}`);
  await contexto.close();
});
