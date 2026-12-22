// Pruebas de las historias: memoria, personas, rival, estilos y final.
const test = require('node:test');
const assert = require('node:assert/strict');
const { Jugador, Motor, EVENTOS, PERSONAS, ARCOS, ESTILOS, epilogo } = require('./jugador.js');

const con = (fase = 2, equipo = ['sara']) => {
  let e = Motor.nueva({ dinero: 1000 }, 5);
  e.estilo = 'prudente';
  for (let f = 2; f < fase; f++) e = Motor.aplica(e, { tipo: 'prueba', que: 'subir' }).estado;
  e.equipo = equipo.map((id) => Motor.personaNueva(id));
  e.cuentas = ['carmen', 'hugo'].map((id) => Motor.cuentaNueva(id, { confianza: 60 }));
  e.visita = null;
  e.proximoEvento = 1e9;
  return e;
};
const dilema = (e, evento, opcion, persona = '') => {
  e.cola = [{ tipo: 'dilema', evento, cuenta: e.cuentas[0]?.id || '', persona }];
  return Motor.aplica(e, { tipo: 'responder', opcion }).estado;
};
const TODAS = Object.entries(EVENTOS).flatMap(([id, v]) => v.opciones.map((o) => [id, o]));

test('todas las consecuencias y los capítulos existen', () => {
  for (const [id, o] of TODAS) if (o.luego) assert.ok(EVENTOS[o.luego.evento], `${id} → ${o.luego.evento}`);
  for (const [persona, id] of Object.entries(ARCOS)) {
    assert.ok(PERSONAS[persona]);
    assert.equal(EVENTOS[id].quien, persona);
  }
});

test('se puede responder cualquier dilema, en cualquier fase y con cualquier opción', () => {
  for (const fase of [2, 3, 4, 5])
    for (const [id, v] of Object.entries(EVENTOS))
      v.opciones.forEach((_, i) => {
        const e = con(fase, ['sara', 'leo', 'nora', 'omar', 'irene', 'dani', 'clara', 'bruno', 'rosa']);
        e.caja = 1e7;
        const t = Motor.consulta.textoDilema(e, { evento: id, cuenta: 'carmen', persona: v.quien });
        assert.ok(!/[{}]|undefined|NaN/.test(JSON.stringify(Object.values(t)).replace(/[[\]]/g, '')), id);
        const s = dilema(e, id, i, v.quien || '');
        assert.equal(s.cola.length, 0);
        assert.ok(Number.isFinite(s.caja) && s.cuentas.every((c) => Number.isFinite(c.fija)), id);
      });
});

test('una promesa vuelve a los pocos días', () => {
  let e = dilema(con(4), 'fichaje', 0);
  assert.equal(e.memoria.length, 1);
  assert.equal(e.memoria[0].evento, 'inspectorCobra');
  e.dia = e.memoria[0].dia;
  e.marcas.rivalLlega = true;
  e = Motor.aplica(e, { tipo: 'avanzar', minutos: 100 }).estado;
  assert.equal(e.cola[0].evento, 'inspectorCobra');
  assert.equal(e.memoria.length, 0);
});

test('la historia de alguien que ya no está no ocurre', () => {
  let e = con(2, []);
  e.memoria.push({ dia: 1, evento: 'sara3', persona: 'sara' });
  e = Motor.aplica(e, { tipo: 'avanzar', minutos: 100 }).estado;
  assert.equal(e.cola.length, 0);
  assert.equal(e.memoria.length, 0);
});

test('el trato cambia la relación y lo que pasa después', () => {
  const bien = dilema(con(), 'nora1', 0, 'nora');
  assert.equal(bien.equipo[0].vinculo, 50, 'Sara no es Nora');
  const e = con(2, ['nora']);
  const cuidada = dilema(e, 'nora1', 0, 'nora').equipo[0];
  const reñida = dilema(con(2, ['nora']), 'nora1', 1, 'nora').equipo[0];
  assert.ok(cuidada.vinculo > 70 && reñida.vinculo < 35);
  // Con buena relación, Nora casi siempre se queda; con mala, casi siempre se va
  const seQueda = (vinculo) => {
    let n = 0;
    for (let i = 0; i < 60; i++) {
      const x = con(2, ['nora']);
      x.semilla = i * 7919;
      x.equipo[0].vinculo = vinculo;
      n += dilema(x, 'nora2b', 0, 'nora').equipo.length;
    }
    return n;
  };
  assert.ok(seQueda(90) > 45 && seQueda(10) < 20);
});

test('cada estilo cambia las reglas, y se pregunta una sola vez', () => {
  let e = con();
  e.estilo = '';
  e = Motor.aplica(e, { tipo: 'avanzar', minutos: 100 }).estado;
  assert.equal(e.cola[0].evento, 'estilo');
  e = Motor.aplica(e, { tipo: 'responder', opcion: 1 }).estado;
  assert.equal(e.estilo, 'agresiva');
  const cierre = (estilo) => {
    const x = con();
    x.estilo = estilo;
    x.minuto = 1060;
    x.cuentas = [{ ...Motor.cuentaNueva('carmen', { confianza: 60 }), efectivo: 3030, operaciones: 1 }];
    return Motor.aplica(x, { tipo: 'cerrarDia' }).eventos.find((v) => v.tipo === 'cierre').filas[0].exito;
  };
  assert.ok(cierre('agresiva') > cierre('automatica') && cierre('automatica') > cierre('prudente'));
});

test('el rival llega en la oficina, se lleva clientes y se puede comprar', () => {
  const j = new Jugador(con(3, ['sara']), 'dejado');
  j.juega(3);
  assert.ok(j.e.marcas.rivalLlega);
  let e = con(3);
  e.reputacion = 5;
  let idos = 0;
  for (let i = 0; i < 40; i++) {
    e.semilla = i * 104729;
    const s = dilema(structuredClone(e), 'rivalCliente', 1);
    idos += s.rival.robados;
    assert.equal(s.cuentas.length, 2 - s.rival.robados);
  }
  assert.ok(idos > 20, `se van ${idos} de 40`);
  e = dilema(con(5), 'rivalVenta', 0);
  assert.ok(e.marcas.rivalComprada && e.cuentas.length === 3);
});

test('vender la empresa termina la partida con su propio final', () => {
  const e = dilema(con(5), 'rivalOferta', 1);
  assert.equal(e.final, 'vendida');
  assert.equal(epilogo(e).titulo, 'Vendes la empresa');
});

test('cada estilo tiene su final, y cuenta lo que hiciste', () => {
  const titulos = Object.keys(ESTILOS).map((estilo) => {
    const e = con(5);
    Object.assign(e, { estilo, final: 'ganado', marcas: { saraSocia: true } });
    const f = epilogo(e);
    assert.ok(f.lineas.some((x) => x.includes('Sara')));
    return f.titulo;
  });
  assert.equal(new Set(titulos).size, 3);
});

test('una partida guardada antes de las historias se puede seguir', () => {
  const e = con(3);
  for (const k of ['estilo', 'memoria', 'marcas', 'rival', 'indultos', 'proximaHistoria', 'taller'])
    delete e[k];
  for (const p of e.equipo) (delete p.vinculo, delete p.dias);
  const r = Motor.aplica(e, { tipo: 'avanzar', minutos: 120 });
  assert.equal(r.error, '');
  assert.equal(r.estado.equipo[0].vinculo, 50);
});

// ---------- Fallos encontrados jugando ----------
test('la consecuencia vuelve al mismo cliente; si ya no está, no vuelve', () => {
  const grita = () => {
    let e = con(3);
    e.marcas.rivalLlega = true;
    e.cuentas[0].confianza = 40; // Carmen, la peor: es quien grita
    e = dilema(e, 'grito', 0);
    e.dia = e.memoria[0].dia;
    e.cuentas[0].confianza = 90; // cuando toca disculparse, la peor es otra
    return e;
  };
  const pasa = (e) => Motor.aplica(e, { tipo: 'avanzar', minutos: 100 }).estado;
  const e = pasa(grita());
  assert.equal(e.cola[0].evento, 'gritoDisculpa');
  assert.equal(e.cola[0].cuenta, 'carmen');
  const f = grita();
  f.cuentas = f.cuentas.slice(1);
  const g = pasa(f);
  assert.equal(g.cola.length, 0);
  assert.equal(g.memoria.length, 0);
});

// Qué dilemas salen al azar en muchos intentos
const salen = (e) => {
  const vistos = new Set();
  for (let i = 0; i < 400; i++) {
    const x = Motor.aplica({ ...e, semilla: i * 7919 }, { tipo: 'prueba', que: 'dilema' }).estado;
    if (x.cola[0]) vistos.add(x.cola[0].evento);
  }
  return vistos;
};
test('a Sara no la intentan fichar si ya es socia', () => {
  const e = con(3);
  assert.ok(salen(e).has('rival'));
  e.marcas.saraSocia = true;
  assert.ok(!salen(e).has('rival'));
  e.equipo.push(Motor.personaNueva('leo'));
  assert.ok(salen(e).has('rival'), 'a Leo sí');
});

test('el rival no llama siempre al mismo ni todos los días', () => {
  let e = con(3);
  Object.assign(e.marcas, { rivalLlega: true, rivalRumor: true });
  e.rival.fuerza = 100;
  const llamadas = [];
  for (let i = 0; i < 60; i++) {
    e.cuentas.forEach((c) => Object.assign(c, { confianza: c.id === 'hugo' ? 30 : 45, operaciones: 1 }));
    Object.assign(e, { momento: 'cerrado', caja: 1e6, minuto: e.dia * 1440 - 340, cola: [] });
    e.reputacion = 30;
    e = Motor.aplica(e, { tipo: 'pasarNoche' }).estado;
    for (const x of e.memoria.filter((m) => m.evento === 'rivalCliente')) llamadas.push([e.dia, x.cuenta]);
    e.memoria = [];
  }
  assert.ok(llamadas.length > 2, `${llamadas.length} llamadas`);
  for (let i = 1; i < llamadas.length; i++) {
    assert.ok(llamadas[i][0] - llamadas[i - 1][0] >= 8);
    assert.notEqual(llamadas[i][1], llamadas[i - 1][1]);
  }
});

test('el fondo que quiere irse es un fondo, y al cobrarle se va', () => {
  const e = con(4);
  assert.ok(!salen(e).has('rescate'), 'sin fondos no sale');
  e.cuentas.push(Motor.cuentaNueva('alba', { confianza: 90 }));
  let x;
  for (let i = 0; i < 400 && x?.cola[0]?.evento !== 'rescate'; i++)
    x = Motor.aplica({ ...e, semilla: i * 7919 }, { tipo: 'prueba', que: 'dilema' }).estado;
  assert.equal(x.cola[0].cuenta, 'alba');
  const s = Motor.aplica(x, { tipo: 'responder', opcion: 0 }).estado;
  assert.ok(!s.cuentas.some((c) => c.id === 'alba'));
  assert.equal(s.perdidos, e.perdidos + 1);
  assert.equal(s.rival.robados, 0, 'no se lo ha llevado el rival');
});

test('Irene solo denuncia a quien tiene empleados', () => {
  const e = con(3, ['irene']);
  e.marcas.rivalLlega = true;
  e.memoria = [{ dia: 1, evento: 'irene1', persona: 'irene' }];
  let x = Motor.aplica(e, { tipo: 'avanzar', minutos: 100 }).estado;
  assert.equal(x.cola.length, 0, 'ni Carmen ni Hugo tienen un negocio');
  assert.equal(x.memoria.length, 1, 'se deja para otro día');
  e.cuentas.push(Motor.cuentaNueva('paco', { confianza: 95 }));
  x = Motor.aplica(e, { tipo: 'avanzar', minutos: 100 }).estado;
  assert.equal(x.cola[0].cuenta, 'paco');
});

test('el rival aguanta los primeros días de la torre', () => {
  let e = con(4);
  Object.assign(e.marcas, { rivalLlega: true });
  Object.assign(e, { reputacion: 100 });
  e.rival.fuerza = 0;
  e = Motor.aplica(e, { tipo: 'prueba', que: 'subir' }).estado;
  assert.ok(e.rival.fuerza >= 40);
  const llegada = e.dia;
  for (let i = 0; i < 15 && !e.marcas.rivalVenta; i++) {
    Object.assign(e, {
      momento: 'cerrado',
      minuto: e.dia * 1440 - 340,
      cola: [],
      caja: 1e7,
      reputacion: 100,
    });
    e = Motor.aplica(e, { tipo: 'pasarNoche' }).estado;
  }
  assert.ok(e.marcas.rivalVenta, 'acaba vendiendo');
  assert.ok(e.dia - llegada >= 5, `a los ${e.dia - llegada} días`);
});
