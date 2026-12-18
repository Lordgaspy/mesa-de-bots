// SEGURIDAD DE LAS PARTIDAS GUARDADAS: una partida manipulada se rechaza en vez de romper el juego.
const test = require('node:test');
const assert = require('node:assert/strict');
const { Motor, Jugador, creaEjemplo } = require('../jugador.js');
const { cargar } = require('../cargar.js');
const { Guardado } = cargar(['Comun/js/guardado.js'], ['Guardado']);

const ATAQUE = '<img src=x onerror="window.atacado=1">';

test('las partidas normales de todas las fases pasan la revisión', () => {
  for (const fase of [2, 3, 4, 5]) {
    const j = new Jugador(creaEjemplo(fase, fase), 'listo');
    j.juega(6);
    assert.equal(Motor.valida(JSON.parse(JSON.stringify(j.e))), '', `fase ${fase}`);
  }
});

test('se rechazan los datos manipulados', () => {
  const base = () => JSON.parse(JSON.stringify(creaEjemplo(3, 1)));
  const cambios = {
    'caja de texto': (e) => (e.caja = 'mucha'),
    'caja infinita': (e) => (e.caja = Number.MAX_VALUE * 10),
    'fase inventada': (e) => (e.fase = 9),
    'cliente inventado': (e) => (e.cuentas[0].id = ATAQUE),
    'persona inventada': (e) => (e.equipo[0].id = '__proto__'),
    'mercado inventado': (e) => (e.mercados[ATAQUE] = { precio: 1 }),
    'dilema inventado': (e) => e.cola.push({ tipo: 'dilema', evento: 'toString' }),
    'recuerdo inventado': (e) => e.memoria.push({ dia: 1, evento: 'constructor' }),
    'estilo inventado': (e) => (e.estilo = 'hasOwnProperty'),
    'diario con objetos': (e) => e.diario.push({ a: 1 }),
    'clave prohibida': (e) => Object.defineProperty(e, '__proto__', { value: { x: 1 }, enumerable: true }),
    'cuentas que no son una lista': (e) => (e.cuentas = { 0: 1 }),
    'no es un objeto': () => [1, 2],
  };
  for (const [nombre, cambia] of Object.entries(cambios)) {
    const e = base();
    const r = cambia(e);
    assert.notEqual(Motor.valida(Array.isArray(r) ? r : e), '', nombre);
  }
  assert.notEqual(Motor.valida(null), '');
  assert.notEqual(Motor.valida(JSON.parse('{"fase":3,"__proto__":{"caja":1}}')), '');
});

test('los nombres de los bots del jugador se limpian al cargar', () => {
  const e = creaEjemplo(3, 1);
  e.taller = [{ nombre: ATAQUE, cuando: 'baja' }, { nombre: 'x', cuanto: NaN }, null, {}, {}];
  const c = Motor.completa(e);
  assert.equal(c.taller.length, 3);
  assert.ok(c.taller.every((t) => !/[<>"&]/.test(t.nombre) && Number.isFinite(t.cuanto)));
});

test('una habitación manipulada no encaja con la forma de una partida', () => {
  const modelo = { v: 1, cash: 1000, log: [], a: [{ px: 1, h: [1] }], casa: { silla: 0 }, pal: null };
  assert.ok(Guardado.encaja(modelo, { v: 1, cash: 5, log: ['hola'], a: [{ px: 2, h: [3, 4] }], pal: 2 }));
  for (const malo of [
    { cash: '1000' },
    { cash: NaN },
    { a: [{ px: 'x' }] },
    { a: [{ h: [null] }] },
    { casa: [] },
    { pal: { f: () => 1 } },
    { pal: { x: -Infinity } },
    JSON.parse('{"__proto__":{"cash":1}}'),
    { a: Array.from({ length: 6000 }, () => ({ px: 1 })) },
  ])
    assert.ok(!Guardado.encaja(modelo, malo), JSON.stringify(malo).slice(0, 60));
});
