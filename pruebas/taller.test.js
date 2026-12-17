// Pruebas del taller de bots.
const test = require('node:test');
const assert = require('node:assert/strict');
const { Motor, Taller } = require('./jugador.js');

const regla = {
  nombre: 'Caza caídas',
  cuando: 'baja',
  cuanto: 1,
  ventana: 60,
  gana: 2,
  pierde: 1.5,
  horas: 4,
};
const plano = (n, x = 100) => Array.from({ length: n }, () => x);

test('limpia cualquier regla rara', () => {
  const r = Taller.limpia({
    nombre: '<b>x</b>',
    cuando: 'loquesea',
    cuanto: 'NaN',
    ventana: 7,
    gana: 999,
    horas: -3,
  });
  assert.ok(!/[<>]/.test(r.nombre));
  assert.deepEqual(
    { cuando: r.cuando, cuanto: r.cuanto, ventana: r.ventana, gana: r.gana, horas: r.horas },
    { cuando: 'baja', cuanto: 1, ventana: 60, gana: 20, horas: 1 },
  );
  assert.equal(Taller.limpia({}).nombre, 'Mi bot');
});

test('compra y vende cuando dice la regla', () => {
  const cae = [...plano(60), 98.9];
  assert.equal(Taller.opina(regla, plano(61), null), null);
  assert.equal(Taller.opina(regla, cae, null), 1);
  assert.equal(Taller.opina({ ...regla, cuando: 'sube' }, cae, null), null);
  assert.equal(Taller.opina({ ...regla, cuando: 'debajo', cuanto: 0.5 }, cae, null), 1);
  assert.equal(Taller.opina(regla, [102.1], { entrada: 100, minutos: 5 }), 0);
  assert.equal(Taller.opina(regla, [98.4], { entrada: 100, minutos: 5 }), 0);
  assert.equal(Taller.opina(regla, [100], { entrada: 100, minutos: 5 }), null);
  assert.equal(Taller.opina(regla, [100], { entrada: 100, minutos: 240 }), 0);
});

test('la prueba es repetible y separa lo conocido de lo nuevo', () => {
  const a = Taller.prueba(regla, 'BTC', 3);
  assert.deepEqual(a, Taller.prueba(regla, 'BTC', 3));
  assert.notDeepEqual(a, Taller.prueba(regla, 'BTC', 4));
  for (const t of [a.conocido, a.nuevo]) {
    assert.ok(t.caida >= 0 && t.caida < 1 && t.buenas <= t.operaciones);
    assert.ok(t.curva.length >= 55 && t.curva.length <= 62);
  }
});

test('un bot que nunca entra no gana ni pierde, y las comisiones se notan', () => {
  const quieto = Taller.prueba({ ...regla, cuanto: 10, ventana: 30 }, 'IDX', 2);
  assert.equal(quieto.conocido.operaciones, 0);
  assert.equal(quieto.conocido.gana, 0);
  const inquieto = { ...regla, cuanto: 0.1, ventana: 30, gana: 0.3, pierde: 0.3, horas: 1 };
  assert.ok(
    Taller.prueba(inquieto, 'BTC', 2, 0).conocido.gana >
      Taller.prueba(inquieto, 'BTC', 2, 0.003).conocido.gana,
  );
});

test('el bot propio se guarda y opera en el juego', () => {
  let e = Motor.nueva({ dinero: 1000 }, 9);
  Object.assign(e, { estilo: 'prudente', visita: null, proximoEvento: 1e9 });
  e.cuentas = [{ ...Motor.cuentaNueva('hugo'), gestor: 'bot1' }];
  assert.ok(Motor.aplica(e, { tipo: 'taller', indice: 2, regla }).error, 'no deja huecos');
  assert.equal(
    Motor.aplica(e, { tipo: 'bot', indice: 0, estrategia: 'propia1' }).estado.bots[0].estrategia,
    'tendencia',
  );
  e = Motor.aplica(e, { tipo: 'taller', indice: 0, regla: { ...regla, cuanto: 0.1 } }).estado;
  e = Motor.aplica(e, { tipo: 'bot', indice: 0, mercado: 'BTC', estrategia: 'propia1' }).estado;
  assert.equal(e.bots[0].estrategia, 'propia1');
  let operaciones = 0;
  for (let i = 0; i < 12; i++) {
    e = Motor.aplica(e, { tipo: 'avanzar', minutos: 50 }).estado;
    operaciones = Math.max(operaciones, e.cuentas[0].operaciones);
  }
  assert.ok(operaciones > 0);
  assert.equal(JSON.stringify(JSON.parse(JSON.stringify(e))), JSON.stringify(e));
});
