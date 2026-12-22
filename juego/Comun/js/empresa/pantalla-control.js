// PESTAÑAS CONTROL Y DIARIO: auditorías, gráficos y lo que ha pasado.
// Recibe J: el estado y las utilidades de la pantalla de la empresa (ver juego.js).
function pantallaControl(J) {
  // ---------- Control ----------
  function montaControl() {
    if (J.fase < 3) return;
    J.$('p-control').innerHTML =
      `<div class="card"><div class="row"><h3>Próxima auditoría</h3><b id="aud"></b></div><div id="checks"></div></div>
<div class="card"><h3>Reputación</h3><div class="conf"><span class="bar"><i id="rb"></i></span><span id="rn"></span></div><p style="margin-top:6px">Sube con auditorías limpias y clientes contentos. Por encima de 75 se desgasta sola; por debajo de 20, los clientes empiezan a irse.</p></div>
<div class="card" id="rivc"><div class="row"><h3>${RIVAL.nombre}, la competencia</h3><b id="rivn"></b></div><div class="conf"><span>Fuerza</span><span class="bar"><i id="rivb" class="mal"></i></span><span id="rivf"></span></div><p style="margin-top:6px">Crece cuando tus clientes pierden dinero y tu reputación baja.</p></div>
<div class="card"><h3>Cortar pérdidas</h3><p id="cod"></p><div class="seg tres" style="margin:8px 0 0">${[
        [50, 'Pronto'],
        [80, 'Normal'],
        [100, 'Al límite'],
      ]
        .map(([v, t]) => `<button data-corte="${v}">${t}</button>`)
        .join('')}</div></div>
<div class="card"><h3>Ante una noticia</h3><p id="ved"></p><div class="seg" style="grid-template-columns:1fr 1fr;margin:8px 0 0"><button data-verifica="0">Actuar ya</button><button data-verifica="1">Esperar y comprobar</button></div></div>
<div class="card"><h3>Tú frente a comprar y mantener</h3><div id="graf"></div></div>`;
    for (const b of J.$('p-control').querySelectorAll('[data-corte]')) {
      b.onclick = () => {
        J.haz('politica', { clave: 'corte', valor: Number(b.dataset.corte) });
        J.pinta();
      };
    }
    for (const b of J.$('p-control').querySelectorAll('[data-verifica]')) {
      b.onclick = () => {
        J.haz('politica', { clave: 'verificar', valor: b.dataset.verifica === '1' });
        J.pinta();
      };
    }
  }
  const puntoAuditoria = (p) => {
    const d = J.crea('div', 'check');
    d.append(
      J.crea('b', p.ok ? 'pos' : 'neg', p.ok ? '✓' : '✕'),
      J.crea('b', '', p.nombre),
      J.crea('small', '', p.texto),
    );
    return d;
  };
  function pintaControl() {
    if (J.fase < 3) return;
    const faltan = J.E.auditoria.dia - J.E.dia;
    J.pon('aud', faltan <= 0 ? 'Hoy, al cerrar' : faltan === 1 ? 'Mañana' : `En ${faltan} días`);
    const puntos = J.C.revision(J.E);
    const f = JSON.stringify(puntos);
    if (J.$('checks').dataset.f !== f) {
      J.$('checks').dataset.f = f;
      J.$('checks').replaceChildren(...puntos.map(puntoAuditoria));
    }
    const fuera = J.E.marcas.rivalComprada ? 'Es tuya' : J.E.marcas.rivalCerrada ? 'Ha cerrado' : '';
    J.$('rivc').hidden = !J.E.marcas.rivalLlega;
    J.pon('rivn', fuera || (J.E.rival.robados ? `Te ha quitado ${J.E.rival.robados}` : ''));
    J.pon('rivf', fuera ? '0' : String(Math.round(J.E.rival.fuerza)));
    J.$('rivb').style.width = `${fuera ? 0 : J.E.rival.fuerza}%`;
    J.pon('rn', String(Math.round(J.E.reputacion)));
    J.$('rb').style.width = `${J.E.reputacion}%`;
    J.$('rb').className = J.E.reputacion >= 60 ? 'bien' : J.E.reputacion < 30 ? 'mal' : '';
    const quien = J.TORRE
      ? J.C.saturacion(J.E, 'riesgo') <= 1
      : J.C.conRol(J.E, 'riesgos') || J.C.jefe(J.E, 'riesgos');
    J.pon(
      'cod',
      quien
        ? `Se vende todo cuando un cliente pierde el ${J.E.politica.corte} % de lo que tolera.`
        : J.TORRE
          ? 'Riesgo y legal no da abasto: ahora nadie corta las pérdidas.'
          : 'Necesitas a alguien de riesgos para que funcione.',
    );
    J.pon(
      'ved',
      J.E.politica.verificar
        ? 'El equipo espera media hora: evita los rumores, pero llega tarde a lo bueno.'
        : 'El equipo actúa enseguida: gana más con las noticias ciertas y pierde con los rumores.',
    );
    for (const b of J.$('p-control').querySelectorAll('[data-corte]'))
      b.setAttribute('aria-pressed', Number(b.dataset.corte) === J.E.politica.corte);
    for (const b of J.$('p-control').querySelectorAll('[data-verifica]'))
      b.setAttribute('aria-pressed', (b.dataset.verifica === '1') === J.E.politica.verificar);
    pintaGrafico('graf');
  }
  function pintaGrafico(id) {
    const h = [{ dia: 0, tuyo: 100, mantener: 100 }, ...J.E.historico];
    const f = `${h.length}-${J.E.dia}`;
    if (J.$(id).dataset.f === f) return;
    J.$(id).dataset.f = f;
    if (h.length < 2)
      return J.$(id).replaceChildren(J.crea('p', '', 'El gráfico empieza al cerrar el primer día.'));
    const todos = h.flatMap((x) => [x.tuyo, x.mantener]);
    const min = Math.min(...todos);
    const max = Math.max(...todos);
    const linea = (k) =>
      h
        .map((x, i) => `${(i / (h.length - 1)) * 296 + 2},${116 - ((x[k] - min) / (max - min || 1)) * 108}`)
        .join(' ');
    const u = h[h.length - 1];
    J.$(id).innerHTML =
      `<svg class="grafico" viewBox="0 0 300 120" preserveAspectRatio="none" role="img" aria-label="Evolución de tus clientes frente a comprar y mantener"><polyline points="${linea('mantener')}" fill="none" stroke="#8f8378" stroke-width="2" vector-effect="non-scaling-stroke"/><polyline points="${linea('tuyo')}" fill="none" stroke="#ffcb66" stroke-width="3" vector-effect="non-scaling-stroke"/></svg><div class="leyenda"><span><i style="background:#ffcb66"></i>Tú ${J.pct(u.tuyo / 100 - 1)}</span><span><i style="background:#8f8378"></i>Comprar y mantener ${J.pct(u.mantener / 100 - 1)}</span></div>`;
  }

  // ---------- Diario ----------
  J.$('p-diario').innerHTML =
    `${J.fase === 2 ? '<div class="card"><h3>Tú frente a comprar y mantener</h3><div id="graf"></div></div>' : ''}<div class="card"><h3 id="his"></h3><p id="hisd"></p></div><ul id="log"></ul><button id="reset">Volver al menú</button>`;
  function pintaDiario() {
    if (J.fase === 2) pintaGrafico('graf');
    J.pon('his', J.E.estilo ? `Empresa ${ESTILOS[J.E.estilo].nombre.toLowerCase()}` : 'Aún sin estilo');
    const n = J.E.memoria.length;
    J.pon(
      'hisd',
      n
        ? `${n === 1 ? 'Una decisión tuya todavía puede volver' : `${n} decisiones tuyas todavía pueden volver`}.`
        : 'No tienes nada pendiente. De momento.',
    );
    const t = J.E.diario.join('|');
    if (J.$('log').dataset.t === t) return;
    J.$('log').dataset.t = t;
    J.$('log').replaceChildren(
      ...(J.E.diario.length ? J.E.diario : ['Aquí se apunta todo lo que pasa.']).map((x) =>
        J.crea('li', '', x),
      ),
    );
  }

  return { montaControl, puntoAuditoria, pintaControl, pintaGrafico, pintaDiario };
}
