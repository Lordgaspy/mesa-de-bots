// RECORRIDO EN EL NAVEGADOR: abre el juego de verdad y pasa por las cinco fases en móvil y en escritorio.
// Falla si aparece un solo error en la consola.
import { test, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { arranca } from '../../herramientas/servidor.mjs';

const CHROME = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find(
  existsSync,
);
const PANTALLAS = { movil: { width: 390, height: 844 }, escritorio: { width: 1100, height: 620 } };
// Se ejecutan dentro de la página, donde existe Motor
const METAS_FORZADAS = {
  2: (e) => {
    e.caja = 5000;
    e.cuentas.push({ ...e.cuentas[0], id: 'tomas' });
  },
  3: (e) => {
    Object.assign(e, { caja: 60000, reputacion: 90 });
    Object.assign(e.auditoria, { limpias: 2, dia: e.dia + 3 });
  },
  4: (e) => {
    e.caja = 400000;
    for (const id of ['alba', 'tramontana']) {
      const c = { ...Motor.cuentaNueva(id, { confianza: 90 }), gestor: 'tu', operaciones: 1 };
      Object.assign(c.contrato, { cumplidos: 1, quedan: 3 });
      e.cuentas.push(c);
    }
  },
  5: (e) => {
    Object.assign(e, { caja: 9e6, reputacion: 95, crisisSuperadas: 1 });
    e.auditoria.dia = e.dia + 3;
    for (const d of Object.values(e.departamentos)) d.nivel = 4;
    for (const c of e.cuentas) Object.assign(c, { efectivo: 9e6, base: 9e6, aportado: 9e6, pico: 9e6 });
  },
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
// Una prueba que falla no debe dejar su navegador abierto: una escena 3D sin cerrar frena a las siguientes
const abiertos = [];
afterEach(async () => {
  for (const c of abiertos.splice(0)) await c.close().catch(() => {});
});
after(async () => {
  await navegador?.close();
  servidor?.close();
});

async function abre(pantalla, partida) {
  const contexto = await navegador.newContext({ viewport: PANTALLAS[pantalla] });
  abiertos.push(contexto);
  const pagina = await contexto.newPage();
  const errores = [];
  pagina.on('console', (m) => m.type() === 'error' && errores.push(m.text()));
  pagina.on('pageerror', (e) => errores.push(e.stack));
  pagina.on(
    'requestfailed',
    (r) => !/ABORTED/.test(r.failure()?.errorText) && errores.push(`No carga ${r.url()}`),
  );
  if (partida) {
    await pagina.addInitScript((p) => {
      if (!localStorage.getItem('mesa-de-bots')) localStorage.setItem('mesa-de-bots', JSON.stringify(p));
    }, partida);
  }
  await pagina.goto(`http://localhost:${servidor.address().port}/index.html?pruebas`);
  const juego = pagina.frameLocator('#fase');
  const marco = () => pagina.frames().find((f) => f.url().includes('/Fase'));
  // El estado guardado es la única fuente de verdad: se lee igual que lo leería un servidor
  const partidaGuardada = () => pagina.evaluate(() => JSON.parse(localStorage.getItem('mesa-de-bots')));
  return { contexto, pagina, juego, marco, errores, partidaGuardada };
}
async function esperaFase(pagina, fase) {
  await pagina.waitForFunction(
    (n) => {
      const d = document.getElementById('fase').contentDocument;
      return (
        document.getElementById('fase').contentWindow.location.href.includes(`/Fase${n}/`) &&
        d.readyState === 'complete' &&
        d.querySelector('#menu') &&
        !d.querySelector('#menu').hidden
      );
    },
    fase,
    { timeout: 30000 },
  );
}
async function entra(juego) {
  const seguir = juego.locator('#mgo');
  await ((await seguir.isVisible()) ? seguir : juego.locator('#mnew')).click();
  if (await juego.locator('#intro').isVisible()) await juego.locator('#iskip').click();
  await juego.locator('#s0').dispatchEvent('click'); // en pausa: las visitas no interrumpen la prueba
}
// Responde a todo lo que salga con la primera opción hasta que no quede ningún diálogo
async function responde(juego, pagina) {
  for (let i = 0; i < 12 && (await juego.locator('#dlg').isVisible()); i++) {
    await juego.locator('#dop button:enabled').first().click();
    await pagina.waitForTimeout(350);
  }
}
const abrePruebas = async (juego) => {
  if (await juego.locator('#pruebas').isHidden()) await juego.locator('#pruebas-btn').click();
};
async function sinDesbordes(marco, donde) {
  const sobra = await marco().evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(sobra <= 0, `${donde}: el contenido se sale ${sobra} px por la derecha`);
}

for (const pantalla of Object.keys(PANTALLAS)) {
  test(`Salta por las cinco fases con el panel de pruebas (${pantalla})`, { timeout: 600000 }, async () => {
    const { contexto, pagina, juego, marco, errores, partidaGuardada } = await abre(pantalla);
    await esperaFase(pagina, 1);
    await entra(juego);
    await juego.locator('#study').click();
    await sinDesbordes(marco, 'Fase 1');
    for (const fase of [2, 3, 4, 5]) {
      await abrePruebas(juego);
      await juego.locator(`#salto-${fase}`).click();
      await esperaFase(pagina, fase);
      assert.equal(await juego.locator('canvas').count(), 1, 'solo hay una escena 3D');
      assert.ok(await juego.locator('#no3d').isHidden(), 'la escena 3D funciona');
      await entra(juego);
      await juego.locator('#study').click();
      for (const pestana of await juego.locator('[role=tab]').all()) {
        await pestana.dispatchEvent('click');
        await sinDesbordes(marco, `Fase ${fase}, ${await pestana.textContent()}`);
      }
      assert.deepEqual(errores, [], `Fase ${fase}`);
      // En escritorio basta con comprobar que todo cabe y funciona: sin tarjeta gráfica va muy lento
      if (pantalla === 'escritorio') continue;

      // Los rótulos de la escena abren la gestión de cada mesa o planta
      await pagina.waitForTimeout(300);
      await juego.locator('#rotulos .tag:visible').last().click();
      await responde(juego, pagina);

      await abrePruebas(juego);
      for (const id of [
        'mas-caja',
        'mas-experiencia',
        'noticia',
        'dilema',
        'crisis-ya',
        ...(fase > 2 ? ['auditoria'] : []),
      ]) {
        await juego.locator(`#pruebas #${id}`).click();
        await pagina.waitForTimeout(400);
        await responde(juego, pagina);
      }
      await juego.locator('#reloj-20').click();
      await pagina.waitForTimeout(1200);
      await responde(juego, pagina);
      // A x20 puede abrirse un diálogo justo ahora: se pausa sin depender de que no haya ninguno encima
      await juego.locator('#s0').dispatchEvent('click');
      await responde(juego, pagina);
      const antes = (await partidaGuardada()).empresa.dia;
      await juego.locator('#pruebas #semana').click();
      await responde(juego, pagina);
      const { empresa } = await partidaGuardada();
      assert.ok(empresa.dia > antes || empresa.dia === 1, 'pasan los días');
      assert.equal(empresa.fase, fase);
      assert.deepEqual(errores, [], `Fase ${fase}`);
      if (await juego.locator('#menu').isVisible()) await entra(juego);
    }
    // Y la partida real sigue intacta
    await responde(juego, pagina);
    await abrePruebas(juego);
    await juego.locator('#recuperar').click();
    await esperaFase(pagina, 1);
    const real = await partidaGuardada();
    assert.equal(real.empresa, null);
    assert.ok(real.habitacion.xp > 0);
    assert.deepEqual(errores, []);
    await contexto.close();
  });
}

test('Se gana cada fase y se pasa a la siguiente sin perder la partida', { timeout: 600000 }, async () => {
  const { contexto, pagina, juego, marco, errores, partidaGuardada } = await abre('movil', {
    version: 2,
    fase: 2,
    alcanzada: 2,
    empresa: 'ejemplo',
  });
  await esperaFase(pagina, 2);
  for (const fase of [2, 3, 4, 5]) {
    // Se deja la empresa a punto de cumplir los objetivos, a la hora del cierre
    const { empresa } = await partidaGuardada();
    empresa.cuentas.forEach((c) => Object.assign(c, { confianza: 95, operaciones: 1 }));
    Object.assign(empresa, {
      minuto: Math.floor(empresa.minuto / 1440) * 1440 + 1055,
      cola: [],
      visita: null,
      proximoEvento: empresa.minuto + 5000,
    });
    empresa.vistas[fase] = true;
    // Se escribe cuando la página ya ha guardado lo suyo al cerrarse
    await marco().evaluate(
      ([e, fuerza]) => {
        new Function('e', 'Motor', `(${fuerza})(e)`)(e, Motor);
        addEventListener('pagehide', () => {
          const p = JSON.parse(localStorage.getItem('mesa-de-bots'));
          localStorage.setItem('mesa-de-bots', JSON.stringify({ ...p, empresa: e }));
        });
      },
      [empresa, METAS_FORZADAS[fase].toString()],
    );
    await pagina.reload();
    await esperaFase(pagina, fase);
    await entra(juego);
    await responde(juego, pagina);
    await juego.locator('#cerrar').click();
    await juego.locator('#dop button').first().click();
    const paso = juego.locator('#dop button').first();
    await paso.waitFor({ state: 'visible', timeout: 15000 });
    assert.equal((await partidaGuardada()).empresa.final, 'ganado', `Fase ${fase} ganada`);
    await paso.click();
    if (fase === 5) break;
    await esperaFase(pagina, fase + 1);
    const nueva = await partidaGuardada();
    assert.equal(nueva.empresa.fase, fase + 1);
    assert.equal(nueva.alcanzada, fase + 1);
    assert.ok(nueva.empresa.cuentas.length >= 3, 'los clientes vienen contigo');
    await entra(juego); // introducción de la fase nueva
    await pagina.waitForTimeout(1500);
    assert.deepEqual(errores, [], `Al entrar en la fase ${fase + 1}`);
  }
  await pagina.waitForTimeout(1500);
  assert.deepEqual(errores, []);
  await contexto.close();
});

test('Una partida guardada se puede seguir después de cerrar', { timeout: 60000 }, async () => {
  const { contexto, pagina, juego, errores, partidaGuardada } = await abre('movil', {
    version: 2,
    fase: 3,
    alcanzada: 3,
    empresa: 'ejemplo',
  });
  await esperaFase(pagina, 3);
  await entra(juego);
  await juego.locator('#t-mercado').click();
  await juego.locator('#study').click();
  await pagina.waitForTimeout(800);
  await pagina.reload();
  await esperaFase(pagina, 3);
  const { empresa } = await partidaGuardada();
  assert.ok(empresa.experiencia > 250);
  assert.ok(await juego.locator('#mgo').isVisible());
  assert.deepEqual(errores, []);
  await contexto.close();
});

test('La partida se guarda en un archivo y se recupera desde otra fase', { timeout: 90000 }, async () => {
  const { contexto, pagina, juego, errores, partidaGuardada } = await abre('movil', {
    version: 2,
    fase: 3,
    alcanzada: 3,
    empresa: 'ejemplo',
  });
  await esperaFase(pagina, 3);
  await entra(juego);
  await juego.locator('#study').click();
  await pagina.waitForTimeout(600);
  await pagina.reload();
  await esperaFase(pagina, 3);
  const [descarga] = await Promise.all([pagina.waitForEvent('download'), juego.locator('#cexp').click()]);
  const archivo = await descarga.path();
  const copia = JSON.parse(readFileSync(archivo, 'utf8'));
  assert.equal(copia.juego, 'mesa-de-bots');
  assert.equal(copia.partida.fase, 3);
  // Se borra todo y se empieza en la habitación, como en un navegador nuevo
  await pagina.evaluate(() => localStorage.clear());
  await pagina.reload();
  await esperaFase(pagina, 1);
  await juego.locator('#cfile').setInputFiles(archivo);
  await esperaFase(pagina, 3);
  const { empresa } = await partidaGuardada();
  assert.equal(empresa.caja, copia.partida.empresa.caja);
  assert.equal(empresa.experiencia, copia.partida.empresa.experiencia);
  // Un archivo que no es una partida se rechaza con un aviso
  await juego
    .locator('#cfile')
    .setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await juego.locator('#cmsg', { hasText: 'no es una partida' }).waitFor();
  assert.deepEqual(errores, []);
  await contexto.close();
});

test('«Ver solo» hace avanzar los días sin tocar nada', { timeout: 120000 }, async () => {
  const { contexto, pagina, juego, errores, partidaGuardada } = await abre('movil', {
    version: 2,
    fase: 4,
    alcanzada: 4,
    empresa: 'ejemplo',
  });
  await esperaFase(pagina, 4);
  await entra(juego);
  await juego.locator('#solo').click();
  // Solo los dilemas piden una respuesta
  for (let i = 0; i < 80 && (await partidaGuardada()).empresa.dia < 2; i++) {
    await pagina.waitForTimeout(700);
    await responde(juego, pagina);
  }
  assert.ok((await partidaGuardada()).empresa.dia >= 2, 'ha pasado al menos un día');
  // Puede haber un dilema abierto justo ahora: se pulsa sin esperar a que se cierre
  await juego.locator('#solo').dispatchEvent('click');
  assert.equal(await juego.locator('#solo').getAttribute('aria-pressed'), 'false');
  assert.deepEqual(errores, []);
  await contexto.close();
});

test('Se puede inventar un bot, probarlo y usarlo', { timeout: 120000 }, async () => {
  const { contexto, pagina, juego, marco, errores, partidaGuardada } = await abre('movil', {
    version: 2,
    fase: 3,
    alcanzada: 3,
    empresa: 'ejemplo',
  });
  await esperaFase(pagina, 3);
  await entra(juego);
  await juego.locator('#t-equipo').click();
  await juego.locator('[data-taller="0"]').click();
  await juego.locator('#ta-nombre').fill('Paciente <3');
  await juego.locator('#ta-cuanto').fill('2');
  await juego.locator('#ta-probar').click();
  assert.equal(await juego.locator('#ta-salida tbody tr').count(), 2);
  await juego.locator('#ta-otros').click();
  await sinDesbordes(marco, 'Taller');
  await juego.locator('#dop button').first().click();
  await juego.locator('#bs0').selectOption({ label: 'Paciente 3' });
  await pagina.waitForTimeout(300);
  await pagina.reload();
  const { empresa } = await partidaGuardada();
  assert.equal(empresa.taller[0].nombre, 'Paciente 3');
  assert.equal(empresa.bots[0].estrategia, 'propia1');
  assert.deepEqual(errores, []);
  await contexto.close();
});

test('De la habitación al garaje, con los ahorros en la maleta', { timeout: 120000 }, async () => {
  const { contexto, pagina, juego, errores, partidaGuardada } = await abre('movil');
  await esperaFase(pagina, 1);
  await entra(juego);
  await abrePruebas(juego);
  for (const id of ['mas-caja', 'reputacion']) await juego.locator(`#pruebas #${id}`).click();
  await juego.locator('#pruebas-btn').click();
  await juego.locator('#t2').click();
  await juego.locator('#win').click();
  const salto = juego.locator('#dop button', { hasText: 'garaje' });
  await salto.waitFor({ state: 'visible', timeout: 20000 });
  await salto.click();
  await esperaFase(pagina, 2);
  await entra(juego);
  // El primer día, una guía corta dice qué hacer; se puede saltar y no vuelve
  await juego.locator('#guia').waitFor({ state: 'visible' });
  assert.match(await juego.locator('#guiaN').textContent(), /Paso 1 de 4/);
  await juego.locator('#guiaX').click();
  assert.ok(await juego.locator('#guia').isHidden(), 'la guía se cierra al saltarla');
  assert.ok(await juego.locator('#tip').isVisible(), 'vuelven los consejos de siempre');
  const { empresa, habitacion, guiaGaraje } = await partidaGuardada();
  assert.ok(habitacion.won, 'la habitación queda superada');
  assert.ok(empresa.caja > 0 && empresa.fase === 2);
  assert.equal(guiaGaraje, true, 'la guía saltada queda guardada');
  assert.deepEqual(errores, []);
  await contexto.close();
});

test('Convierte las partidas de la primera versión', { timeout: 60000 }, async () => {
  const antiguo = JSON.parse(readFileSync(new URL('../datos/garaje-antiguo.json', import.meta.url)));
  const contexto = await navegador.newContext({ viewport: PANTALLAS.movil });
  abiertos.push(contexto);
  const pagina = await contexto.newPage();
  const errores = [];
  pagina.on('pageerror', (e) => errores.push(e.stack));
  await pagina.addInitScript((g) => localStorage.setItem('mesa-garaje-v1', JSON.stringify(g)), antiguo);
  await pagina.goto(`http://localhost:${servidor.address().port}/index.html`);
  await esperaFase(pagina, 2);
  const { empresa } = await pagina.evaluate(() => JSON.parse(localStorage.getItem('mesa-de-bots')));
  assert.equal(empresa.cuentas.length, antiguo.cl.length);
  assert.ok(await pagina.frameLocator('#fase').locator('#mgo').isVisible(), 'se puede seguir la partida');
  assert.deepEqual(errores, []);
  await contexto.close();
});
