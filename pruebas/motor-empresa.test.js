const test = require('node:test');
const assert = require('node:assert/strict');
const {
  cargo,
  Jugador,
  Motor,
  CLIENTES,
  FONDOS,
  PERSONAS,
  EVENTOS,
  NOTICIAS,
  MERCADOS,
} = require('./jugador.js');
const C = Motor.consulta;

// Lleva el estado de una acción a otra y exige que no haya error, salvo que se espere
function haz(e, accion, esperaError = false) {
  const r = Motor.aplica(e, accion);
  assert.equal(!!r.error, esperaError, r.error || 'se esperaba un error');
  return r.estado;
}
// Empresa en la fase pedida, con los clientes indicados y la bolsa abierta
function empresa(fase = 2, ...ids) {
  let e = Motor.nueva({ socio: 'sara', dinero: 1000 }, 7);
  for (const id of ids) e.cuentas.push(Motor.cuentaNueva(id));
  while (e.fase < fase) e = haz(e, { tipo: 'prueba', que: 'subir' });
  e.minuto = (e.dia - 1) * 1440 + 600;
  e.visita = null;
  e.proximoEvento = 1e9;
  e.proximaNoticia = 1e9;
  return e;
}
const cierra = (e) => {
  e.minuto = Math.floor(e.minuto / 1440) * 1440 + 1100;
  return Motor.aplica(e, { tipo: 'cerrarDia' });
};
const informe = (r) => r.eventos.find((x) => x.tipo === 'cierre');

test('aplicar una acción no cambia el estado recibido', () => {
  const e = empresa(2, 'hugo');
  const copia = JSON.stringify(e);
  haz(e, { tipo: 'avanzar', minutos: 50 });
  haz(e, { tipo: 'operar', cuenta: 'hugo', mercado: 'BTC' });
  assert.equal(JSON.stringify(e), copia);
});

test('el estado es JSON puro en todas las fases', () => {
  for (const fase of [2, 3, 4, 5]) {
    const e = empresa(fase, 'carmen', 'hugo');
    assert.deepEqual(JSON.parse(JSON.stringify(e)), JSON.parse(JSON.stringify(structuredClone(e))));
    const revisa = (x, ruta) => {
      assert.ok(
        x !== undefined && typeof x !== 'function' && !(typeof x === 'number' && !Number.isFinite(x)),
        ruta,
      );
      if (x && typeof x === 'object') for (const k in x) revisa(x[k], `${ruta}.${k}`);
    };
    revisa(e, `fase ${fase}`);
  }
});

test('misma semilla y mismas acciones, mismo resultado', () => {
  const juega = (semilla) => new Jugador(Motor.nueva({ socio: 'leo' }, semilla)).juega(2).e;
  assert.equal(JSON.stringify(juega(5)), JSON.stringify(juega(5)));
  assert.notEqual(JSON.stringify(juega(5).mercados), JSON.stringify(juega(6).mercados));
});

test('de la habitación se conserva lo ganado, con límites', () => {
  assert.equal(Motor.nueva({ dinero: 1100 }).caja, 380);
  assert.equal(Motor.nueva({ dinero: 200 }).caja, 200);
  assert.equal(Motor.nueva({ dinero: 9000 }).caja, 380);
  assert.equal(Motor.nueva({ socio: 'leo' }).equipo[0].id, 'leo');
});

test('una posición larga gana si sube y una corta gana si baja', () => {
  let e = empresa(2, 'hugo');
  e.mejoras.cortos = 1;
  const larga = haz(e, { tipo: 'operar', cuenta: 'hugo', mercado: 'BTC' });
  const corta = haz(e, { tipo: 'operar', cuenta: 'hugo', mercado: 'BTC', lado: -1 });
  for (const [x, cambio, sube] of [
    [larga, 1.1, true],
    [larga, 0.9, false],
    [corta, 0.9, true],
    [corta, 1.1, false],
  ]) {
    const y = structuredClone(x);
    y.mercados.BTC.precio *= cambio;
    assert.equal(C.hoy(y, y.cuentas[0]) > 0, sube);
  }
  // En corto se pierde, como mucho, lo que se puso
  corta.mercados.BTC.precio *= 5;
  assert.equal(C.valor(corta, corta.cuentas[0]), 0);
  e = empresa(2, 'hugo');
  haz(e, { tipo: 'operar', cuenta: 'hugo', mercado: 'BTC', lado: -1 }, true);
});

test('operar cuesta comisión y deslizamiento', () => {
  let e = empresa(2, 'hugo');
  e = haz(e, { tipo: 'operar', cuenta: 'hugo', mercado: 'BTC' });
  const r = Motor.aplica(e, { tipo: 'cerrarPosicion', cuenta: 'hugo', mercado: 'BTC' });
  assert.ok(r.eventos[0].ganado < 0);
});

test('no se opera con el mercado cerrado ni sin luz', () => {
  const e = empresa(2, 'hugo');
  e.minuto = 1100;
  haz(e, { tipo: 'operar', cuenta: 'hugo', mercado: 'PIX' }, true);
  e.apagon = 1200;
  haz(e, { tipo: 'operar', cuenta: 'hugo', mercado: 'BTC' }, true);
});

test('las normas de los clientes se vigilan', () => {
  let e = empresa(3, 'ines');
  e.cuentas.push(Motor.cuentaNueva('vega'), Motor.cuentaNueva('estudio'));
  e.mejoras.cortos = 1;
  e = haz(e, { tipo: 'operar', cuenta: 'ines', mercado: 'BTC', parte: 0.1 });
  e = haz(e, { tipo: 'operar', cuenta: 'vega', mercado: 'PET', parte: 0.1 });
  e = haz(e, { tipo: 'operar', cuenta: 'estudio', mercado: 'PIX', parte: 0.1, lado: -1 });
  assert.ok(e.cuentas.every((c) => c.normaRota));
});

test('cada gestor tiene un límite de cuentas', () => {
  let e = empresa(2, 'carmen', 'hugo', 'paco');
  e = haz(e, { tipo: 'asignar', cuenta: 'carmen', gestor: 'sara' });
  e = haz(e, { tipo: 'asignar', cuenta: 'hugo', gestor: 'sara' });
  haz(e, { tipo: 'asignar', cuenta: 'paco', gestor: 'sara' }, true);
  e = haz(e, { tipo: 'asignar', cuenta: 'paco', gestor: 'bot1' });
  haz(e, { tipo: 'asignar', cuenta: 'hugo', gestor: 'bot1' }, true);
  haz(e, { tipo: 'asignar', cuenta: 'hugo', gestor: 'bot2' }, true);
});

test('comisión mixta: la fija se pierde si pasas el límite, la de éxito no se cobra dos veces', () => {
  const e = empresa(2, 'carmen', 'hugo');
  e.cuentas[0].operaciones = e.cuentas[1].operaciones = 1;
  e.cuentas[0].efectivo *= 0.97;
  e.cuentas[1].efectivo *= 1.1;
  let r = cierra(e);
  let [carmen, hugo] = informe(r).filas;
  assert.equal(carmen.fija, 0);
  assert.equal(carmen.cambio, -20);
  assert.ok(Math.abs(hugo.exito - 250 * 0.35) < 0.01);
  const e2 = r.estado;
  e2.momento = 'abierto';
  e2.cuentas.forEach((c) => (c.base = C.valor(e2, c)));
  r = cierra(e2);
  [, hugo] = informe(r).filas;
  assert.ok(hugo.exito < 0.01);
});

test('el banco presta una vez; a la segunda, quiebra', () => {
  const e = empresa(2);
  e.caja = 5;
  let r = cierra(e);
  assert.equal(informe(r).aviso, 'prestamo');
  r.estado.momento = 'abierto';
  r.estado.caja = 5;
  r = cierra(r.estado);
  assert.equal(r.estado.final, 'quiebra');
});

test('riesgos corta las pérdidas antes del límite', () => {
  let e = empresa(3, 'hugo');
  e.equipo.push(Motor.personaNueva('omar'));
  e = haz(e, { tipo: 'operar', cuenta: 'hugo', mercado: 'BTC' });
  e.mercados.BTC.precio *= 0.93;
  e = haz(e, { tipo: 'avanzar', minutos: 1 });
  assert.ok(e.cuentas[0].cortada);
  assert.deepEqual(Object.keys(e.cuentas[0].posiciones), []);
  assert.equal(e.auditoria.excesos, 0);
});

test('las noticias y quant cambian lo que se ve y lo que cuesta operar', () => {
  const e = empresa(3, 'hugo');
  const antes = C.costeOperar(e, e.cuentas[0]);
  e.equipo.push(Motor.personaNueva('dani'), Motor.personaNueva('irene'));
  assert.ok(C.costeOperar(e, e.cuentas[0]) < antes);
  let etiquetadas = 0;
  let x = e;
  for (let i = 0; i < 40; i++) {
    x = haz(x, { tipo: 'prueba', que: 'noticia' });
    if (x.noticia.etiqueta) etiquetadas++;
    if (x.noticia.etiqueta === 'rumor') assert.ok(x.noticia.giro > 0);
  }
  assert.ok(etiquetadas > 25);
});

test('una auditoría limpia da reputación; con expediente, multa', () => {
  const e = empresa(3, 'carmen');
  e.caja = 1e5;
  e.auditoria.dia = e.dia;
  const limpia = cierra(e);
  assert.equal(informe(limpia).auditoria.fallos, 0);
  assert.equal(limpia.estado.auditoria.limpias, 1);
  e.expediente = 1;
  const sucia = cierra(e);
  assert.equal(informe(sucia).auditoria.fallos, 1);
  assert.ok(informe(sucia).auditoria.multa > 0);
  assert.equal(sucia.estado.expediente, 0);
  assert.ok(sucia.estado.reputacion < limpia.estado.reputacion);
});

test('el SAI evita los apagones', () => {
  const e = empresa(3, 'carmen');
  e.compras.sai = true;
  let x = e;
  for (let i = 0; i < 60; i++) {
    x = haz(x, { tipo: 'prueba', que: 'dilema' });
    for (const q of x.cola) assert.notEqual(q.evento, 'apagon');
    x.cola = [];
  }
});

test('los contratos de los fondos premian y penalizan', () => {
  for (const [cambio, ok] of [
    [1.02, true],
    [0.99, false],
  ]) {
    const e = empresa(4);
    e.cuentas = [Motor.cuentaNueva('alba')];
    const c = e.cuentas[0];
    c.contrato.quedan = 1;
    c.operaciones = 1;
    c.efectivo *= cambio;
    const r = cierra(e);
    const k = informe(r).filas[0].contrato;
    assert.equal(k.ok, ok);
    assert.equal(k.dinero > 0, ok);
  }
});

test('un jefe de operaciones lleva cinco cuentas y resuelve los problemas menores', () => {
  let e = empresa(4, 'carmen', 'hugo');
  e = haz(e, { tipo: 'ascender', id: 'sara', area: 'operaciones' });
  assert.equal(C.limiteCuentas(e, C.persona(e, 'sara')), 5);
  haz(e, { tipo: 'ascender', id: 'sara', area: 'clientes' }, true);
  e.eventosVistos = Object.keys(EVENTOS).filter((k) => !EVENTOS[k].leve);
  let x = e;
  for (let i = 0; i < 30; i++) {
    x = haz(x, { tipo: 'prueba', que: 'dilema' });
    for (const q of x.cola) assert.ok(!EVENTOS[q.evento].leve);
    x.cola = [];
  }
});

test('la sucursal abre índice, oro y petróleo de noche', () => {
  const e = empresa(4);
  e.minuto = 1440 * 5 + 120;
  assert.ok(!C.abierto(e, 'ORO') && !C.abierto(e, 'IDX'));
  e.compras.sucursal = true;
  assert.ok(C.abierto(e, 'ORO') && C.abierto(e, 'IDX') && !C.abierto(e, 'PIX'));
});

test('en la torre, saturar un departamento empeora su trabajo', () => {
  const e = empresa(5);
  e.cuentas = Object.keys(FONDOS).map((id) => ({ ...Motor.cuentaNueva(id), gestor: 'torre' }));
  const mal = C.aciertoTorre(e);
  assert.ok(C.saturacion(e, 'trading') > 1);
  e.departamentos.trading = { nivel: 5, presupuesto: 2 };
  assert.ok(C.saturacion(e, 'trading') <= 1);
  assert.ok(C.aciertoTorre(e) > mal + 0.1);
  const caro = C.costeOperar(e, e.cuentas[0]);
  e.departamentos.servidores.nivel = 5;
  assert.ok(C.costeOperar(e, e.cuentas[0]) < caro);
});

test('una crisis hunde todo menos el oro y termina en tres noches', () => {
  let e = empresa(5);
  const antes = structuredClone(e.mercados);
  e = haz(e, { tipo: 'prueba', que: 'crisis' });
  for (const id in e.mercados) assert.equal(e.mercados[id].precio > antes[id].precio, id === 'ORO', id);
  for (let i = 0; i < 3; i++) {
    e = cierra(e).estado;
    e = haz(e, { tipo: 'pasarNoche' });
  }
  assert.equal(e.crisis, null);
  assert.equal(e.crisisSuperadas, 1);
});

test('todos los dilemas se pueden responder, con las dos opciones', () => {
  for (const [id, v] of Object.entries(EVENTOS)) {
    for (const opcion of [0, 1]) {
      const e = empresa(v.fases[0], 'carmen', 'hugo');
      if (!e.cuentas.length) e.cuentas.push({ ...Motor.cuentaNueva('alba'), gestor: 'torre' });
      e.cola = [{ tipo: 'dilema', evento: id, cuenta: e.cuentas[0].id }];
      const t = C.textoDilema(e, e.cola[0]);
      for (const x of [t.titulo, t.texto, ...t.opciones.flat()])
        assert.ok(!/[{}]|undefined|NaN/.test(x), `${id}: ${x}`);
      const x = haz(e, { tipo: 'responder', opcion });
      assert.equal(x.cola.length, 0);
      assert.ok(Number.isFinite(x.caja));
    }
  }
});

test('los datos están completos', () => {
  for (const [id, f] of Object.entries({ ...CLIENTES, ...FONDOS }))
    for (const k of ['nombre', 'detalle', 'capital', 'max', 'min', 'fija', 'exito', 'frase'])
      assert.ok(f[k], `${id}.${k}`);
  for (const f of Object.values(FONDOS)) assert.ok(f.objetivo && f.plazo && f.penaliza);
  for (const p of Object.values(PERSONAS)) assert.equal(p.rol === 'gestor', !!p.acierto);
  for (const [m, s, t] of NOTICIAS) assert.ok(MERCADOS[m] && Math.abs(s) === 1 && t);
});

test('una partida del primer garaje se convierte sin perder nada', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const vieja = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos/garaje-antiguo.json'), 'utf8'));
  const e = Motor.desdeGarajeAntiguo(vieja, 3);
  assert.equal(e.caja, vieja.caja);
  assert.equal(e.cuentas.length, vieja.cl.length);
  for (const c of e.cuentas) {
    const v = vieja.cl.find((x) => x.k === c.id);
    const antes = v.cash + v.u.reduce((s, u, i) => s + u * vieja.m[i].px, 0);
    assert.ok(Math.abs(C.valor(e, c) - antes) < 0.01);
  }
  const j = new Jugador(e).juega(2);
  assert.ok(Number.isFinite(j.e.caja));
});

test('una partida completa se puede ganar, de garaje a torre', { timeout: 120000 }, () => {
  const j = new Jugador(Motor.nueva({ socio: 'sara', dinero: 1000 }, 42));
  for (const fase of [2, 3, 4, 5]) {
    assert.equal(j.e.fase, fase);
    j.juega(40);
    assert.equal(j.e.final, 'ganado', `fase ${fase}`);
    if (fase < 5) {
      assert.ok(j.haz({ tipo: 'subirFase' }));
      assert.ok(j.haz({ tipo: 'pasarNoche' }));
    }
  }
});

test('quien no hace nada acaba quebrando', () => {
  const j = new Jugador(Motor.nueva({ socio: 'sara' }, 9), 'dejado').juega(120);
  assert.equal(j.e.final, 'quiebra');
});

test('lo pendiente de quien ya no está desaparece de la cola', () => {
  // Sara se va mientras espera una queja suya, y Hugo mientras espera una llamada
  const e = empresa(3, 'hugo', 'carmen');
  e.cola = [
    { tipo: 'queja', persona: 'sara' },
    { tipo: 'llamada', cuenta: 'carmen' },
  ];
  const sinSara = haz(e, { tipo: 'despedir', id: 'sara' });
  assert.deepEqual(
    sinSara.cola.map((q) => q.tipo),
    ['llamada'],
  );

  const f = empresa(3, 'hugo', 'carmen');
  f.reputacion = 0;
  f.cola = [
    { tipo: 'dilema', evento: 'rivalCliente', cuenta: 'hugo', persona: '' },
    { tipo: 'llamada', cuenta: 'hugo' },
    { tipo: 'llamada', cuenta: 'carmen' },
  ];
  // Con reputación 0 casi siempre se va: se prueba con varias semillas hasta que ocurre
  let r;
  for (let s = 1; s < 50; s++) {
    r = haz({ ...f, semilla: s }, { tipo: 'responder', opcion: 1 });
    if (!C.cuentaDe(r, 'hugo')) break;
  }
  assert.ok(!C.cuentaDe(r, 'hugo'));
  assert.deepEqual(r.cola, [{ tipo: 'llamada', cuenta: 'carmen' }]);
});

test('el cierre cuenta lo que pasa con el contrato, también si el fondo se va', () => {
  // Un fondo al que hoy se le acaba el contrato, con la ganancia y la confianza que pida la prueba
  const acaba = (ganancia, confianza) => {
    const e = empresa(4, 'alba');
    const c = C.cuentaDe(e, 'alba');
    const v = C.valor(e, c);
    Object.assign(c, { confianza, operaciones: 1, base: v });
    Object.assign(c.contrato, { quedan: 1, inicio: v / (1 + ganancia / 100) });
    const r = cierra(e);
    return { fila: informe(r).filas.find((f) => f.cuenta === 'alba'), e: r.estado };
  };
  const fallado = acaba(-3, 60);
  assert.equal(fallado.fila.contrato.ok, false);
  assert.equal(fallado.fila.confianza, C.cuentaDe(fallado.e, 'alba').confianza);
  assert.equal(fallado.fila.cambio, Math.round(fallado.fila.confianza - 60));
  assert.ok(fallado.fila.cambio < 0);

  const aMedias = acaba(0.4, 60);
  assert.equal(aMedias.fila.contrato.ok, null);
  assert.equal(aMedias.fila.confianza, C.cuentaDe(aMedias.e, 'alba').confianza);

  const seVa = acaba(-3, 20);
  assert.ok(seVa.fila.seVa);
  assert.equal(C.cuentaDe(seVa.e, 'alba'), undefined);
  assert.equal(seVa.e.perdidos, 1);
});

test('un bot respeta el máximo de operaciones del cliente', () => {
  let ops = 0;
  for (let s = 1; s <= 60; s++) {
    let e = empresa(3, 'paco');
    Object.assign(e, { semilla: s * 7919, minuto: (e.dia - 1) * 1440 + 510 });
    e.bots[0] = { mercado: 'BTC', estrategia: s % 2 ? 'tendencia' : 'rebote' };
    e = haz(e, { tipo: 'asignar', cuenta: 'paco', gestor: 'bot1' });
    for (let i = 0; i < 20; i++) {
      e.cola = [];
      e = haz(e, { tipo: 'avanzar', minutos: 30 });
    }
    const c = C.cuentaDe(e, 'paco');
    ops += c.operaciones;
    assert.ok(!c.normaRota, `semilla ${s}: ${c.operaciones} operaciones`);
  }
  assert.ok(ops > 25, `y sigue operando: ${ops}`);
});

test('riesgos también corta las pérdidas de noche', () => {
  const noche = (conOmar) => {
    let mal = 0;
    for (let s = 1; s <= 80; s++) {
      let e = empresa(3, 'carmen');
      e.semilla = s * 7919;
      if (conOmar) e.equipo.push(Motor.personaNueva('omar'));
      e = haz(e, { tipo: 'asignar', cuenta: 'carmen', gestor: 'bot1' });
      e.politica.corte = 50;
      const c = C.cuentaDe(e, 'carmen');
      const v = c.efectivo;
      c.posiciones.BTC = {
        lado: 1,
        unidades: v / e.mercados.BTC.precio,
        entrada: v,
        pagado: v,
        desde: e.minuto,
      };
      c.efectivo = 0;
      c.base = v;
      const r = cierra(e).estado;
      if (!C.cuentaDe(r, 'carmen')) continue;
      const m = haz(r, { tipo: 'pasarNoche' });
      assert.deepEqual(m.cola, [], 'nadie llama de madrugada');
      if (C.hoy(m, C.cuentaDe(m, 'carmen')) * 100 <= -2) mal++;
    }
    return mal;
  };
  assert.ok(noche(false) > 15);
  assert.equal(noche(true), 0);
});

test('no se elige lo que no se puede pagar, pero las multas llegan igual', () => {
  const e = empresa(5);
  e.caja = 1000;
  const pon = (evento, cuenta = '') => (e.cola = [{ tipo: 'dilema', evento, cuenta, persona: '' }]);
  pon('compra');
  assert.deepEqual([...C.textoDilema(e, e.cola[0]).opciones.map((o) => o[2])], [false, true]);
  haz(e, { tipo: 'responder', opcion: 0 }, true);
  haz(e, { tipo: 'responder', opcion: 1 });
  pon('brokerCae');
  assert.ok(haz(e, { tipo: 'responder', opcion: 0 }).caja < 0, 'una multa no se elige');
  // Siempre queda algo que responder
  e.caja = 0;
  for (const evento in EVENTOS) {
    pon(evento);
    assert.ok(
      C.textoDilema(e, e.cola[0]).opciones.some((o) => o[2]),
      evento,
    );
  }
  // Y un extra que no puedes pagar tampoco
  const f = empresa(2);
  f.caja = 3;
  f.cola = [{ tipo: 'queja', persona: 'sara' }];
  haz(f, { tipo: 'responder', opcion: 1 }, true);
});

test('la gestora en venta solo sale si queda algún fondo por llegar', () => {
  const salen = (e) => {
    const vistos = new Set();
    for (let i = 0; i < 300; i++) {
      const x = haz({ ...e, semilla: i * 7919 }, { tipo: 'prueba', que: 'dilema' });
      if (x.cola[0]) vistos.add(x.cola[0].evento);
    }
    return vistos;
  };
  const e = empresa(5);
  assert.ok(salen(e).has('compra'));
  for (const id in FONDOS) if (!C.cuentaDe(e, id)) e.cuentas.push(Motor.cuentaNueva(id));
  assert.ok(!salen(e).has('compra'));
});

test('un fondo que se marcha tarda diez días en poder volver', () => {
  let e = empresa(5);
  for (const id in FONDOS) if (!C.cuentaDe(e, id)) e.cuentas.push(Motor.cuentaNueva(id));
  for (const c of e.cuentas) Object.assign(c, { confianza: 90, operaciones: 1, contrato: null });
  C.cuentaDe(e, 'isla').confianza = 0;
  Object.assign(e, { caja: 1e7, reputacion: 90 });
  for (const d of Object.values(e.departamentos)) d.nivel = 5;
  const seFue = e.dia;
  e = cierra(e).estado;
  assert.ok(!C.cuentaDe(e, 'isla'));
  while (!C.cuentaDe(e, 'isla') && e.dia < seFue + 30) {
    e = haz(e, { tipo: 'pasarNoche' });
    if (C.cuentaDe(e, 'isla')) break;
    for (const c of e.cuentas) Object.assign(c, { confianza: 90, operaciones: 1, contrato: null });
    Object.assign(e, { crisis: null, crisisDia: 0, cola: [] });
    e = cierra(e).estado;
    e.final = '';
  }
  assert.ok(e.dia - seFue >= 10 && e.dia - seFue <= 13, `vuelve a los ${e.dia - seFue} días`);
});

test('la experiencia siempre tiene en qué gastarse', () => {
  let e = empresa(3);
  e.experiencia = 5000;
  const sara = () => C.persona(e, 'sara');
  const antes = C.acierto(e, sara());
  const precio = C.precioFormar(sara());
  e = haz(e, { tipo: 'formar', id: 'sara' });
  assert.equal(sara().nivel, 1);
  assert.equal(e.experiencia, 5000 - precio);
  assert.ok(C.acierto(e, sara()) > antes);
  assert.ok(C.precioFormar(sara()) > precio, 'cada nivel cuesta más');
  sara().nivel = 12;
  haz(e, { tipo: 'formar', id: 'sara' }, true);
  haz(e, { tipo: 'formar', id: 'omar' }, true);

  const normal = C.acierto(e, sara());
  e = haz(e, { tipo: 'preparar' });
  assert.ok(C.acierto(e, sara()) > normal);
  haz(e, { tipo: 'preparar' }, true); // una vez al día
  e.dia++;
  assert.equal(C.acierto(e, sara()), normal, 'solo dura hoy');
  e.experiencia = 0;
  haz(e, { tipo: 'preparar' }, true);
});

test('la reputación alta cuesta más de subir y hay que mantenerla', () => {
  const sube = (rep) => {
    const e = empresa(3, 'carmen');
    Object.assign(e, { caja: 50000, reputacion: rep });
    e.auditoria.dia = e.dia;
    return informe(cierra(e)).auditoria.sube;
  };
  assert.ok(sube(50) > sube(70) && sube(70) > sube(90));
  const e = empresa(3, 'carmen');
  Object.assign(e, { caja: 50000, reputacion: 100 });
  Object.assign(C.cuentaDe(e, 'carmen'), { confianza: 70, operaciones: 1 });
  assert.ok(cierra(e).estado.reputacion < 99.5);
});

test('las trampas se pagan más caras si eres rico o reincides', () => {
  const multa = (cambios) => {
    const e = Object.assign(empresa(4, 'alba'), { reputacion: 80, expediente: 1 }, cambios);
    e.auditoria.dia = e.dia;
    const r = cierra(e);
    return { ...informe(r).auditoria, e: r.estado };
  };
  const pobre = multa({ caja: 30000 });
  const rico = multa({ caja: 900000 });
  const otraVez = multa({ caja: 900000, sanciones: 2 });
  assert.ok(rico.multa > pobre.multa * 3);
  assert.ok(otraVez.multa > rico.multa);
  assert.equal(pobre.e.sanciones, 1);
  assert.ok(C.cuentaDe(otraVez.e, 'alba').confianza < C.cuentaDe(rico.e, 'alba').confianza);
  assert.equal(multa({ caja: 900000, expediente: 0 }).multa, 0, 'sin trampas no hay nada que pagar');
});

test('en la torre los dilemas tardan en repetirse', () => {
  let e = empresa(5);
  const orden = [];
  for (let i = 0; i < 24; i++) {
    e.caja = 1e7;
    e = haz(e, { tipo: 'prueba', que: 'dilema' });
    orden.push(e.cola[0].evento);
    e.cola = [];
  }
  orden.forEach((id, i) => {
    const antes = orden.lastIndexOf(id, i - 1);
    if (i && antes >= 0) assert.ok(i - antes > 8, `${id} se repite a los ${i - antes}`);
  });
  assert.ok(new Set(orden).size >= 12);
});

test('el cierre cuenta también lo gastado durante el día', () => {
  let e = empresa(2, 'hugo');
  e.minuto = 1100;
  e = haz(haz(e, { tipo: 'cerrarDia' }), { tipo: 'pasarNoche' });
  const manana = e.caja;
  e.caja = manana + 500;
  e = Motor.completa(e);
  e.cajaManana = e.caja;
  e = haz(e, { tipo: 'comprar', id: 'calor' });
  e.cola = [];
  const r = informe(cierra(e));
  assert.equal(r.durante, -45);
});

test('los cargos concuerdan con cada persona', () => {
  assert.equal(cargo('sara', 'operaciones'), 'Jefa de operaciones');
  assert.equal(cargo('omar', 'riesgos'), 'Jefe de riesgos');
});

test('una partida a la que le faltan campos se completa y una con tipos cambiados se rechaza', () => {
  const buena = JSON.stringify(empresa(5));
  for (const campo of Object.keys(JSON.parse(buena))) {
    const e = JSON.parse(buena);
    delete e[campo];
    if (Motor.valida(e)) continue; // lo imprescindible se rechaza
    const f = Motor.abre(e);
    assert.notEqual(f[campo], undefined, campo);
    f.cola = [];
    assert.ok(Number.isFinite(cierra(haz(f, { tipo: 'avanzar', minutos: 60 })).estado.caja), campo);
  }
  const sinMejoras = JSON.parse(buena);
  delete sinMejoras.mejoras;
  assert.equal(Motor.valida(sinMejoras), '');
  for (const campo of ['mejoras', 'compras', 'politica', 'auditoria', 'comparacion', 'mercados', 'cola']) {
    const e = JSON.parse(buena);
    e[campo] = 'x';
    assert.notEqual(Motor.valida(e), '', campo);
  }
  assert.deepEqual(JSON.parse(JSON.stringify(Motor.abre(JSON.parse(buena)))), JSON.parse(buena));
});

test('nunca te quedas sin clientes para siempre', () => {
  let e = empresa(2);
  e.cuentas = [];
  e.vistos = Object.keys(CLIENTES);
  e.idos = { hugo: e.dia };
  for (let i = 0; i < 3 && !e.visita; i++) {
    Object.assign(e, { momento: 'cerrado', minuto: e.dia * 1440 - 340, cola: [], caja: 500, impagos: 0 });
    e = haz(e, { tipo: 'pasarNoche' });
  }
  assert.ok(e.visita, 'alguien vuelve a llamar');
  assert.notEqual(e.visita.id, 'hugo', 'quien se acaba de ir espera unos días');
});

test('quitar o estropear cualquier campo de una partida nunca rompe el juego', () => {
  const rutas = (x, ruta = []) =>
    x && typeof x === 'object'
      ? Object.keys(x).flatMap((k) => [[...ruta, k], ...rutas(x[k], [...ruta, k])])
      : [];
  const { consulta: C } = Motor;
  for (const fase of [2, 4, 5]) {
    const j = new Jugador(empresa(fase), 'listo').juega(3);
    const texto = JSON.stringify({ ...j.e, final: '' });
    for (const ruta of rutas(JSON.parse(texto))) {
      if (/historial|diario/.test(ruta[ruta.length - 2] || '')) continue;
      for (const valor of [undefined, null, 'x', {}, 7]) {
        const e = JSON.parse(texto);
        const padre = ruta.slice(0, -1).reduce((o, k) => o[k], e);
        if (valor === undefined && Array.isArray(padre)) continue;
        if (valor === undefined) delete padre[ruta[ruta.length - 1]];
        else padre[ruta[ruta.length - 1]] = valor;
        if (Motor.valida(e)) continue;
        const que = `${ruta.join('.')} = ${JSON.stringify(valor)}`;
        assert.doesNotThrow(() => {
          let f = Motor.abre(e);
          C.gastos(f);
          C.objetivos(f);
          C.diasDeCaja(f);
          C.gestionado(f);
          for (const c of f.cuentas) C.hoy(f, c);
          f = Motor.aplica(f, { tipo: 'avanzar', minutos: 5 }).estado;
          f.cola = [];
          f = Motor.aplica({ ...f, minuto: f.dia * 1440 - 1440 + 1055 }, { tipo: 'cerrarDia' }).estado;
          Motor.aplica(f, { tipo: 'pasarNoche' });
        }, que);
      }
    }
  }
});

test('no se puede despedir sin dinero para la indemnización', () => {
  const e = empresa(3);
  const { id, sueldo } = e.equipo[0];
  e.caja = sueldo * 3 - 1;
  assert.match(Motor.aplica(e, { tipo: 'despedir', id }).error, /no te llega/);
  e.caja = sueldo * 3;
  assert.equal(haz(e, { tipo: 'despedir', id }).caja, 0);
});

test('en «Ver solo» se aprende la mitad', () => {
  const e = empresa(3);
  const gana = (ritmo) => haz(e, { tipo: 'pasaTiempo', segundos: 10, ritmo }).experiencia - e.experiencia;
  assert.ok(gana(1) > 0);
  assert.ok(Math.abs(gana(0.5) * 2 - gana(1)) < 1e-9);
});
