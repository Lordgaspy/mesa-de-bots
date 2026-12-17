// Pruebas del piloto automático: el modo «Ver solo» y el botón de pasar una semana.
const test = require('node:test');
const assert = require('node:assert/strict');
const { cargar } = require('./cargar.js');

const { Motor, Automatico, creaEjemplo, EVENTOS } = cargar(
  ['mercado', 'datos', 'historias', 'taller', 'motor', 'ejemplos', 'automatico'].map(
    (x) => `Comun/js/empresa/${x}.js`,
  ),
  ['Motor', 'Automatico', 'creaEjemplo', 'EVENTOS'],
);
const C = Motor.consulta;

test('no toca el estado que recibe', () => {
  const e = creaEjemplo(3, 7);
  const copia = JSON.stringify(e);
  Automatico.gestiona(e);
  assert.equal(JSON.stringify(e), copia);
});

test('reparte las cuentas sin pasarse del límite de nadie', () => {
  for (const fase of [2, 3, 4, 5]) {
    let e = creaEjemplo(fase, 11);
    e.cuentas.forEach((c) => (c.gestor = 'tu'));
    for (const { tipo, ...datos } of Automatico.gestiona(e)) {
      const r = Motor.aplica(e, { tipo, ...datos });
      if (tipo !== 'operar') assert.equal(r.error, '', `fase ${fase}: ${tipo}`);
      e = r.estado;
    }
    for (const p of e.equipo) assert.ok(C.cuentasDe(e, p.id).length <= C.limiteCuentas(e, p));
    assert.ok(e.cuentas.some((c) => c.gestor !== 'tu'));
  }
});

test('los dilemas se los deja al jugador, y si tiene que elegir evita lo ilegal', () => {
  const e = creaEjemplo(3, 5);
  for (const id of Object.keys(EVENTOS)) {
    e.cola = [{ tipo: 'dilema', evento: id, cuenta: e.cuentas[0].id }];
    assert.equal(Automatico.respuesta(e), null);
    const opcion = Automatico.respuesta(e, { dilemas: true });
    assert.ok(!EVENTOS[id].opciones[opcion].ef?.expediente, id);
  }
});

test('nunca gasta ni contrata, y aguanta dos semanas en cada fase', () => {
  const permitidas = ['asignar', 'riesgo', 'operar', 'cerrarPosicion'];
  for (const fase of [2, 3, 4, 5]) {
    let e = creaEjemplo(fase, 21);
    const haz = (tipo, datos) => (e = Motor.aplica(e, { tipo, ...datos }).estado);
    for (let dia = 0; dia < 14 && e.final !== 'quiebra'; dia++) {
      while (C.minuto(e) < Motor.CIERRE_BOLSA + 5) {
        while (e.cola.length) haz('responder', { opcion: Automatico.respuesta(e, { dilemas: true }) });
        for (const { tipo, ...datos } of Automatico.gestiona(e)) {
          assert.ok(permitidas.includes(tipo));
          haz(tipo, datos);
        }
        haz('avanzar', { minutos: 10 });
      }
      haz('cerrarDia');
      if (e.final === 'ganado') haz('seguir');
      haz('pasarNoche');
    }
    assert.notEqual(e.final, 'quiebra', `fase ${fase}`);
  }
});
