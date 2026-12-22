// PILOTO AUTOMÁTICO: lo que haría un encargado sensato cuando solo quieres mirar.
// Recibe el estado y devuelve acciones; no lo cambia. Nunca gasta dinero en compras ni contrata por ti.
const Automatico = (() => {
  const C = Motor.consulta;

  // Qué contestar al primero de la cola. null: es importante y debe decidirlo el jugador
  function respuesta(e, { dilemas = false } = {}) {
    const q = e.cola[0];
    if (q.tipo === 'llamada') return 1; // explicarlo con calma
    if (q.tipo === 'visita' || q.tipo === 'queja') return 0;
    if (!dilemas) return null;
    const { opciones } = EVENTOS[q.evento];
    const legal = opciones.findIndex((o) => !o.ef?.expediente && C.puedePagar(e, o)); // nada ilegal
    return legal >= 0 ? legal : opciones.findIndex((o) => C.puedePagar(e, o));
  }

  // A quién pasarle las cuentas que llevas tú
  function reparto(e) {
    if (e.fase === 5)
      return e.cuentas
        .filter((c) => c.gestor !== 'torre')
        .map((c) => ({ tipo: 'asignar', cuenta: c.id, gestor: 'torre' }));
    const acciones = [];
    const ocupacion = Object.fromEntries(e.equipo.map((p) => [p.id, C.cuentasDe(e, p.id).length]));
    const botsLibres = [1, 2, 3]
      .filter((n) => n <= C.numBots(e) && !C.cuentasDe(e, `bot${n}`).length)
      .map((n) => `bot${n}`);
    for (const c of e.cuentas.filter((x) => x.gestor === 'tu')) {
      const persona = e.equipo
        .filter((p) => p.rol === 'gestor' && !p.libre && ocupacion[p.id] < C.limiteCuentas(e, p))
        .sort((a, b) => ocupacion[a.id] - ocupacion[b.id] || C.acierto(e, b) - C.acierto(e, a))[0];
      const gestor = persona?.id || botsLibres.shift();
      if (!gestor) continue;
      if (persona) ocupacion[gestor]++;
      acciones.push({ tipo: 'asignar', cuenta: c.id, gestor });
      const nivel = ficha(c.id).max <= 2.5 ? 0 : 1;
      if (c.riesgo !== nivel) acciones.push({ tipo: 'riesgo', cuenta: c.id, nivel });
    }
    return acciones;
  }

  // Si una cuenta sigue en tus manos, opera con el pronóstico para no dejarla parada
  function operaciones(e) {
    const acciones = [];
    for (const c of e.cuentas.filter((x) => x.gestor === 'tu' && !x.cortada)) {
      const f = ficha(c.id);
      const puestas = Object.keys(c.posiciones);
      for (const id of puestas)
        if (C.abierto(e, id) && e.mercados[id].pronostico !== c.posiciones[id].lado)
          acciones.push({ tipo: 'cerrarPosicion', cuenta: c.id, mercado: id });
      if (puestas.length || c.operaciones >= 4) continue;
      const id = Object.keys(e.mercados).find(
        (m) =>
          C.abierto(e, m) &&
          e.mercados[m].pronostico === 1 &&
          !(f.regla === 'sincripto' && m === 'BTC') &&
          !(f.regla === 'sinpetroleo' && m === 'PET'),
      );
      if (id)
        acciones.push({
          tipo: 'operar',
          cuenta: c.id,
          mercado: id,
          parte: f.max <= 2.5 ? 0.25 : 0.5,
          lado: 1,
        });
    }
    return acciones;
  }

  return { respuesta, gestiona: (e) => (e.apagon > e.minuto ? [] : [...reparto(e), ...operaciones(e)]) };
})();
