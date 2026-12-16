// Pruebas del motor del garaje. Ejecutar con: node --test pruebas/motor.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const codigo = fs.readFileSync(path.join(__dirname, '../js/1-motor.js'), 'utf8');
const m = new Function(
  codigo +
    ';return{CLIENTES,nuevaPartida,avanza,firmar,asignar,comprar,vender,valor,hoy,ficha,cierraDia,pasaNoche,gastos,contentos,minuto,atiendeQueja,acierto,mejoraEur,MEJORAS_EUR}',
)();

// Partida con socio y los clientes indicados, a las 10:00
function partida(...claves) {
  const E = m.nuevaPartida({ socio: 'sara', dinero: 1000 });
  E.visita = null;
  E.t = 600;
  claves.forEach((k) => m.firmar(E, k, false));
  return E;
}

test('de la habitación se conserva lo que ganaste, con límites', () => {
  assert.equal(m.nuevaPartida({ dinero: 1000 }).caja, 280);
  assert.equal(m.nuevaPartida({ dinero: 1100 }).caja, 380);
  assert.equal(m.nuevaPartida({ dinero: 300 }).caja, 200);
  assert.equal(m.nuevaPartida({ dinero: 9000 }).caja, 600);
});

test('el primer cliente llama a los 12 minutos', () => {
  const E = m.nuevaPartida();
  for (let i = 0; i < 12; i++) m.avanza(E);
  assert.deepEqual(E.cola, [{ tipo: 'visita', k: 'carmen' }]);
});

test('pedir más sube la comisión de éxito y baja la confianza inicial', () => {
  const E = partida('paco');
  m.firmar(E, 'hugo', true);
  const [paco, hugo] = E.cl;
  assert.equal(hugo.exito, m.ficha('hugo').exito * 1.5);
  assert.equal(paco.conf - hugo.conf, 12);
});

test('el socio lleva dos cuentas como mucho y cada bot una', () => {
  const E = partida('carmen', 'hugo', 'paco');
  assert.equal(m.asignar(E, E.cl[0], 'socio'), '');
  assert.equal(m.asignar(E, E.cl[1], 'socio'), '');
  assert.notEqual(m.asignar(E, E.cl[2], 'socio'), '');
  assert.equal(m.asignar(E, E.cl[2], 'bot1'), '');
  assert.notEqual(m.asignar(E, E.cl[0], 'bot1'), '');
  assert.notEqual(m.asignar(E, E.cl[0], 'bot2'), '', 'el segundo bot no está comprado');
});

test('si el cliente gana, cobras la parte fija y la de éxito', () => {
  const E = partida('carmen');
  E.cl[0].cash *= 1.01;
  const [fila] = m.cierraDia(E).filas;
  assert.equal(fila.fija, 8);
  assert.ok(Math.abs(fila.cobro - 30 * 0.12) < 0.001);
});

test('si pasas su límite de pérdida, no cobras la parte fija', () => {
  const E = partida('carmen');
  E.cl[0].ops = 1;
  E.cl[0].cash *= 0.97;
  const [fila] = m.cierraDia(E).filas;
  assert.equal(fila.fija, 0);
  assert.equal(fila.cobro, 0);
  assert.equal(fila.d, -18);
});

test('no se cobra éxito dos veces por la misma subida', () => {
  const E = partida('hugo');
  const c = E.cl[0];
  c.cash *= 1.1;
  m.cierraDia(E);
  c.base = m.valor(E, c);
  c.cash *= 0.95;
  m.cierraDia(E);
  c.base = m.valor(E, c);
  c.cash /= 0.95;
  assert.ok(m.cierraDia(E).filas[0].cobro < 0.01);
});

test('el dinero parado también quita confianza', () => {
  const E = partida('marta');
  const [fila] = m.cierraDia(E).filas;
  assert.ok(fila.parado);
  assert.equal(fila.d, -6);
});

test('si lo lleva el socio y no encuentra entrada, no pierde confianza', () => {
  const E = partida('marta');
  m.asignar(E, E.cl[0], 'socio');
  assert.equal(m.cierraDia(E).filas[0].d, 0);
});

test('comprar criptomonedas para Inés rompe su norma', () => {
  const E = partida('ines');
  m.comprar(E, E.cl[0], 0, 100);
  assert.equal(E.cl[0].rota, 1);
});

test('pasar el límite de pérdida provoca una sola llamada', () => {
  const E = partida('carmen');
  E.cl[0].cash *= 0.95;
  for (let i = 0; i < 20; i++) m.avanza(E);
  assert.equal(E.cola.filter((q) => q.tipo === 'llama').length, 1);
});

test('el banco presta una vez; a la segunda, quiebra', () => {
  const E = partida();
  E.caja = 10;
  assert.equal(m.cierraDia(E).aviso, 'prestamo');
  assert.equal(E.fin, '');
  E.caja = 10;
  m.cierraDia(E);
  assert.equal(E.fin, 'quiebra');
});

test('se gana con tres clientes contentos y un mes de alquiler', () => {
  const E = partida('carmen', 'hugo', 'tomas');
  E.cl.forEach((c) => {
    c.conf = 75;
    c.ops = 1;
    c.cash *= 1.02;
  });
  E.caja = 900;
  m.cierraDia(E);
  assert.equal(E.fin, 'ganado');
});

test('un socio cansado acierta menos', () => {
  const E = partida();
  const fresco = m.acierto(E);
  E.socio.ani = 10;
  assert.ok(m.acierto(E) < fresco - 0.2);
});

test('la noche acaba a las 8:30 y el socio descansa', () => {
  const E = partida('carmen');
  E.socio.ani = 40;
  m.pasaNoche(E);
  assert.equal(m.minuto(E), 510);
  assert.equal(E.dia, 2);
  assert.equal(E.socio.ani, 54);
});

test('en diez días con todos trabajando no aparecen valores rotos', () => {
  const E = partida('carmen', 'hugo', 'paco', 'ines');
  E.mej.bot2 = 1;
  ['socio', 'bot1', 'socio', 'bot2'].forEach((q, i) => m.asignar(E, E.cl[i], q));
  for (let d = 0; d < 10; d++) {
    while (m.minuto(E) < 1200) m.avanza(E);
    m.cierraDia(E);
    m.pasaNoche(E);
  }
  assert.ok(Number.isFinite(E.caja));
  assert.ok(E.cl.every((c) => m.valor(E, c) > 0 && c.cash > -0.01 && c.conf >= 0 && c.conf <= 100));
});
