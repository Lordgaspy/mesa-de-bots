// ERRORES CORREGIDOS: cada prueba repite un fallo encontrado jugando, para que no vuelva.
// No necesitan la escena 3D: sin ella el navegador va mucho más rápido.
import { test, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
import { arranca } from '../../herramientas/servidor.mjs';

const CHROME = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(
  existsSync,
);
const HABITACION = 'Fase1/habitacion/index.html';
const GARAJE = 'Fase2/garaje/index.html';

let servidor;
let navegador;
let contexto;
before(async () => {
  servidor = await arranca(0);
  navegador = await chromium.launch({
    executablePath: CHROME,
    args: ['--no-sandbox', '--no-proxy-server', '--disable-gpu', '--disable-3d-apis'],
  });
});
afterEach(() => contexto?.close());
after(async () => {
  await navegador?.close();
  servidor?.close();
});

const url = (ruta) => `http://localhost:${servidor.address().port}/${ruta}`;
async function pagina() {
  contexto = await navegador.newContext({ viewport: { width: 1100, height: 700 } });
  return contexto.newPage();
}
const guardada = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('mesa-de-bots')));
const pulsa = (p, id) => p.evaluate((i) => document.getElementById(i).click(), id);
// Cambia la partida guardada y vuelve a abrir. La página que se cierra también guarda: se escribe después
async function retoca(p, ruta, cambia) {
  const partida = await guardada(p);
  cambia(partida);
  await p.evaluate(
    (t) => addEventListener('pagehide', () => localStorage.setItem('mesa-de-bots', t)),
    JSON.stringify(partida),
  );
  await p.goto(url(ruta));
  await p.locator('#menu').waitFor();
}
// Una habitación empezada, con los cambios que pida la prueba
async function habitacion(p, cambios = {}, resto = {}) {
  await p.goto(url(HABITACION));
  await pulsa(p, 'mnew');
  await pulsa(p, 'iskip');
  await retoca(p, HABITACION, (x) => {
    Object.assign(x.habitacion, { seen: 5 }, cambios);
    Object.assign(x, resto);
  });
}
const TERMINADA = { won: 1, rep: 100, pal: 1 };

test('volver a la habitación no borra la oficina', { timeout: 60000 }, async () => {
  const p = await pagina();
  await habitacion(p, TERMINADA, { empresa: 'ejemplo', fase: 3, alcanzada: 3 });
  await p.goto(url('Fase3/oficina/index.html'));
  const antes = (await guardada(p)).empresa;
  await pulsa(p, 'mhab');
  await p.waitForURL('**/habitacion/**');
  await p.locator('#mgar', { hasText: 'Volver a la oficina' }).click();
  await p.waitForURL('**/oficina/**');
  const { empresa, fase } = await guardada(p);
  assert.equal(fase, 3);
  assert.equal(empresa.fase, 3);
  assert.equal(empresa.caja, antes.caja);
  assert.equal(empresa.semilla, antes.semilla);
});

test('una partida nueva empieza también sin empresa', { timeout: 60000 }, async () => {
  const p = await pagina();
  await habitacion(p, TERMINADA, { empresa: 'ejemplo', fase: 2, alcanzada: 2 });
  await p.goto(url(GARAJE));
  await pulsa(p, 'mhab');
  await p.waitForURL('**/habitacion/**');
  await p.locator('#mnew').click();
  await p.locator('#dop button').first().click();
  await pulsa(p, 'iskip');
  const x = await guardada(p);
  assert.equal(x.empresa, null);
  assert.equal(x.inicioFase, null);
  assert.equal(x.alcanzada, 1);
  assert.equal(x.habitacion.won, 0);
});

test('si hay una empresa, empezar en la habitación pide confirmación', { timeout: 60000 }, async () => {
  const p = await pagina();
  await p.goto(url(HABITACION));
  await retoca(p, HABITACION, (x) => Object.assign(x, { habitacion: null, empresa: { fase: 2 } }));
  await p.locator('#mnew').click();
  assert.ok(await p.locator('#dlg').isVisible());
  assert.deepEqual((await guardada(p)).empresa, { fase: 2 });
});

test('Esc no cierra un diálogo sin responder', { timeout: 60000 }, async () => {
  const p = await pagina();
  await habitacion(p, { t: 599, seen: 0 });
  await p.locator('#mgo').click();
  await p.locator('#dt1', { hasText: 'Tu primo quiere entrar' }).waitFor();
  const insiste = async () => {
    for (let i = 0; i < 6; i++) {
      await p.keyboard.press('Escape');
      await p.waitForTimeout(120);
    }
  };
  await insiste();
  assert.ok(await p.locator('#dlg').isVisible(), 'el dilema de la habitación sigue ahí');
  await p.locator('#dop button').last().click();
  assert.ok(await p.locator('#dlg').isHidden(), 'al responder, se cierra');
  const hora = await p.textContent('#clock');
  await p.waitForTimeout(1500);
  assert.notEqual(await p.textContent('#clock'), hora, 'y el reloj sigue');

  await retoca(p, GARAJE, (x) => Object.assign(x, { empresa: 'ejemplo', fase: 2 }));
  await p.locator('#mgo').click();
  await p.locator('#metas').click();
  await insiste();
  assert.ok(await p.locator('#dlg').isVisible(), 'el de la empresa también');
});

test('una carga lenta no deja el juego escondido', { timeout: 60000 }, async () => {
  const p = await pagina();
  await p.route('**/three.min.js', async (r) => {
    await new Promise((f) => setTimeout(f, 11500));
    await r.continue();
  });
  await p.goto(url('index.html'), { waitUntil: 'commit' });
  await p.locator('#aviso').waitFor({ timeout: 15000 });
  await p.frameLocator('#fase').locator('#mnew').waitFor({ timeout: 15000 });
  assert.ok(await p.locator('#aviso').isHidden());
});

test(
  'una partida atascada por una llamada sin cliente se arregla al abrirla',
  { timeout: 60000 },
  async () => {
    const p = await pagina();
    const errores = [];
    await p.goto(url(GARAJE));
    await retoca(p, GARAJE, (x) => {
      x.empresa.vistas = { 2: true };
      x.empresa.visita = null;
      x.empresa.cola = [{ tipo: 'llamada', cuenta: 'hugo' }];
    });
    p.on('pageerror', (e) => errores.push(e.message));
    const hora = await p.textContent('#clock');
    await p.locator('#mgo').click();
    await p.waitForTimeout(1500);
    assert.notEqual(await p.textContent('#clock'), hora);
    assert.deepEqual(errores, []);
  },
);

test(
  'un doble clic no duerme dos noches ni arranca el reloj con un diálogo abierto',
  { timeout: 90000 },
  async () => {
    const p = await pagina();
    await habitacion(p, { t: 1330 });
    await p.locator('#mgo').click();
    await p.locator('#sleep').dblclick();
    await p.locator('#dt1', { hasText: 'Buenos días' }).waitFor();
    await p.waitForTimeout(1200);
    await p.locator('#dop button').first().click();
    assert.match(await p.textContent('#clock'), /^Día 2, 8:3/);

    await retoca(p, HABITACION, (x) => Object.assign(x.habitacion, { t: 600, job: 0 }));
    await p.locator('#mgo').click();
    await p.locator('#t2').click();
    await p.locator('#job').dblclick();
    await p.locator('#dt1', { hasText: 'Fin del turno' }).waitFor();
    await p.waitForTimeout(300);
    const { t } = (await guardada(p)).habitacion;
    await p.waitForTimeout(6000); // el juego guarda cada cinco segundos si el reloj corre
    assert.equal((await guardada(p)).habitacion.t, t);
  },
);

test('en pausa no se gana experiencia', { timeout: 60000 }, async () => {
  const p = await pagina();
  await habitacion(p, { up: { pod: 20, mon: 0, piz: 0, bro: 0, pc: 0 } });
  await p.locator('#mgo').click();
  await p.locator('#s0').click();
  const antes = await p.textContent('#xp');
  await p.waitForTimeout(1500);
  assert.equal(await p.textContent('#xp'), antes);
  await p.locator('#s1').click();
  await p.waitForTimeout(1500);
  assert.notEqual(await p.textContent('#xp'), antes);

  await retoca(p, GARAJE, (x) => Object.assign(x, { empresa: 'ejemplo', fase: 2 }));
  await p.locator('#mgo').click();
  await p.locator('#s0').click();
  const xp = await p.textContent('#xp');
  await p.waitForTimeout(2500);
  assert.equal(await p.textContent('#xp'), xp);
});

test('una opción que no puedes pagar sale desactivada', { timeout: 60000 }, async () => {
  const p = await pagina();
  await habitacion(p, {}, { empresa: 'ejemplo', fase: 2 });
  await p.goto(url(GARAJE));
  await retoca(p, GARAJE, (x) => {
    x.empresa.caja = 5;
    x.empresa.visita = null;
    x.empresa.cola = [{ tipo: 'dilema', evento: 'apagon', cuenta: '' }];
  });
  await p.locator('#mgo').click();
  const opciones = p.locator('#dop button');
  await opciones.first().waitFor();
  assert.ok(await opciones.nth(0).isDisabled());
  assert.match(await opciones.nth(0).textContent(), /No te llega la caja/);
  await opciones.nth(1).click();
  assert.ok(await p.locator('#dlg').isHidden());
});
