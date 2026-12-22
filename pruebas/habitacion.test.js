// Pruebas del motor de la habitación, sin navegador. Ejecutar con: node --test pruebas/habitacion.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const codigo = fs.readFileSync(path.join(__dirname, '../juego/Fase1/habitacion/js/motor.js'), 'utf8');
const m = new Function(
  codigo +
    ';return{A,fresh,step,buy,sell,net,gross,fee,openA,mod,botOn,botOff,hire,work,shop,coffee,shower,tired,review,report,addRep,dilemaListo,Habitacion}',
)();
const nada = () => {};

test('una partida nueva empieza con 1.000 € y sin reputación', () => {
  const S = m.fresh();
  assert.equal(S.cash, 1000);
  assert.equal(S.rep, 0);
  assert.equal(m.net(S), 1000);
});

test('comprar y vender al momento cuesta comisiones', () => {
  const S = m.fresh();
  m.buy(S, 0, 500);
  assert.ok(m.sell(S, 0) < 0);
  assert.ok(S.cash < 1000 && S.cash > 990);
});

test('no se puede gastar más efectivo del que hay', () => {
  const S = m.fresh();
  assert.equal(m.buy(S, 0, 5000), 1000);
  assert.equal(S.cash, 0);
  assert.equal(m.buy(S, 0, 100), 0);
});

test('la bolsa abre a las 9:00 y cierra a las 17:30; Bitcoin no cierra', () => {
  const S = m.fresh();
  for (const [minuto, abierta] of [
    [539, false],
    [540, true],
    [1049, true],
    [1050, false],
  ]) {
    S.t = minuto;
    assert.equal(m.openA(S, 1), abierta);
    assert.ok(m.openA(S, 0));
  }
});

test('con la bolsa cerrada no se compran acciones', () => {
  const S = m.fresh();
  S.t = 1200;
  assert.equal(m.buy(S, 1, 100), 0);
  assert.equal(S.cash, 1000);
});

test('el bot vende y se bloquea al tocar su límite de pérdida', () => {
  const S = m.fresh();
  Object.assign(S.bot, { own: 1, a: 0, lim: 4, cap: 500 });
  m.botOn(S);
  S.bot.u = S.bot.cash / S.a[0].px;
  S.bot.cash = 0;
  S.a[0].px *= 0.9;
  m.step(S, nada);
  assert.equal(S.bot.blk, 1);
  assert.equal(S.bot.u, 0);
});

test('la orden automática vende si el precio cae', () => {
  const S = m.fresh();
  m.buy(S, 0, 300);
  S.a[0].sl = 2;
  S.a[0].px *= 0.95;
  m.step(S, nada);
  assert.equal(S.a[0].u, 0);
});

test('el turno da 30 € y solo se puede hacer uno al día', () => {
  const S = m.fresh();
  S.t = 600;
  assert.equal(m.work(S, nada), 1);
  assert.equal(Math.round(S.cash), 1030);
  assert.equal(m.work(S, nada), 0);
});

test('el café quita el cansancio de madrugada', () => {
  const S = m.fresh();
  S.t = 1440 + 30;
  S.casa.cafe = 1;
  assert.ok(m.tired(S));
  m.coffee(S);
  assert.ok(!m.tired(S));
});

test('un mueble no se puede comprar dos veces', () => {
  const S = m.fresh();
  assert.equal(m.shop(S, 0), 1);
  const queda = S.cash;
  assert.equal(m.shop(S, 0), 0);
  assert.equal(S.cash, queda);
});

test('la reputación se queda siempre entre 0 y 100', () => {
  const S = m.fresh();
  m.addRep(S, -50);
  assert.equal(S.rep, 0);
  m.addRep(S, 500);
  assert.equal(S.rep, 100);
});

test('en diez días seguidos no aparecen valores rotos', () => {
  const S = m.fresh();
  Object.assign(S.bot, { own: 1 });
  m.botOn(S);
  [0, 1, 2].forEach((k) => m.hire(S, k));
  for (let i = 0; i < 14400; i++) m.step(S, nada);
  assert.ok(Number.isFinite(m.net(S)));
  assert.ok(S.a.every((a) => a.px > 0 && a.h.length <= 240));
  assert.ok(m.report(S).g.every(([, nota]) => nota >= 0 && nota <= 10));
});

// ---------- Motor puro ----------
const congela = (o) => {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    Object.values(o).forEach(congela);
  }
  return o;
};
// mulberry32: el mismo azar para la misma semilla
const azar = (semilla) => () => {
  semilla = (semilla + 0x6d2b79f5) | 0;
  let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const juega = (S, acciones, semilla) => {
  const r = azar(semilla);
  for (const a of acciones) S = m.Habitacion.aplica(S, a, { azar: r }).estado;
  return S;
};
const RECORRIDO = [
  ...Array(600).fill({ tipo: 'paso' }),
  { tipo: 'estudiar' },
  { tipo: 'comprar', activo: 1, cuanto: 300 },
  ...Array(300).fill({ tipo: 'paso' }),
  { tipo: 'vender', activo: 1 },
  { tipo: 'dormir' },
];

test('aplicar una acción no toca la partida de entrada', () => {
  const S = congela(m.fresh());
  for (const a of [...RECORRIDO.slice(-5), { tipo: 'tiempo', dt: 1 }, { tipo: 'ducha' }, { tipo: 'cafe' }]) {
    const r = m.Habitacion.aplica(S, a, { azar: azar(1) });
    assert.equal(r.error, undefined, a.tipo);
    assert.notEqual(r.estado, S);
  }
});

test('la misma semilla y las mismas acciones dan la misma partida', () => {
  const inicio = m.fresh();
  const a = juega(structuredClone(inicio), RECORRIDO, 7);
  const b = juega(structuredClone(inicio), RECORRIDO, 7);
  delete a.at;
  delete b.at;
  assert.deepEqual(a, b);
  assert.ok(a.t > 900, 'el tiempo ha pasado');
});

test('los mensajes del motor quedan apuntados en el registro', () => {
  let S = m.fresh();
  S.xp = 1000;
  const r = m.Habitacion.aplica(S, { tipo: 'anota', texto: 'Hola' });
  assert.match(r.estado.log[0], /Día 1, .*: Hola$/);
  S = m.Habitacion.aplica(S, { tipo: 'comprarBot' }).estado;
  assert.equal(S.bot.own, 1);
  assert.equal(S.xp, 960);
});

test('rechaza acciones desconocidas o con datos absurdos sin romper nada', () => {
  const S = congela(m.fresh());
  for (const a of [
    null,
    {},
    { tipo: 'toString' },
    { tipo: '__proto__' },
    { tipo: 'comprar', activo: 99, cuanto: 10 },
    { tipo: 'comprar', activo: 0, cuanto: -5 },
    { tipo: 'comprar', activo: 0, cuanto: Infinity },
    { tipo: 'limites', activo: 0, campo: '__proto__', valor: 1 },
    { tipo: 'ajustarBot', campo: 'own', valor: 1 },
    { tipo: 'ajustarBot', campo: 'a', valor: 7 },
    { tipo: 'ajustarBot', campo: 's', valor: 0.5 },
    { tipo: 'ajustarBot', campo: 'lim', valor: 500 },
    { tipo: 'mejorar', id: -1 },
    { tipo: 'decidir', dilema: 999, opcion: 0 },
    { tipo: 'tiempo', dt: 1e9 },
    { tipo: 'anota', texto: 5 },
  ]) {
    const r = m.Habitacion.aplica(S, a);
    assert.ok(r.error, JSON.stringify(a));
    assert.equal(r.estado, S);
  }
});

test('3.000 acciones al azar nunca rompen el motor ni dejan números raros', () => {
  const r = azar(99);
  const elige = (l) => l[Math.floor(r() * l.length)];
  const raros = [-1, 0, 1, 2, 3, 0.5, 1e9, NaN, 'x', null, undefined, {}];
  let S = m.fresh();
  for (let i = 0; i < 3000; i++) {
    const a = {
      tipo: elige(m.Habitacion.acciones),
      activo: elige(raros),
      cuanto: elige(raros),
      id: elige(raros),
      campo: elige(['sl', 'tp', 'a', 's', 'cap', 'lim', 'own']),
      valor: elige(raros),
      dilema: elige([...raros, 'socio']),
      opcion: elige(raros),
      dt: elige(raros),
      fuera: elige(raros),
      cuando: elige(raros),
      texto: elige(['ok', 3]),
    };
    S = m.Habitacion.aplica(S, a, { azar: r }).estado;
  }
  for (const k of ['cash', 'xp', 'rep', 't']) assert.ok(Number.isFinite(S[k]), `${k} es ${S[k]}`);
});

test('una partida guardada se completa y se limpia al cargarla', () => {
  const vieja = { ...m.fresh(), log: ['Compras Norvia', 3], up: {}, nn: undefined };
  delete vieja.casa;
  const S = m.Habitacion.carga(vieja);
  assert.deepEqual(S.log, ['Compras Pixunte']);
  assert.deepEqual(S.up, m.fresh().up);
  assert.deepEqual(S.casa, m.fresh().casa);
  assert.equal(S.nn, S.t + 20);
});

test('tus gastos y tus sueldos no cambian lo que le debes a tu primo', () => {
  let S = m.fresh();
  S.t = 600;
  const haz = (tipo, datos) => (S = m.Habitacion.aplica(S, { tipo, ...datos }).estado);
  haz('decidir', { dilema: 0, opcion: 0 });
  haz('comprar', { activo: 0, cuanto: 300 });
  S.a[0].px *= 1.1; // va ganando: el primo se lleva su parte
  const debe = m.gross(S) - m.net(S);
  assert.ok(debe > 500);
  const patrimonio = m.net(S);
  haz('tienda', { id: 4 }); // cama, 45 €
  haz('decidir', { dilema: 1, opcion: 0 }); // reparar el ordenador, 45 €
  assert.ok(Math.abs(m.gross(S) - m.net(S) - debe) < 1e-6);
  assert.ok(Math.abs(m.net(S) - (patrimonio - 90)) < 1e-6, 'los gastos los pagas tú enteros');
});

test('al cargar se recuerda qué noticias han salido', () => {
  const S = m.fresh();
  S.nl = [3, 7, 'x', 1.5, null];
  assert.deepEqual(m.Habitacion.carga(S).nl, [3, 7]);
});

test('un dilema de bolsa espera a que abra, y no salen dos seguidos', () => {
  const S = m.fresh();
  S.seen = 2; // el rumor sobre Kilovento, a las 15:30
  S.t = 931;
  assert.equal(m.dilemaListo(S), 2);
  S.t = 1105; // vuelves de trabajar a las 18:25
  assert.equal(m.dilemaListo(S), -1);
  S.t = 1440 + 545;
  assert.equal(m.dilemaListo(S), 2);
  let T = m.Habitacion.aplica(S, { tipo: 'abreDilema' }).estado;
  T = m.Habitacion.aplica(T, { tipo: 'decidir', dilema: 2, opcion: 1 }).estado;
  T.t++;
  assert.equal(m.dilemaListo(T), -1, 'el del examen deja un respiro');
  T.t += 60;
  assert.equal(m.dilemaListo(T), 3);
});

test('al vender, los límites no pasan a la siguiente compra', () => {
  let S = m.fresh();
  const haz = (tipo, datos) => (S = m.Habitacion.aplica(S, { tipo, ...datos }).estado);
  haz('comprar', { activo: 0, cuanto: 100 });
  haz('limites', { activo: 0, campo: 'sl', valor: 2 });
  haz('limites', { activo: 0, campo: 'tp', valor: 3 });
  haz('vender', { activo: 0 });
  assert.equal(S.a[0].sl, 0);
  assert.equal(S.a[0].tp, 0);
});

test('recargar con un dilema abierto no lo pierde', () => {
  let S = m.fresh();
  S.t = 600;
  S = m.Habitacion.aplica(S, { tipo: 'abreDilema' }).estado;
  const T = m.Habitacion.carga(JSON.parse(JSON.stringify(S)));
  assert.equal(m.dilemaListo(T), 0, 'el de tu primo sigue esperando');
  const U = m.Habitacion.aplica(T, { tipo: 'decidir', dilema: 0, opcion: 1 }).estado;
  U.t += 1;
  assert.equal(m.dilemaListo(U), -1);
  S.pend = 99;
  assert.equal(m.dilemaListo(m.Habitacion.carga(S)), -1, 'un índice inventado se ignora');
});

test('la habitación no se gana durmiendo con 100 € en Bitcoin', () => {
  let ganadas = 0;
  for (let n = 0; n < 15; n++) {
    let S = m.fresh();
    const haz = (tipo, datos) => (S = m.Habitacion.aplica(S, { tipo, ...datos }, { callado: true }).estado);
    haz('comprar', { activo: 0, cuanto: 100 });
    while (S.t < 1440 * 7 && S.rep < 100) {
      haz('paso');
      if (S.t % 1440 === 1320) haz('dormir');
    }
    if (S.rep >= 100) ganadas++;
  }
  assert.equal(ganadas, 0);
});

test('tu primo acaba cobrando aunque no tengas efectivo', () => {
  let S = m.fresh();
  S.t = 600;
  const haz = (tipo, datos) => (S = m.Habitacion.aplica(S, { tipo, ...datos }).estado);
  haz('decidir', { dilema: 0, opcion: 0 });
  haz('comprar', { activo: 0, cuanto: 1500 });
  assert.ok(S.cash < 1);
  const patrimonio = m.net(S);
  for (let i = 0; i < 720 + 241; i++) haz('paso');
  assert.equal(S.due, null);
  assert.ok(S.cash > 0 && S.a[0].u === 0, 'se ha vendido para pagarle');
  assert.ok(m.net(S) > patrimonio * 0.6);
});

test('el diario apunta cada cosa a su hora, también de noche', () => {
  let S = m.fresh();
  S.t = 1000; // 16:40
  S = m.Habitacion.aplica(S, { tipo: 'dormir' }).estado;
  const cierre = S.log.find((x) => /bolsa/i.test(x) && /cierra/i.test(x));
  assert.match(cierre, /^Día 1, 17:30/);
});
