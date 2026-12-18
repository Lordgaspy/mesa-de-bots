// SEGURIDAD DEL MOTOR: miles de acciones al azar, con datos absurdos o malintencionados.
// Un servidor que use este motor recibirá acciones de cualquiera: ninguna debe romperlo ni corromper el estado.
const test = require('node:test');
const assert = require('node:assert/strict');
const { Motor, creaEjemplo } = require('../jugador.js');

const RAROS = [
  undefined,
  null,
  NaN,
  Infinity,
  -Infinity,
  -1,
  0,
  1,
  2,
  3,
  99,
  -1e308,
  1e308,
  0.5,
  '',
  'x',
  '1',
  [],
  {},
  true,
  '__proto__',
  'constructor',
  'prototype',
  'toString',
  'hasOwnProperty',
  '<img src=x onerror=alert(1)>',
  'BTC',
  'carmen',
  'sara',
  'bot1',
  'tu',
  'torre',
  'trading',
  'cortos',
  'fibra',
  'operaciones',
  'propia1',
];
const TIPOS = [
  'avanzar',
  'pasaTiempo',
  'trabajar',
  'responder',
  'asignar',
  'riesgo',
  'operar',
  'cerrarPosicion',
  'bot',
  'taller',
  'mejorar',
  'comprar',
  'contratar',
  'despedir',
  'ascender',
  'politica',
  'presupuesto',
  'ampliar',
  'investigar',
  'cerrarDia',
  'pasarNoche',
  'subirFase',
  'seguir',
  'introVista',
  '__proto__',
  'constructor',
  'toString',
  'valueOf',
  'hasOwnProperty',
  'noExiste',
  '',
  undefined,
];
const CLAVES = [
  'minutos',
  'segundos',
  'opcion',
  'cuenta',
  'gestor',
  'nivel',
  'mercado',
  'parte',
  'lado',
  'indice',
  'estrategia',
  'id',
  'area',
  'clave',
  'valor',
  'departamento',
  'regla',
];

function azar(semilla) {
  let s = semilla;
  return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
}
// Comprueba que todo el estado sigue siendo datos limpios: números finitos y sin claves peligrosas
function revisa(x, ruta = 'estado') {
  if (typeof x === 'number') assert.ok(Number.isFinite(x), `${ruta} = ${x}`);
  else if (x && typeof x === 'object') {
    assert.ok(
      Object.getPrototypeOf(x) === Object.prototype || Array.isArray(x),
      `${ruta} tiene un prototipo raro`,
    );
    for (const k of Object.keys(x)) {
      assert.ok(!['__proto__', 'constructor', 'prototype'].includes(k), `${ruta}.${k}`);
      revisa(x[k], `${ruta}.${k}`);
    }
  } else
    assert.ok(['string', 'boolean', 'undefined'].includes(typeof x) || x === null, `${ruta}: ${typeof x}`);
}

for (const fase of [2, 3, 4, 5]) {
  test(`fase ${fase}: 3.000 acciones absurdas no rompen nada`, () => {
    const r = azar(fase * 7919);
    const elige = (l) => l[Math.floor(r() * l.length)];
    let e = creaEjemplo(fase, fase);
    for (let i = 0; i < 3000; i++) {
      const accion = { tipo: elige(TIPOS) };
      for (const k of CLAVES) if (r() < 0.35) accion[k] = elige(RAROS);
      if (accion.tipo === 'avanzar') accion.minutos = Math.min(Number(accion.minutos) || 1, 30);
      const antes = JSON.stringify(e);
      let resultado;
      assert.doesNotThrow(() => (resultado = Motor.aplica(e, accion)), JSON.stringify(accion));
      assert.equal(JSON.stringify(e), antes, 'el estado de entrada no se toca');
      assert.equal(typeof resultado.error, 'string');
      e = resultado.estado;
      if (i % 100 === 0) revisa(JSON.parse(JSON.stringify(e)));
    }
    revisa(JSON.parse(JSON.stringify(e)));
    assert.equal(Object.prototype.contaminado, undefined);
  });
}

test('las acciones que no existen se rechazan', () => {
  const e = creaEjemplo(3, 1);
  for (const tipo of ['__proto__', 'constructor', 'toString', 'noExiste', undefined])
    assert.match(Motor.aplica(e, { tipo }).error, /desconocida/);
  assert.match(Motor.aplica(e, null).error, /desconocida/);
});

test('un servidor puede desactivar las herramientas de prueba', () => {
  const e = creaEjemplo(3, 1);
  const r = Motor.aplica(e, { tipo: 'prueba', que: 'caja', cantidad: 1e6 }, { pruebas: false });
  assert.match(r.error, /desconocida/);
  assert.equal(r.estado.caja, e.caja);
});
