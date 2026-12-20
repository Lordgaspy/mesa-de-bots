// COPIA EN UN ARCHIVO: guardar la partida y cargarla, sin dejar entrar nada raro.
const test = require('node:test');
const assert = require('node:assert/strict');
const { Jugador, creaEjemplo } = require('../jugador.js');
const { cargar } = require('../cargar.js');

// Un navegador de mentira: almacenamiento en memoria y una portada que anota a qué fase se va
function navegador() {
  const datos = new Map();
  const localStorage = {
    getItem: (k) => (datos.has(k) ? datos.get(k) : null),
    setItem: (k, v) => datos.set(k, String(v)),
    removeItem: (k) => datos.delete(k),
  };
  // La fase vive dentro de la portada y le avisa con mensajes
  const viajes = [];
  const parent = { postMessage: (d) => d.fase && viajes.push(d.fase) };
  const { Guardado } = cargar(['Comun/js/guardado.js'], ['Guardado'], {
    localStorage,
    parent,
    window: {},
    location: { href: '', pathname: '/Fase2/garaje/index.html' },
    addEventListener: () => {},
  });
  return { Guardado, leer: (k) => JSON.parse(localStorage.getItem(k)), viajes };
}

function partidaDe(fase) {
  const j = new Jugador(creaEjemplo(fase, 3), 'listo');
  j.juega(4);
  return { version: 2, fase, alcanzada: fase, habitacion: null, empresa: j.e, inicioFase: null };
}

test('lo exportado se vuelve a cargar igual y abre su fase', () => {
  const a = navegador();
  a.Guardado.guarda(partidaDe(4));
  let guardo = 0;
  a.Guardado.prepara(() => guardo++);
  const archivo = a.Guardado.exporta();
  assert.equal(guardo, 1, 'la fase abierta guarda lo último antes de exportar');

  const b = navegador();
  b.Guardado.guarda(partidaDe(2));
  assert.equal(b.Guardado.importa(archivo), '');
  assert.deepEqual(b.leer('mesa-de-bots'), a.leer('mesa-de-bots'));
  assert.deepEqual(b.viajes, [4]);
  assert.equal(b.leer('mesa-de-bots-antes-de-cargar').fase, 2, 'la partida anterior queda aparte');
});

test('rechaza archivos que no son partidas sin tocar la que hay', () => {
  const n = navegador();
  n.Guardado.guarda(partidaDe(3));
  const antes = n.leer('mesa-de-bots');
  const envuelve = (partida) => JSON.stringify({ juego: 'mesa-de-bots', partida });
  for (const malo of [
    'hola',
    '{}',
    'null',
    JSON.stringify({ juego: 'otro', partida: antes }),
    envuelve([]),
    envuelve({ ...antes, version: 1 }),
    '{"juego":"mesa-de-bots","partida":{"version":2,"fase":NaN}}',
    '{"juego":"mesa-de-bots","partida":{"version":2,"__proto__":{"fase":5}}}',
    envuelve({
      ...antes,
      empresa: { a: { b: { c: { d: { e: { f: { g: { h: { i: { j: { k: 1 } } } } } } } } } } },
    }),
    'x'.repeat(2_000_001),
  ]) {
    assert.notEqual(n.Guardado.importa(malo), '', malo.slice(0, 60));
    assert.deepEqual(n.leer('mesa-de-bots'), antes);
  }
  assert.deepEqual(n.viajes, []);
});

test('una fase imposible en el archivo se corrige al cargar', () => {
  const n = navegador();
  const p = { ...partidaDe(2), fase: 9, alcanzada: -3 };
  assert.equal(n.Guardado.importa(JSON.stringify({ juego: 'mesa-de-bots', partida: p })), '');
  assert.equal(n.leer('mesa-de-bots').fase, 1);
  assert.deepEqual(n.viajes, [1]);
});
