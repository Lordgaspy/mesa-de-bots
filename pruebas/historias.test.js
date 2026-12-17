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
