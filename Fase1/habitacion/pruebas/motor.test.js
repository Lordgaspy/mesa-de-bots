// Pruebas del motor, sin navegador. Ejecutar con: node --test pruebas/motor.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const codigo = fs.readFileSync(path.join(__dirname, '../js/motor.js'), 'utf8');
const m = new Function(
  codigo +
    ';return{A,fresh,step,buy,sell,net,gross,fee,openA,mod,botOn,botOff,hire,work,shop,coffee,shower,tired,review,report,addRep}',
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
